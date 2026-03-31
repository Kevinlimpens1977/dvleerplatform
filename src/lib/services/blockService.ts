import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { LessonBlock } from "@/types";

const COLLECTION = "lessonBlocks";

export async function getBlocksByLesson(
  lessonId: string
): Promise<LessonBlock[]> {
  const q = query(
    collection(db, COLLECTION),
    where("lessonId", "==", lessonId)
  );
  const snap = await getDocs(q);
  const blocks = snap.docs.map((d) => ({ id: d.id, ...d.data() } as LessonBlock));
  return blocks.sort((a, b) => a.order - b.order);
}

export async function createBlock(
  data: Omit<LessonBlock, "id">
): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), data);
  return docRef.id;
}

export async function updateBlock(
  id: string,
  data: Partial<LessonBlock>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteBlock(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function batchUpdateBlockOrder(
  updates: { id: string; order: number }[]
): Promise<void> {
  const batch = writeBatch(db);
  for (const { id, order } of updates) {
    batch.update(doc(db, COLLECTION, id), { order });
  }
  await batch.commit();
}
