import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";
import { mapQuestionRow, type RawQuestionRow } from "@/lib/evaluator";
import { normalizeQuestionText, upsertQuestionsBatch } from "@/lib/question-dedupe";

const CreateQuestionSchema = z.object({
  subject: z.enum(["Physics", "Chemistry", "Mathematics"]),
  chapter: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(100),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  type: z.enum(["MCQ", "NUMERICAL"]),
  year: z.number().int().min(2002).max(2026).nullable().optional(),
  shift: z.string().trim().max(60).nullable().optional(),
  question_text: z.string().trim().min(5),
  options: z.array(z.string().trim().min(1)).length(4).nullable().optional(),
  correct_answer: z.string().trim().min(1),
  solution_steps: z.string().trim().min(5),
  formula_hint: z.string().trim().nullable().optional(),
});

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  const db = await getDb();
  const url = new URL(req.url);

  const subject = url.searchParams.get("subject");
  const difficulty = url.searchParams.get("difficulty");
  const chapter = url.searchParams.get("chapter");
  const search = url.searchParams.get("search")?.trim();

  const where: string[] = ["(created_by IS NULL OR created_by = ?)"];
  const params: Array<string | number> = [user?.id ?? -1];

  if (subject && subject !== "All") {
    where.push("subject = ?");
    params.push(subject);
  }
  if (difficulty && difficulty !== "All") {
    where.push("difficulty = ?");
    params.push(difficulty);
  }
  if (chapter && chapter !== "All") {
    where.push("chapter = ?");
    params.push(chapter);
  }
  if (search) {
    where.push(
      "(LOWER(question_text) LIKE LOWER(?) OR LOWER(chapter) LIKE LOWER(?) OR LOWER(topic) LIKE LOWER(?))"
    );
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const rows = await db.queryAll<RawQuestionRow>(
    `SELECT * FROM questions WHERE ${where.join(" AND ")} ORDER BY subject ASC, id DESC LIMIT 200`,
    params
  );

  return NextResponse.json({
    questions: rows.map((r) => mapQuestionRow(r, false)),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid question payload" },
        { status: 400 }
      );
    }

    const q = parsed.data;
    if (q.type === "MCQ" && (!q.options || q.options.length !== 4)) {
      return NextResponse.json(
        { error: "MCQ questions require exactly 4 options" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const replaceExisting = body?.replaceExisting !== false;

    const existingRows = await db.queryAll<{ id: number; question_text: string }>(
      "SELECT id, question_text FROM questions WHERE created_by IS NULL OR created_by = ? ORDER BY id ASC",
      [user.id]
    );
    const key = normalizeQuestionText(q.question_text);
    const matched = existingRows.find((r) => normalizeQuestionText(r.question_text) === key);

    const summary = await upsertQuestionsBatch(
      db,
      [
        {
          subject: q.subject,
          chapter: q.chapter,
          topic: q.topic,
          difficulty: q.difficulty,
          type: q.type,
          year: q.year ?? null,
          shift: q.shift ?? null,
          question_text: q.question_text,
          options: q.type === "MCQ" && q.options ? q.options : null,
          correct_answer: q.correct_answer,
          solution_steps: q.solution_steps,
          formula_hint: q.formula_hint ?? null,
          source: "User Custom Question",
        },
      ],
      {
        replaceExisting,
        createdBy: user.id,
        defaultSource: "User Custom Question",
      }
    );

    const saved = matched
      ? (await db.queryOne<RawQuestionRow>("SELECT * FROM questions WHERE id = ?", [matched.id]))!
      : (await db.queryOne<RawQuestionRow>(
          "SELECT * FROM questions ORDER BY id DESC LIMIT 1"
        ))!;

    return NextResponse.json(
      {
        question: mapQuestionRow(saved, false),
        replaced: summary.updated > 0,
        skipped: summary.skipped > 0,
      },
      { status: summary.inserted > 0 ? 201 : 200 }
    );
  } catch (err) {
    console.error("Create question error:", err);
    return NextResponse.json({ error: "Failed to save question" }, { status: 500 });
  }
}
