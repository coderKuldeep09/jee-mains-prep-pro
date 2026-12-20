import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const db = await getDb();
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode") || "ALL";
  const subject = url.searchParams.get("subject") || "All";
  const difficulty = url.searchParams.get("difficulty") || "All";
  const days = Number(url.searchParams.get("days") || "0");

  const cutoffIso =
    days > 0 ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString() : null;

  const sessionWhere: string[] = ["user_id = ?", "status = 'COMPLETED'"];
  const sessionParams: Array<string | number> = [user.id];

  if (mode !== "ALL") {
    sessionWhere.push("mode = ?");
    sessionParams.push(mode);
  }
  if (cutoffIso) {
    sessionWhere.push("completed_at >= ?");
    sessionParams.push(cutoffIso);
  }

  const completedSessions = await db.queryAll<{
    id: number;
    mode: string;
    title: string;
    score: number;
    max_score: number;
    correct_count: number;
    wrong_count: number;
    unattempted_count: number;
    accuracy: number;
    time_taken_sec: number;
    started_at: string;
    completed_at: string;
    subjects_json: string;
    difficulties_json: string;
  }>(
    `SELECT id, mode, title, score, max_score, correct_count, wrong_count, unattempted_count,
            accuracy, time_taken_sec, started_at, completed_at, subjects_json, difficulties_json
     FROM test_sessions
     WHERE ${sessionWhere.join(" AND ")}
     ORDER BY id ASC`,
    sessionParams
  );

  const attemptWhere: string[] = ["ts.user_id = ?", "ts.status = 'COMPLETED'"];
  const attemptParams: Array<string | number> = [user.id];

  if (mode !== "ALL") {
    attemptWhere.push("ts.mode = ?");
    attemptParams.push(mode);
  }
  if (subject !== "All") {
    attemptWhere.push("q.subject = ?");
    attemptParams.push(subject);
  }
  if (difficulty !== "All") {
    attemptWhere.push("q.difficulty = ?");
    attemptParams.push(difficulty);
  }
  if (cutoffIso) {
    attemptWhere.push("ts.completed_at >= ?");
    attemptParams.push(cutoffIso);
  }

  const attempts = await db.queryAll<{
    user_answer: string | null;
    is_correct: number | null;
    marks_awarded: number;
    time_spent_sec: number;
    subject: string;
    chapter: string;
    difficulty: string;
    type: string;
  }>(
    `SELECT sa.user_answer, sa.is_correct, sa.marks_awarded, sa.time_spent_sec,
            q.subject, q.chapter, q.difficulty, q.type
     FROM session_attempts sa
     JOIN test_sessions ts ON ts.id = sa.session_id
     JOIN questions q ON q.id = sa.question_id
     WHERE ${attemptWhere.join(" AND ")}`,
    attemptParams
  );

  let totalSolved = 0;
  let totalCorrect = 0;
  let totalWrong = 0;
  let totalUnattempted = 0;
  let totalTimeSec = 0;

  const bySubject: Record<
    string,
    { subject: string; total: number; attempted: number; correct: number; wrong: number; timeSec: number; marks: number }
  > = {
    Physics: { subject: "Physics", total: 0, attempted: 0, correct: 0, wrong: 0, timeSec: 0, marks: 0 },
    Chemistry: { subject: "Chemistry", total: 0, attempted: 0, correct: 0, wrong: 0, timeSec: 0, marks: 0 },
    Mathematics: { subject: "Mathematics", total: 0, attempted: 0, correct: 0, wrong: 0, timeSec: 0, marks: 0 },
  };

  const byDifficulty: Record<
    string,
    { difficulty: string; total: number; attempted: number; correct: number; wrong: number }
  > = {
    Easy: { difficulty: "Easy", total: 0, attempted: 0, correct: 0, wrong: 0 },
    Medium: { difficulty: "Medium", total: 0, attempted: 0, correct: 0, wrong: 0 },
    Hard: { difficulty: "Hard", total: 0, attempted: 0, correct: 0, wrong: 0 },
  };

  const chapterMap = new Map<
    string,
    { subject: string; chapter: string; total: number; attempted: number; correct: number; wrong: number }
  >();

  for (const a of attempts) {
    const isAttempted = a.user_answer !== null && a.user_answer.trim() !== "";
    totalTimeSec += Number(a.time_spent_sec);

    const sEntry = bySubject[a.subject];
    if (sEntry) {
      sEntry.total++;
      sEntry.timeSec += Number(a.time_spent_sec);
      sEntry.marks += Number(a.marks_awarded);
      if (isAttempted) {
        sEntry.attempted++;
        if (a.is_correct === 1) sEntry.correct++;
        else sEntry.wrong++;
      }
    }

    const dEntry = byDifficulty[a.difficulty];
    if (dEntry) {
      dEntry.total++;
      if (isAttempted) {
        dEntry.attempted++;
        if (a.is_correct === 1) dEntry.correct++;
        else dEntry.wrong++;
      }
    }

    const chapKey = `${a.subject}::${a.chapter}`;
    let cEntry = chapterMap.get(chapKey);
    if (!cEntry) {
      cEntry = { subject: a.subject, chapter: a.chapter, total: 0, attempted: 0, correct: 0, wrong: 0 };
      chapterMap.set(chapKey, cEntry);
    }
    cEntry.total++;
    if (isAttempted) {
      cEntry.attempted++;
      if (a.is_correct === 1) cEntry.correct++;
      else cEntry.wrong++;
    }

    if (isAttempted) {
      totalSolved++;
      if (a.is_correct === 1) totalCorrect++;
      else totalWrong++;
    } else {
      totalUnattempted++;
    }
  }

  const filteredSessions = completedSessions.filter((s) => {
    if (subject !== "All" && !s.subjects_json.includes(`"${subject}"`)) return false;
    if (difficulty !== "All" && !s.difficulties_json.includes(`"${difficulty}"`)) return false;
    return true;
  });

  const overallAccuracy =
    totalSolved > 0 ? Number(((totalCorrect / totalSolved) * 100).toFixed(1)) : 0;

  const avgScorePercent =
    filteredSessions.length > 0
      ? Number(
          (
            filteredSessions.reduce(
              (acc, s) => acc + (s.max_score > 0 ? (s.score / s.max_score) * 100 : 0),
              0
            ) / filteredSessions.length
          ).toFixed(1)
        )
      : 0;

  const trend = filteredSessions.slice(-15).map((s) => ({
    id: s.id,
    title: s.title,
    mode: s.mode,
    score: s.score,
    maxScore: s.max_score,
    scorePercent: s.max_score > 0 ? Number(((s.score / s.max_score) * 100).toFixed(1)) : 0,
    accuracy: s.accuracy,
    date: s.completed_at ?? s.started_at,
  }));

  const chapterBreakdown = Array.from(chapterMap.values())
    .map((c) => ({
      ...c,
      accuracy: c.attempted > 0 ? Number(((c.correct / c.attempted) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return NextResponse.json({
    overview: {
      totalSessions: filteredSessions.length,
      practiceSessions: filteredSessions.filter((s) => s.mode === "PRACTICE").length,
      mockSessions: filteredSessions.filter((s) => s.mode === "MOCK").length,
      totalQuestionsSeen: attempts.length,
      totalSolved,
      totalCorrect,
      totalWrong,
      totalUnattempted,
      overallAccuracy,
      avgScorePercent,
      totalTimeSec,
    },
    bySubject: Object.values(bySubject).map((s) => ({
      ...s,
      accuracy: s.attempted > 0 ? Number(((s.correct / s.attempted) * 100).toFixed(1)) : 0,
      avgTimeSec: s.total > 0 ? Math.round(s.timeSec / s.total) : 0,
    })),
    byDifficulty: Object.values(byDifficulty).map((d) => ({
      ...d,
      accuracy: d.attempted > 0 ? Number(((d.correct / d.attempted) * 100).toFixed(1)) : 0,
    })),
    chapterBreakdown,
    trend,
  });
}
