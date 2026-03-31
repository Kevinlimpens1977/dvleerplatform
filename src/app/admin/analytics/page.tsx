"use client";

import { useEffect, useState } from "react";
import { getLessons } from "@/lib/services/lessonService";
import {
  getAllStudents,
  getAllProgressData,
  buildStudentSummaries,
  buildLessonAnalytics,
  type StudentSummary,
  type LessonAnalytics,
} from "@/lib/services/analyticsService";
import styles from "./analytics.module.css";

type TabView = "overview" | "students" | "lessons";

export default function AnalyticsPage() {
  const [tab, setTab] = useState<TabView>("overview");
  const [loading, setLoading] = useState(true);
  const [studentSummaries, setStudentSummaries] = useState<StudentSummary[]>([]);
  const [lessonAnalytics, setLessonAnalytics] = useState<LessonAnalytics[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [students, lessons, progressData] = await Promise.all([
          getAllStudents(),
          getLessons(),
          getAllProgressData(),
        ]);

        setStudentSummaries(buildStudentSummaries(students, progressData));
        setLessonAnalytics(
          buildLessonAnalytics(
            lessons.map((l) => ({ id: l.id, title: l.title })),
            progressData
          )
        );
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // KPIs
  const totalStudents = studentSummaries.length;
  const activeStudents = studentSummaries.filter(
    (s) => s.lessonsCompleted > 0 || s.lessonsInProgress > 0
  ).length;
  const totalCompleted = studentSummaries.reduce(
    (sum, s) => sum + s.lessonsCompleted, 0
  );
  const avgQuizScore = (() => {
    const totalQ = studentSummaries.reduce((s, st) => s + st.totalQuizAnswers, 0);
    const correctQ = studentSummaries.reduce((s, st) => s + st.correctQuizAnswers, 0);
    return totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : 0;
  })();

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Analytics laden...</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Analytics</h1>
        <p className={styles.subtitle}>Voortgang en prestaties van leerlingen</p>
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiValue}>{totalStudents}</span>
          <span className={styles.kpiLabel}>Leerlingen</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiValue}>{activeStudents}</span>
          <span className={styles.kpiLabel}>Actief</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiValue}>{totalCompleted}</span>
          <span className={styles.kpiLabel}>Lessen voltooid</span>
        </div>
        <div className={`${styles.kpiCard} ${styles.kpiAccent}`}>
          <span className={styles.kpiValue}>{avgQuizScore}%</span>
          <span className={styles.kpiLabel}>Gem. quizscore</span>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {(["overview", "students", "lessons"] as TabView[]).map((t) => (
          <button
            key={t}
            className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
            onClick={() => setTab(t)}
          >
            {t === "overview" ? "Overzicht" : t === "students" ? "Leerlingen" : "Lessen"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <OverviewTab
          lessonAnalytics={lessonAnalytics}
          studentSummaries={studentSummaries}
        />
      )}
      {tab === "students" && (
        <StudentsTab summaries={studentSummaries} totalLessons={lessonAnalytics.length} />
      )}
      {tab === "lessons" && <LessonsTab analytics={lessonAnalytics} />}
    </div>
  );
}

