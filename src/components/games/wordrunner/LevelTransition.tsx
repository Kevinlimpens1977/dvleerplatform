"use client";

import { useEffect, useState } from "react";
import styles from "./LevelTransition.module.css";

// ─── Level Complete Screen ────────────────────────────────────
interface LevelCompleteProps {
  completedLevel: number;
  score: number;
  bestCombo: number;
  lives: number;
  maxLives: number;
  onContinue: () => void;
}

const LEVEL_LABELS = ["", "Opstarten", "Op snelheid", "Expert", "Endgame"];
const LEVEL_MOTIVATIONS = [
  "",
  "Prima begin! Ga zo door! 💪",
  "Je typt steeds sneller! 🔥",
  "Professioneel niveau bereikt! ⚡",
  "Je zit op het hoogste level! 🏆",
];

export function LevelComplete({
  completedLevel,
  score,
  bestCombo,
  lives,
  maxLives,
  onContinue,
}: LevelCompleteProps) {
  const [clicked, setClicked] = useState(false);

  const handleContinue = () => {
    if (clicked) return;
    setClicked(true);
    onContinue();
  };

  return (
    <div className={styles.intermissionOverlay}>
      <div className={styles.intermissionCard}>
        <div className={`${styles.levelBadge} ${styles[`level${completedLevel}`]}`}>
          LEVEL {completedLevel}
        </div>
        <h2 className={styles.intermissionTitle}>Voltooid!</h2>
        <p className={styles.intermissionSubtitle}>
          {LEVEL_LABELS[completedLevel] ?? ""}
        </p>

        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{score.toLocaleString()}</span>
            <span className={styles.statLabel}>Score</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{bestCombo}x</span>
            <span className={styles.statLabel}>Beste combo</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>
              {"❤️".repeat(lives)}{"🖤".repeat(maxLives - lives)}
            </span>
            <span className={styles.statLabel}>Levens</span>
          </div>
        </div>

        <p className={styles.motivation}>
          {LEVEL_MOTIVATIONS[completedLevel] ?? ""}
        </p>

        <div className={styles.nextLevelHint}>
          Volgende: Level {completedLevel + 1} —{" "}
          {LEVEL_LABELS[completedLevel + 1] ?? "Endgame"}
        </div>

        <button
          className={`${styles.continueBtn} ${clicked ? styles.continueBtnDisabled : ""}`}
          onClick={handleContinue}
          disabled={clicked}
        >
          Verder →
        </button>
      </div>
    </div>
  );
}

// ─── Countdown Overlay ────────────────────────────────────────
interface CountdownOverlayProps {
  onDone: () => void;
  nextLevel: number;
  playSound?: (type: "click" | "error" | "success" | "combo", intensity?: number) => void;
}

const TICKS = ["3", "2", "1", "GO"];
const TICK_DURATION = 800; // ms per number
const GO_DURATION = 700;

export function CountdownOverlay({ onDone, nextLevel, playSound }: CountdownOverlayProps) {
  const [tickIndex, setTickIndex] = useState(0);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  useEffect(() => {
    // Play sound for current tick
    if (tickIndex < TICKS.length) {
      try {
        if (tickIndex === TICKS.length - 1) {
          playSound?.("combo", 5);
        } else {
          playSound?.("click", tickIndex + 1);
        }
      } catch {
        // sound failure is non-blocking
      }
    }

    const duration = tickIndex === TICKS.length - 1 ? GO_DURATION : TICK_DURATION;

    // After half the duration, start the exit animation
    const exitTimer = setTimeout(() => {
      setPhase("exit");
    }, duration * 0.35);

    // After full duration, move to next tick
    const nextTimer = setTimeout(() => {
      if (tickIndex < TICKS.length - 1) {
        setTickIndex((i) => i + 1);
        setPhase("enter");
      } else {
        // All done — small settle before resuming
        setTimeout(onDone, 200);
      }
    }, duration);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(nextTimer);
    };
  }, [tickIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const isGo = tickIndex === TICKS.length - 1;

  return (
    <div className={`${styles.countdownOverlay} ${styles[`countdownLevel${nextLevel}`]}`}>
      <div className={styles.countdownLevelLabel}>LEVEL {nextLevel}</div>

      {/* Render current + previous for overlap effect */}
      {TICKS.map((tick, i) => {
        if (i !== tickIndex) return null;
        return (
          <div
            key={`${tick}-${i}`}
            className={`
              ${styles.countdownNumber}
              ${isGo ? styles.countdownGo : ""}
              ${phase === "enter" ? styles.countdownEnter : styles.countdownExit}
            `}
          >
            {tick}
          </div>
        );
      })}

      <div className={styles.countdownDots}>
        {TICKS.slice(0, -1).map((_, i) => (
          <div
            key={i}
            className={`${styles.countdownDot} ${i < tickIndex ? styles.countdownDotDone : ""} ${i === tickIndex ? styles.countdownDotActive : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Level Progress HUD pill ──────────────────────────────────
interface LevelProgressHUDProps {
  wordsCompleted: number;
  thresholds: number[];
}

export function LevelProgressHUD({ wordsCompleted, thresholds }: LevelProgressHUDProps) {
  const currentPhase =
    wordsCompleted < thresholds[0]
      ? 1
      : wordsCompleted < thresholds[1]
      ? 2
      : wordsCompleted < thresholds[2]
      ? 3
      : 4;

  const isMaxLevel = currentPhase >= 4;

  let label: string;
  let progress = 0;

  if (isMaxLevel) {
    label = "🏆 Laatste level";
    progress = 1;
  } else {
    const prevThreshold = thresholds[currentPhase - 2] ?? 0;
    const nextThreshold = thresholds[currentPhase - 1];
    const remaining = nextThreshold - wordsCompleted;
    const phaseSize = nextThreshold - prevThreshold;
    progress = Math.min(1, (wordsCompleted - prevThreshold) / phaseSize);
    label = `Nog ${remaining} woord${remaining !== 1 ? "en" : ""} tot level ${currentPhase + 1}`;
  }

  return (
    <div className={styles.levelProgressPill}>
      <div className={styles.levelProgressBar}>
        <div
          className={styles.levelProgressFill}
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      <span className={styles.levelProgressLabel}>{label}</span>
    </div>
  );
}
