import type { DbClient } from "@/db";
import type { Difficulty, QuestionType, Subject } from "@/types";

export interface QuestionUpsertInput {
  subject: Subject;
  chapter: string;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  year?: number | null;
  shift?: string | null;
  question_text: string;
  options?: string[] | null;
  correct_answer: string;
  solution_steps: string;
  formula_hint?: string | null;
  source?: string | null;
}

export interface UpsertBatchSummary {
  inserted: number;
  updated: number;
  skipped: number;
  dedupedRemoved: number;
}

/** Collapse whitespace and trim so near-identical question strings map to one key. */
export function normalizeQuestionText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** Remove redundant duplicate rows that are not referenced by attempts or bookmarks. */
export async function deduplicateQuestionsTable(db: DbClient): Promise<{
  keptByKey: Map<string, number>;
  dedupedRemoved: number;
}> {
  const rows = await db.queryAll<{ id: number; question_text: string }>(
    "SELECT id, question_text FROM questions ORDER BY id ASC"
  );

  const keptByKey = new Map<string, number>();
  const redundantIds: number[] = [];

  for (const row of rows) {
    const key = normalizeQuestionText(row.question_text);
    if (!keptByKey.has(key)) {
      keptByKey.set(key, row.id);
    } else {
      redundantIds.push(row.id);
    }
  }

  let dedupedRemoved = 0;
  if (redundantIds.length > 0) {
    for (const dupId of redundantIds) {
      const attemptRef = await db.queryOne<{ c: number | string }>(
        "SELECT COUNT(*) as c FROM session_attempts WHERE question_id = ?",
        [dupId]
      );
      const bookmarkRef = await db.queryOne<{ c: number | string }>(
        "SELECT COUNT(*) as c FROM bookmarks WHERE question_id = ?",
        [dupId]
      );
      if (Number(attemptRef?.c ?? 0) === 0 && Number(bookmarkRef?.c ?? 0) === 0) {
        await db.execute("DELETE FROM questions WHERE id = ?", [dupId]);
        dedupedRemoved++;
      }
    }
  }

  return { keptByKey, dedupedRemoved };
}

/** Insert new questions or update/replace existing matching questions without creating duplicates. */
export async function upsertQuestionsBatch(
  db: DbClient,
  items: QuestionUpsertInput[],
  options?: {
    replaceExisting?: boolean;
    createdBy?: number | null;
    defaultSource?: string;
    dedupeTableFirst?: boolean;
  }
): Promise<UpsertBatchSummary> {
  const replaceExisting = options?.replaceExisting ?? true;
  const createdBy = options?.createdBy ?? null;
  const defaultSource = options?.defaultSource ?? "JEE Main PYQ Bank";
  const now = new Date().toISOString();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let dedupedRemoved = 0;

  await db.transaction(async (tx) => {
    const { keptByKey, dedupedRemoved: removed } = options?.dedupeTableFirst
      ? await deduplicateQuestionsTable(tx)
      : await (async () => {
          const rows = await tx.queryAll<{ id: number; question_text: string }>(
            "SELECT id, question_text FROM questions ORDER BY id ASC"
          );
          const map = new Map<string, number>();
          for (const row of rows) {
            const key = normalizeQuestionText(row.question_text);
            if (!map.has(key)) map.set(key, row.id);
          }
          return { keptByKey: map, dedupedRemoved: 0 };
        })();

    dedupedRemoved = removed;

    for (const q of items) {
      const normalized = normalizeQuestionText(q.question_text);
      const existingId = keptByKey.get(normalized);
      const optionsJson = q.type === "MCQ" && q.options ? JSON.stringify(q.options) : null;
      const source = q.source ?? defaultSource;

      if (existingId !== undefined) {
        if (!replaceExisting) {
          skipped++;
          continue;
        }

        await tx.execute(
          `UPDATE questions
           SET subject = ?, chapter = ?, topic = ?, difficulty = ?, type = ?,
               year = ?, shift = ?, question_text = ?, options_json = ?,
               correct_answer = ?, solution_steps = ?, formula_hint = ?, source = ?
           WHERE id = ?`,
          [
            q.subject,
            q.chapter,
            q.topic,
            q.difficulty,
            q.type,
            q.year ?? null,
            q.shift ?? null,
            q.question_text.trim(),
            optionsJson,
            q.correct_answer,
            q.solution_steps,
            q.formula_hint ?? null,
            source,
            existingId,
          ]
        );
        updated++;
      } else {
        const newId = await tx.insertAndGetId(
          `INSERT INTO questions (
            subject, chapter, topic, difficulty, type, year, shift,
            question_text, options_json, correct_answer, solution_steps, formula_hint, source, created_by, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            q.subject,
            q.chapter,
            q.topic,
            q.difficulty,
            q.type,
            q.year ?? null,
            q.shift ?? null,
            q.question_text.trim(),
            optionsJson,
            q.correct_answer,
            q.solution_steps,
            q.formula_hint ?? null,
            source,
            createdBy,
            now,
          ]
        );
        keptByKey.set(normalized, newId);
        inserted++;
      }
    }
  });

  return { inserted, updated, skipped, dedupedRemoved };
}
