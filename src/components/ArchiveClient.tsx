"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  ExternalLink,
  Search,
  BookOpen,
  Plus,
  Bookmark,
  Eye,
  X,
  Lightbulb,
  Upload,
  PlayCircle,
} from "lucide-react";
import { MathText } from "./MathText";
import type { Difficulty, PyqPaper, Question, QuestionType, Subject } from "@/types";

export function ArchiveClient() {
  const [tab, setTab] = useState<"papers" | "bank" | "bookmarks">("papers");

  // Papers state
  const [papers, setPapers] = useState<PyqPaper[]>([]);
  const [years, setYears] = useState<Array<{ year: number; count: number }>>([]);
  const [yearFilter, setYearFilter] = useState("All");
  const [examFilter, setExamFilter] = useState("All");
  const [paperSearch, setPaperSearch] = useState("");
  const [previewPaper, setPreviewPaper] = useState<PyqPaper | null>(null);

  // Question Bank state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qSubject, setQSubject] = useState("All");
  const [qDifficulty, setQDifficulty] = useState("All");
  const [qSearch, setQSearch] = useState("");
  const [expandedSolutions, setExpandedSolutions] = useState<Set<number>>(new Set());

  // Bookmarks state
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());
  const [bookmarks, setBookmarks] = useState<Array<{ bookmarkId: number; question: Question }>>([]);

  // Add Question Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newQ, setNewQ] = useState({
    subject: "Physics" as Subject,
    chapter: "",
    topic: "",
    difficulty: "Medium" as Difficulty,
    type: "MCQ" as QuestionType,
    year: "2025",
    question_text: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correct_answer: "0",
    solution_steps: "",
    formula_hint: "",
  });
  const [savingQ, setSavingQ] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Bulk Import Modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkJsonText, setBulkJsonText] = useState("");
  const [bulkReplaceExisting, setBulkReplaceExisting] = useState(true);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkSummary, setBulkSummary] = useState<{
    inserted: number;
    updated: number;
    skipped: number;
    dedupedRemoved: number;
    totalQuestionsInDb: number;
  } | null>(null);

  const loadPapers = useCallback(async () => {
    const params = new URLSearchParams({
      year: yearFilter,
      exam: examFilter,
      search: paperSearch,
    });
    const res = await fetch(`/api/pyq-papers?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setPapers(data.papers ?? []);
      setYears(data.years ?? []);
    }
  }, [yearFilter, examFilter, paperSearch]);

  const loadQuestions = useCallback(async () => {
    const params = new URLSearchParams({
      subject: qSubject,
      difficulty: qDifficulty,
      search: qSearch,
    });
    const res = await fetch(`/api/questions?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions ?? []);
    }
  }, [qSubject, qDifficulty, qSearch]);

  const loadBookmarks = useCallback(async () => {
    const res = await fetch("/api/bookmarks");
    if (res.ok) {
      const data = await res.json();
      setBookmarks(data.bookmarks ?? []);
      setBookmarkedIds(new Set(data.bookmarkedIds ?? []));
    }
  }, []);

  useEffect(() => {
    loadPapers();
  }, [loadPapers]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  async function toggleBookmark(questionId: number) {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId }),
    });
    if (res.ok) {
      loadBookmarks();
    }
  }

  function toggleSolution(id: number) {
    setExpandedSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    setSavingQ(true);
    try {
      const payload = {
        subject: newQ.subject,
        chapter: newQ.chapter,
        topic: newQ.topic || newQ.chapter,
        difficulty: newQ.difficulty,
        type: newQ.type,
        year: newQ.year ? Number(newQ.year) : null,
        question_text: newQ.question_text,
        options:
          newQ.type === "MCQ" ? [newQ.optA, newQ.optB, newQ.optC, newQ.optD] : null,
        correct_answer: newQ.correct_answer,
        solution_steps: newQ.solution_steps,
        formula_hint: newQ.formula_hint || null,
      };
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAddError(data.error || "Failed to add question");
        setSavingQ(false);
        return;
      }
      setShowAddModal(false);
      setSavingQ(false);
      loadQuestions();
    } catch {
      setAddError("Network error");
      setSavingQ(false);
    }
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    setBulkError(null);
    setBulkSummary(null);
    setBulkLoading(true);
    try {
      const parsedJson = JSON.parse(bulkJsonText);
      const questionsArray = Array.isArray(parsedJson) ? parsedJson : parsedJson?.questions;
      if (!Array.isArray(questionsArray) || questionsArray.length === 0) {
        setBulkError("Provide a non-empty JSON array of questions or { questions: [...] }.");
        setBulkLoading(false);
        return;
      }
      const res = await fetch("/api/questions/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: questionsArray,
          replaceExisting: bulkReplaceExisting,
          dedupeTableFirst: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBulkError(data.error || "Import failed");
      } else {
        setBulkSummary(data);
        loadQuestions();
      }
    } catch (err) {
      setBulkError(err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON");
    } finally {
      setBulkLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="gradient-frame-brand p-1.5 rounded-[28px] shadow-md">
        <div className="soft-blush-card rounded-[22px] p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#14141F]">
                <span className="gradient-text-brand">173 PYQ Papers</span> (2002–2025) & Question
                Bank
              </h1>
              <p className="text-slate-600 text-sm mt-1">
                All 173 JEE Main & AIEEE PDF papers imported from the GitHub Gist, plus interactive
                question bank with solutions & custom question creator.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://gist.github.com/Alimammiya/e43d183e0b819f730355a5088845f42b"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#14141F] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Physics Notes <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://gist.github.com/Alimammiya/a14a02ac6953761ae8018fa8df9704e6"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#14141F] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Chemistry Notes <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://gist.github.com/Alimammiya/d4279f7660aa6eca1fc873d81a4fdeaf"
                target="_blank"
                rel="noreferrer"
                className="gradient-btn-brand px-3.5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Source Gist <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("papers")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              tab === "papers"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Official PYQ PDFs (173)
          </button>
          <button
            type="button"
            onClick={() => setTab("bank")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              tab === "bank" ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Interactive Question Bank ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("bookmarks")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              tab === "bookmarks"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Bookmarked ({bookmarks.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBulkError(null);
              setBulkSummary(null);
              setShowBulkModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Upload className="w-4 h-4 text-indigo-600" />
            Bulk Import JSON
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Custom Question
          </button>
        </div>
      </div>

      {/* TAB 1: 173 PYQ PDFs */}
      {tab === "papers" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap gap-3 items-center">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Years (2002–2025)</option>
              {years.map((y) => (
                <option key={y.year} value={String(y.year)}>
                  {y.year} ({y.count} papers)
                </option>
              ))}
            </select>

            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Exams</option>
              <option value="JEE Main">JEE Main (2013–2025)</option>
              <option value="AIEEE">AIEEE (2002–2012)</option>
            </select>

            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={paperSearch}
                onChange={(e) => setPaperSearch(e.target.value)}
                placeholder="Search by shift, date, January, April..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <span className="text-xs font-semibold text-slate-500">
              Showing {papers.length} papers
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {papers.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3 hover:border-indigo-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      {p.exam_name} · {p.year}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {p.session_or_mode}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">{p.title}</h3>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <Link
                    href={`/papers/${p.id}`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    Solve CBT OMR
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreviewPaper(p)}
                    className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <a
                    href={p.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 px-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold inline-flex items-center justify-center"
                    title="Open Google Drive PDF"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE QUESTION BANK */}
      {tab === "bank" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap gap-3 items-center">
            <select
              value={qSubject}
              onChange={(e) => setQSubject(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
            </select>

            <select
              value={qDifficulty}
              onChange={(e) => setQDifficulty(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={qSearch}
                onChange={(e) => setQSearch(e.target.value)}
                placeholder="Search chapter, topic, or question text..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q) => {
              const expanded = expandedSolutions.has(q.id);
              const isBookmarked = bookmarkedIds.has(q.id);
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">
                        {q.subject} · {q.chapter}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                        {q.difficulty} · {q.type}
                      </span>
                      {q.year && <span className="text-xs text-slate-500">{q.year}</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(q.id)}
                      className={`p-1.5 rounded-lg border ${
                        isBookmarked
                          ? "bg-amber-50 border-amber-300 text-amber-600"
                          : "border-slate-200 text-slate-400 hover:text-amber-500"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <div className="text-sm text-slate-900 leading-relaxed">
                    <MathText text={q.question_text} />
                  </div>

                  {q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs flex gap-2"
                        >
                          <span className="font-bold">({String.fromCharCode(65 + idx)})</span>
                          <MathText text={opt} />
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleSolution(q.id)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {expanded ? "Hide Answer & Solution" : "View Answer & Step-by-Step Solution"}
                  </button>

                  {expanded && (
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4 space-y-2 text-xs">
                      <div className="font-bold text-emerald-700">
                        Correct Answer:{" "}
                        {q.type === "MCQ"
                          ? `Option (${String.fromCharCode(65 + Number(q.correct_answer))})`
                          : q.correct_answer}
                      </div>
                      {q.formula_hint && (
                        <div className="bg-white/80 p-2 rounded-lg border border-indigo-100 text-indigo-800 flex items-start gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <MathText text={q.formula_hint} />
                        </div>
                      )}
                      <div className="text-slate-800 text-sm leading-relaxed">
                        <MathText text={q.solution_steps} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BOOKMARKS */}
      {tab === "bookmarks" && (
        <div className="space-y-4">
          {bookmarks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No bookmarked questions yet. Click the bookmark icon on any question while practicing
              or reviewing solutions!
            </div>
          ) : (
            bookmarks.map(({ bookmarkId, question: q }) => (
              <div
                key={bookmarkId}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">
                    {q.subject} · {q.chapter} ({q.difficulty})
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Remove Bookmark
                  </button>
                </div>
                <div className="text-sm text-slate-900">
                  <MathText text={q.question_text} />
                </div>
                <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-3.5 text-xs space-y-1.5">
                  <div className="font-bold text-emerald-700">
                    Answer:{" "}
                    {q.type === "MCQ"
                      ? `Option (${String.fromCharCode(65 + Number(q.correct_answer))})`
                      : q.correct_answer}
                  </div>
                  <div className="text-sm text-slate-800">
                    <MathText text={q.solution_steps} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PDF Preview Modal */}
      {previewPaper && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-slate-900">{previewPaper.title}</div>
                <div className="text-xs text-slate-500">
                  {previewPaper.exam_name} · {previewPaper.session_or_mode}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/papers/${previewPaper.id}`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <PlayCircle className="w-3.5 h-3.5" /> Solve CBT OMR
                </Link>
                <a
                  href={previewPaper.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  Open in New Tab <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`https://drive.google.com/file/d/${previewPaper.drive_file_id}/preview`}
              className="flex-1 w-full border-0"
              title={previewPaper.title}
            />
          </div>
        </div>
      )}

      {/* Add Custom Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-base text-slate-900">
                  Add Question & Solution to Database
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {addError}
              </div>
            )}

            <form onSubmit={handleAddQuestion} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Subject</label>
                  <select
                    value={newQ.subject}
                    onChange={(e) => setNewQ({ ...newQ, subject: e.target.value as Subject })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Difficulty</label>
                  <select
                    value={newQ.difficulty}
                    onChange={(e) =>
                      setNewQ({ ...newQ, difficulty: e.target.value as Difficulty })
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Type</label>
                  <select
                    value={newQ.type}
                    onChange={(e) =>
                      setNewQ({ ...newQ, type: e.target.value as QuestionType })
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="MCQ">MCQ</option>
                    <option value="NUMERICAL">NUMERICAL</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Year</label>
                  <input
                    type="number"
                    value={newQ.year}
                    onChange={(e) => setNewQ({ ...newQ, year: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Chapter *</label>
                  <input
                    required
                    value={newQ.chapter}
                    onChange={(e) => setNewQ({ ...newQ, chapter: e.target.value })}
                    placeholder="e.g. Electrostatics"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Topic</label>
                  <input
                    value={newQ.topic}
                    onChange={(e) => setNewQ({ ...newQ, topic: e.target.value })}
                    placeholder="e.g. Gauss Law"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Question Text * (Supports LaTeX $...$)
                </label>
                <textarea
                  required
                  rows={3}
                  value={newQ.question_text}
                  onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              {newQ.type === "MCQ" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Option A"
                    value={newQ.optA}
                    onChange={(e) => setNewQ({ ...newQ, optA: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Option B"
                    value={newQ.optB}
                    onChange={(e) => setNewQ({ ...newQ, optB: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Option C"
                    value={newQ.optC}
                    onChange={(e) => setNewQ({ ...newQ, optC: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Option D"
                    value={newQ.optD}
                    onChange={(e) => setNewQ({ ...newQ, optD: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300"
                  />
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Correct Option</label>
                    <select
                      value={newQ.correct_answer}
                      onChange={(e) => setNewQ({ ...newQ, correct_answer: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="0">Option A</option>
                      <option value="1">Option B</option>
                      <option value="2">Option C</option>
                      <option value="3">Option D</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold mb-1">Correct Numerical Value *</label>
                  <input
                    required
                    value={newQ.correct_answer}
                    onChange={(e) => setNewQ({ ...newQ, correct_answer: e.target.value })}
                    placeholder="e.g. 42"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold mb-1">Formula / Hint</label>
                <input
                  value={newQ.formula_hint}
                  onChange={(e) => setNewQ({ ...newQ, formula_hint: e.target.value })}
                  placeholder="e.g. $F = ma$"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Step-by-Step Solution *</label>
                <textarea
                  required
                  rows={3}
                  value={newQ.solution_steps}
                  onChange={(e) => setNewQ({ ...newQ, solution_steps: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQ}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold"
                >
                  {savingQ ? "Saving..." : "Save Question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk JSON Import Modal (With Deduplicate & Replace) */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-base text-slate-900">
                  Bulk Import Questions (No Duplicates)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Paste a JSON array of questions (up to 500 per batch). Matching questions are
              automatically replaced or skipped so duplicates are never added to the database.
            </p>

            {bulkError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {bulkError}
              </div>
            )}

            {bulkSummary && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <div className="font-bold">Import Complete</div>
                <div>
                  Inserted: <strong>{bulkSummary.inserted}</strong> · Replaced:{" "}
                  <strong>{bulkSummary.updated}</strong> · Skipped:{" "}
                  <strong>{bulkSummary.skipped}</strong> · Total DB Questions:{" "}
                  <strong>{bulkSummary.totalQuestionsInDb}</strong>
                </div>
              </div>
            )}

            <form onSubmit={handleBulkImport} className="space-y-3 text-xs">
              <textarea
                required
                rows={9}
                value={bulkJsonText}
                onChange={(e) => setBulkJsonText(e.target.value)}
                placeholder={`[\n  {\n    "subject": "Physics",\n    "chapter": "Electrostatics",\n    "topic": "Gauss Law",\n    "difficulty": "Medium",\n    "type": "MCQ",\n    "year": 2024,\n    "shift": "27 Jan Shift 1",\n    "question_text": "...",\n    "options": ["A", "B", "C", "D"],\n    "correct_answer": "0",\n    "solution_steps": "..."\n  }\n]`}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-[11px]"
              />

              <label className="inline-flex items-center gap-2 text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={bulkReplaceExisting}
                  onChange={(e) => setBulkReplaceExisting(e.target.checked)}
                />
                Replace existing matching questions (uncheck to skip duplicates instead)
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={bulkLoading}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-60"
                >
                  {bulkLoading ? "Importing..." : "Run Bulk Import"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
