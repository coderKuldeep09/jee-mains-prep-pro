import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { checkAnswerCorrectness } from "@/lib/evaluator";
import type { QuestionType } from "@/types";

const PatchAttemptSchema = z.object({
  questionId: z.number().int().positive(),
  userAnswer: z.string().nullable().optional(),
  isMarkedReview: z.boolean().optional(),
  isVisited: z.boolean().optional(),
  timeSpentSec: z.number().int().min(0).optional(),
  elapsedSessionSec: z.number().int().min(0).optional(),
  checkNow: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const sessionId = Number(id);
  const body = await req.json();
  const parsed = PatchAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const data = parsed.data;
  const db = await getDb();

  const session = await db.queryOne<{
    id: number;
    mode: string;
    status: string;
    positive_marks: number;
    negative_marks: number;
  }>("SELECT * FROM test_sessions WHERE id = ? AND user_id = ?", [sessionId, user.id]);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  if (session.status === "COMPLETED") {
    return NextResponse.json({ error: "Session already completed" }, { status: 400 });
  }

  const attempt = await db.queryOne<{
    id: number;
    user_answer: string | null;
    is_correct: number | null;
    is_marked_review: number;
    is_visited: number;
    marks_awarded: number;
    time_spent_sec: number;
    type: QuestionType;
    correct_answer: string;
    solution_steps: string;
    formula_hint: string | null;
  }>(
    `SELECT sa.*, q.type, q.correct_answer, q.solution_steps, q.formula_hint
     FROM session_attempts sa
     JOIN questions q ON q.id = sa.question_id
     WHERE sa.session_id = ? AND sa.question_id = ?`,
    [sessionId, data.questionId]
  );

  if (!attempt) {
    return NextResponse.json({ error: "Attempt record not found" }, { status: 404 });
  }

  const nextAnswer = data.userAnswer !== undefined ? data.userAnswer : attempt.user_answer;
  const nextMarked =
    data.isMarkedReview !== undefined ? (data.isMarkedReview ? 1 : 0) : attempt.is_marked_review;
  const nextVisited = data.isVisited !== undefined ? (data.isVisited ? 1 : 0) : attempt.is_visited;
  const nextTime = data.timeSpentSec !== undefined ? data.timeSpentSec : attempt.time_spent_sec;

  let nextIsCorrect: number | null = attempt.is_correct;
  let nextMarks = attempt.marks_awarded;

  if (session.mode === "PRACTICE" && data.checkNow && nextAnswer !== null && nextAnswer.trim() !== "") {
    const ok = checkAnswerCorrectness(attempt.type, nextAnswer, attempt.correct_answer);
    nextIsCorrect = ok ? 1 : 0;
    nextMarks = ok ? session.positive_marks : -session.negative_marks;
  }

  await db.execute(
    `UPDATE session_attempts
     SET user_answer = ?, is_correct = ?, is_marked_review = ?, is_visited = ?,
         marks_awarded = ?, time_spent_sec = ?, updated_at = ?
     WHERE id = ?`,
    [
      nextAnswer,
      nextIsCorrect,
      nextMarked,
      nextVisited,
      nextMarks,
      nextTime,
      new Date().toISOString(),
      attempt.id,
    ]
  );

  if (data.elapsedSessionSec !== undefined) {
    await db.execute("UPDATE test_sessions SET time_taken_sec = ? WHERE id = ?", [
      data.elapsedSessionSec,
      sessionId,
    ]);
  }

  if (session.mode === "PRACTICE" && nextIsCorrect !== null) {
    return NextResponse.json({
      saved: true,
      is_correct: Boolean(nextIsCorrect),
      marks_awarded: nextMarks,
      correct_answer: attempt.correct_answer,
      solution_steps: attempt.solution_steps,
      formula_hint: attempt.formula_hint,
    });
  }

  return NextResponse.json({ saved: true });
}
