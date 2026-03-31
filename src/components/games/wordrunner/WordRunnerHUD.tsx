"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import styles from "./WordRunnerHUD.module.css";
import { LevelProgressHUD } from "./LevelTransition";

// ─── Types ────────────────────────────────────────────────────
export type FlowState = "none" | "calm" | "focus" | "fire";

export interface ActivePowerUp {
  id: number;
  type: string;
  label: string;
  expiresAt: number | null;
}

export interface HUDProps {
  score: number;
  combo: number;
  lives: number;
  maxLives: number;
  elapsed: number;
  gameDuration: number;
  wordsCompleted: number;
  thresholds: number[];
  isMuted: boolean;
  onToggleMute: () => void;
  activePowerUps: ActivePowerUp[];
  onMicroShake?: () => void; // callback to trigger root shake on fire milestone
}

// ─── Constants ────────────────────────────────────────────────
const ACHIEVEMENT_MILESTONES = [10, 15, 20, 25, 30, 40, 50, 75, 100];
const COMBO_BOUNCE_LIMIT_MS = 200;

const FLOW_LABELS: Record<FlowState, string> = {
  none:  "",
  calm:  "CALM",
  focus: "FOCUS",
  fire:  "ON FIRE",
};

// ─── Helpers ──────────────────────────────────────────────────
function getFlowState(combo: number): FlowState {
  if (combo === 0)  return "none";
  if (combo < 5)   return "calm";
  if (combo < 15)  return "focus";
  return "fire";
}

function getDominant(
  flow: FlowState,
  lives: number,
  timePercent: number
): "fire" | "lastLife" | "lowTime" | "calm" {
  if (flow === "fire")     return "fire";
  if (lives === 1)         return "lastLife";
  if (timePercent < 0.40) return "lowTime";
  return "calm";
}

function getTimerColor(pct: number): string {
  if (pct > 0.70) return "#06B6D4";
  if (pct > 0.40) return "#F59E0B";
  return "#EF4444";
}

