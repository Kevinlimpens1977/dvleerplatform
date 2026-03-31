"use client";

import Link from "next/link";
import styles from "./LessonCard.module.css";
import type { Lesson, LessonProgress } from "@/types";

interface LessonCardProps {
  lesson: Lesson;
  progress?: LessonProgress | null;
  index: number;
}

export default function LessonCard({ lesson, progress, index }: LessonCardProps) {
  const status = progress?.status || "not_started";
  const blocksDone = progress?.lastBlockId ? 1 : 0; // simplified for now

  const statusConfig = {
    not_started: { label: "Niet gestart", className: styles.statusNotStarted },
    in_progress: { label: "Bezig", className: styles.statusInProgress },
    completed: { label: "Afgerond", className: styles.statusCompleted },
  };

  const { label, className } = statusConfig[status];

  const originBadge = {
    baseline: { label: "Baseline", className: styles.originBaseline },
    inserted: { label: "Extra", className: styles.originInserted },
    extension: { label: "Uitbreiding", className: styles.originExtension },
  };

  return (
    <Link
      href={`/les/${lesson.id}`}
      className={`${styles.card} card card-interactive`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className={styles.cardHeader}>
        <span className={styles.lessonNumber}>Les {Math.ceil(lesson.orderIndex / 1000)}</span>
        <span className={`${styles.status} ${className}`}>{label}</span>
      </div>
      <h3 className={styles.title}>{lesson.title}</h3>
      <div className={styles.meta}>
        <span className={styles.duration}>{lesson.durationMin} min</span>
        <span className={`${styles.origin} ${originBadge[lesson.origin].className}`}>
          {originBadge[lesson.origin].label}
        </span>
      </div>
      {status === "in_progress" && (
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: "30%" }} />
        </div>
      )}
      {status === "completed" && (
        <div className={styles.completedIcon}>✓</div>
      )}
    </Link>
  );
}
