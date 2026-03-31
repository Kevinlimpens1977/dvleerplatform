"use client";

import styles from "./TextBlock.module.css";
import type { BlockData } from "@/types";

interface TextBlockProps {
  data: BlockData;
}

export default function TextBlock({ data }: TextBlockProps) {
  if (data.type !== "text") return null;

  return (
    <div className={styles.container}>
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: data.content }}
      />
    </div>
  );
}
