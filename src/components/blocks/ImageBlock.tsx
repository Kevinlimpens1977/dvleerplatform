"use client";

import styles from "./ImageBlock.module.css";
import type { BlockData } from "@/types";

interface ImageBlockProps {
  data: BlockData;
}

export default function ImageBlock({ data }: ImageBlockProps) {
  if (data.type !== "image") return null;

  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.url}
          alt={data.alt}
          className={styles.image}
        />
      </div>
      {data.caption && <p className={styles.caption}>{data.caption}</p>}
    </div>
  );
}
