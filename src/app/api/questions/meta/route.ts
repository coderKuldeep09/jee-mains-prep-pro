import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  const db = await getDb();
  const url = new URL(req.url);

  const subjectsParam = url.searchParams.get("subjects");
  const difficultiesParam = url.searchParams.get("difficulties");
  const chaptersParam = url.searchParams.get("chapters");
  const typesParam = url.searchParams.get("types");
  const yearParam = url.searchParams.get("year");

  const allRows = await db.queryAll<{
    id: number;
    subject: string;
    chapter: string;
    difficulty: string;
    type: string;
    year: number | null;
    shift: string | null;
  }>(
    "SELECT id, subject, chapter, difficulty, type, year, shift FROM questions WHERE created_by IS NULL OR created_by = ?",
    [user?.id ?? -1]
  );

  const seenRows = await db.queryAll<{ question_id: number }>(
    `SELECT DISTINCT sa.question_id
     FROM session_attempts sa
     JOIN test_sessions ts ON ts.id = sa.session_id
     WHERE ts.user_id = ?`,
    [user?.id ?? -1]
  );
  const seenSet = new Set(seenRows.map((r) => Number(r.question_id)));

  const chaptersBySubject: Record<string, string[]> = {
    Physics: [],
    Chemistry: [],
    Mathematics: [],
  };

  const chapterSets: Record<string, Set<string>> = {
    Physics: new Set(),
    Chemistry: new Set(),
    Mathematics: new Set(),
  };

  const bySubject: Record<string, number> = { Physics: 0, Chemistry: 0, Mathematics: 0 };
  const byDifficulty: Record<string, number> = { Easy: 0, Medium: 0, Hard: 0 };
  const byType: Record<string, number> = { MCQ: 0, NUMERICAL: 0 };

  for (const r of allRows) {
    chapterSets[r.subject]?.add(r.chapter);
    bySubject[r.subject] = (bySubject[r.subject] ?? 0) + 1;
    byDifficulty[r.difficulty] = (byDifficulty[r.difficulty] ?? 0) + 1;
    byType[r.type] = (byType[r.type] ?? 0) + 1;
  }

  for (const subj of Object.keys(chaptersBySubject)) {
    chaptersBySubject[subj] = Array.from(chapterSets[subj]).sort();
  }

  const subjectsFilter = subjectsParam ? subjectsParam.split(",").filter(Boolean) : [];
  const diffFilter = difficultiesParam ? difficultiesParam.split(",").filter(Boolean) : [];
  const chapFilter = chaptersParam ? chaptersParam.split(",").filter(Boolean) : [];
  const typeFilter = typesParam ? typesParam.split(",").filter(Boolean) : [];

  const matchingRows = allRows.filter((r) => {
    if (subjectsFilter.length > 0 && !subjectsFilter.includes(r.subject)) return false;
    if (diffFilter.length > 0 && !diffFilter.includes(r.difficulty)) return false;
    if (chapFilter.length > 0 && !chapFilter.includes(r.chapter)) return false;
    if (typeFilter.length > 0 && !typeFilter.includes(r.type)) return false;
    if (yearParam && yearParam !== "All") {
      if (yearParam === "2025") {
        if (r.year !== 2025) return false;
      } else if (yearParam === "PRE_2025") {
        if (r.year === 2025) return false;
      } else if (Number.isInteger(Number(yearParam)) && r.year !== Number(yearParam)) {
        return false;
      }
    }
    return true;
  });

  const unseenMatchingCount = matchingRows.filter((r) => !seenSet.has(r.id)).length;
  const year2025Count = allRows.filter((r) => r.year === 2025).length;

  const yearCountMap = new Map<number, number>();
  for (const r of allRows) {
    if (r.year) {
      yearCountMap.set(r.year, (yearCountMap.get(r.year) ?? 0) + 1);
    }
  }
  const byYear = Array.from(yearCountMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);

  return NextResponse.json({
    totalQuestions: allRows.length,
    year2025Count,
    byYear,
    matchingCount: matchingRows.length,
    unseenMatchingCount,
    chaptersBySubject,
    bySubject,
    byDifficulty,
    byType,
  });
}
