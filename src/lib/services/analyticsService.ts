import {
  collection,
  getDocs,
  query,
  collectionGroup,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { LessonProgress } from "@/types";

export interface StudentSummary {
  uid: string;
  email: string;
  name: string;
  lessonsCompleted: number;
  lessonsInProgress: number;
  totalQuizAnswers: number;
  correctQuizAnswers: number;
  lastActive: string | null;
}

export interface LessonAnalytics {
  lessonId: string;
  lessonTitle: string;
  studentsStarted: number;
  studentsCompleted: number;
  averageQuizScore: number;
  quizBreakdown: {
    blockId: string;
    totalAnswers: number;
    correctAnswers: number;
    percentCorrect: number;
  }[];
}

/**
 * Get all student users from Firestore
 */
export async function getAllStudents(): Promise<{ uid: string; email: string; name: string }[]> {
  const snap = await getDocs(collection(db, "users"));
  const students: { uid: string; email: string; name: string }[] = [];
  snap.docs.forEach((d) => {
    const data = d.data();
    if (data.role !== "admin") {
      students.push({
        uid: d.id,
        email: data.email || "",
        name: data.name || data.email?.split("@")[0] || "Onbekend",
      });
    }
  });
  return students;
}

/**
 * Get all progress data across all students
 * Uses collectionGroup to query all "lessons" subcollections under "progress"
 * Falls back to per-student queries if collectionGroup fails (requires index)
 */
export async function getAllProgressData(): Promise<(LessonProgress & { uid: string })[]> {
  try {
    const snap = await getDocs(collectionGroup(db, "lessons"));
    const results: (LessonProgress & { uid: string })[] = [];
    snap.docs.forEach((d) => {
      const data = d.data() as LessonProgress;
      // Extract uid from the path: progress/{uid}/lessons/{lessonId}
      const pathParts = d.ref.path.split("/");
      if (pathParts[0] === "progress" && pathParts.length >= 4) {
        const uid = pathParts[1];
        if (uid && data.lessonId) {
          results.push({ ...data, uid });
        }
      }
    });
    return results;
  } catch (err) {
    console.warn("collectionGroup query failed, falling back to per-student queries:", err);
    // Fallback: query each student individually
    const students = await getAllStudents();
    const results: (LessonProgress & { uid: string })[] = [];
    for (const student of students) {
      try {
        const snap = await getDocs(collection(db, "progress", student.uid, "lessons"));
        snap.docs.forEach((d) => {
          const data = d.data() as LessonProgress;
          results.push({ ...data, uid: student.uid });
        });
      } catch {
        // Skip students with no progress
      }
    }
    return results;
  }
}

/**
 * Build per-student summaries
 */
export function buildStudentSummaries(
  students: { uid: string; email: string; name: string }[],
  progressData: (LessonProgress & { uid: string })[]
): StudentSummary[] {
  return students.map((student) => {
    const studentProgress = progressData.filter((p) => p.uid === student.uid);
    const completed = studentProgress.filter((p) => p.status === "completed").length;
    const inProgress = studentProgress.filter((p) => p.status === "in_progress").length;
    const allAnswers = studentProgress.flatMap((p) => p.answers || []);
    const correctAnswers = allAnswers.filter((a) => a.correct).length;

    const lastUpdated = studentProgress
      .map((p) => p.updatedAt)
      .filter(Boolean)
      .sort()
      .reverse()[0] || null;

    return {
      uid: student.uid,
      email: student.email,
      name: student.name,
      lessonsCompleted: completed,
      lessonsInProgress: inProgress,
      totalQuizAnswers: allAnswers.length,
      correctQuizAnswers: correctAnswers,
      lastActive: lastUpdated,
    };
  });
}

/**
 * Build per-lesson analytics
 */
export function buildLessonAnalytics(
  lessons: { id: string; title: string }[],
  progressData: (LessonProgress & { uid: string })[]
): LessonAnalytics[] {
  return lessons.map((lesson) => {
    const lessonProgress = progressData.filter((p) => p.lessonId === lesson.id);
    const started = lessonProgress.length;
    const completed = lessonProgress.filter((p) => p.status === "completed").length;
    const allAnswers = lessonProgress.flatMap((p) => p.answers || []);

    // Group by blockId for quiz breakdown
    const blockMap = new Map<string, { total: number; correct: number }>();
    for (const answer of allAnswers) {
      const existing = blockMap.get(answer.blockId) || { total: 0, correct: 0 };
      existing.total++;
      if (answer.correct) existing.correct++;
      blockMap.set(answer.blockId, existing);
    }

    const totalCorrect = allAnswers.filter((a) => a.correct).length;
    const avgScore = allAnswers.length > 0 ? Math.round((totalCorrect / allAnswers.length) * 100) : 0;

    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      studentsStarted: started,
      studentsCompleted: completed,
      averageQuizScore: avgScore,
      quizBreakdown: Array.from(blockMap.entries()).map(([blockId, data]) => ({
        blockId,
        totalAnswers: data.total,
        correctAnswers: data.correct,
        percentCorrect: Math.round((data.correct / data.total) * 100),
      })),
    };
  });
}