/* === Overview Tab === */
function OverviewTab({
  lessonAnalytics,
  studentSummaries,
}: {
  lessonAnalytics: LessonAnalytics[];
  studentSummaries: StudentSummary[];
}) {
  return (
    <div className={styles.tabContent}>
      {/* Completion chart (simple bar chart) */}
      <div className={styles.chartCard}>
        <h3 className={styles.chartTitle}>Voltooiing per les</h3>
        <div className={styles.barChart}>
          {lessonAnalytics.map((la, i) => {
            const maxStudents = Math.max(
              ...lessonAnalytics.map((l) => l.studentsStarted),
              1
            );
            const barWidth = (la.studentsCompleted / maxStudents) * 100;
            return (
              <div key={la.lessonId} className={styles.barRow}>
                <span className={styles.barLabel}>
                  {i + 1}. {la.lessonTitle.length > 30
                    ? la.lessonTitle.slice(0, 30) + "..."
                    : la.lessonTitle}
                </span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${barWidth}%` }}
                  />
                  <span className={styles.barValue}>
                    {la.studentsCompleted}/{la.studentsStarted}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top performers */}
      {studentSummaries.length > 0 && (
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Meest actieve leerlingen</h3>
          <div className={styles.topList}>
            {[...studentSummaries]
              .sort((a, b) => b.lessonsCompleted - a.lessonsCompleted)
              .slice(0, 5)
              .map((s, i) => (
                <div key={s.uid} className={styles.topItem}>
                  <span className={styles.topRank}>{i + 1}</span>
                  <div className={styles.topInfo}>
                    <span className={styles.topName}>{s.name}</span>
                    <span className={styles.topMeta}>
                      {s.lessonsCompleted} voltooid · Quiz: {s.totalQuizAnswers > 0
                        ? Math.round((s.correctQuizAnswers / s.totalQuizAnswers) * 100)
                        : 0}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* === Students Tab === */
function StudentsTab({
  summaries,
  totalLessons,
}: {
  summaries: StudentSummary[];
  totalLessons: number;
}) {
  const [search, setSearch] = useState("");
  const filtered = summaries.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.tabContent}>
      <input
        type="search"
        className="input"
        placeholder="Zoek leerling..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: 320, marginBottom: "var(--space-lg)" }}
      />

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Leerling</th>
              <th style={{ width: 120 }}>Voortgang</th>
              <th style={{ width: 100 }}>Voltooid</th>
              <th style={{ width: 100 }}>Quiz Score</th>
              <th style={{ width: 140 }}>Laatst actief</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyRow}>
                  Geen leerlingen gevonden.
                </td>
              </tr>
            ) : (
              filtered.map((student) => {
                const progressPercent = totalLessons > 0
                  ? Math.round((student.lessonsCompleted / totalLessons) * 100)
                  : 0;
                const quizPercent = student.totalQuizAnswers > 0
                  ? Math.round((student.correctQuizAnswers / student.totalQuizAnswers) * 100)
                  : 0;

                return (
                  <tr key={student.uid}>
                    <td>
                      <div className={styles.studentCell}>
                        <span className={styles.studentName}>{student.name}</span>
                        <span className={styles.studentEmail}>{student.email}</span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.miniProgress}>
                        <div
                          className={styles.miniProgressFill}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className={styles.progressLabel}>{progressPercent}%</span>
                    </td>
                    <td>
                      <span className={styles.statValue}>
                        {student.lessonsCompleted}/{totalLessons}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.scoreBadge} ${
                          quizPercent >= 70
                            ? styles.scoreGood
                            : quizPercent >= 50
                            ? styles.scoreOk
                            : styles.scoreLow
                        }`}
                      >
                        {student.totalQuizAnswers > 0 ? `${quizPercent}%` : "—"}
                      </span>
                    </td>
                    <td className={styles.lastActive}>
                      {student.lastActive
                        ? new Date(student.lastActive).toLocaleDateString("nl-NL", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* === Lessons Tab === */
function LessonsTab({ analytics }: { analytics: LessonAnalytics[] }) {
  return (
    <div className={styles.tabContent}>
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Les</th>
              <th style={{ width: 100 }}>Gestart</th>
              <th style={{ width: 100 }}>Voltooid</th>
              <th style={{ width: 120 }}>Gem. Quiz</th>
            </tr>
          </thead>
          <tbody>
            {analytics.map((la, i) => (
              <tr key={la.lessonId}>
                <td className={styles.lessonNum}>{i + 1}</td>
                <td className={styles.lessonTitle}>{la.lessonTitle}</td>
                <td className={styles.statValue}>{la.studentsStarted}</td>
                <td className={styles.statValue}>{la.studentsCompleted}</td>
                <td>
                  <span
                    className={`${styles.scoreBadge} ${
                      la.averageQuizScore >= 70
                        ? styles.scoreGood
                        : la.averageQuizScore >= 50
                        ? styles.scoreOk
                        : la.averageQuizScore > 0
                        ? styles.scoreLow
                        : ""
                    }`}
                  >
                    {la.averageQuizScore > 0 ? `${la.averageQuizScore}%` : "—"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
