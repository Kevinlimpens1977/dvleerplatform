"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import { getLesson } from "@/lib/services/lessonService";
import { getBlocksByLesson } from "@/lib/services/blockService";
import {
  getProgress,
  updateProgress,
  saveQuizAnswer,
} from "@/lib/services/progressService";
import TextBlock from "@/components/blocks/TextBlock";
import VideoBlock from "@/components/blocks/VideoBlock";
import QuizBlock from "@/components/blocks/QuizBlock";
import ImageBlock from "@/components/blocks/ImageBlock";
import type { Lesson, LessonBlock, LessonProgress } from "@/types";
import styles from "./lesson.module.css";

const BLOCK_LABELS: Record<string, { icon: string; label: string }> = {
  text: { icon: "📖", label: "Uitleg" },
  video: { icon: "🎬", label: "Video" },
  quiz: { icon: "❓", label: "Quiz" },
  image: { icon: "🖼️", label: "Afbeelding" },
  audio: { icon: "🎵", label: "Audio" },
  assignment: { icon: "📋", label: "Opdracht" },
  transcript: { icon: "📄", label: "Transcript" },
};

function BlockRenderer({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "text":
      return <TextBlock data={block.data} />;
    case "video":
      return <VideoBlock data={block.data} />;
    case "image":
      return <ImageBlock data={block.data} />;
    default:
      return (
        <div className={styles.unsupported}>
          <p>Block type &quot;{block.type}&quot; wordt binnenkort ondersteund.</p>
        </div>
      );
  }
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;
  const { user } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [blocks, setBlocks] = useState<LessonBlock[]>([]);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showScrollHint, setShowScrollHint] = useState(true);

  const flowRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Load lesson data
  useEffect(() => {
    async function load() {
      try {
        const [lessonData, blockData] = await Promise.all([
          getLesson(lessonId),
          getBlocksByLesson(lessonId),
        ]);
        setLesson(lessonData);
        setBlocks(blockData);

        // Resume from last position
        if (user) {
          const progress = await getProgress(user.uid, lessonId);
          if (progress?.lastBlockId) {
            const idx = blockData.findIndex(
              (b) => b.id === progress.lastBlockId
            );
            if (idx > 0) {
              setCurrentBlockIndex(idx);
              setTimeout(() => {
                blockRefs.current[idx]?.scrollIntoView({ behavior: "auto" });
              }, 100);
            }
          }
          // Restore quiz answers
          if (progress?.answers) {
            const saved: Record<string, number> = {};
            for (const a of progress.answers) {
              saved[a.blockId] = a.selectedIndex;
            }
            setQuizAnswers(saved);
          }
        }
      } catch (err) {
        console.error("Failed to load lesson:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [lessonId, user]);

  // Track current block via IntersectionObserver
  useEffect(() => {
    if (blocks.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index"));
            if (!isNaN(idx)) {
              setCurrentBlockIndex(idx);
              // Hide scroll hint after first scroll
              if (idx > 0) setShowScrollHint(false);
            }
          }
        }
      },
      { threshold: 0.6 }
    );

    blockRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [blocks]);

  // Save progress on block transition
  const saveProgress = useCallback(async () => {
    if (!user || blocks.length === 0) return;
    const currentBlock = blocks[currentBlockIndex];
    if (!currentBlock) return;

    const isLast = currentBlockIndex === blocks.length - 1;
    await updateProgress(user.uid, lessonId, {
      lastBlockId: currentBlock.id,
      status: isLast ? "completed" : "in_progress",
    });
  }, [user, lessonId, blocks, currentBlockIndex]);

  // Handle quiz answers
  const handleQuizAnswer = useCallback(
    async (blockId: string, selectedIndex: number, correct: boolean) => {
      if (!user) return;
      setQuizAnswers((prev) => ({ ...prev, [blockId]: selectedIndex }));
      await saveQuizAnswer(user.uid, lessonId, {
        blockId,
        selectedIndex,
        correct,
        answeredAt: new Date().toISOString(),
      });
    },
    [user, lessonId]
  );

  useEffect(() => {
    const timer = setTimeout(saveProgress, 1000);
    return () => clearTimeout(timer);
  }, [currentBlockIndex, saveProgress]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === " " || e.key === "j") {
        e.preventDefault();
        const next = Math.min(currentBlockIndex + 1, blocks.length);
        scrollToBlock(next);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        const prev = Math.max(currentBlockIndex - 1, 0);
        scrollToBlock(prev);
      } else if (e.key === "Escape") {
        router.push("/dashboard");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentBlockIndex, blocks.length, router]);

  const scrollToBlock = (index: number) => {
    // +1 to account for completion slide
    if (index <= blocks.length) {
      const target =
        index === blocks.length
          ? flowRef.current?.lastElementChild
          : blockRefs.current[index];
      target?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Calculate quiz score
  const quizBlocks = blocks.filter((b) => b.type === "quiz");
  const answeredQuizzes = quizBlocks.filter((b) => quizAnswers[b.id] !== undefined);
  const correctQuizzes = quizBlocks.filter((b) => {
    const answer = quizAnswers[b.id];
    if (answer === undefined || b.data.type !== "quiz") return false;
    return answer === b.data.correctIndex;
  });

  const progressPercent =
    blocks.length > 0
      ? Math.round(((currentBlockIndex + 1) / blocks.length) * 100)
      : 0;

  const scorePercent =
    answeredQuizzes.length > 0
      ? Math.round((correctQuizzes.length / quizBlocks.length) * 100)
      : null;

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.spinner} />
        <p>Les laden...</p>
      </div>
    );
  }

  if (!lesson || blocks.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h2>Geen content</h2>
        <p>Deze les heeft nog geen blocks.</p>
        <Link href="/dashboard" className={styles.completionBtnSecondary}>
          ← Terug naar dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Top toolbar */}
      <div className={styles.topBar}>
        <Link href="/dashboard" className={styles.backBtn}>
          ← Terug
        </Link>
        <span className={styles.lessonTitle}>{lesson.title}</span>
        <div className={styles.progressSection}>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className={styles.progressText}>
            {currentBlockIndex + 1}/{blocks.length}
          </span>
        </div>
      </div>

      {/* Navigation dots */}
      <div className={styles.navDots}>
        {blocks.map((block, i) => (
          <button
            key={block.id}
            className={`${styles.navDot} ${
              i === currentBlockIndex ? styles.navDotActive : ""
            } ${block.type === "quiz" ? styles.navDotQuiz : ""}`}
            onClick={() => scrollToBlock(i)}
            title={`Block ${i + 1}: ${BLOCK_LABELS[block.type]?.label || block.type}`}
          />
        ))}
      </div>

      {/* Snap-scroll flow */}
      <div className={styles.flow} ref={flowRef}>
        {blocks.map((block, index) => (
          <div
            key={block.id}
            ref={(el) => {
              blockRefs.current[index] = el;
            }}
            data-index={index}
            className={styles.slide}
          >
            <div className={styles.slideContent}>
              {/* Block type label */}
              <div className={styles.blockLabel}>
                <span>{BLOCK_LABELS[block.type]?.icon || "📦"}</span>
                <span>
                  {BLOCK_LABELS[block.type]?.label || block.type}
                </span>
              </div>

              {block.type === "quiz" ? (
                <QuizBlock
                  block={block}
                  onAnswer={handleQuizAnswer}
                  savedAnswer={quizAnswers[block.id] ?? null}
                />
              ) : (
                <BlockRenderer block={block} />
              )}
            </div>
          </div>
        ))}

        {/* Completion slide */}
        <div className={styles.completionSlide} data-index={blocks.length}>
          <div className={styles.completion}>
            <div className={styles.completionEmoji}>🎉</div>
            <h2 className={styles.completionTitle}>Les afgerond!</h2>
            <p className={styles.completionSubtitle}>
              Je hebt &quot;{lesson.title}&quot; voltooid. Ga zo door!
            </p>

            {/* Score display */}
            {scorePercent !== null && (
              <div className={styles.scoreDisplay}>
                <div
                  className={`${styles.scoreRing} ${
                    scorePercent >= 70
                      ? styles.scoreRingGood
                      : scorePercent >= 40
                      ? styles.scoreRingOk
                      : styles.scoreRingBad
                  }`}
                >
                  <span className={styles.scoreValue}>{scorePercent}%</span>
                </div>
                <span className={styles.scoreLabel}>
                  {correctQuizzes.length}/{quizBlocks.length} quiz-vragen goed
                </span>
              </div>
            )}

            <div className={styles.completionStats}>
              <div className={styles.statItem}>
                <span className={styles.statValue}>{blocks.length}</span>
                <span className={styles.statLabel}>Blocks</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statValue}>{lesson.durationMin}</span>
                <span className={styles.statLabel}>Minuten</span>
              </div>
              {quizBlocks.length > 0 && (
                <div className={styles.statItem}>
                  <span className={styles.statValue}>
                    {correctQuizzes.length}/{quizBlocks.length}
                  </span>
                  <span className={styles.statLabel}>Score</span>
                </div>
              )}
            </div>

            <div className={styles.completionActions}>
              <Link href="/dashboard" className={styles.completionBtnPrimary}>
                ← Terug naar dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      {showScrollHint && currentBlockIndex === 0 && (
        <div className={styles.scrollHint}>
          <span>Scroll om verder te gaan</span>
          <span className={styles.scrollHintArrow}>↓</span>
        </div>
      )}

      {/* Keyboard hint */}
      <div className={styles.keyHint}>
        <kbd>↑</kbd> <kbd>↓</kbd> navigeren
        <kbd>Esc</kbd> terug
      </div>
    </div>
  );
}
