import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { AppShell } from "@/components/AppShell";
import {
  BookOpenCheck,
  Timer,
  BarChart3,
  FileArchive,
  ArrowRight,
  Target,
  CheckCircle2,
  Clock,
  Flame,
} from "lucide-react";

export const dynamic = "force-dynamic";

function formatDateDisplay(raw: string): string {
  const normalized = raw.includes("T") ? raw : raw.replace(" ", "T") + "Z";
  return new Date(normalized).toLocaleDateString();
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const db = await getDb();
  const qCountRow = await db.queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM questions");
  const pCountRow = await db.queryOne<{ c: number | string }>("SELECT COUNT(*) as c FROM pyq_papers");
  const qCount = Number(qCountRow?.c ?? 0);
  const pCount = Number(pCountRow?.c ?? 0);

  const recentSessions = await db.queryAll<{
    id: number;
    mode: string;
    title: string;
    total_questions: number;
    score: number;
    max_score: number;
    accuracy: number;
    status: string;
    time_taken_sec: number;
    started_at: string;
  }>(
    `SELECT id, mode, title, total_questions, score, max_score, accuracy, status, time_taken_sec, started_at
     FROM test_sessions
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 6`,
    [user.id]
  );

  const statsRow = await db.queryOne<{
    completed_count: number | string;
    total_correct: number | string;
    total_wrong: number | string;
    total_time: number | string;
  }>(
    `SELECT
      COUNT(*) as completed_count,
      COALESCE(SUM(correct_count), 0) as total_correct,
      COALESCE(SUM(wrong_count), 0) as total_wrong,
      COALESCE(SUM(time_taken_sec), 0) as total_time
     FROM test_sessions
     WHERE user_id = ? AND status = 'COMPLETED'`,
    [user.id]
  );

  const completedCount = Number(statsRow?.completed_count ?? 0);
  const totalCorrect = Number(statsRow?.total_correct ?? 0);
  const totalWrong = Number(statsRow?.total_wrong ?? 0);
  const totalTime = Number(statsRow?.total_time ?? 0);
  const totalAttempted = totalCorrect + totalWrong;
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  return (
    <AppShell user={user}>
      <div className="space-y-8">
        {/* Welcome Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-medium mb-3">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Target: {user.target_exam}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Welcome back, {user.name}
              </h1>
              <p className="text-indigo-200 text-sm mt-2 max-w-2xl">
                {qCount} curated JEE Main questions with step-by-step KaTeX solutions and {pCount}{" "}
                official JEE Main & AIEEE PYQ papers (2002–2025) ready in your workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/practice"
                className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition-colors"
              >
                <BookOpenCheck className="w-4 h-4" />
                Start Custom Practice
              </Link>
              <Link
                href="/mock-test"
                className="px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 font-semibold text-sm flex items-center gap-2 shadow-sm transition-colors"
              >
                <Timer className="w-4 h-4 text-indigo-600" />
                Take Custom Mock Test
              </Link>
            </div>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
              <span>Completed Sessions</span>
              <CheckCircle2 className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{completedCount}</div>
            <div className="text-xs text-slate-500 mt-1">Practice + Mock Tests</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
              <span>Questions Solved</span>
              <Target className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{totalAttempted}</div>
            <div className="text-xs text-slate-500 mt-1">{totalCorrect} correct</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
              <span>Overall Accuracy</span>
              <BarChart3 className="w-4 h-4 text-violet-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{overallAccuracy}%</div>
            <div className="text-xs text-slate-500 mt-1">Across all attempts</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
              <span>Study Time Logged</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {Math.round(totalTime / 60)}m
            </div>
            <div className="text-xs text-slate-500 mt-1">Saved in database</div>
          </div>
        </div>

        {/* 4 Main Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href="/practice"
            className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-emerald-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BookOpenCheck className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">Practice Section</h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose subjects, chapters, difficulty, question count, and timer. Check answers
              instantly and view step-by-step solutions.
            </p>
          </Link>

          <Link
            href="/mock-test"
            className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-indigo-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Timer className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">Mock Test Section</h2>
            <p className="text-sm text-slate-600 mt-1">
              Full NTA CBT simulator with custom parameters, countdown timer, review palette,
              +4/-1 marking, and post-exam solutions.
            </p>
          </Link>

          <Link
            href="/reports"
            className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-violet-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">Reports & Deep Analytics</h2>
            <p className="text-sm text-slate-600 mt-1">
              Filter every past Practice & Mock record by mode, subject, difficulty, or date. Review
              every answer and detailed solution.
            </p>
          </Link>

          <Link
            href="/archive"
            className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-amber-400 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileArchive className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg">173 PYQ Papers & Question Bank</h2>
            <p className="text-sm text-slate-600 mt-1">
              Browse all 173 JEE Main & AIEEE PDFs (2002–2025) from the GitHub Gist, Physics/Chem
              notes, or add custom questions.
            </p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900">Recent Sessions</h2>
            <Link href="/reports" className="text-xs font-semibold text-indigo-600 hover:underline">
              View All Reports &rarr;
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500">
              No sessions yet. Start a Practice session or Mock Test to record your progress!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          s.mode === "MOCK"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {s.mode}
                      </span>
                      <span className="font-semibold text-sm text-slate-900">{s.title}</span>
                      {s.status === "IN_PROGRESS" && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700">
                          In Progress
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {s.total_questions} Questions · {Math.round(s.time_taken_sec / 60)}m spent ·{" "}
                      {formatDateDisplay(s.started_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {s.status === "COMPLETED" && (
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">
                          {s.score}/{s.max_score}
                        </div>
                        <div className="text-xs text-slate-500">{s.accuracy}% acc</div>
                      </div>
                    )}
                    <Link
                      href={`/session/${s.id}`}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      {s.status === "COMPLETED" ? "Review Solutions" : "Resume"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
