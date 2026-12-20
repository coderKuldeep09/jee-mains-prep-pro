import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { getDb } from "./index";
import { PYQ_PAPERS_SEED } from "./pyq-papers-data";
import { PHYSICS_QUESTIONS } from "./questions-physics";
import { CHEMISTRY_QUESTIONS } from "./questions-chemistry";
import { MATH_QUESTIONS } from "./questions-math";
import { JEE_2025_JAN22_S1_QUESTIONS } from "./questions-2025-jan22-s1";
import { JEE_2025_MORE_QUESTIONS } from "./questions-2025-more";
import { upsertQuestionsBatch, type QuestionUpsertInput } from "@/lib/question-dedupe";

declare global {
  // eslint-disable-next-line no-var
  var __jeeSeedPromise: Promise<{ questionsCount: number; papersCount: number }> | undefined;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

async function runSeed(): Promise<{ questionsCount: number; papersCount: number }> {
  const db = await getDb();
  const now = new Date().toISOString();

  const curCountRow = await db.queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM questions"
  );
  const currentTotal = Number(curCountRow?.c ?? 0);

  if (currentTotal < 1000) {
    const curatedQuestions = [
      ...PHYSICS_QUESTIONS,
      ...CHEMISTRY_QUESTIONS,
      ...MATH_QUESTIONS,
      ...JEE_2025_JAN22_S1_QUESTIONS,
      ...JEE_2025_MORE_QUESTIONS,
    ];

    await upsertQuestionsBatch(db, curatedQuestions, {
      replaceExisting: true,
      createdBy: null,
      defaultSource: "JEE Main PYQ Bank",
      dedupeTableFirst: true,
    });

    const corpusPath = path.join(process.cwd(), "src", "db", "pyq-corpus.json.gz");
    if (fs.existsSync(corpusPath)) {
      try {
        const gz = fs.readFileSync(corpusPath);
        const corpus = JSON.parse(zlib.gunzipSync(gz).toString("utf8")) as QuestionUpsertInput[];
        if (Array.isArray(corpus) && corpus.length > 0) {
          await upsertQuestionsBatch(db, corpus, {
            replaceExisting: false,
            createdBy: null,
            defaultSource: "JEE Main PYQ Corpus",
            dedupeTableFirst: false,
          });
        }
      } catch (err) {
        console.error("Failed loading pyq-corpus.json.gz:", err);
      }
    }
  }

  const pCountRow = await db.queryOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM pyq_papers"
  );

  if (Number(pCountRow?.c ?? 0) === 0) {
    await db.transaction(async (tx) => {
      for (const p of PYQ_PAPERS_SEED) {
        await tx.execute(
          `INSERT INTO pyq_papers (
            year, exam_name, title, session_or_mode, pdf_url, drive_file_id
          ) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (pdf_url) DO NOTHING`,
          [p.year, p.exam_name, p.title, p.session_or_mode, p.pdf_url, p.drive_file_id]
        );
      }
    });
  }

  const demoUser = await db.queryOne<{ id: number }>(
    "SELECT id FROM users WHERE email = ?",
    ["aspirant@jeeprep.in"]
  );
  if (!demoUser) {
    await db.execute(
      "INSERT INTO users (name, email, password_hash, target_exam, created_at) VALUES (?, ?, ?, ?, ?)",
      ["JEE Aspirant", "aspirant@jeeprep.in", hashPassword("jee2026"), "JEE Main 2026", now]
    );
  }

  const finalQ = await db.queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM questions");
  const finalP = await db.queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM pyq_papers");
  return {
    questionsCount: Number(finalQ?.c ?? 0),
    papersCount: Number(finalP?.c ?? 0),
  };
}

export async function ensureSeeded(): Promise<{ questionsCount: number; papersCount: number }> {
  if (!global.__jeeSeedPromise) {
    global.__jeeSeedPromise = runSeed().catch((err) => {
      global.__jeeSeedPromise = undefined;
      throw err;
    });
  }
  return global.__jeeSeedPromise;
}
