"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import type { PyqPaper, Subject } from "@/types";

type PatternPreset = "2025_75" | "LEGACY_90" | "CUSTOM";
type QKind = "MCQ" | "NUMERICAL";

interface QuestionResponseState {
  answer: string;
  marked: boolean;
  visited: boolean;
  kindOverride?: QKind;
}

const OPTION_BUTTONS = [
  { value: "A", label: "A", alt: "1" },
  { value: "B", label: "B", alt: "2" },
  { value: "C", label: "C", alt: "3" },
  { value: "D", label: "D", alt: "4" },
];

function getDefaultPattern(year: number): PatternPreset {
  if (year >= 2025) return "2025_75";
  return "LEGACY_90";
}

function getDefaultKind(qNum: number, pattern: PatternPreset, year: number): QKind {
  if (year < 2020 || pattern === "CUSTOM") return "MCQ";
  if (pattern === "2025_75") {
    const pos = ((qNum - 1) % 25) + 1;
    return pos > 20 ? "NUMERICAL" : "MCQ";
  }
  const pos = ((qNum - 1) % 30) + 1;
  return pos > 20 ? "NUMERICAL" : "MCQ";
}

function getSubjectForQuestion(qNum: number, total: number): Subject {
  const third = Math.max(1, Math.ceil(total / 3));
  if (qNum <= third) return "Physics";
  if (qNum <= third * 2) return "Chemistry";
  return "Mathematics";
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function normalizeAnswerValue(raw: string): string {
  const trimmed = raw.trim().toUpperCase();
  if (trimmed === "1") return "A";
  if (trimmed === "2") return "B";
  if (trimmed === "3") return "C";
  if (trimmed === "4") return "D";
  return trimmed;
}

/** Parse pasted answer keys like `1. (2) 2. (B) 3. 42` or `1:A 2:C` into a map. */
function parseBulkAnswerKeys(rawText: string): Record<number, string> {
  const result: Record<number, string> = {};
  const regex = /(?:^|[\s,;])(?:Q\s*)?(\d{1,3})\s*(?:\.|:|-|\)|\]|\s)\s*\(?\s*([A-D]|[1-4]|-?\d+(?:\.\d+)?)\s*\)?/gim;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(rawText)) !== null) {
    const qNum = Number(match[1]);
    const val = match[2].trim().toUpperCase();
    if (qNum >= 1 && qNum <= 150) {
      if (val === "1" || val === "A") result[qNum] = "A";
      else if (val === "2" || val === "B") result[qNum] = "B";
      else if (val === "3" || val === "C") result[qNum] = "C";
      else if (val === "4" || val === "D") result[qNum] = "D";
      else result[qNum] = val;
    }
  }
  return result;
}

