"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getLessons, publishLesson } from "@/lib/services/lessonService";
import type { Lesson, LessonOrigin } from "@/types";
import styles from "./lessen.module.css";

type FilterType = "all" | LessonOrigin;
type FilterStatus = "all" | "published" | "draft";

function StatusBadge({ published }: { published: boolean }) {
  return (
    <span className={published ? "badge badge-success" : "badge badge-warning"}>
      {published ? "Gepubliceerd" : "Draft"}
    </span>
  );
}

function OriginBadge({ origin }: { origin: LessonOrigin }) {
  const config = {
    baseline: { label: "Baseline", className: "badge badge-primary" },
    inserted: { label: "Inserted", className: "badge badge-muted" },
    extension: { label: "Extension", className: "badge badge-accent" },
  };
  const { label, className } = config[origin];
  return <span className={className}>{label}</span>;
}

export default function AdminLessenPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<FilterType>("all");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");

  useEffect(() => {
    async function load() {
      try {
        const data = await getLessons();
        setLessons(data);
      } catch (err) {
        console.error("Failed to load lessons:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handlePublishToggle = async (lesson: Lesson) => {
    try {
      await publishLesson(lesson.id, !lesson.published);
      setLessons((prev) =>
        prev.map((l) =>
          l.id === lesson.id ? { ...l, published: !l.published } : l
        )
      );
    } catch (err) {
      console.error("Failed to toggle publish:", err);
    }
  };

  const filtered = lessons.filter((l) => {
    if (search && !l.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter !== "all" && l.origin !== typeFilter) return false;
    if (statusFilter === "published" && !l.published) return false;
    if (statusFilter === "draft" && l.published) return false;
    return true;
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Lessen</h1>
          <p className={styles.subtitle}>
            {lessons.length} lessen · {lessons.filter((l) => l.origin === "baseline").length} baseline
          </p>
        </div>
        <button className="btn btn-primary">+ Nieuwe les</button>
      </div>

      <div className={styles.filters}>
        <input
          type="search"
          className="input"
          placeholder="Zoek lessen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <div className={styles.filterGroup}>
          {(["all", "baseline", "inserted", "extension"] as FilterType[]).map((t) => (
            <button
              key={t}
              className={`${styles.filterBtn} ${typeFilter === t ? styles.filterActive : ""}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === "all" ? "Alle" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className={styles.filterGroup}>
          {(["all", "published", "draft"] as FilterStatus[]).map((s) => (
            <button
              key={s}
              className={`${styles.filterBtn} ${statusFilter === s ? styles.filterActive : ""}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === "all" ? "Alle Status" : s === "published" ? "Gepubliceerd" : "Draft"}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: 60 }}>#</th>
              <th>Titel</th>
              <th style={{ width: 100 }}>Type</th>
              <th style={{ width: 120 }}>Status</th>
              <th style={{ width: 80 }}>Duur</th>
              <th style={{ width: 100 }}>Acties</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={6}>
                    <div className="skeleton" style={{ height: 20, width: "100%" }} />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className={styles.emptyRow}>
                  {lessons.length === 0
                    ? "Nog geen lessen. Importeer de Wikiwijs baseline."
                    : "Geen lessen gevonden met deze filters."}
                </td>
              </tr>
            ) : (
              filtered.map((lesson) => (
                <tr
                  key={lesson.id}
                  onClick={() => router.push(`/admin/editor/${lesson.id}`)}
                >
                  <td className={styles.lessonNum}>
                    {Math.ceil(lesson.orderIndex / 1000)}
                  </td>
                  <td className={styles.lessonTitle}>
                    {lesson.title}
                    {lesson.baselineLocked && (
                      <span className={styles.lockIcon} title="Baseline locked">
                        🔒
                      </span>
                    )}
                  </td>
                  <td>
                    <OriginBadge origin={lesson.origin} />
                  </td>
                  <td>
                    <StatusBadge published={lesson.published} />
                  </td>
                  <td className={styles.duration}>{lesson.durationMin} min</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePublishToggle(lesson);
                      }}
                    >
                      {lesson.published ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
