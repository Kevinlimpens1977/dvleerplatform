"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import { getLessons } from "@/lib/services/lessonService";
import { getAllProgress } from "@/lib/services/progressService";
import LessonCard from "@/components/student/LessonCard";
import type { Lesson, LessonProgress } from "@/types";
import styles from "./dashboard.module.css";

export default function DashboardPage() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      try {
        const [lessonData, progressData] = await Promise.all([
          getLessons(true),
          getAllProgress(user.uid),
        ]);
        setLessons(lessonData);
        const map: Record<string, LessonProgress> = {};
        for (const p of progressData) {
          map[p.lessonId] = p;
        }
        setProgressMap(map);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user]);

  const completedCount = Object.values(progressMap).filter(
    (p) => p.status === "completed"
  ).length;
  const totalLessons = lessons.length;
  const progressPercent = totalLessons > 0
    ? Math.round((completedCount / totalLessons) * 100)
    : 0;

  // Find the lesson the student was last working on
  const inProgressLesson = lessons.find(
    (l) => progressMap[l.id]?.status === "in_progress"
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.greeting}>
          Welkom, {user?.displayName || user?.email?.split("@")[0] || "Leerling"}
        </h1>
        <p className={styles.subtitle}>
          Hier vind je al je lessen over digitale vaardigheden.
        </p>
      </div>

      <div className={styles.progressOverview}>
        <div className={styles.progressCard}>
          <span className={styles.progressLabel}>Totale voortgang</span>
          <div className={styles.progressBarOuter}>
            <div
              className={styles.progressBarInner}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className={styles.progressPercent}>{progressPercent}%</span>
        </div>
      </div>

      {inProgressLesson && (
        <section className={styles.continueSection}>
          <h2 className={styles.sectionTitle}>Ga verder</h2>
          <div className={styles.continueCard}>
            <LessonCard
              lesson={inProgressLesson}
              progress={progressMap[inProgressLesson.id]}
              index={0}
            />
          </div>
        </section>
      )}

      {/* Extra activiteiten */}
      <section className={styles.activitiesSection}>
        <h2 className={styles.sectionTitle}>
          🎮 Extra activiteiten
        </h2>
        <div className={styles.activitiesGrid}>
          <Link href="/activiteit/zoek-en-vind" className={styles.activityCard}>
            <div className={styles.activityIcon}>🔍</div>
            <div className={styles.activityInfo}>
              <h3 className={styles.activityTitle}>Zoek &amp; Vind</h3>
              <p className={styles.activityDescription}>
                Sleep de logo&apos;s naar de juiste plek in het klaslokaal
              </p>
            </div>
            <span className={styles.activityBadge}>Na les 1</span>
            <span className={styles.activityArrow}>→</span>
          </Link>
          <Link href="/activiteit/word-runner" className={styles.activityCard}>
            <div className={styles.activityIcon}>⌨️</div>
            <div className={styles.activityInfo}>
              <h3 className={styles.activityTitle}>Word Runner</h3>
              <p className={styles.activityDescription}>
                Typ de woorden voordat ze de eindzone bereiken
              </p>
            </div>
            <span className={styles.activityBadge}>Na les 2</span>
            <span className={styles.activityArrow}>→</span>
          </Link>
        </div>
      </section>

      <section className={styles.lessonsSection}>
        <h2 className={styles.sectionTitle}>
          Jouw lessen
          {totalLessons > 0 && (
            <span className={styles.lessonCount}>
              {completedCount}/{totalLessons} afgerond
            </span>
          )}
        </h2>

        {loading ? (
          <div className={styles.lessonsGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${styles.skeletonCard} skeleton`} />
            ))}
          </div>
        ) : lessons.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Nog geen lessen beschikbaar.</p>
            <span className={styles.emptyHint}>
              De Wikiwijs baseline wordt binnenkort geïmporteerd.
            </span>
          </div>
        ) : (
          <div className={styles.lessonsGrid}>
            {lessons.map((lesson, i) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                progress={progressMap[lesson.id]}
                index={i}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