export function PaperOmsWorkspace({ paper }: { paper: PyqPaper }) {
  const storageKey = `jee_pdf_omr_v1_${paper.id}`;
  const defaultPreset = getDefaultPattern(paper.year);

  const [pattern, setPattern] = useState<PatternPreset>(defaultPreset);
  const [customTotal, setCustomTotal] = useState(defaultPreset === "2025_75" ? 75 : 90);
  const [customTotalInput, setCustomTotalInput] = useState(
    String(defaultPreset === "2025_75" ? 75 : 90)
  );
  const [timeLimitMins, setTimeLimitMins] = useState(180);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [currentQ, setCurrentQ] = useState(1);
  const [subjectFilter, setSubjectFilter] = useState<"ALL" | Subject>("ALL");
  const [layoutMode, setLayoutMode] = useState<"SPLIT" | "PDF" | "OMR">("SPLIT");
  const [iframeVersion, setIframeVersion] = useState(0);

  const [responses, setResponses] = useState<Record<number, QuestionResponseState>>({});

  // Key verification / scoring state
  const [gradingOpen, setGradingOpen] = useState(false);
  const [officialKeys, setOfficialKeys] = useState<Record<number, string>>({});
  const [manualGrades, setManualGrades] = useState<Record<number, "correct" | "wrong">>({});
  const [bulkKeyText, setBulkKeyText] = useState("");
  const [showAllInGrader, setShowAllInGrader] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [savedSessionId, setSavedSessionId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const totalQuestions =
    pattern === "2025_75" ? 75 : pattern === "LEGACY_90" ? 90 : Math.min(150, Math.max(1, customTotal));

  // Hydrate saved OMR progress from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.responses) setResponses(parsed.responses);
        if (typeof parsed.elapsedSec === "number") setElapsedSec(parsed.elapsedSec);
        if (parsed.pattern) setPattern(parsed.pattern);
        if (typeof parsed.customTotal === "number") {
          setCustomTotal(parsed.customTotal);
          setCustomTotalInput(String(parsed.customTotal));
        }
        if (parsed.officialKeys) setOfficialKeys(parsed.officialKeys);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ responses, elapsedSec, pattern, customTotal, officialKeys })
      );
    } catch {
      // Ignore quota errors
    }
  }, [storageKey, responses, elapsedSec, pattern, customTotal, officialKeys]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning || gradingOpen || savedSessionId !== null) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, gradingOpen, savedSessionId]);

  const currentResp = responses[currentQ] ?? { answer: "", marked: false, visited: true };
  const currentKind =
    currentResp.kindOverride ?? getDefaultKind(currentQ, pattern, paper.year);

  function updateResponse(qNum: number, patch: Partial<QuestionResponseState>) {
    setResponses((prev) => {
      const existing = prev[qNum] ?? { answer: "", marked: false, visited: true };
      return {
        ...prev,
        [qNum]: { ...existing, visited: true, ...patch },
      };
    });
  }

  function handleOptionClick(val: string) {
    const nextVal = currentResp.answer === val ? "" : val;
    updateResponse(currentQ, { answer: nextVal });
  }

  function handleSelectQ(qNum: number) {
    updateResponse(qNum, { visited: true });
    setCurrentQ(qNum);
  }

  function handleClearAll() {
    setResponses({});
    setOfficialKeys({});
    setManualGrades({});
    setElapsedSec(0);
    setSavedSessionId(null);
    setGradingOpen(false);
    setCurrentQ(1);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  }

  const questionNumbers = useMemo(() => {
    const all = Array.from({ length: totalQuestions }, (_, idx) => idx + 1);
    if (subjectFilter === "ALL" || pattern === "CUSTOM") return all;
    return all.filter((n) => getSubjectForQuestion(n, totalQuestions) === subjectFilter);
  }, [totalQuestions, subjectFilter, pattern]);

  const stats = useMemo(() => {
    let answered = 0;
    let marked = 0;
    for (let i = 1; i <= totalQuestions; i++) {
      const r = responses[i];
      if (r?.answer?.trim()) answered++;
      if (r?.marked) marked++;
    }
    return { answered, marked, unattempted: totalQuestions - answered };
  }, [responses, totalQuestions]);

  // Compute live score using either parsed/typed officialKeys OR quick manual Correct/Wrong clicks
  const gradingStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let ungradedAttempted = 0;
    let unattempted = 0;

    for (let i = 1; i <= totalQuestions; i++) {
      const userAns = (responses[i]?.answer ?? "").trim();
      if (!userAns) {
        unattempted++;
        continue;
      }

      const key = (officialKeys[i] ?? "").trim();
      if (key) {
        const kind = responses[i]?.kindOverride ?? getDefaultKind(i, pattern, paper.year);
        if (kind === "NUMERICAL") {
          const uNum = Number(userAns);
          const kNum = Number(key);
          if (!Number.isNaN(uNum) && !Number.isNaN(kNum) && Math.abs(uNum - kNum) < 0.01) {
            correct++;
          } else {
            wrong++;
          }
        } else {
          if (normalizeAnswerValue(userAns) === normalizeAnswerValue(key)) {
            correct++;
          } else {
            wrong++;
          }
        }
      } else if (manualGrades[i] === "correct") {
        correct++;
      } else if (manualGrades[i] === "wrong") {
        wrong++;
      } else {
        ungradedAttempted++;
      }
    }

    const score = correct * 4 - wrong * 1;
    const maxScore = totalQuestions * 4;
    const checkedTotal = correct + wrong;
    const accuracy = checkedTotal > 0 ? Number(((correct / checkedTotal) * 100).toFixed(1)) : 0;

    return { correct, wrong, ungradedAttempted, unattempted, score, maxScore, accuracy };
  }, [responses, officialKeys, manualGrades, totalQuestions, pattern, paper.year]);

  function applyBulkKeys() {
    const parsed = parseBulkAnswerKeys(bulkKeyText);
    const count = Object.keys(parsed).length;
    if (count > 0) {
      setOfficialKeys((prev) => ({ ...prev, ...parsed }));
      setSaveError(null);
    } else {
      setSaveError("Could not detect keys. Use format like: 1. (2) 2. (B) 3: 45");
    }
  }

  async function saveOmrToReports() {
    setSavingResult(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/pyq-papers/${paper.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `PDF OMR: ${paper.title}`,
          subjects: ["Physics", "Chemistry", "Mathematics"],
          totalQuestions,
          timeLimitMinutes: timeLimitMins,
          timeTakenSec: elapsedSec,
          positiveMarks: 4,
          negativeMarks: 1,
          correctCount: gradingStats.correct,
          wrongCount: gradingStats.wrong,
          unattemptedCount: gradingStats.unattempted + gradingStats.ungradedAttempted,
          score: gradingStats.score,
          maxScore: gradingStats.maxScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Failed to save OMR attempt");
      } else {
        setSavedSessionId(data.sessionId);
      }
    } catch {
      setSaveError("Network error while saving OMR score");
    } finally {
      setSavingResult(false);
    }
  }

  const remainingSec = Math.max(0, timeLimitMins * 60 - elapsedSec);
  const drivePreviewUrl = `https://drive.google.com/file/d/${paper.drive_file_id}/preview`;

  const questionsToGrade = useMemo(() => {
    const all = Array.from({ length: totalQuestions }, (_, idx) => idx + 1);
    if (showAllInGrader) return all;
    return all.filter((n) => Boolean(responses[n]?.answer?.trim()));
  }, [totalQuestions, showAllInGrader, responses]);

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/archive"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700"
            title="Back to 173 PYQ Papers"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                {paper.exam_name} · {paper.year}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Zero-Limit Split CBT OMR
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate mt-0.5">
              {paper.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Timer pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{timeLimitMins > 0 ? formatClock(remainingSec) : formatClock(elapsedSec)}</span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="p-1 rounded hover:bg-slate-700"
              title={timerRunning ? "Pause timer" : "Resume timer"}
            >
              {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
          </div>

          {/* Layout switcher */}
          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs font-semibold">
            {(["SPLIT", "PDF", "OMR"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLayoutMode(m)}
                className={`px-2.5 py-1 rounded-lg ${
                  layoutMode === m ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600"
                }`}
              >
                {m === "SPLIT" ? "Split View" : m === "PDF" ? "PDF Focus" : "OMR Focus"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setGradingOpen((v) => !v)}
            className="gradient-btn-brand px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Trophy className="w-3.5 h-3.5" />
            {gradingOpen ? "Back to OMR" : `Finish & Score (${stats.answered}/${totalQuestions})`}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div
        className={`grid gap-4 ${
          layoutMode === "SPLIT" ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1"
        }`}
      >
        {/* LEFT: REAL GOOGLE DRIVE SHIFT PDF */}
        {layoutMode !== "OMR" && (
          <div
            className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col ${
              layoutMode === "SPLIT" ? "lg:col-span-7" : ""
            }`}
          >
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-slate-600 font-medium">
                Original Shift Paper · Tip: Official Answer Key is on the last page of this PDF.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIframeVersion((v) => v + 1)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reload
                </button>
                <a
                  href={paper.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold inline-flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" /> Full Tab <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <iframe
              key={`${paper.id}-${iframeVersion}`}
              src={drivePreviewUrl}
              title={paper.title}
              className="w-full h-[65vh] lg:h-[calc(100vh-14rem)] bg-slate-100"
              allow="autoplay"
            />
          </div>
        )}

        {/* RIGHT: INTERACTIVE OMR SHEET OR ANSWER KEY GRADER */}
        {layoutMode !== "PDF" && (
          <div
            className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col gap-4 ${
              layoutMode === "SPLIT" ? "lg:col-span-5" : ""
            }`}
          >
            {!gradingOpen ? (
              <>
                {/* Pattern & Customizer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={pattern}
                      onChange={(e) => setPattern(e.target.value as PatternPreset)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold bg-white"
                    >
                      <option value="2025_75">75 Qs (2025 Pattern)</option>
                      <option value="LEGACY_90">90 Qs (Standard PCM)</option>
                      <option value="CUSTOM">Custom Q Count</option>
                    </select>
                    {pattern === "CUSTOM" && (
                      <input
                        type="text"
                        inputMode="numeric"
                        value={customTotalInput}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^0-9]/g, "");
                          setCustomTotalInput(raw);
                          if (raw !== "") {
                            setCustomTotal(Math.min(150, Math.max(1, Number(raw))));
                          }
                        }}
                        onBlur={() => {
                          const parsed =
                            customTotalInput === ""
                              ? customTotal
                              : Math.min(150, Math.max(1, Number(customTotalInput) || 30));
                          setCustomTotal(parsed);
                          setCustomTotalInput(String(parsed));
                        }}
                        className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 font-semibold"
                        title="Total Questions"
                      />
                    )}
                    <select
                      value={timeLimitMins}
                      onChange={(e) => setTimeLimitMins(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold bg-white"
                    >
                      <option value={180}>180 min</option>
                      <option value={120}>120 min</option>
                      <option value={60}>60 min</option>
                      <option value={0}>Untimed</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Reset OMR
                  </button>
                </div>

                {/* Subject Filter Tabs */}
                {pattern !== "CUSTOM" && (
                  <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                    {(["ALL", "Physics", "Chemistry", "Mathematics"] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          setSubjectFilter(sub);
                          if (sub !== "ALL") {
                            const firstForSub = Array.from(
                              { length: totalQuestions },
                              (_, idx) => idx + 1
                            ).find((n) => getSubjectForQuestion(n, totalQuestions) === sub);
                            if (firstForSub) setCurrentQ(firstForSub);
                          }
                        }}
                        className={`py-1.5 rounded-lg transition-colors ${
                          subjectFilter === sub
                            ? "bg-white text-indigo-600 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {sub === "ALL" ? "All" : sub === "Mathematics" ? "Maths" : sub}
                      </button>
                    ))}
                  </div>
                )}

                {/* Active Question Controls */}
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-indigo-600 uppercase tracking-wide">
                        {pattern !== "CUSTOM"
                          ? getSubjectForQuestion(currentQ, totalQuestions)
                          : "Paper Question"}
                      </div>
                      <div className="text-xl font-extrabold text-slate-900">
                        Question #{currentQ}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateResponse(currentQ, {
                            kindOverride: currentKind === "MCQ" ? "NUMERICAL" : "MCQ",
                            answer: "",
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Mode: {currentKind === "MCQ" ? "MCQ (A-D)" : "Numerical"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateResponse(currentQ, { marked: !currentResp.marked })
                        }
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                          currentResp.marked
                            ? "bg-amber-500 border-amber-500 text-white"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        <Flag className="w-3 h-3" />
                        {currentResp.marked ? "Marked" : "Review"}
                      </button>
                    </div>
                  </div>

                  {currentKind === "MCQ" ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {OPTION_BUTTONS.map((opt) => {
                        const selected = currentResp.answer === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleOptionClick(opt.value)}
                            className={`py-3 rounded-xl border-2 font-bold text-sm transition-all ${
                              selected
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                                : "bg-white border-slate-200 text-slate-800 hover:border-indigo-300"
                            }`}
                          >
                            {opt.label}{" "}
                            <span
                              className={`text-xs font-medium ${
                                selected ? "text-indigo-100" : "text-slate-400"
                              }`}
                            >
                              ({opt.alt})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Enter Numerical Value (Integer / Decimal)
                      </label>
                      <input
                        type="text"
                        value={currentResp.answer}
                        onChange={(e) => updateResponse(currentQ, { answer: e.target.value })}
                        placeholder="e.g. 42 or 3.14"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateResponse(currentQ, { answer: "" })}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Clear Response
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentQ <= 1}
                        onClick={() => handleSelectQ(Math.max(1, currentQ - 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectQ(currentQ < totalQuestions ? currentQ + 1 : 1)
                        }
                        className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        Save & Next
                      </button>
                    </div>
                  </div>
                </div>

                {/* Question Palette */}
                <div className="space-y-2 flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>OMR Palette</span>
                    <span>
                      Answered: <strong className="text-emerald-600">{stats.answered}</strong> ·
                      Marked: <strong className="text-amber-600">{stats.marked}</strong> · Left:{" "}
                      <strong>{stats.unattempted}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-[290px] overflow-y-auto pr-1">
                    {questionNumbers.map((num) => {
                      const r = responses[num];
                      const hasAns = Boolean(r?.answer?.trim());
                      const isCurrent = num === currentQ;

                      let cls = "bg-slate-100 text-slate-700 border-slate-200";
                      if (hasAns && r?.marked) {
                        cls = "bg-purple-600 text-white border-purple-600";
                      } else if (hasAns) {
                        cls = "bg-emerald-600 text-white border-emerald-600";
                      } else if (r?.marked) {
                        cls = "bg-amber-400 text-slate-900 border-amber-500";
                      }

                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleSelectQ(num)}
                          className={`py-1.5 px-1 rounded-lg border text-xs font-bold transition-all ${cls} ${
                            isCurrent ? "ring-2 ring-slate-900 ring-offset-1" : ""
                          }`}
                        >
                          {num}
                          {hasAns ? `·${r.answer}` : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              /* ANSWER KEY & SCORING VIEW */
              <div className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4">
                  <div className="text-xs font-semibold opacity-90">
                    Live OMR Score (+4 / -1)
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <div className="text-3xl font-extrabold">
                      {gradingStats.score}{" "}
                      <span className="text-sm font-medium opacity-80">
                        / {gradingStats.maxScore}
                      </span>
                    </div>
                    <div className="text-right text-xs">
                      <div>Accuracy: {gradingStats.accuracy}%</div>
                      <div>
                        +{gradingStats.correct} Correct · -{gradingStats.wrong} Wrong
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Paste from PDF Answer Key */}
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    Paste Answer Key from PDF&apos;s Last Page (optional)
                  </label>
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      value={bulkKeyText}
                      onChange={(e) => setBulkKeyText(e.target.value)}
                      placeholder="Paste copied text e.g.: 1. (2)  2. (4)  3. (1)  21. (15)..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={applyBulkKeys}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0"
                    >
                      Auto-Match
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    Check Questions ({questionsToGrade.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAllInGrader}
                      onChange={(e) => setShowAllInGrader(e.target.checked)}
                    />
                    Show unattempted too
                  </label>
                </div>

                <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
                  {questionsToGrade.length === 0 ? (
                    <div className="text-xs text-slate-500 py-6 text-center">
                      No attempted questions yet. Toggle &quot;Show unattempted too&quot; or go
                      back to OMR.
                    </div>
                  ) : (
                    questionsToGrade.map((qNum) => {
                      const userAns = (responses[qNum]?.answer ?? "").trim();
                      const key = officialKeys[qNum] ?? "";
                      const kind =
                        responses[qNum]?.kindOverride ??
                        getDefaultKind(qNum, pattern, paper.year);
                      const isCorrect =
                        key && userAns
                          ? kind === "NUMERICAL"
                            ? Math.abs(Number(userAns) - Number(key)) < 0.01
                            : normalizeAnswerValue(userAns) === normalizeAnswerValue(key)
                          : manualGrades[qNum] === "correct";
                      const isWrong =
                        key && userAns
                          ? !isCorrect
                          : manualGrades[qNum] === "wrong";

                      return (
                        <div
                          key={qNum}
                          className={`p-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                            isCorrect
                              ? "bg-emerald-50 border-emerald-200"
                              : isWrong
                              ? "bg-rose-50 border-rose-200"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 w-8">Q{qNum}</span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-700">
                              Yours: {userAns || "—"}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {kind === "MCQ" ? (
                              OPTION_BUTTONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    setOfficialKeys((prev) => ({
                                      ...prev,
                                      [qNum]: opt.value,
                                    }))
                                  }
                                  className={`px-2 py-1 rounded border font-bold ${
                                    normalizeAnswerValue(key) === opt.value
                                      ? "bg-indigo-600 text-white border-indigo-600"
                                      : "bg-white text-slate-600 border-slate-200"
                                  }`}
                                >
                                  {opt.label}({opt.alt})
                                </button>
                              ))
                            ) : (
                              <input
                                type="text"
                                value={key}
                                onChange={(e) =>
                                  setOfficialKeys((prev) => ({
                                    ...prev,
                                    [qNum]: e.target.value,
                                  }))
                                }
                                placeholder="Key"
                                className="w-20 px-2 py-1 rounded border border-slate-300 bg-white text-xs font-bold"
                              />
                            )}

                            {/* Quick 1-tap self grade fallback */}
                            {userAns && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOfficialKeys((prev) => {
                                      const copy = { ...prev };
                                      delete copy[qNum];
                                      return copy;
                                    });
                                    setManualGrades((prev) => ({ ...prev, [qNum]: "correct" }));
                                  }}
                                  className="p-1 rounded text-emerald-700 hover:bg-emerald-100"
                                  title="Mark Correct (+4)"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOfficialKeys((prev) => {
                                      const copy = { ...prev };
                                      delete copy[qNum];
                                      return copy;
                                    });
                                    setManualGrades((prev) => ({ ...prev, [qNum]: "wrong" }));
                                  }}
                                  className="p-1 rounded text-rose-700 hover:bg-rose-100"
                                  title="Mark Wrong (-1)"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {saveError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {saveError}
                  </div>
                )}

                {savedSessionId ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
                    <span className="font-bold">Saved to Reports & Analytics!</span>
                    <Link
                      href="/reports"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      View Reports
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={savingResult}
                    onClick={saveOmrToReports}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm disabled:opacity-60"
                  >
                    {savingResult ? "Saving to Database..." : "Save OMR Score to Reports & Analytics"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
