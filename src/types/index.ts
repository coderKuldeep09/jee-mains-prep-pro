export type Subject = "Physics" | "Chemistry" | "Mathematics";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type QuestionType = "MCQ" | "NUMERICAL";
export type SessionMode = "PRACTICE" | "MOCK";
export type SessionStatus = "IN_PROGRESS" | "COMPLETED";

export interface User {
  id: number;
  name: string;
  email: string;
  target_exam: string;
  created_at: string;
}

export interface Question {
  id: number;
  subject: Subject;
  chapter: string;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  year: number | null;
  shift: string | null;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  solution_steps: string;
  formula_hint: string | null;
  source: string;
  created_by: number | null;
}

export interface PyqPaper {
  id: number;
  year: number;
  exam_name: string;
  title: string;
  session_or_mode: string;
  pdf_url: string;
  drive_file_id: string;
  gist_source: string;
}

export interface TestSession {
  id: number;
  user_id: number;
  mode: SessionMode;
  title: string;
  subjects: Subject[];
  difficulties: Difficulty[];
  chapters: string[];
  question_types: QuestionType[];
  total_questions: number;
  time_limit_sec: number;
  time_taken_sec: number;
  positive_marks: number;
  negative_marks: number;
  status: SessionStatus;
  score: number;
  max_score: number;
  correct_count: number;
  wrong_count: number;
  unattempted_count: number;
  accuracy: number;
  started_at: string;
  completed_at: string | null;
}

export interface SessionAttempt {
  id: number;
  session_id: number;
  question_id: number;
  question_order: number;
  user_answer: string | null;
  is_correct: boolean | null;
  is_marked_review: boolean;
  is_visited: boolean;
  marks_awarded: number;
  time_spent_sec: number;
  question?: Question;
}
