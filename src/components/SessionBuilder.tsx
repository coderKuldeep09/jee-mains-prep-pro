"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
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
  Search,
  Layers,
  FileText,
  PlayCircle,
  Calendar,
} from "lucide-react";
import type { Difficulty, PyqPaper, QuestionType, SessionMode, Subject } from "@/types";
import { getUnitsForSubjects, type SyllabusUnit } from "@/lib/syllabus";

interface MetaResponse {
  totalQuestions: number;
  year2025Count?: number;
  byYear?: Array<{ year: number; count: number }>;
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
  const [chapterSearch, setChapterSearch] = useState("");
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(["MCQ", "NUMERICAL"]);
  const [numQuestions, setNumQuestions] = useState<number>(isMock ? 30 : 15);
  const [numQuestionsInput, setNumQuestionsInput] = useState<string>(String(isMock ? 30 : 15));
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(isMock ? 60 : 0);
  const [timeLimitInput, setTimeLimitInput] = useState<string>(String(isMock ? 60 : 0));
  const [positiveMarks, setPositiveMarks] = useState<number>(4);
  const [positiveMarksInput, setPositiveMarksInput] = useState<string>("4");
  const [negativeMarks, setNegativeMarks] = useState<number>(isMock ? 1 : 0);
  const [negativeMarksInput, setNegativeMarksInput] = useState<string>(String(isMock ? 1 : 0));

  useEffect(() => {
    setNumQuestionsInput(String(numQuestions));
  }, [numQuestions]);

  useEffect(() => {
    setTimeLimitInput(String(timeLimitMinutes));
  }, [timeLimitMinutes]);

  useEffect(() => {
    setPositiveMarksInput(String(positiveMarks));
  }, [positiveMarks]);

