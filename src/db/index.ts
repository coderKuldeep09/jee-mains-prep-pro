import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as SqliteDatabaseSync } from "node:sqlite";
import { Pool, type PoolClient } from "pg";

export interface DbClient {
  isPostgres: boolean;
  queryAll<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | undefined>;
  execute(sql: string, params?: unknown[]): Promise<{ changes: number; lastInsertRowid?: number }>;
  insertAndGetId(sql: string, params?: unknown[]): Promise<number>;
  transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
}

declare global {
  // eslint-disable-next-line no-var
  var __jeePgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __jeeSqliteDb: SqliteDatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __jeeSchemaInitPromise: Promise<void> | undefined;
}

function getPostgresUrl(): string | undefined {
  return (
    process.env.DATABASE_URL_POOLED ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

function toPgPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

function makePgClient(executor: Pool | PoolClient, pool: Pool): DbClient {
  const client: DbClient = {
    isPostgres: true,
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await executor.query(toPgPlaceholders(sql), params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ): Promise<T | undefined> {
      const res = await executor.query(toPgPlaceholders(sql), params);
      return (res.rows[0] as T | undefined) ?? undefined;
    },
    async execute(sql: string, params: unknown[] = []) {
      const res = await executor.query(toPgPlaceholders(sql), params);
      return { changes: res.rowCount ?? 0 };
    },
    async insertAndGetId(sql: string, params: unknown[] = []): Promise<number> {
      const pgSql = toPgPlaceholders(sql).replace(/;\s*$/, "") + " RETURNING id";
      const res = await executor.query(pgSql, params);
      return Number(res.rows[0]?.id ?? 0);
    },
    async transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      const conn = await pool.connect();
      try {
        await conn.query("BEGIN");
        const txClient = makePgClient(conn, pool);
        const result = await fn(txClient);
        await conn.query("COMMIT");
        return result;
      } catch (err) {
        await conn.query("ROLLBACK");
        throw err;
      } finally {
        conn.release();
      }
    },
  };
  return client;
}

function getSqliteInstance(): SqliteDatabaseSync {
  if (!global.__jeeSqliteDb) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");
    const isReadOnlyEnv = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const dataDir = isReadOnlyEnv ? "/tmp/jee-data" : path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, "jee.db");
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    global.__jeeSqliteDb = db;
  }
  return global.__jeeSqliteDb;
}

function makeSqliteClient(db: SqliteDatabaseSync): DbClient {
  const client: DbClient = {
    isPostgres: false,
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows = db.prepare(sql).all(...(params as any[]));
      return rows.map((r) => ({ ...r })) as T[];
    },
    async queryOne<T = Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ): Promise<T | undefined> {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const row = db.prepare(sql).get(...(params as any[]));
      return row ? ({ ...row } as T) : undefined;
    },
    async execute(sql: string, params: unknown[] = []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = db.prepare(sql).run(...(params as any[]));
      return {
        changes: Number(res.changes ?? 0),
        lastInsertRowid: Number(res.lastInsertRowid ?? 0),
      };
    },
    async insertAndGetId(sql: string, params: unknown[] = []): Promise<number> {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = db.prepare(sql).run(...(params as any[]));
      return Number(res.lastInsertRowid);
    },
    async transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      db.exec("BEGIN TRANSACTION");
      try {
        const res = await fn(client);
        db.exec("COMMIT");
        return res;
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  };
  return client;
}

