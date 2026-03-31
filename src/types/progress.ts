export type LessonStatus = "not_started" | "in_progress" | "completed";

export type LessonResult =
  | { type: "grade"; value: number }
  | { type: "pass_fail"; passed: boolean }
  | { type: "sufficient"; sufficient: boolean }
  | { type: "completed"; completed: boolean };

export interface LessonProgress {
  lessonId: string;
  uid: string;
  status: LessonStatus;
  lastBlockId: string | null;
  result: LessonResult | null;
  answers: QuizAnswer[];
  updatedAt: string;
}

export interface QuizAnswer {
  blockId: string;
  selectedIndex: number;
  correct: boolean;
  answeredAt: string;
}
