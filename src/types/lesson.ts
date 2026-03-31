export type LessonOrigin = "baseline" | "inserted" | "extension";

export interface Lesson {
  id: string;
  title: string;
  orderIndex: number;
  published: boolean;
  origin: LessonOrigin;
  baselineLocked: boolean;
  durationMin: number;
  tags: string[];
  versionId: string;
  createdAt: string;
  updatedAt: string;
}
