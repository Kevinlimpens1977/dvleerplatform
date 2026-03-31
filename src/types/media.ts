export type MediaProvider =
  | "youtube"
  | "beeldengeluid"
  | "daan"
  | "mediamatch"
  | "storage";

export interface MediaReference {
  id: string;
  provider: MediaProvider;
  assetId: string;
  embedUrl: string;
  clipInOut?: { inSec: number; outSec: number };
  rights: {
    useCase: string;
    constraints: string[];
  };
  metadata: {
    title: string;
    date?: string;
    thumbnailUrl?: string;
    durationSec?: number;
  };
  transcriptStatus: "none" | "requested" | "available" | "failed";
}
