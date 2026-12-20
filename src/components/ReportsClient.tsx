"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  Filter,
  Search,
  Trash2,
  Eye,
  TrendingUp,
  Target,
  Clock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import type { TestSession } from "@/types";

interface AnalyticsData {
  overview: {
    totalSessions: number;
    practiceSessions: number;
    mockSessions: number;
    totalQuestionsSeen: number;
    totalSolved: number;
    totalCorrect: number;
    totalWrong: number;
    totalUnattempted: number;
    overallAccuracy: number;
    avgScorePercent: number;
    totalTimeSec: number;
  };
  bySubject: Array<{
    subject: string;
    total: number;
    attempted: number;
    correct: number;
    wrong: number;
    marks: number;
    accuracy: number;
    avgTimeSec: number;
  }>;
  byDifficulty: Array<{
    difficulty: string;
    total: number;
    attempted: number;
    correct: number;
    wrong: number;
    accuracy: number;
  }>;
  chapterBreakdown: Array<{
    subject: string;
    chapter: string;
    total: number;
    attempted: number;
    correct: number;
    wrong: number;
    accuracy: number;
  }>;
  trend: Array<{
    id: number;
    title: string;
    mode: string;
    score: number;
    maxScore: number;
    scorePercent: number;
    accuracy: number;
    date: string;
  }>;
}

