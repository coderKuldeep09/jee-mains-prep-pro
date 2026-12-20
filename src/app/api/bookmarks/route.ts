import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { mapQuestionRow, type RawQuestionRow } from "@/lib/evaluator";

const ToggleBookmarkSchema = z.object({
  questionId: z.number().int().positive(),
  note: z.string().max(500).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const db = await getDb();
  const rows = await db.queryAll<
    RawQuestionRow & { bookmark_id: number; note: string | null; bookmarked_at: string }
  >(
    `SELECT b.id as bookmark_id, b.note, b.created_at as bookmarked_at, q.*
     FROM bookmarks b
     JOIN questions q ON q.id = b.question_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [user.id]
  );

  return NextResponse.json({
    bookmarks: rows.map((r) => ({
      bookmarkId: r.bookmark_id,
      note: r.note,
      bookmarkedAt: r.bookmarked_at,
      question: mapQuestionRow(r, false),
    })),
    bookmarkedIds: rows.map((r) => r.id),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ToggleBookmarkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const db = await getDb();
  const { questionId, note } = parsed.data;
  const existing = await db.queryOne<{ id: number }>(
    "SELECT id FROM bookmarks WHERE user_id = ? AND question_id = ?",
    [user.id, questionId]
  );

  if (existing) {
    await db.execute("DELETE FROM bookmarks WHERE id = ?", [existing.id]);
    return NextResponse.json({ bookmarked: false, questionId });
  }

  await db.execute(
    "INSERT INTO bookmarks (user_id, question_id, note, created_at) VALUES (?, ?, ?, ?)",
    [user.id, questionId, note ?? null, new Date().toISOString()]
  );
  return NextResponse.json({ bookmarked: true, questionId });
}
