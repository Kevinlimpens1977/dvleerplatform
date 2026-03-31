export type BlockType =
  | "text"
  | "video"
  | "audio"
  | "image"
  | "quiz"
  | "assignment"
  | "transcript";

export interface LessonBlock {
  id: string;
  lessonId: string;
  type: BlockType;
  order: number;
  timeEstimateSec: number;
  data: BlockData;
}

export type BlockData =
  | TextBlockData
  | VideoBlockData
  | AudioBlockData
  | ImageBlockData
  | QuizBlockData
  | AssignmentBlockData
  | TranscriptBlockData;

export interface TextBlockData {
  type: "text";
  content: string;
  format: "html" | "markdown";
}

export interface VideoBlockData {
  type: "video";
  provider: "youtube" | "beeldengeluid" | "daan" | "mediamatch" | "storage";
  embedUrl: string;
  mediaRefId?: string;
  title?: string;
}

export interface AudioBlockData {
  type: "audio";
  url: string;
  title?: string;
  durationSec?: number;
}

export interface ImageBlockData {
  type: "image";
  url: string;
  alt: string;
  caption?: string;
}

export interface QuizBlockData {
  type: "quiz";
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  retryAllowed: boolean;
}

export interface AssignmentBlockData {
  type: "assignment";
  instruction: string;
  submissionType: "text" | "file" | "url";
  rubric?: string;
}

export interface TranscriptBlockData {
  type: "transcript";
  content: string;
  mediaRefId?: string;
  timestamps?: { time: number; text: string }[];
}
