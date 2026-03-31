/**
 * Centralized API endpoint configuration.
 * All API URLs are defined here to prevent hardcoded strings in components.
 */

const API_BASE = "/api";

// AI endpoints
export const AI_REWRITE_URL = `${API_BASE}/ai/rewrite`;
export const AI_TRANSLATE_URL = `${API_BASE}/ai/translate`;
export const AI_SUMMARIZE_URL = `${API_BASE}/ai/summarize`;
export const AI_QUIZ_URL = `${API_BASE}/ai/quiz`;
export const AI_IMAGE_URL = `${API_BASE}/ai/image`;
export const AI_JOBS_URL = `${API_BASE}/ai/jobs`;

// Media endpoints
export const MEDIA_SEARCH_URL = `${API_BASE}/media/search`;
export const MEDIA_CLIP_URL = `${API_BASE}/media/clip`;
export const MEDIA_ATTACH_URL = `${API_BASE}/media/attach`;

export function mediaItemUrl(provider: string, id: string) {
  return `${API_BASE}/media/item/${provider}/${id}`;
}

export function mediaTranscriptUrl(provider: string, id: string) {
  return `${API_BASE}/media/transcript/${provider}/${id}`;
}
