import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";
import { mapQuestionRow, type RawQuestionRow } from "@/lib/evaluator";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const sessionId = Number(id);
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }

  const db = await getDb();
  const sessionRow = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM test_sessions WHERE id = ? AND user_id = ?",
    [sessionId, user.id]
  );

  if (!sessionRow) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const hideAnswers =
    sessionRow.mode === "MOCK" && sessionRow.status === "IN_PROGRESS";

  const attemptRows = await db.queryAll<
    RawQuestionRow & {
      attempt_id: number;
      session_id: number;
      question_id: number;
      question_order: number;
      user_answer: string | null;
      is_correct: number | null;
      is_marked_review: number;
      is_visited: number;
      marks_awarded: number;
      time_spent_sec: number;
    }
  >(
    `SELECT
      sa.id as attempt_id,
      sa.session_id,
      sa.question_id,
      sa.question_order,
      sa.user_answer,
      sa.is_correct,
      sa.is_marked_review,
      sa.is_visited,
      sa.marks_awarded,
      sa.time_spent_sec,
      q.*
     FROM session_attempts sa
     JOIN questions q ON q.id = sa.question_id
     WHERE sa.session_id = ?
     ORDER BY sa.question_order ASC`,
    [sessionId]
  );

  const bookmarkedRows = await db.queryAll<{ question_id: number }>(
    "SELECT question_id FROM bookmarks WHERE user_id = ?",
    [user.id]
  );
  const bookmarkedIds = bookmarkedRows.map((b) => b.question_id);

  const session = {
    id: sessionRow.id,
    user_id: sessionRow.user_id,
    mode: sessionRow.mode,
    title: sessionRow.title,
    subjects: JSON.parse(String(sessionRow.subjects_json)),
    difficulties: JSON.parse(String(sessionRow.difficulties_json)),
    chapters: JSON.parse(String(sessionRow.chapters_json)),
    question_types: JSON.parse(String(sessionRow.question_types_json)),
    total_questions: sessionRow.total_questions,
    time_limit_sec: sessionRow.time_limit_sec,
    time_taken_sec: sessionRow.time_taken_sec,
    positive_marks: sessionRow.positive_marks,
    negative_marks: sessionRow.negative_marks,
    status: sessionRow.status,
    score: sessionRow.score,
    max_score: sessionRow.max_score,
    correct_count: sessionRow.correct_count,
    wrong_count: sessionRow.wrong_count,
    unattempted_count: sessionRow.unattempted_count,
    accuracy: sessionRow.accuracy,
    started_at: sessionRow.started_at,
    completed_at: sessionRow.completed_at,
  };

  const attempts = attemptRows.map((r) => {
    const revealThis =
      !hideAnswers &&
      (sessionRow.status === "COMPLETED" ||
        (sessionRow.mode === "PRACTICE" && r.is_correct !== null));
    return {
      id: r.attempt_id,
      session_id: r.session_id,
      question_id: r.question_id,
      question_order: r.question_order,
      user_answer: r.user_answer,
      is_correct: r.is_correct === null ? null : Boolean(r.is_correct),
      is_marked_review: Boolean(r.is_marked_review),
      is_visited: Boolean(r.is_visited),
      marks_awarded: r.marks_awarded,
      time_spent_sec: r.time_spent_sec,
      question: mapQuestionRow(r, !revealThis),
    };
  });

  return NextResponse.json({ session, attempts, bookmarkedIds });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;
  const sessionId = Number(id);
  const db = await getDb();
  const res = await db.execute("DELETE FROM test_sessions WHERE id = ? AND user_id = ?", [
    sessionId,
    user.id,
  ]);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
