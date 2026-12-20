import { getDb } from "@/db";
import { ensureSeeded, hashPassword } from "@/db/seed";
import type { User } from "@/types";

export const DEFAULT_ASPIRANT_EMAIL = "aspirant@jeeprep.in";

export async function getCurrentUser(): Promise<User> {
  await ensureSeeded();
  const db = await getDb();

  let user = await db.queryOne<User>(
    "SELECT id, name, email, target_exam, created_at FROM users WHERE email = ?",
    [DEFAULT_ASPIRANT_EMAIL]
  );

  if (!user) {
    const now = new Date().toISOString();
    const id = await db.insertAndGetId(
      "INSERT INTO users (name, email, password_hash, target_exam, created_at) VALUES (?, ?, ?, ?, ?)",
      ["JEE Aspirant", DEFAULT_ASPIRANT_EMAIL, hashPassword("jee2026"), "JEE Main 2026", now]
    );
    user = (await db.queryOne<User>(
      "SELECT id, name, email, target_exam, created_at FROM users WHERE id = ?",
      [id]
    ))!;
  }

  return user;
}

// Legacy exports kept no-op safe in case auth API endpoints are called
export const SESSION_COOKIE_NAME = "jee_session";

export function createSessionToken(_userId: number, _email: string): string {
  return "";
}

export function setSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  };
}
