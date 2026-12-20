import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";

const SubmitPaperOmrSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  subjects: z
    .array(z.enum(["Physics", "Chemistry", "Mathematics"]))
    .min(1)
    .default(["Physics", "Chemistry", "Mathematics"]),
  totalQuestions: z.number().int().min(1).max(150),
  timeLimitMinutes: z.number().min(0).max(360),
  timeTakenSec: z.number().int().min(0).max(86400),
  positiveMarks: z.number().min(0).max(20).default(4),
  negativeMarks: z.number().min(0).max(10).default(1),
  correctCount: z.number().int().min(0).max(150),
  wrongCount: z.number().int().min(0).max(150),
  unattemptedCount: z.number().int().min(0).max(150),
  score: z.number(),
  maxScore: z.number().min(0),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const paperId = Number(id);
  if (!Number.isInteger(paperId) || paperId <= 0) {
    return NextResponse.json({ error: "Invalid paper ID" }, { status: 400 });
  }

  const db = await getDb();
  const paper = await db.queryOne<{ id: number; title: string; year: number }>(
    "SELECT id, title, year FROM pyq_papers WHERE id = ?",
    [paperId]
  );
  if (!paper) {
    return NextResponse.json({ error: "PYQ paper not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = SubmitPaperOmrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const attempted = d.correctCount + d.wrongCount;
    const accuracy =
      attempted > 0 ? Number(((d.correctCount / attempted) * 100).toFixed(1)) : 0;
    const now = new Date().toISOString();

    const sessionId = await db.insertAndGetId(
      `INSERT INTO test_sessions (
        user_id, mode, title, subjects_json, difficulties_json, chapters_json,
        question_types_json, total_questions, time_limit_sec, time_taken_sec,
        positive_marks, negative_marks, status, score, max_score,
        correct_count, wrong_count, unattempted_count, accuracy, started_at, completed_at
      ) VALUES (?, 'MOCK', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        d.title || `PDF OMR: ${paper.title}`,
        JSON.stringify(d.subjects),
        JSON.stringify(["Easy", "Medium", "Hard"]),
        JSON.stringify([`PYQ ${paper.year}`]),
        JSON.stringify(["MCQ", "NUMERICAL"]),
        d.totalQuestions,
        Math.round(d.timeLimitMinutes * 60),
        d.timeTakenSec,
        d.positiveMarks,
        d.negativeMarks,
        d.score,
        d.maxScore,
        d.correctCount,
        d.wrongCount,
        d.unattemptedCount,
        accuracy,
        now,
        now,
      ]
    );

    return NextResponse.json(
      {
        sessionId,
        accuracy,
        score: d.score,
        maxScore: d.maxScore,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Submit PDF OMR error:", err);
    return NextResponse.json({ error: "Failed to save OMR result" }, { status: 500 });
  }
}