export function ReportsClient() {
  const [mode, setMode] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [subject, setSubject] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [days, setDays] = useState("0");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const aParams = new URLSearchParams({ mode, subject, difficulty, days });
    const sParams = new URLSearchParams({ mode, status, subject, difficulty });
    if (search.trim()) sParams.set("search", search.trim());
    if (fromDate) sParams.set("from", fromDate);
    if (toDate) sParams.set("to", toDate);

    try {
      const [aRes, sRes] = await Promise.all([
        fetch(`/api/reports/analytics?${aParams.toString()}`),
        fetch(`/api/sessions?${sParams.toString()}`),
      ]);
      const aData = await aRes.json();
      const sData = await sRes.json();
      setAnalytics(aData);
      setSessions(sData.sessions ?? []);
    } finally {
      setLoading(false);
    }
  }, [mode, status, subject, difficulty, days, search, fromDate, toDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleDelete(id: number) {
    if (!confirm("Delete this session record permanently?")) return;
    const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  }

  const ov = analytics?.overview;
  const trend = analytics?.trend ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="gradient-frame-brand p-1.5 rounded-[28px] shadow-md">
        <div className="soft-blush-card rounded-[22px] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#14141F] text-white flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5 text-[#FF8659]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#14141F]">
                  <span className="gradient-text-brand">Reports</span> & Performance Analytics
                </h1>
                <p className="text-slate-600 text-sm mt-1">
                  Filter all past Practice & Mock Test records, inspect subject/chapter/difficulty
                  breakdowns, and review every question with step-by-step solutions.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href="/practice"
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#14141F]"
              >
                + Practice
              </Link>
              <Link
                href="/mock-test"
                className="gradient-btn-brand px-4 py-2 rounded-xl text-white text-xs font-semibold"
              >
                + Mock Test
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Filter className="w-4 h-4 text-indigo-600" />
            Filter Records & Analytics
          </div>
          <button
            type="button"
            onClick={() => {
              setMode("ALL");
              setStatus("ALL");
              setSubject("All");
              setDifficulty("All");
              setDays("0");
              setSearch("");
              setFromDate("");
              setToDate("");
            }}
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">All (Practice + Mock)</option>
              <option value="PRACTICE">Practice Only</option>
              <option value="MOCK">Mock Tests Only</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="IN_PROGRESS">In Progress</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Window</label>
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="0">All Time</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Search</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Overview */}
      {ov && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
              <span>Completed Records</span>
              <Layers className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{ov.totalSessions}</div>
            <div className="text-xs text-slate-500 mt-1">
              {ov.practiceSessions} Practice · {ov.mockSessions} Mock
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
              <span>Overall Accuracy</span>
              <Target className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{ov.overallAccuracy}%</div>
            <div className="text-xs text-slate-500 mt-1">
              {ov.totalCorrect} right / {ov.totalWrong} wrong
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
              <span>Avg Score %</span>
              <TrendingUp className="w-4 h-4 text-violet-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{ov.avgScorePercent}%</div>
            <div className="text-xs text-slate-500 mt-1">
              {ov.totalSolved} attempted of {ov.totalQuestionsSeen}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
              <span>Total Study Time</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {Math.round(ov.totalTimeSec / 60)}m
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {ov.totalSolved > 0
                ? `${Math.round(ov.totalTimeSec / ov.totalSolved)}s avg/question`
                : "No attempts yet"}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Grid: Trend + Subject + Difficulty */}
      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Trend Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-900 text-sm mb-3">
              Score % Trend (Recent Sessions)
            </h2>
            {trend.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                Complete a test or practice to see your score trend
              </div>
            ) : (
              <div className="space-y-3">
                <div className="h-40 flex items-end gap-2 pt-4 pb-1 border-b border-slate-200">
                  {trend.map((t) => {
                    const heightPct = Math.max(8, Math.min(100, Math.max(0, t.scorePercent)));
                    return (
                      <div
                        key={t.id}
                        className="flex-1 flex flex-col items-center justify-end h-full group relative"
                      >
                        <div className="text-[10px] font-bold text-slate-600 mb-1">
                          {Math.round(t.scorePercent)}%
                        </div>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full max-w-[32px] rounded-t-lg transition-all ${
                            t.mode === "MOCK" ? "bg-indigo-500" : "bg-emerald-500"
                          }`}
                          title={`${t.title}: ${t.score}/${t.maxScore} (${t.accuracy}% acc)`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> Practice
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block" /> Mock Test
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Subject Mastery */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm">Subject-Wise Accuracy</h2>
            <div className="space-y-3.5">
              {analytics.bySubject.map((s) => (
                <div key={s.subject} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">{s.subject}</span>
                    <span className="text-slate-600">
                      {s.correct}/{s.attempted} ({s.accuracy}%) · {s.avgTimeSec}s/Q
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${s.accuracy}%` }}
                      className={`h-full rounded-full ${
                        s.subject === "Physics"
                          ? "bg-indigo-500"
                          : s.subject === "Chemistry"
                          ? "bg-emerald-500"
                          : "bg-violet-500"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm">Difficulty Breakdown</h2>
            <div className="space-y-3.5">
              {analytics.byDifficulty.map((d) => (
                <div key={d.difficulty} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">{d.difficulty}</span>
                    <span className="text-slate-600">
                      {d.correct}/{d.attempted} ({d.accuracy}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${d.accuracy}%` }}
                      className={`h-full rounded-full ${
                        d.difficulty === "Easy"
                          ? "bg-emerald-500"
                          : d.difficulty === "Medium"
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Chapter-wise Performance Table */}
      {analytics && analytics.chapterBreakdown.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm overflow-x-auto">
          <h2 className="font-bold text-slate-900 text-sm mb-3">
            Chapter-Wise Strength & Weakness Analysis
          </h2>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2 pr-4">Subject</th>
                <th className="py-2 pr-4">Chapter</th>
                <th className="py-2 px-3">Seen</th>
                <th className="py-2 px-3">Attempted</th>
                <th className="py-2 px-3 text-emerald-700">Correct</th>
                <th className="py-2 px-3 text-red-600">Wrong</th>
                <th className="py-2 pl-3">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.chapterBreakdown.map((c) => (
                <tr key={`${c.subject}-${c.chapter}`}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-700">{c.subject}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">{c.chapter}</td>
                  <td className="py-2.5 px-3">{c.total}</td>
                  <td className="py-2.5 px-3">{c.attempted}</td>
                  <td className="py-2.5 px-3 font-semibold text-emerald-700">{c.correct}</td>
                  <td className="py-2.5 px-3 font-semibold text-red-600">{c.wrong}</td>
                  <td className="py-2.5 pl-3">
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        c.accuracy >= 70
                          ? "bg-emerald-50 text-emerald-700"
                          : c.accuracy >= 40
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {c.accuracy}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Recorded Sessions List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-900 text-sm">
            All Recorded Sessions ({sessions.length})
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200"
              title="From date"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200"
              title="To date"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading records...</div>
        ) : sessions.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No matching sessions found. Start a Practice session or Mock Test!
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-3">Mode</th>
                <th className="py-2.5 pr-4">Title</th>
                <th className="py-2.5 px-3">Subjects</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Accuracy</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        s.mode === "MOCK"
                          ? "bg-indigo-50 text-indigo-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {s.mode}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{s.title}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(s.started_at.includes("T") ? s.started_at : s.started_at.replace(" ", "T") + "Z").toLocaleString()}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">{s.subjects.join(", ")}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {s.status === "COMPLETED" ? `${s.score}/${s.max_score}` : "—"}
                  </td>
                  <td className="py-3 px-3 text-xs font-semibold">
                    {s.status === "COMPLETED" ? `${s.accuracy}%` : "—"}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    {Math.round(s.time_taken_sec / 60)}m {s.time_taken_sec % 60}s
                  </td>
                  <td className="py-3 px-3">
                    {s.status === "COMPLETED" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-semibold">
                        In Progress
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/session/${s.id}`}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {s.status === "COMPLETED" ? "Solutions" : "Resume"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