  useEffect(() => {
    setNegativeMarksInput(String(negativeMarks));
  }, [negativeMarks]);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyUnattempted, setOnlyUnattempted] = useState(false);
  const [autoGenerateFresh, setAutoGenerateFresh] = useState(true);
  const [yearFilter, setYearFilter] = useState<string>("All");

  // Official 173-Shift PYQ Paper CBT Mock launcher (for Mock Test page)
  const [pyqPapers, setPyqPapers] = useState<PyqPaper[]>([]);
  const [pyqYears, setPyqYears] = useState<Array<{ year: number; count: number }>>([]);
  const [pyqYearFilter, setPyqYearFilter] = useState("All");
  const [pyqSearch, setPyqSearch] = useState("");

  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (subjects.length > 0) params.set("subjects", subjects.join(","));
    if (difficulties.length > 0) params.set("difficulties", difficulties.join(","));
    if (chapters.length > 0) params.set("chapters", chapters.join(","));
    if (questionTypes.length > 0) params.set("types", questionTypes.join(","));
    if (yearFilter !== "All") params.set("year", yearFilter);

    fetch(`/api/questions/meta?${params.toString()}`)
      .then((r) => r.json())
      .then((data: MetaResponse) => setMeta(data))
      .catch(() => {});
  }, [subjects, difficulties, chapters, questionTypes, yearFilter]);

  useEffect(() => {
    if (!isMock) return;
    const params = new URLSearchParams({
      year: pyqYearFilter,
      search: pyqSearch,
    });
    fetch(`/api/pyq-papers?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setPyqPapers(data.papers ?? []);
        if (Array.isArray(data.years) && data.years.length > 0) {
          setPyqYears(data.years);
        }
      })
      .catch(() => {});
  }, [isMock, pyqYearFilter, pyqSearch]);

  const activeUnits = useMemo(() => getUnitsForSubjects(subjects), [subjects]);

  // Include any user-added custom chapters that may not be in the static syllabus list
  const unitsWithExtraChapters = useMemo(() => {
    const knownChapters = new Set(activeUnits.flatMap((u) => u.chapters));
    const extras: SyllabusUnit[] = [];
    for (const s of subjects) {
      const dbChaps = meta?.chaptersBySubject[s] ?? [];
      const extraChaps = dbChaps.filter((c) => !knownChapters.has(c));
      if (extraChaps.length > 0) {
        extras.push({
          id: `${s.toLowerCase()}-custom`,
          name: "Other / Custom Topics",
          subject: s,
          chapters: extraChaps,
        });
      }
    }
    return [...activeUnits, ...extras];
  }, [activeUnits, meta, subjects]);

  function toggleItem<T>(list: T[], item: T, setter: (next: T[]) => void, minOne = true) {
    if (list.includes(item)) {
      if (minOne && list.length === 1) return;
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  }

  function toggleUnit(unit: SyllabusUnit) {
    const unitChaps = unit.chapters;
    const allSelected = unitChaps.every((c) => chapters.includes(c));
    if (allSelected) {
      setChapters((prev) => prev.filter((c) => !unitChaps.includes(c)));
    } else {
      setChapters((prev) => Array.from(new Set([...prev, ...unitChaps])));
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
    chapters?: string[];
    bookmarked?: boolean;
    yearPool?: "All" | "2025" | "PRE_2025";
  }) {
    setTitle(preset.label);
    setSubjects(preset.subjects);
    setDifficulties(preset.difficulties);
    setChapters(preset.chapters ?? []);
    setQuestionTypes(preset.types);
    setNumQuestions(preset.num);
    setTimeLimitMinutes(preset.time);
    setPositiveMarks(4);
    setNegativeMarks(preset.neg);
    setOnlyBookmarked(Boolean(preset.bookmarked));
    if (preset.yearPool) setYearFilter(preset.yearPool);
    else setYearFilter("All");
  }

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
          subjects: activeSubjects,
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
          yearFilter,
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
  const searchTerm = chapterSearch.trim().toLowerCase();

  const activeSubjects = useMemo(() => {
    if (chapters.length === 0) return subjects;
    const matched = subjects.filter((s) =>
      unitsWithExtraChapters.some(
        (u) => u.subject === s && u.chapters.some((c) => chapters.includes(c))
      )
    );
    return matched.length > 0 ? matched : subjects;
  }, [chapters, subjects, unitsWithExtraChapters]);

  return (
    <div className="space-y-8">
      {/* Spacious Header Banner */}
      <div className="gradient-frame-brand p-1.5 rounded-[30px] shadow-md">
        <div className="soft-blush-card rounded-[24px] px-6 py-7 sm:px-9 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#14141F] text-white flex items-center justify-center shrink-0">
                {isMock ? (
                  <Timer className="w-6 h-6 text-[#FF8659]" />
                ) : (
                  <BookOpenCheck className="w-6 h-6 text-[#8A6BFF]" />
                )}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14141F]">
                  <span className="gradient-text-brand">
                    {isMock ? "Custom Mock Test" : "Custom Practice"}
                  </span>{" "}
                  {isMock ? "Builder (NTA CBT)" : "Studio"}
                </h1>
                <p className="text-slate-600 text-sm mt-1.5 max-w-2xl leading-relaxed">
                  {isMock
                    ? "Pick subjects, main units (e.g. Organic Chemistry, Mechanics, Trigonometry), chapters, difficulty, and timer for zero-repeat NTA mock tests."
                    : "Customize subjects, units, chapters, difficulty, and optional timer with instant KaTeX solutions."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/archive"
                className="px-4 py-3 rounded-2xl bg-[#14141F] hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-colors"
              >
                All 173 Shift PDFs (2002–2025) CBT →
              </Link>
              <div className="bg-white border border-rose-100 rounded-2xl px-6 py-3 text-center shadow-sm">
                <div className="text-2xl font-extrabold gradient-text-brand">{matchingCount}</div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mt-0.5">
                  Bank ({meta?.unseenMatchingCount ?? matchingCount} Unseen)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="bg-white/95 rounded-3xl border border-white p-6 sm:p-7 shadow-[0_8px_30px_rgb(20,20,31,0.04)]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
          <Sparkles className="w-4 h-4 text-[#6E45FF]" />
          Quick Presets
        </div>
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            isMock ? "lg:grid-cols-5" : "lg:grid-cols-4"
          } gap-4`}
        >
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
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-[#6E45FF] hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Full JEE Main (75Q)</div>
                <div className="text-xs text-slate-500 mt-1">PCM · 180 min · +4/-1</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "2025 Real Shift PYQ Mock (75Q)",
                    subjects: ["Physics", "Chemistry", "Mathematics"],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 75,
                    time: 180,
                    neg: 1,
                    yearPool: "2025",
                  })
                }
                className="text-left p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 hover:border-emerald-500 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">2025 Real PYQs (75Q)</div>
                <div className="text-xs text-emerald-700 mt-1">Jan 2025 Shifts · 180 min · +4/-1</div>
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
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-[#6E45FF] hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Mini PCM Mock (30Q)</div>
                <div className="text-xs text-slate-500 mt-1">PCM · 60 min · +4/-1</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Organic Chemistry Mock (20Q)",
                    subjects: ["Chemistry"],
                    chapters: [
                      "General Organic Chemistry (GOC)",
                      "Hydrocarbons & Haloalkanes",
                      "Alcohols, Phenols and Ethers",
                      "Aldehydes, Ketones and Carboxylic Acids",
                      "Amines & Diazonium Salts",
                      "Biomolecules",
                    ],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 20,
                    time: 35,
                    neg: 1,
                  })
                }
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-[#6E45FF] hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Organic Chem Mock (20Q)</div>
                <div className="text-xs text-slate-500 mt-1">Organic Unit · 35 min</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Calculus & Trig Mock (25Q)",
                    subjects: ["Mathematics"],
                    chapters: [
                      "Trigonometry",
                      "Limits, Continuity and Differentiability",
                      "Application of Derivatives",
                      "Indefinite & Definite Integration",
                      "Differential Equations",
                    ],
                    difficulties: ["Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 25,
                    time: 50,
                    neg: 1,
                  })
                }
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-[#6E45FF] hover:bg-indigo-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Calculus + Trig (25Q)</div>
                <div className="text-xs text-slate-500 mt-1">Math Units · 50 min</div>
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
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Daily Mixed (15Q)</div>
                <div className="text-xs text-slate-500 mt-1">PCM · Untimed · Solutions on</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPreset({
                    label: "Mechanics Drill (15Q)",
                    subjects: ["Physics"],
                    chapters: [
                      "Units and Dimensions",
                      "Kinematics",
                      "Laws of Motion",
                      "Work, Energy and Power",
                      "Rotational Motion",
                      "Gravitation",
                      "Properties of Matter & Fluids",
                    ],
                    difficulties: ["Easy", "Medium", "Hard"],
                    types: ["MCQ", "NUMERICAL"],
                    num: 15,
                    time: 30,
                    neg: 1,
                  })
                }
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Mechanics Unit (15Q)</div>
                <div className="text-xs text-slate-500 mt-1">Physics · 30 min</div>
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
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Numerical Only (15Q)</div>
                <div className="text-xs text-slate-500 mt-1">Integer/Decimal · Untimed</div>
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
                className="text-left p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all"
              >
                <div className="font-bold text-sm text-[#14141F]">Bookmarked Revision</div>
                <div className="text-xs text-slate-500 mt-1">Review saved questions</div>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Customizer Form with Generous Spacing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-8 space-y-7 bg-white/95 rounded-3xl border border-white p-6 sm:p-8 shadow-[0_8px_30px_rgb(20,20,31,0.04)]">
          <div className="flex items-center gap-2.5 text-base font-bold text-[#14141F]">
            <Sliders className="w-4 h-4 text-[#6E45FF]" />
            Customize Syllabus, Difficulty & Chapters
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Session Name (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isMock
                  ? "e.g. Organic + Calculus Mock Test #1"
                  : "e.g. Electrostatics & Trigonometry Practice"
              }
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6E45FF]/30 focus:border-[#6E45FF]"
            />
          </div>

          {/* Step 1: Subjects */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              1. Select Subjects
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {ALL_SUBJECTS.map((s) => {
                const selected = subjects.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      toggleItem(subjects, s, (next) => {
                        setSubjects(next);
                        const valid = new Set(
                          next.flatMap((sub) => meta?.chaptersBySubject[sub] ?? [])
                        );
                        setChapters((prev) => prev.filter((c) => valid.has(c)));
                      });
                    }}
                    className={`px-4 py-3.5 rounded-2xl border text-sm font-bold flex items-center justify-between transition-all ${
                      selected
                        ? "border-[#14141F] bg-[#14141F] text-white shadow-sm"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{s}</span>
                    <span className={`text-xs ${selected ? "text-rose-200" : "text-slate-400"}`}>
                      {meta?.bySubject[s] ?? 0} Q
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Main Sub-Units (Organic, Inorganic, Physical, Mechanics, Trigonometry, Calculus, etc.) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FF8259]" />
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Select Main Units (1-Click Branch Filter)
                </label>
              </div>
              {chapters.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setChapters([])}
                  className="text-xs font-semibold text-[#6E45FF] hover:underline"
                >
                  Clear Unit Filter (Use All Chapters)
                </button>
              ) : (
                <span className="text-xs text-slate-400">
                  All units included · Click any unit to focus
                </span>
              )}
            </div>

            <div className="space-y-4">
              {subjects.map((subj) => {
                const subjUnits = unitsWithExtraChapters.filter((u) => u.subject === subj);
                return (
                  <div
                    key={subj}
                    className="rounded-2xl bg-slate-50/70 border border-slate-200/80 p-4 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-[#14141F]">{subj} Units</div>
                    <div className="flex flex-wrap gap-2.5">
                      {subjUnits.map((unit) => {
                        const selectedCount = unit.chapters.filter((c) =>
                          chapters.includes(c)
                        ).length;
                        const allSelected =
                          unit.chapters.length > 0 && selectedCount === unit.chapters.length;
                        const partial = selectedCount > 0 && !allSelected;

                        return (
                          <button
                            key={unit.id}
                            type="button"
                            onClick={() => toggleUnit(unit)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
                              allSelected
                                ? "bg-[#6E45FF] text-white border-[#6E45FF] shadow-sm"
                                : partial
                                ? "bg-indigo-50 text-[#6E45FF] border-indigo-300"
                                : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            {allSelected && <Check className="w-3.5 h-3.5" />}
                            <span>{unit.name}</span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                                allSelected
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {partial
                                ? `${selectedCount}/${unit.chapters.length}`
                                : `${unit.chapters.length} ch`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Scrollable Specific Chapters / Topics */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Specific Chapters / Topics (Scrollable){" "}
                <span className="text-[#6E45FF] normal-case ml-1">
                  {chapters.length === 0
                    ? "· All Chapters Active"
                    : `· ${chapters.length} Selected`}
                </span>
              </label>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="Filter chapter or unit..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#6E45FF]/30"
                />
              </div>
            </div>

            <div className="h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-5">
              {unitsWithExtraChapters.map((unit) => {
                const visibleChaps = unit.chapters.filter(
                  (c) =>
                    !searchTerm ||
                    c.toLowerCase().includes(searchTerm) ||
                    unit.name.toLowerCase().includes(searchTerm) ||
                    unit.subject.toLowerCase().includes(searchTerm)
                );
                if (visibleChaps.length === 0) return null;

                return (
                  <div key={unit.id} className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                      <span>
                        {unit.subject} · {unit.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleUnit(unit)}
                        className="text-[#6E45FF] hover:underline normal-case font-semibold"
                      >
                        {unit.chapters.every((c) => chapters.includes(c))
                          ? "Deselect unit"
                          : "Select unit"}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {visibleChaps.map((chap) => {
                        const selected = chapters.includes(chap);
                        return (
                          <button
                            key={`${unit.subject}-${chap}`}
                            type="button"
                            onClick={() => toggleItem(chapters, chap, setChapters, false)}
                            className={`px-3.5 py-2.5 rounded-xl text-left text-xs font-medium border flex items-center justify-between gap-2 transition-all ${
                              selected
                                ? "bg-indigo-50/90 text-[#14141F] border-[#6E45FF] font-semibold"
                                : "bg-white text-slate-700 border-slate-200/90 hover:border-slate-300"
                            }`}
                          >
                            <span className="truncate">{chap}</span>
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                selected
                                  ? "bg-[#6E45FF] border-[#6E45FF] text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {selected && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 4: Difficulty & Format */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                4. Difficulty Level
              </label>
              <div className="flex flex-wrap gap-2.5">
                {ALL_DIFFICULTIES.map((d) => {
                  const active = difficulties.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleItem(difficulties, d, setDifficulties)}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        active
                          ? "border-[#14141F] bg-[#14141F] text-white"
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                5. Question Format
              </label>
              <div className="flex flex-wrap gap-2.5">
                {ALL_TYPES.map((t) => {
                  const active = questionTypes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleItem(questionTypes, t, setQuestionTypes)}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        active
                          ? "border-[#14141F] bg-[#14141F] text-white"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {t === "MCQ" ? "MCQ" : "Numerical"} ({meta?.byType[t] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Year Pool Filter */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              6. Question Bank Year Pool (2002–2025)
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {[
                { id: "All", label: `All DB PYQs (${meta?.totalQuestions ?? 12252})` },
                { id: "2025", label: `2025 PYQs (${meta?.year2025Count ?? 554})` },
                { id: "PRE_2025", label: "2002–2024 PYQs" },
              ].map((opt) => {
                const active = yearFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setYearFilter(opt.id)}
                    className={`px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      active
                        ? "border-[#14141F] bg-[#14141F] text-white"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                );
              })}
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                title="Pick a specific exam year"
              >
                <option value="All">Specific Year...</option>
                {(meta?.byYear ?? []).map((y) => (
                  <option key={y.year} value={String(y.year)}>
                    Year {y.year} ({y.count} Qs)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Smart Options */}
          <div className="flex flex-wrap gap-5 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyBookmarked}
                onChange={(e) => setOnlyBookmarked(e.target.checked)}
                className="rounded border-slate-300 text-[#6E45FF] focus:ring-[#6E45FF]"
              />
              <Bookmark className="w-3.5 h-3.5 text-amber-500" />
              Only Bookmarked
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUnattempted}
                onChange={(e) => setOnlyUnattempted(e.target.checked)}
                className="rounded border-slate-300 text-[#6E45FF] focus:ring-[#6E45FF]"
              />
              <Filter className="w-3.5 h-3.5 text-[#6E45FF]" />
              Only Unattempted
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoGenerateFresh}
                onChange={(e) => setAutoGenerateFresh(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Auto-generate fresh variations (never repeat)
            </label>
          </div>
        </div>

        {/* Right Summary & Timing/Marking Card */}
        <div className="lg:col-span-4 bg-white/95 rounded-3xl border border-white p-6 sm:p-8 shadow-[0_8px_30px_rgb(20,20,31,0.04)] flex flex-col justify-between space-y-6 h-fit lg:sticky lg:top-24">
          <div className="space-y-6">
            <h2 className="text-base font-bold text-[#14141F]">Count, Timer & Marking</h2>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Number of Questions</span>
                <span className="text-[#6E45FF] font-bold">
                  {(autoGenerateFresh && !onlyBookmarked
                    ? numQuestions
                    : Math.min(numQuestions, Math.max(1, matchingCount || numQuestions)))}{" "}
                  Q
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={
                  autoGenerateFresh && !onlyBookmarked
                    ? Math.max(90, matchingCount)
                    : Math.max(1, matchingCount || 90)
                }
                value={
                  autoGenerateFresh && !onlyBookmarked
                    ? Math.min(numQuestions, Math.max(90, matchingCount))
                    : Math.min(numQuestions, Math.max(1, matchingCount || 90))
                }
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full accent-[#6E45FF]"
              />
              <div className="flex justify-between items-center mt-3 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={numQuestionsInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, "");
                    setNumQuestionsInput(raw);
                    if (raw !== "") {
                      const parsed = Math.min(120, Math.max(1, Number(raw)));
                      setNumQuestions(parsed);
                    }
                  }}
                  onBlur={() => {
                    const parsed =
                      numQuestionsInput === ""
                        ? numQuestions
                        : Math.min(120, Math.max(1, Number(numQuestionsInput) || 1));
                    setNumQuestions(parsed);
                    setNumQuestionsInput(String(parsed));
                  }}
                  className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
                <span className="text-xs text-slate-500">
                  {autoGenerateFresh
                    ? `Fresh variations on (${matchingCount} in bank)`
                    : `Max available: ${matchingCount}`}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Time Limit (Minutes) {mode === "PRACTICE" && "· 0 = Untimed"}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={timeLimitInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, "");
                    setTimeLimitInput(raw);
                    if (raw !== "") {
                      setTimeLimitMinutes(Math.min(360, Math.max(0, Number(raw))));
                    }
                  }}
                  onBlur={() => {
                    const minVal = isMock ? 1 : 0;
                    const parsed =
                      timeLimitInput === ""
                        ? timeLimitMinutes
                        : Math.min(360, Math.max(minVal, Number(timeLimitInput) || minVal));
                    setTimeLimitMinutes(parsed);
                    setTimeLimitInput(String(parsed));
                  }}
                  className="w-24 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(isMock ? [30, 60, 120, 180] : [0, 15, 30, 60]).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setTimeLimitMinutes(mins)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        timeLimitMinutes === mins
                          ? "bg-[#14141F] text-white border-[#14141F]"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {mins === 0 ? "Untimed" : `${mins}m`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Correct (+ Marks)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={positiveMarksInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9.]/g, "");
                    setPositiveMarksInput(raw);
                    const n = Number(raw);
                    if (raw !== "" && !Number.isNaN(n) && n >= 1) {
                      setPositiveMarks(Math.min(20, n));
                    }
                  }}
                  onBlur={() => {
                    const n = Number(positiveMarksInput);
                    const parsed =
                      positiveMarksInput === "" || Number.isNaN(n)
                        ? positiveMarks
                        : Math.min(20, Math.max(1, n));
                    setPositiveMarks(parsed);
                    setPositiveMarksInput(String(parsed));
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Wrong (- Marks)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={negativeMarksInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9.]/g, "");
                    setNegativeMarksInput(raw);
                    const n = Number(raw);
                    if (raw !== "" && !Number.isNaN(n) && n >= 0) {
                      setNegativeMarks(Math.min(10, n));
                    }
                  }}
                  onBlur={() => {
                    const n = Number(negativeMarksInput);
                    const parsed =
                      negativeMarksInput === "" || Number.isNaN(n)
                        ? negativeMarks
                        : Math.min(10, Math.max(0, n));
                    setNegativeMarks(parsed);
                    setNegativeMarksInput(String(parsed));
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50/50 border border-rose-100 p-4 text-xs space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Mode:</span>
                <span className="font-bold text-[#14141F]">
                  {isMock ? "NTA Mock Test" : "Practice Mode"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subjects:</span>
                <span className="font-bold text-[#14141F]">
                  {activeSubjects.join(", ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Chapters Scope:</span>
                <span className="font-bold text-[#14141F]">
                  {chapters.length === 0 ? "All Chapters" : `${chapters.length} Selected`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Max Marks:</span>
                <span className="font-bold text-[#14141F]">
                  {(autoGenerateFresh && !onlyBookmarked
                    ? numQuestions
                    : Math.min(numQuestions, matchingCount || numQuestions)) * positiveMarks}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Solutions:</span>
                <span className="font-bold text-emerald-700">
                  {isMock ? "After Submit" : "Instant Per Question"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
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

      {/* ALL 173 OFFICIAL SHIFT MOCK TESTS (2002-2025) RIGHT INSIDE MOCK TEST PAGE */}
      {isMock && (
        <div className="bg-white/95 rounded-3xl border border-white p-6 sm:p-8 shadow-[0_8px_30px_rgb(20,20,31,0.04)] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold mb-2">
                <FileText className="w-3.5 h-3.5" />
                ALL 173 OFFICIAL SHIFTS (2002–2025) · ZERO AI LIMIT
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#14141F]">
                Official Shift-Wise CBT Mock Tests (All Years & All Shifts)
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Kisi bhi saal aur kisi bhi shift ka real paper split-screen NTA OMR + Countdown Timer ke
                saath solve karein aur score seedha Reports me save karein.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={pyqYearFilter}
                onChange={(e) => setPyqYearFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="All">All Years (2002–2025)</option>
                {pyqYears.map((y) => (
                  <option key={y.year} value={String(y.year)}>
                    {y.year} ({y.count} shifts)
                  </option>
                ))}
              </select>

              <div className="relative min-w-[210px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={pyqSearch}
                  onChange={(e) => setPyqSearch(e.target.value)}
                  placeholder="Search Jan, April, Shift 1..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pyqPapers.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 hover:border-[#6E45FF] bg-white transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      {p.exam_name} · {p.year}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {p.session_or_mode}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#14141F] leading-snug">
                    {p.title}
                  </div>
                </div>

                <Link
                  href={`/papers/${p.id}`}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  Start Full CBT Mock ({p.year >= 2025 ? "75Q" : "90Q"} · 180m)
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
