import {
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { LessonProgress, QuizAnswer } from "@/types";

function progressRef(uid: string, lessonId: string) {
  return doc(db, "progress", uid, "lessons", lessonId);
}

export async function getProgress(
  uid: string,
  lessonId: string
): Promise<LessonProgress | null> {
  const snap = await getDoc(progressRef(uid, lessonId));
  return snap.exists() ? (snap.data() as LessonProgress) : null;
}

export async function getAllProgress(uid: string): Promise<LessonProgress[]> {
  const snap = await getDocs(collection(db, "progress", uid, "lessons"));
  return snap.docs.map((d) => d.data() as LessonProgress);
}

export async function updateProgress(
  uid: string,
  lessonId: string,
  data: Partial<LessonProgress>
): Promise<void> {
  await setDoc(
    progressRef(uid, lessonId),
    { ...data, uid, lessonId, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function saveQuizAnswer(
  uid: string,
  lessonId: string,
  answer: QuizAnswer
): Promise<void> {
  const existing = await getProgress(uid, lessonId);
  const answers = existing?.answers || [];
  // Replace if same blockId, otherwise append
  const filtered = answers.filter((a) => a.blockId !== answer.blockId);
  filtered.push(answer);
  await updateProgress(uid, lessonId, { answers: filtered });
}

export async function getClassProgress(
  lessonId: string,
  studentIds: string[]
): Promise<LessonProgress[]> {
  // Fetch progress for all students of a class for a specific lesson
  const results: LessonProgress[] = [];
  for (const uid of studentIds) {
    const progress = await getProgress(uid, lessonId);
    if (progress) results.push(progress);
  }
  return results;
}