// ─── WordRunnerHUD ────────────────────────────────────────────
export default function WordRunnerHUD({
  score,
  combo,
  lives,
  maxLives,
  elapsed,
  gameDuration,
  wordsCompleted,
  thresholds,
  isMuted,
  onToggleMute,
  activePowerUps,
  onMicroShake,
}: HUDProps) {

  // ── Derived values ─────────────────────────────────────────
  const timeRemaining = Math.max(0, gameDuration - elapsed);
  const timePercent   = timeRemaining / gameDuration;
  const minutes       = Math.floor(timeRemaining / 60);
  const seconds       = Math.floor(timeRemaining % 60);
  const timerColor    = getTimerColor(timePercent);
  const timerPulse    = timePercent < 0.40;
  const flowState     = getFlowState(combo);
  const dominant      = getDominant(flowState, lives, timePercent);

  // ── Combo bounce (key-trick, 200ms limiter) ────────────────
  const [bounceKey, setBounceKey]           = useState(0);
  const lastBounceRef                        = useRef(0);
  const prevComboRef                         = useRef(0);

  useEffect(() => {
    if (combo > prevComboRef.current && combo > 0) {
      const now = performance.now();
      if (now - lastBounceRef.current > COMBO_BOUNCE_LIMIT_MS) {
        setBounceKey(k => k + 1);
        lastBounceRef.current = now;
      }
    }
    prevComboRef.current = combo;
  }, [combo]);

  // ── Flow state transition key ──────────────────────────────
  const [flowKey, setFlowKey]   = useState(0);
  const prevFlowRef              = useRef<FlowState>("none");

  useEffect(() => {
    if (flowState !== prevFlowRef.current) {
      prevFlowRef.current = flowState;
      setFlowKey(k => k + 1);
    }
  }, [flowState]);

  // ── Mini-achievements ─────────────────────────────────────
  const [achievementText, setAchievementText] = useState("");
  const [achievementVisible, setAchievementVisible] = useState(false);
  const achievementTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevMilestoneRef     = useRef(0);

  const showAchievement = useCallback((text: string) => {
    if (achievementTimerRef.current) clearTimeout(achievementTimerRef.current);
    setAchievementText(text);
    setAchievementVisible(true);
    achievementTimerRef.current = setTimeout(() => {
      setAchievementVisible(false);
    }, 1600); // 200 in + 1200 hold + 200 out via CSS
  }, []);

  useEffect(() => {
    const hitMilestone = ACHIEVEMENT_MILESTONES.find(
      m => combo === m && m > prevMilestoneRef.current
    );
    if (hitMilestone) {
      prevMilestoneRef.current = hitMilestone;
      const label = flowState === "fire"
        ? `🔥 ×${combo} ON FIRE!`
        : `×${combo} COMBO!`;
      showAchievement(label);
      // Fire milestone + ON FIRE → microShake on root
      if (flowState === "fire" && onMicroShake) {
        onMicroShake();
      }
    }
  }, [combo, flowState, showAchievement, onMicroShake]);

  // Reset milestone tracker when combo resets
  useEffect(() => {
    if (combo === 0) prevMilestoneRef.current = 0;
  }, [combo]);

  // ── Cleanup ───────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (achievementTimerRef.current) clearTimeout(achievementTimerRef.current);
    };
  }, []);

  // ─── Render ───────────────────────────────────────────────
  return (
    <>
      {/* Timer Bar — top of screen, full width */}
      <div className={styles.timerBar}>
        <div
          className={`${styles.timerFill} ${timerPulse ? styles.timerPulse : ""}`}
          style={{
            width: `${timePercent * 100}%`,
            backgroundColor: timerColor,
          }}
        />
      </div>

      {/* Main HUD */}
      <div
        className={styles.hud}
        data-flow={flowState}
        data-dominant={dominant}
      >
        {/* LEFT: Back + Score */}
        <div className={styles.hudLeft}>
          <Link href="/dashboard" className={styles.hudBack} title="Terug naar dashboard">
            ←
          </Link>
          <div className={styles.hudScore}>
            <span className={styles.scoreValue}>{score.toLocaleString()}</span>
            <span className={styles.scoreLabel}>SCORE</span>
          </div>
        </div>

        {/* CENTER: Combo + Flow Badge + Achievement overlay */}
        <div className={styles.hudCenter}>
          {/* Achievement overlay — above combo, never replaces it */}
          <div
            className={`${styles.achievementOverlay} ${achievementVisible ? styles.achievementVisible : ""}`}
            aria-live="polite"
          >
            {achievementText}
          </div>

          {/* Flow Badge */}
          {flowState !== "none" && (
            <div
              key={`flow-${flowKey}`}
              className={`${styles.flowBadge} ${styles[`flow_${flowState}`]}`}
            >
              {FLOW_LABELS[flowState]}
            </div>
          )}

          {/* Combo Number — always visible */}
          <div className={styles.comboBlock}>
            <span
              key={`combo-${bounceKey}`}
              className={`${styles.comboNumber} ${styles[`comboState_${flowState}`]}`}
              style={{ opacity: combo === 0 ? 0.3 : 1 }}
            >
              {combo}
            </span>
            <span className={`${styles.comboX} ${styles[`comboState_${flowState}`]}`}
              style={{ opacity: combo === 0 ? 0.3 : 1 }}>
              x COMBO
            </span>
          </div>
        </div>

        {/* RIGHT: Level progress + Timer numeric + Lives + Mute */}
        <div className={styles.hudRight}>
          <LevelProgressHUD
            wordsCompleted={wordsCompleted}
            thresholds={thresholds}
          />
          <div className={`${styles.timerNumeric} ${timePercent < 0.40 ? styles.timerUrgent : timePercent < 0.70 ? styles.timerWarn : ""}`}>
            {minutes}:{seconds.toString().padStart(2, "0")}
          </div>
          <div className={styles.hudLives}>
            {Array.from({ length: maxLives }).map((_, i) => {
              const isEmpty  = i >= lives;
              const isLast   = lives === 1 && i === 0;
              return (
                <span
                  key={i}
                  className={`
                    ${styles.heart}
                    ${isEmpty ? styles.heartEmpty : ""}
                    ${isLast && !isEmpty ? styles.heartLast : ""}
                    ${dominant === "fire" || dominant === "lowTime" ? styles.heartStill : ""}
                  `}
                >
                  ❤
                </span>
              );
            })}
          </div>
          <button
            className={styles.muteButton}
            onClick={onToggleMute}
            title={isMuted ? "Geluid aan" : "Geluid uit"}
            aria-label={isMuted ? "Geluid aan" : "Geluid uit"}
          >
            {isMuted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Power-up tray */}
      {activePowerUps.length > 0 && (
        <div className={styles.powerUpTray}>
          {activePowerUps.map(pu => (
            <div key={pu.id} className={styles.powerUpPill}>
              {pu.label}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
