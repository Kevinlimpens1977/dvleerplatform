"use client";

import { useEffect, useRef } from "react";
import type { BlockType } from "@/types";
import styles from "./AddBlockMenu.module.css";

interface AddBlockMenuProps {
  onAdd: (type: BlockType) => void;
  onClose: () => void;
}

const BLOCK_OPTIONS: { type: BlockType; icon: string; label: string; description: string }[] = [
  { type: "text", icon: "📝", label: "Tekst", description: "Rich text content" },
  { type: "video", icon: "🎬", label: "Video", description: "YouTube embed" },
  { type: "quiz", icon: "❓", label: "Quiz", description: "Meerkeuzevraag" },
  { type: "image", icon: "🖼️", label: "Afbeelding", description: "Afbeelding met bijschrift" },
  { type: "assignment", icon: "📋", label: "Opdracht", description: "Leerlingopdracht" },
];

export default function AddBlockMenu({ onAdd, onClose }: AddBlockMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div className={styles.menu} ref={ref}>
      <div className={styles.header}>
        <span className={styles.title}>Block toevoegen</span>
      </div>
      <div className={styles.options}>
        {BLOCK_OPTIONS.map((option) => (
          <button
            key={option.type}
            className={styles.option}
            onClick={() => onAdd(option.type)}
          >
            <span className={styles.icon}>{option.icon}</span>
            <div>
              <span className={styles.label}>{option.label}</span>
              <span className={styles.description}>{option.description}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
