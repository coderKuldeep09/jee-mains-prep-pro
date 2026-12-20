import type { Difficulty, Question, QuestionType, Subject } from "@/types";

export interface RawQuestionRow {
  id: number;
  subject: Subject;
  chapter: string;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  year: number | null;
  shift: string | null;
  question_text: string;
  options_json: string | null;
  correct_answer: string;
  solution_steps: string;
  formula_hint: string | null;
  source: string;
  created_by: number | null;
}

export function mapQuestionRow(row: RawQuestionRow, hideAnswers = false): Question {
  const options = row.options_json ? (JSON.parse(row.options_json) as string[]) : null;
  return {
    id: row.id,
    subject: row.subject,
    chapter: row.chapter,
    topic: row.topic,
    difficulty: row.difficulty,
    type: row.type,
    year: row.year,
    shift: row.shift,
    question_text: row.question_text,
    options,
    correct_answer: hideAnswers ? "" : row.correct_answer,
    solution_steps: hideAnswers ? "" : row.solution_steps,
    formula_hint: hideAnswers ? null : row.formula_hint,
    source: row.source,
    created_by: row.created_by,
  };
}

export function checkAnswerCorrectness(
  type: QuestionType,
  userAnswer: string | null | undefined,
  correctAnswer: string
): boolean {
  if (userAnswer === null || userAnswer === undefined) return false;
  const trimmed = userAnswer.trim();
  if (trimmed === "") return false;

  if (type === "MCQ") {
    return trimmed === correctAnswer.trim();
  }

  // NUMERICAL: compare numerically with small floating tolerance (0.01)
  const uNum = Number(trimmed);
  const cNum = Number(correctAnswer.trim());
  if (Number.isNaN(uNum) || Number.isNaN(cNum)) {
    return trimmed.toLowerCase() === correctAnswer.trim().toLowerCase();
  }
  return Math.abs(uNum - cNum) <= 0.01;
}
