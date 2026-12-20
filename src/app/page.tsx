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
  Sparkles,
  CheckCircle2,
  Clock,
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
     LIMIT 5`,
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
      <div className="space-y-10">
        {/* Clean, Spacious Framed Hero Card */}
        <div className="gradient-frame-brand p-2 sm:p-2.5 rounded-[36px] shadow-[0_24px_60px_-18px_rgba(110,69,255,0.25)]">
          <div className="soft-blush-card rounded-[28px] overflow-hidden border border-white/80">
            <div className="px-8 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Hero Copy */}
              <div className="lg:col-span-7 space-y-7">
                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#14141F]">
                  <span className="gradient-text-brand">Smart analysis</span>
                  <br />
                  for JEE Main
                  <br />
                  mastery
                </h1>

                <p className="text-slate-600 text-base leading-relaxed max-w-lg">
                  Select subjects, units, chapters, difficulty, and timer — practice at your pace
                  or run zero-repeat NTA mock tests with instant KaTeX solutions.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    href="/mock-test"
                    className="gradient-btn-brand text-white px-7 py-3.5 rounded-2xl font-semibold text-sm inline-flex items-center gap-2.5 transition-all"
                  >
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    Start Mock Test
                  </Link>
                  <Link
                    href="/practice"
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-[#14141F] px-7 py-3.5 rounded-2xl font-semibold text-sm shadow-sm transition-all"
                  >
                    Custom Practice
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 pt-1">
                  <span>• {qCount}+ Solved Questions</span>
                  <span>• Unit & Chapter Customizer</span>
                  <span>• {pCount} Official PYQs</span>
                </div>
              </div>

              {/* Right Clean Dark OLED Card (Zero clutter/overlap) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="w-full max-w-[340px] rounded-[30px] bg-[#0B0C10] text-white p-6 shadow-[0_28px_60px_-15px_rgba(11,12,16,0.45)] border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-white">Live CBT Session</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] text-rose-300 font-medium">
                      +4 / -1
                    </span>
                  </div>

                  {/* Clean Progress Wave */}
                  <div className="rounded-2xl bg-[#14161D] border border-slate-800/80 p-4">
                    <div className="flex items-end justify-between h-14 gap-1.5">
                      {[38, 65, 52, 88, 70, 95, 60, 82, 92, 54, 78, 86].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}%` }}
                          className={`flex-1 rounded-full ${
                            i % 3 === 0
                              ? "bg-[#6E45FF]"
                              : i % 3 === 1
                              ? "bg-[#FF8259]"
                              : "bg-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5 font-mono text-white">
                        <Clock className="w-3.5 h-3.5 text-[#FF8259]" /> 02:45:19
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-300 font-medium">
                        <Sparkles className="w-3.5 h-3.5" /> Zero-Repeat
                      </span>
                    </div>
                  </div>

                  {/* Clean Solution Card */}
                  <div className="bg-white text-[#14141F] rounded-2xl p-4 shadow-md space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">Organic · Physical · Math</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                        Solutions Ready
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Unit-wise & chapter-wise practice with instant KaTeX solutions and complete
                      analytics.
                    </p>
                  </div>

                  {/* Clean Bottom Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="rounded-xl bg-[#14161D] px-3.5 py-2.5">
                      <div className="text-slate-400 text-[11px]">Accuracy</div>
                      <div className="text-white font-bold text-sm mt-0.5">{overallAccuracy}%</div>
                    </div>
                    <div className="rounded-xl bg-[#14161D] px-3.5 py-2.5">
                      <div className="text-slate-400 text-[11px]">Solved</div>
                      <div className="text-emerald-400 font-bold text-sm mt-0.5">
                        {totalAttempted} Q
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom White Strip inside Hero Card */}
            <div className="bg-white/95 border-t border-rose-100/80 px-8 sm:px-12 py-6 space-y-5">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-[#14141F]">
                  {completedCount} Sessions · {totalAttempted} Solved · {overallAccuracy}% Accuracy ·{" "}
                  {Math.round(totalTime / 60)}m Logged
                </span>
                <Link
                  href="/reports"
                  className="text-[#D45B5B] hover:underline font-semibold inline-flex items-center gap-1 ml-1"
                >
                  Open Reports <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Link
                  href="/practice"
                  className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <BookOpenCheck className="w-4 h-4 text-[#6E45FF]" />
                  Practice Studio
                </Link>
                <Link
                  href="/mock-test"
                  className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <Timer className="w-4 h-4 text-[#FF8259]" />
                  NTA Mock CBT
                </Link>
                <Link
                  href="/reports"
                  className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <BarChart3 className="w-4 h-4 text-[#B456CC]" />
                  Deep Reports
                </Link>
                <Link
                  href="/archive"
                  className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <FileArchive className="w-4 h-4 text-amber-600" />
                  173 PYQ PDFs
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/95 backdrop-blur rounded-3xl border border-white shadow-[0_10px_35px_rgb(20,20,31,0.04)] p-7 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-[#14141F] text-base">Recent Practice & Mock Records</h2>
            <Link href="/reports" className="text-xs font-semibold text-[#6E45FF] hover:underline">
              Open Full Report Filter &rarr;
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-500">
              No sessions recorded yet. Start a Custom Practice or Mock Test above!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          s.mode === "MOCK"
                            ? "bg-purple-50 text-[#6E45FF]"
                            : "bg-orange-50 text-[#D95B38]"
                        }`}
                      >
                        {s.mode}
                      </span>
                      <span className="font-semibold text-sm text-[#14141F]">{s.title}</span>
                      {s.status === "IN_PROGRESS" ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
                          In Progress
                        </span>
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5">
                      {s.total_questions} Questions · {Math.round(s.time_taken_sec / 60)}m spent ·{" "}
                      {formatDateDisplay(s.started_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {s.status === "COMPLETED" && (
                      <div className="text-right">
                        <div className="text-sm font-bold text-[#14141F]">
                          {s.score}/{s.max_score}
                        </div>
                        <div className="text-xs text-slate-500">{s.accuracy}% acc</div>
                      </div>
                    )}
                    <Link
                      href={`/session/${s.id}`}
                      className="px-4 py-2 rounded-xl bg-[#14141F] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                    >
                      {s.status === "COMPLETED" ? "View Solutions" : "Resume"}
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
