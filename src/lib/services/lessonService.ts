import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Lesson } from "@/types";

const COLLECTION = "lessons";

export async function getLessons(publishedOnly = false): Promise<Lesson[]> {
  const q = query(collection(db, COLLECTION), orderBy("orderIndex"));
  const snap = await getDocs(q);
  const lessons = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Lesson));
  return publishedOnly ? lessons.filter((l) => l.published) : lessons;
}

export async function getLesson(id: string): Promise<Lesson | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Lesson) : null;
}

export async function createLesson(
  data: Omit<Lesson, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateLesson(
  id: string,
  data: Partial<Lesson>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteLesson(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function publishLesson(
  id: string,
  published: boolean
): Promise<void> {
  await updateLesson(id, { published });
}
