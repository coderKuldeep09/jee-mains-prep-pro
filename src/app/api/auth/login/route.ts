import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureSeeded, verifyPassword } from "@/db/seed";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  setSessionCookieOptions,
} from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const db = await getDb();
    const row = await db.queryOne<{
      id: number;
      name: string;
      email: string;
      password_hash: string;
      target_exam: string;
      created_at: string;
    }>(
      "SELECT id, name, email, password_hash, target_exam, created_at FROM users WHERE email = ?",
      [email]
    );

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = createSessionToken(row.id, row.email);
    const res = NextResponse.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        target_exam: row.target_exam,
        created_at: row.created_at,
      },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, setSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
