import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";
import { upsertQuestionsBatch, type QuestionUpsertInput } from "@/lib/question-dedupe";

const ImportQuestionSchema = z.object({
  subject: z.enum(["Physics", "Chemistry", "Mathematics"]),
  chapter: z.string().trim().min(2).max(120),
  topic: z.string().trim().min(2).max(120).optional(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium"),
  type: z.enum(["MCQ", "NUMERICAL"]).default("MCQ"),
  year: z.number().int().min(2002).max(2026).nullable().optional(),
  shift: z.string().trim().max(80).nullable().optional(),
  question_text: z.string().trim().min(5),
  options: z.array(z.string().trim().min(1)).length(4).nullable().optional(),
  correct_answer: z.string().trim().min(1),
  solution_steps: z.string().trim().min(3),
  formula_hint: z.string().trim().nullable().optional(),
  source: z.string().trim().max(120).nullable().optional(),
});

const BulkImportSchema = z.object({
  questions: z.array(ImportQuestionSchema).min(1).max(500),
  replaceExisting: z.boolean().default(true),
  dedupeTableFirst: z.boolean().default(true),
});

export async function POST(req: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = BulkImportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid bulk import payload" },
        { status: 400 }
      );
    }

    for (let i = 0; i < parsed.data.questions.length; i++) {
      const item = parsed.data.questions[i];
      if (item.type === "MCQ" && (!item.options || item.options.length !== 4)) {
        return NextResponse.json(
          { error: `Question #${i + 1}: MCQ questions require 4 options` },
          { status: 400 }
        );
      }
    }

    const db = await getDb();
    const normalizedItems: QuestionUpsertInput[] = parsed.data.questions.map((q) => ({
      subject: q.subject,
      chapter: q.chapter,
      topic: q.topic || q.chapter,
      difficulty: q.difficulty,
      type: q.type,
      year: q.year ?? null,
      shift: q.shift ?? null,
      question_text: q.question_text,
      options: q.type === "MCQ" ? (q.options ?? null) : null,
      correct_answer: q.correct_answer,
      solution_steps: q.solution_steps,
      formula_hint: q.formula_hint ?? null,
      source: q.source ?? "Imported PYQ Pack",
    }));

    const summary = await upsertQuestionsBatch(db, normalizedItems, {
      replaceExisting: parsed.data.replaceExisting,
      createdBy: null,
      defaultSource: "Imported PYQ Pack",
      dedupeTableFirst: parsed.data.dedupeTableFirst,
    });

    const totalRow = await db.queryOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM questions"
    );

    return NextResponse.json({
      ...summary,
      totalQuestionsInDb: Number(totalRow?.c ?? 0),
    });
  } catch (err) {
    console.error("Bulk import questions error:", err);
    return NextResponse.json({ error: "Failed to import questions" }, { status: 500 });
  }
}