async function initPostgresSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_exam TEXT NOT NULL DEFAULT 'JEE Main 2026',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      subject TEXT NOT NULL CHECK(subject IN ('Physics', 'Chemistry', 'Mathematics')),
      chapter TEXT NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      type TEXT NOT NULL CHECK(type IN ('MCQ', 'NUMERICAL')),
      year INTEGER,
      shift TEXT,
      question_text TEXT NOT NULL,
      options_json TEXT,
      correct_answer TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      formula_hint TEXT,
      source TEXT NOT NULL DEFAULT 'JEE Main PYQ Bank',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject);
    CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
    CREATE INDEX IF NOT EXISTS idx_questions_chapter ON questions(chapter);
    CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type);

    CREATE TABLE IF NOT EXISTS pyq_papers (
      id SERIAL PRIMARY KEY,
      year INTEGER NOT NULL,
      exam_name TEXT NOT NULL,
      title TEXT NOT NULL,
      session_or_mode TEXT NOT NULL,
      pdf_url TEXT NOT NULL UNIQUE,
      drive_file_id TEXT NOT NULL,
      gist_source TEXT NOT NULL DEFAULT 'https://gist.github.com/Alimammiya/d4279f7660aa6eca1fc873d81a4fdeaf'
    );

    CREATE INDEX IF NOT EXISTS idx_pyq_papers_year ON pyq_papers(year);

    CREATE TABLE IF NOT EXISTS test_sessions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode TEXT NOT NULL CHECK(mode IN ('PRACTICE', 'MOCK')),
      title TEXT NOT NULL,
      subjects_json TEXT NOT NULL,
      difficulties_json TEXT NOT NULL,
      chapters_json TEXT NOT NULL,
      question_types_json TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      time_limit_sec INTEGER NOT NULL DEFAULT 0,
      time_taken_sec INTEGER NOT NULL DEFAULT 0,
      positive_marks DOUBLE PRECISION NOT NULL DEFAULT 4,
      negative_marks DOUBLE PRECISION NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK(status IN ('IN_PROGRESS', 'COMPLETED')),
      score DOUBLE PRECISION NOT NULL DEFAULT 0,
      max_score DOUBLE PRECISION NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      accuracy DOUBLE PRECISION NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL,
      completed_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_test_sessions_user ON test_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_test_sessions_mode ON test_sessions(mode);

    CREATE TABLE IF NOT EXISTS session_attempts (
      id SERIAL PRIMARY KEY,
      session_id INTEGER NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      question_order INTEGER NOT NULL,
      user_answer TEXT,
      is_correct INTEGER,
      is_marked_review INTEGER NOT NULL DEFAULT 0,
      is_visited INTEGER NOT NULL DEFAULT 0,
      marks_awarded DOUBLE PRECISION NOT NULL DEFAULT 0,
      time_spent_sec INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(session_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_session_attempts_session ON session_attempts(session_id);

    CREATE TABLE IF NOT EXISTS bookmarks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      note TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, question_id)
    );
  `);
}

function initSqliteSchema(db: SqliteDatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_exam TEXT NOT NULL DEFAULT 'JEE Main 2026',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL CHECK(subject IN ('Physics', 'Chemistry', 'Mathematics')),
      chapter TEXT NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      type TEXT NOT NULL CHECK(type IN ('MCQ', 'NUMERICAL')),
      year INTEGER,
      shift TEXT,
      question_text TEXT NOT NULL,
      options_json TEXT,
      correct_answer TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      formula_hint TEXT,
      source TEXT NOT NULL DEFAULT 'JEE Main PYQ Bank',
      created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject);
    CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
    CREATE INDEX IF NOT EXISTS idx_questions_chapter ON questions(chapter);
    CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type);

    CREATE TABLE IF NOT EXISTS pyq_papers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      exam_name TEXT NOT NULL,
      title TEXT NOT NULL,
      session_or_mode TEXT NOT NULL,
      pdf_url TEXT NOT NULL UNIQUE,
      drive_file_id TEXT NOT NULL,
      gist_source TEXT NOT NULL DEFAULT 'https://gist.github.com/Alimammiya/d4279f7660aa6eca1fc873d81a4fdeaf'
    );

    CREATE INDEX IF NOT EXISTS idx_pyq_papers_year ON pyq_papers(year);

    CREATE TABLE IF NOT EXISTS test_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      mode TEXT NOT NULL CHECK(mode IN ('PRACTICE', 'MOCK')),
      title TEXT NOT NULL,
      subjects_json TEXT NOT NULL,
      difficulties_json TEXT NOT NULL,
      chapters_json TEXT NOT NULL,
      question_types_json TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      time_limit_sec INTEGER NOT NULL DEFAULT 0,
      time_taken_sec INTEGER NOT NULL DEFAULT 0,
      positive_marks REAL NOT NULL DEFAULT 4,
      negative_marks REAL NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK(status IN ('IN_PROGRESS', 'COMPLETED')),
      score REAL NOT NULL DEFAULT 0,
      max_score REAL NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      accuracy REAL NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_test_sessions_user ON test_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_test_sessions_mode ON test_sessions(mode);

    CREATE TABLE IF NOT EXISTS session_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      question_order INTEGER NOT NULL,
      user_answer TEXT,
      is_correct INTEGER,
      is_marked_review INTEGER NOT NULL DEFAULT 0,
      is_visited INTEGER NOT NULL DEFAULT 0,
      marks_awarded REAL NOT NULL DEFAULT 0,
      time_spent_sec INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (session_id) REFERENCES test_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
      UNIQUE(session_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_session_attempts_session ON session_attempts(session_id);

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
      UNIQUE(user_id, question_id)
    );
  `);
}

export async function getDb(): Promise<DbClient> {
  const pgUrl = getPostgresUrl();
  if (pgUrl) {
    if (!global.__jeePgPool) {
      global.__jeePgPool = new Pool({
        connectionString: pgUrl,
        ssl: pgUrl.includes("localhost") || pgUrl.includes("127.0.0.1")
          ? false
          : { rejectUnauthorized: false },
        max: 10,
      });
    }
    if (!global.__jeeSchemaInitPromise) {
      global.__jeeSchemaInitPromise = initPostgresSchema(global.__jeePgPool);
    }
    await global.__jeeSchemaInitPromise;
    return makePgClient(global.__jeePgPool, global.__jeePgPool);
  }

  const sqlite = getSqliteInstance();
  if (!global.__jeeSchemaInitPromise) {
    initSqliteSchema(sqlite);
    global.__jeeSchemaInitPromise = Promise.resolve();
  }
  await global.__jeeSchemaInitPromise;
  return makeSqliteClient(sqlite);
}
