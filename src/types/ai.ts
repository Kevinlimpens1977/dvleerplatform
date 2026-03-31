export type AIJobKind =
  | "rewrite"
  | "translate"
  | "summarize"
  | "quiz_generate"
  | "image_generate"
  | "text_generate";

export type AIJobStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "retry_scheduled";

export interface AIJob {
  id: string;
  kind: AIJobKind;
  status: AIJobStatus;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  costEstimate?: number;
  retries: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
