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
  Star,
  Clock,
  Atom,
  FlaskConical,
  Sigma,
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
        {/* Signature Dribbble-inspired Framed Hero Card */}
        <div className="gradient-frame-brand p-2 sm:p-3 rounded-[36px] shadow-[0_24px_60px_-15px_rgba(110,69,255,0.28)]">
          <div className="soft-blush-card rounded-[28px] overflow-hidden border border-white/80">
            <div className="p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Hero Copy */}
              <div className="lg:col-span-6 space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.035em] leading-[1.05] text-[#14141F]">
                  <span className="gradient-text-brand">Smart analysis</span>
                  <br />
                  for JEE Main
                  <br />
                  mastery
                </h1>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-md">
                  Customize subjects, chapters, difficulty, question count, and timer — with
                  zero-repeat mock tests, instant KaTeX solutions, and deep analytics.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/mock-test"
                    className="gradient-btn-brand text-white px-6 py-3.5 rounded-2xl font-semibold text-sm inline-flex items-center gap-2.5 transition-all"
                  >
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    Start Mock Test
                  </Link>
                  <Link
                    href="/practice"
                    className="bg-white/90 hover:bg-white border border-slate-200/90 text-[#14141F] px-6 py-3.5 rounded-2xl font-semibold text-sm shadow-sm transition-all"
                  >
                    Custom Practice
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 pt-1">
                  <span>• {qCount}+ Solved Questions</span>
                  <span>• Zero-Repeat Mocks</span>
                  <span>• {pCount} Official PYQs</span>
                </div>
              </div>

              {/* Right Interactive Visual Mockup (Matching Dark OLED Card + Floating Glass Cards) */}
              <div className="lg:col-span-6 relative py-4 flex justify-center">
                <div className="relative w-full max-w-md">
                  {/* Top-right floating rating/archive pill */}
                  <div className="hidden sm:flex items-center gap-2 bg-white rounded-2xl px-3.5 py-2 shadow-lg border border-slate-100 absolute -top-4 right-2 z-20">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6E45FF] to-[#FF8259] text-white flex items-center justify-center text-[11px] font-bold">
                      J
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#14141F]">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span>{pCount} PYQs</span>
                      </div>
                      <div className="text-[10px] text-slate-500">2002–2025 Papers</div>
                    </div>
                  </div>

                  {/* Floating Subject Pill - Top Left */}
                  <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur rounded-2xl p-2.5 shadow-xl border border-white absolute top-6 -left-6 z-20">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#6E45FF] flex items-center justify-center">
                      <Atom className="w-5 h-5" />
                    </div>
                    <div className="pr-2">
                      <div className="text-xs font-bold text-[#14141F]">Physics</div>
                      <div className="text-[10px] text-slate-500">Electrostatics · Optics</div>
                    </div>
                  </div>

                  {/* Floating Subject Pill - Bottom Left */}
                  <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur rounded-2xl p-2.5 shadow-xl border border-white absolute bottom-10 -left-4 z-20">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF7F54] flex items-center justify-center">
                      <FlaskConical className="w-5 h-5" />
                    </div>
                    <div className="pr-2">
                      <div className="text-xs font-bold text-[#14141F]">Chemistry</div>
                      <div className="text-[10px] text-slate-500">GOC · Kinetics · d-Block</div>
                    </div>
                  </div>

                  {/* Floating Subject Pill - Right */}
                  <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur rounded-2xl p-2.5 shadow-xl border border-white absolute bottom-20 -right-5 z-20">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#B456CC] flex items-center justify-center">
                      <Sigma className="w-5 h-5" />
                    </div>
                    <div className="pr-2">
                      <div className="text-xs font-bold text-[#14141F]">Mathematics</div>
                      <div className="text-[10px] text-slate-500">Calculus · Matrices</div>
                    </div>
                  </div>

                  {/* Center Dark OLED Device Mockup */}
                  <div className="mx-auto w-[290px] sm:w-[310px] rounded-[30px] bg-[#0B0C10] text-white p-4 shadow-[0_28px_60px_-15px_rgba(11,12,16,0.55)] border border-slate-800 relative z-10">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                      <span className="font-semibold text-white">JEE Mock CBT #1</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-rose-300">
                        Live
                      </span>
                    </div>

                    {/* Signal / Progress Wave Bars */}
                    <div className="rounded-2xl bg-[#14161D] border border-slate-800/80 p-3.5 mb-3">
                      <div className="flex items-end justify-between h-14 gap-1 px-1">
                        {[38, 65, 52, 88, 70, 95, 60, 82, 92, 48, 76, 85, 64, 90].map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h}%` }}
                            className={`w-1.5 rounded-full ${
                              i % 3 === 0
                                ? "bg-[#6E45FF]"
                                : i % 3 === 1
                                ? "bg-[#FF8259]"
                                : "bg-slate-600"
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 font-mono text-white">
                          <Clock className="w-3 h-3 text-[#FF8259]" /> 02:45:19
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-300 font-medium">
                          <Sparkles className="w-3 h-3" /> Analysing...
                        </span>
                      </div>
                    </div>

                    {/* Overlapping White Solution Insight Card */}
                    <div className="bg-white text-[#14141F] rounded-2xl p-3.5 shadow-lg space-y-2 mb-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#14141F]">Q14 · Gauss Law</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                          +4 Marks
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-snug font-medium">
                        Flux through one face of the cube = q / 6ε₀. Step-by-step KaTeX solution
                        unlocked.
                      </p>
                    </div>

                    {/* Bottom Mini Transcript / Stats */}
                    <div className="space-y-1.5 px-1 text-[11px] text-slate-400">
                      <div className="flex justify-between">
                        <span>Accuracy</span>
                        <span className="text-white font-semibold">{overallAccuracy}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Solved Questions</span>
                        <span className="text-emerald-400 font-semibold">{totalAttempted} Q</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom White Strip inside Hero Card (Matches Screenshot Footer Bar) */}
            <div className="bg-white/95 border-t border-rose-100/80 px-6 sm:px-10 py-5 space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-[#14141F]">
                  {completedCount} Sessions Completed · {totalAttempted} Questions Solved ·{" "}
                  {overallAccuracy}% Accuracy · {Math.round(totalTime / 60)}m Logged
                </span>
                <Link
                  href="/reports"
                  className="text-[#D45B5B] hover:underline font-semibold inline-flex items-center gap-1 ml-1"
                >
                  View Full Analytics <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <Link
                  href="/practice"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <BookOpenCheck className="w-4 h-4 text-[#6E45FF]" />
                  Practice Studio
                </Link>
                <Link
                  href="/mock-test"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <Timer className="w-4 h-4 text-[#FF8259]" />
                  NTA Mock CBT
                </Link>
                <Link
                  href="/reports"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <BarChart3 className="w-4 h-4 text-[#B456CC]" />
                  Deep Reports
                </Link>
                <Link
                  href="/archive"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl hover:bg-rose-50/70 transition-colors text-[#14141F] font-bold text-sm"
                >
                  <FileArchive className="w-4 h-4 text-amber-600" />
                  173 PYQ PDFs
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/90 backdrop-blur rounded-3xl border border-white shadow-[0_10px_35px_rgb(20,20,31,0.04)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#14141F] text-base">Recent Practice & Mock Records</h2>
            <Link href="/reports" className="text-xs font-semibold text-[#6E45FF] hover:underline">
              Open Full Report Filter &rarr;
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500">
              No sessions recorded yet. Start a Custom Practice or Mock Test above!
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
                    <div className="text-xs text-slate-500 mt-1">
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
