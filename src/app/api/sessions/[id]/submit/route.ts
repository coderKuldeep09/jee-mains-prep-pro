import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { checkAnswerCorrectness } from "@/lib/evaluator";
import type { QuestionType } from "@/types";

const SubmitSchema = z.object({
  elapsedSessionSec: z.number().int().min(0).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const sessionId = Number(id);

  let elapsedSec: number | undefined;
  try {
    const body = await req.json();
    const parsed = SubmitSchema.safeParse(body);
    if (parsed.success) elapsedSec = parsed.data.elapsedSessionSec;
  } catch {
    // empty body allowed
  }

  const db = await getDb();
  const session = await db.queryOne<{
    id: number;
    total_questions: number;
    positive_marks: number;
    negative_marks: number;
    time_taken_sec: number;
    status: string;
  }>("SELECT * FROM test_sessions WHERE id = ? AND user_id = ?", [sessionId, user.id]);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const attempts = await db.queryAll<{
    id: number;
    user_answer: string | null;
    type: QuestionType;
    correct_answer: string;
  }>(
    `SELECT sa.id, sa.user_answer, q.type, q.correct_answer
     FROM session_attempts sa
     JOIN questions q ON q.id = sa.question_id
     WHERE sa.session_id = ?`,
    [sessionId]
  );

  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  let totalScore = 0;
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    for (const a of attempts) {
      const hasAnswer = a.user_answer !== null && a.user_answer.trim() !== "";
      if (!hasAnswer) {
        unattemptedCount++;
        await tx.execute(
          "UPDATE session_attempts SET is_correct = ?, marks_awarded = ?, updated_at = ? WHERE id = ?",
          [null, 0, now, a.id]
        );
      } else {
        const isCorrect = checkAnswerCorrectness(a.type, a.user_answer, a.correct_answer);
        if (isCorrect) {
          correctCount++;
          totalScore += session.positive_marks;
          await tx.execute(
            "UPDATE session_attempts SET is_correct = ?, marks_awarded = ?, updated_at = ? WHERE id = ?",
            [1, session.positive_marks, now, a.id]
          );
        } else {
          wrongCount++;
          totalScore -= session.negative_marks;
          await tx.execute(
            "UPDATE session_attempts SET is_correct = ?, marks_awarded = ?, updated_at = ? WHERE id = ?",
            [0, -session.negative_marks, now, a.id]
          );
        }
      }
    }

    const attempted = correctCount + wrongCount;
    const accuracy = attempted > 0 ? Number(((correctCount / attempted) * 100).toFixed(1)) : 0;
    const maxScore = session.total_questions * session.positive_marks;
    const finalTime = elapsedSec !== undefined ? elapsedSec : session.time_taken_sec;

    await tx.execute(
      `UPDATE test_sessions
       SET status = 'COMPLETED',
           score = ?,
           max_score = ?,
           correct_count = ?,
           wrong_count = ?,
           unattempted_count = ?,
           accuracy = ?,
           time_taken_sec = ?,
           completed_at = ?
       WHERE id = ?`,
      [
        totalScore,
        maxScore,
        correctCount,
        wrongCount,
        unattemptedCount,
        accuracy,
        finalTime,
        now,
        sessionId,
      ]
    );
  });

  return NextResponse.json({
    ok: true,
    sessionId,
    score: totalScore,
    correct_count: correctCount,
    wrong_count: wrongCount,
    unattempted_count: unattemptedCount,
  });
}
