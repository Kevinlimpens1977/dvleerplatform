"use client";

import styles from "./VideoBlock.module.css";
import type { BlockData } from "@/types";

interface VideoBlockProps {
  data: BlockData;
}

function getYouTubeEmbedUrl(url: string): string {
  // Handle various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return url;
}

export default function VideoBlock({ data }: VideoBlockProps) {
  if (data.type !== "video") return null;

  const embedUrl =
    data.provider === "youtube"
      ? getYouTubeEmbedUrl(data.embedUrl)
      : data.embedUrl;

  return (
    <div className={styles.container}>
      {data.title && <h3 className={styles.title}>{data.title}</h3>}
      <div className={styles.playerWrapper}>
        <iframe
          src={embedUrl}
          className={styles.player}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={data.title || "Video"}
        />
      </div>
      <div className={styles.providerBadge}>
        {data.provider === "youtube" && "YouTube"}
        {data.provider === "beeldengeluid" && "Beeld & Geluid"}
        {data.provider === "daan" && "DAAN"}
        {data.provider === "mediamatch" && "MediaMatch"}
        {data.provider === "storage" && "Geüpload"}
      </div>
    </div>
  );
}
