"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sliders,
  Play,
  BookOpenCheck,
  Timer,
  Sparkles,
  Check,
  Bookmark,
  Filter,
} from "lucide-react";
import type { Difficulty, QuestionType, SessionMode, Subject } from "@/types";

interface MetaResponse {
  totalQuestions: number;
  matchingCount: number;
  unseenMatchingCount?: number;
  chaptersBySubject: Record<Subject, string[]>;
  bySubject: Record<Subject, number>;
  byDifficulty: Record<Difficulty, number>;
  byType: Record<QuestionType, number>;
}

interface SessionBuilderProps {
  mode: SessionMode;
}

const ALL_SUBJECTS: Subject[] = ["Physics", "Chemistry", "Mathematics"];
const ALL_DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];
const ALL_TYPES: QuestionType[] = ["MCQ", "NUMERICAL"];

export function SessionBuilder({ mode }: SessionBuilderProps) {
  const router = useRouter();
  const isMock = mode === "MOCK";

  const [title, setTitle] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>(["Physics", "Chemistry", "Mathematics"]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>(["Easy", "Medium", "Hard"]);
  const [chapters, setChapters] = useState<string[]>([]);
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(["MCQ", "NUMERICAL"]);
  const [numQuestions, setNumQuestions] = useState<number>(isMock ? 30 : 15);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(isMock ? 60 : 0);
  const [positiveMarks, setPositiveMarks] = useState<number>(4);
  const [negativeMarks, setNegativeMarks] = useState<number>(isMock ? 1 : 0);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyUnattempted, setOnlyUnattempted] = useState(false);
  const [autoGenerateFresh, setAutoGenerateFresh] = useState(true);

  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (subjects.length > 0) params.set("subjects", subjects.join(","));
    if (difficulties.length > 0) params.set("difficulties", difficulties.join(","));
    if (chapters.length > 0) params.set("chapters", chapters.join(","));
    if (questionTypes.length > 0) params.set("types", questionTypes.join(","));

    fetch(`/api/questions/meta?${params.toString()}`)
      .then((r) => r.json())
      .then((data: MetaResponse) => setMeta(data))
      .catch(() => {});
  }, [subjects, difficulties, chapters, questionTypes]);

  function toggleItem<T>(list: T[], item: T, setter: (next: T[]) => void, minOne = true) {
    if (list.includes(item)) {
      if (minOne && list.length === 1) return;
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  }

  function applyPreset(preset: {
    label: string;
    subjects: Subject[];
    difficulties: Difficulty[];
    types: QuestionType[];
    num: number;
    time: number;
    neg: number;
    bookmarked?: boolean;
  }) {
    setTitle(preset.label);
    setSubjects(preset.subjects);
    setDifficulties(preset.difficulties);
    setChapters([]);
    setQuestionTypes(preset.types);
    setNumQuestions(preset.num);
    setTimeLimitMinutes(preset.time);
    setPositiveMarks(4);
    setNegativeMarks(preset.neg);
    setOnlyBookmarked(Boolean(preset.bookmarked));
  }

  const availableChapters = meta
    ? subjects.flatMap((s) =>
        (meta.chaptersBySubject[s] ?? []).map((ch) => ({ subject: s, chapter: ch }))
      )
    : [];

  async function handleStart() {
    setError(null);
    setStarting(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          title: title.trim() || undefined,
          subjects,
          difficulties,
          chapters,
          questionTypes,
          numQuestions,
          timeLimitMinutes,
          positiveMarks,
          negativeMarks,
          onlyBookmarked,
          onlyUnattempted,
          autoGenerateFresh,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create session");
        setStarting(false);
        return;
      }
      router.push(`/session/${data.sessionId}`);
    } catch {
      setError("Network error while starting session.");
      setStarting(false);
    }
  }

  const matchingCount = meta?.matchingCount ?? 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="gradient-frame-brand p-1.5 rounded-[28px] shadow-md">
        <div className="soft-blush-card rounded-[22px] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#14141F] text-white flex items-center justify-center shrink-0">
                {isMock ? (
                  <Timer className="w-5 h-5 text-[#FF8659]" />
                ) : (
                  <BookOpenCheck className="w-5 h-5 text-[#8A6BFF]" />
                )}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#14141F]">
                  <span className="gradient-text-brand">
                    {isMock ? "Custom Mock Test" : "Custom Practice"}
                  </span>{" "}
                  {isMock ? "Builder (NTA CBT)" : "Studio"}
                </h1>
                <p className="text-slate-600 text-sm mt-1">
                  {isMock
                    ? "Simulate real JEE Main exam conditions with custom subjects, time limit, negative marking, question palette & post-test analysis."
                    : "Solve JEE Main questions at your pace with instant answer verification, formula hints, and step-by-step solutions."}
                </p>
              </div>
            </div>
            <div className="bg-white border border-rose-100 rounded-2xl px-5 py-2.5 text-center shrink-0 shadow-sm">
              <div className="text-2xl font-extrabold gradient-text-brand">{matchingCount}</div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Bank ({meta?.unseenMatchingCount ?? matchingCount} Unseen)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          Quick Presets
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {isMock ? (
            <>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Full JEE Main Mock (75Q)",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 75,
                    time: 180,
                    neg: 1,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Full JEE Main (75Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">PCM · 180 min · +4/-1</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Mini PCM Mock (30Q)",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 30,
                    time: 60,
                    neg: 1,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Mini PCM Mock (30Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">PCM · 60 min · +4/-1</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Physics Full Drill (25Q)",
                    subjects: ["Physics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 25,
                    time: 50,
                    neg: 1,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Physics Mock (25Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">Physics · 50 min · +4/-1</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Hard Rank Booster (15Q)",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 15,
                    time: 30,
                    neg: 1,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Hard Rank Booster (15Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">Med + Hard · 30 min · +4/-1</div>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Daily Mixed Practice (15Q)",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 15,
                    time: 0,
                    neg: 0,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Daily Mixed (15Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">PCM · Untimed · Solutions on</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Mathematics Timed Practice",
                    subjects: ["Mathematics"],
                    difficulties: ["Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 15,
                    time: 30,
                    neg: 1,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Math Timed Drill (15Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">Math · 30 min · Med/Hard</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Numerical Value Practice",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["NUMERICAL"],
                    num: 15,
                    time: 0,
                    neg: 0,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Numerical Only (15Q)</div>
                <div className="text-xs text-slate-500 mt-0.5">Integer/Decimal · Untimed</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Bookmarked Revision",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 20,
                    time: 0,
                    neg: 0,
                    bookmarked: true,
                  })
                }
                className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-semibold text-sm text-slate-900">Bookmarked Revision</div>
                <div className="text-xs text-slate-500 mt-0.5">Review saved questions</div>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Customizer Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sliders className="w-4 h-4 text-indigo-600" />
            Customize Every Parameter
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Session Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isMock
                  ? "e.g. Evening Full Syllabus Mock #1"
                  : "e.g. Electrostatics & Calculus Practice"
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Subjects */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Subjects (Select 1 or more)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {ALL_SUBJECTS.map((s) => {
                const selected = subjects.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      toggleItem(subjects, s, (next) => {
                        setSubjects(next);
                        // prune chapters of deselected subject
                        const valid = new Set(
                          next.flatMap((sub) => meta?.chaptersBySubject[sub] ?? [])
                        );
                        setChapters((prev) => prev.filter((c) => valid.has(c)));
                      });
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${
                      selected
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{s}</span>
                    <span className="text-xs opacity-75">{meta?.bySubject[s] ?? 0}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty & Question Types */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Difficulty Level
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_DIFFICULTIES.map((d) => {
                  const active = difficulties.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleItem(difficulties, d, setDifficulties)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        active
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {d} ({meta?.byDifficulty[d] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Question Format
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_TYPES.map((t) => {
                  const active = questionTypes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleItem(questionTypes, t, setQuestionTypes)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        active
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {t === "MCQ" ? "Single Choice MCQ" : "Numerical Value"} ({meta?.byType[t] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chapters Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">
                Chapter Filter ({chapters.length === 0 ? "All Chapters Selected" : `${chapters.length} selected`})
              </label>
              {chapters.length > 0 && (
                <button
                  type="button"
                  onClick={() => setChapters([])}
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Reset to All Chapters
                </button>
              )}
            </div>
            <div className="max-h-48 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap gap-2">
              {availableChapters.map(({ subject, chapter }) => {
                const selected = chapters.includes(chapter);
                return (
                  <button
                    key={`${subject}-${chapter}`}
                    type="button"
                    onClick={() => toggleItem(chapters, chapter, setChapters, false)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      selected
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className="opacity-65 mr-1">{subject[0]}:</span>
                    {chapter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smart Toggles */}
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyBookmarked}
                onChange={(e) => setOnlyBookmarked(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <Bookmark className="w-3.5 h-3.5 text-amber-500" />
              Only Bookmarked Questions
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUnattempted}
                onChange={(e) => setOnlyUnattempted(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <Filter className="w-3.5 h-3.5 text-indigo-500" />
              Only Unattempted Questions
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoGenerateFresh}
                onChange={(e) => setAutoGenerateFresh(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Auto-generate fresh variations (never repeat papers)
            </label>
          </div>
        </div>

        {/* Right Summary & Timing/Marking Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-slate-900">Count, Timer & Marking</h2>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Number of Questions</span>
                <span className="text-indigo-600">
                  {(autoGenerateFresh && !onlyBookmarked
                    ? numQuestions
                    : Math.min(numQuestions, Math.max(1, matchingCount || numQuestions)))}{" "}
                  Q
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={autoGenerateFresh && !onlyBookmarked ? Math.max(90, matchingCount) : Math.max(1, matchingCount || 90)}
                value={
                  autoGenerateFresh && !onlyBookmarked
                    ? Math.min(numQuestions, Math.max(90, matchingCount))
                    : Math.min(numQuestions, Math.max(1, matchingCount || 90))
                }
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between items-center mt-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Math.max(1, Number(e.target.value)))}
                  className="w-24 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
                />
                <span className="text-xs text-slate-500">
                  {autoGenerateFresh
                    ? `Fresh variations auto-added (${matchingCount} in bank)`
                    : `Max available: ${matchingCount}`}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Time Limit (Minutes) {mode === "PRACTICE" && "· 0 = Untimed"}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={isMock ? 1 : 0}
                  max={360}
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(Math.max(0, Number(e.target.value)))}
                  className="w-24 px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(isMock ? [30, 60, 120, 180] : [0, 15, 30, 60]).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setTimeLimitMinutes(mins)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        timeLimitMinutes === mins
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {mins === 0 ? "Untimed" : `${mins}m`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correct (+ Marks)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={positiveMarks}
                  onChange={(e) => setPositiveMarks(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Wrong (- Marks)
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.5}
                  value={negativeMarks}
                  onChange={(e) => setNegativeMarks(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Mode:</span>
                <span className="font-semibold text-slate-900">
                  {isMock ? "NTA Mock Test" : "Practice Mode"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Max Marks:</span>
                <span className="font-semibold text-slate-900">
                  {(autoGenerateFresh && !onlyBookmarked
                    ? numQuestions
                    : Math.min(numQuestions, matchingCount || numQuestions)) * positiveMarks}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Solutions:</span>
                <span className="font-semibold text-emerald-700">
                  {isMock ? "After Submit" : "Instant Per Question"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleStart}
              disabled={starting || (matchingCount === 0 && !onlyBookmarked && !onlyUnattempted)}
              className="gradient-btn-brand w-full py-3.5 px-4 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              {starting
                ? "Creating Session..."
                : isMock
                ? "Launch Mock Test"
                : "Start Practice Session"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
