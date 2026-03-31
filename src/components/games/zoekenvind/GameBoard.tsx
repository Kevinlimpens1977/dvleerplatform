"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import styles from "./GameBoard.module.css";

// ─── Target definitions ─────────────────────────────────────
// Extracted via pixel-level diff analysis of solution vs original image
// All coordinates are % of the board image dimensions
type Target = {
  id: string;
  label: string;
  x: number; // % from left
  y: number; // % from top
  radius: number; // hit radius in % of image width
};

const TARGETS: Target[] = [
  // 1. WiFi — orange box (13.9%, 48.2%)
  { id: "wifi", label: "WiFi", x: 13.9, y: 48.2, radius: 4.5 },
  // 2. @ — yellow box far right (94.6%, 16.8%)
  { id: "at", label: "@", x: 94.6, y: 16.8, radius: 5 },
  // 3. Search — green box on smartboard (72.3%, 23.6%)
  { id: "search", label: "Zoeken", x: 72.3, y: 23.6, radius: 4.5 },
  // 4. Klarna — blue box top area (51.4%, 9.8%)
  { id: "klarna", label: "Klarna", x: 51.4, y: 9.8, radius: 4.5 },
  // 5. ChatGPT — indigo box, girl with headphones right side (84.6%, 67.8%)
  { id: "chatgpt", label: "ChatGPT", x: 84.6, y: 67.8, radius: 6.5 },
  // 6. Windows — gray box, purple hoodie kid's laptop (32.8%, 71.1%)
  { id: "windows", label: "Windows", x: 32.8, y: 71.1, radius: 6.5 },
  // 7. Copilot — brown/salmon box (70.3%, 56.8%)
  { id: "copilot", label: "Copilot", x: 70.3, y: 56.8, radius: 5 },
  // 8. Bitcoin — pink box (77.8%, 64.0%)
  { id: "bitcoin", label: "Bitcoin", x: 77.8, y: 64.0, radius: 4.5 },
  // 9. Instagram — magenta box (60.2%, 37.5%)
  { id: "instagram", label: "Instagram", x: 60.2, y: 37.5, radius: 4.5 },
  // 10. Facebook — pink/magenta box (40.1%, 80.3%)
  { id: "facebook", label: "Facebook", x: 40.1, y: 80.3, radius: 4.5 },
];

type PlacedItem = {
  id: string;
  x: number;
  y: number;
};

type DragState = {
  id: string;
  currentX: number;
  currentY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
} | null;

export default function GameBoard() {
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [dragState, setDragState] = useState<DragState>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [flashRedId, setFlashRedId] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  // ─── Onboarding ──────────────────────────────────────────────
  const [showOnboarding, setShowOnboarding] = useState(true);
  // Measured viewport positions of each draggable button.
  // Populated via getBoundingClientRect() after mount.
  // Only used for drawing the onboarding SVG arrows — never touches drag logic.
  const [arrowPositions, setArrowPositions] = useState<{ x: number; buttonTop: number }[]>([]);

  const boardRef = useRef<HTMLDivElement>(null);
  const logoRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const isPlaced = (id: string) => placed.some((p) => p.id === id);

  // ─── Pointer down on logo item ────────────────────────────
  const handlePointerDown = useCallback(
    (e: React.PointerEvent, targetId: string) => {
      if (isPlaced(targetId)) return;
      e.preventDefault();

      const el = logoRefs.current.get(targetId);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const offsetX = e.clientX - (rect.left + rect.width / 2);
      const offsetY = e.clientY - (rect.top + rect.height / 2);

      setDragState({
        id: targetId,
        currentX: e.clientX,
        currentY: e.clientY,
        offsetX,
        offsetY,
        width: rect.width,
        height: rect.height,
      });
    },
    [placed]
  );

  // ─── Document-level pointer events ────────────────────────
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      e.preventDefault();
      setDragState((prev) =>
        prev ? { ...prev, currentX: e.clientX, currentY: e.clientY } : null
      );
    };

    const handleUp = (e: PointerEvent) => {
      if (!dragState || !boardRef.current) {
        setDragState(null);
        return;
      }

      const boardRect = boardRef.current.getBoundingClientRect();
      const dropX = ((e.clientX - boardRect.left) / boardRect.width) * 100;
      const dropY = ((e.clientY - boardRect.top) / boardRect.height) * 100;

      const target = TARGETS.find((t) => t.id === dragState.id);
      if (!target) {
        setDragState(null);
        return;
      }

      const dx = dropX - target.x;
      const dy = dropY - target.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= target.radius) {
        // ✅ SUCCESS
        setPlaced((prev) => [...prev, { id: target.id, x: target.x, y: target.y }]);
        setSuccessId(target.id);
        setTimeout(() => setSuccessId(null), 800);

        if (placed.length + 1 === TARGETS.length) {
          setTimeout(() => setCompleted(true), 1000);
        }
      } else {
        // ❌ MISS — red flash + shake + fly back
        setFlashRedId(dragState.id);
        setShakeId(dragState.id);
        setTimeout(() => {
          setShakeId(null);
          setFlashRedId(null);
        }, 600);
      }

      setDragState(null);
    };

    document.addEventListener("pointermove", handleMove, { passive: false });
    document.addEventListener("pointerup", handleUp);
    return () => {
      document.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerup", handleUp);
    };
  }, [dragState, placed]);

  // ─── Escape key ───────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") window.location.href = "/dashboard";
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // ─── Onboarding arrow measurement ────────────────────────────
  // Measures each button's viewport position so SVG arrows can
  // land precisely on each button. Uses logoRefs (already exists).
  // SAFETY: read-only, no mutation of drag-relevant state.
  useEffect(() => {
    if (!showOnboarding) {
      setArrowPositions([]);
      return;
    }
    // rAF ensures layout is settled before measuring
    const id = requestAnimationFrame(() => {
      const positions: { x: number; buttonTop: number }[] = [];
      for (const target of TARGETS) {
        const el = logoRefs.current.get(target.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        positions.push({
          x: rect.left + rect.width / 2,
          buttonTop: rect.top,
        });
      }
      setArrowPositions(positions);
    });
    return () => cancelAnimationFrame(id);
  }, [showOnboarding]);

  const progressPercent = 0; // kept for future use — dots are the active progress indicator

  // ─── Completion screen ────────────────────────────────────
  if (completed) {
    return (
      <div className={styles.completionScreen}>
        <div className={styles.completionContent}>
          <div className={styles.completionEmoji}>🎉</div>
          <h1 className={styles.completionTitle}>Geweldig!</h1>
          <p className={styles.completionSubtitle}>
            Je hebt alle 10 logo&apos;s gevonden en op de juiste plek gelegd!
          </p>
          <div className={styles.completionStats}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>10/10</span>
              <span className={styles.statLabel}>Gevonden</span>
            </div>
          </div>
          <div className={styles.completionActions}>
            <Link href="/dashboard" className={styles.completionBtnPrimary}>
              ← Terug naar dashboard
            </Link>
            <button
              className={styles.completionBtnSecondary}
              onClick={() => { setPlaced([]); setCompleted(false); }}
            >
              ↻ Speel opnieuw
            </button>
          </div>
        </div>
      </div>
    );
  }

  const dragTarget = dragState ? TARGETS.find((t) => t.id === dragState.id) : null;

  return (
    <div className={styles.container}>
      {/* Top bar */}
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link href="/dashboard" className={styles.backBtn}>←</Link>
          <div className={styles.titleSection}>
            <span className={styles.gameBadge}>Zoek &amp; Vind</span>
            <span className={styles.gameSubtitle}>
              Sleep de logo&apos;s naar de juiste plek in de afbeelding
            </span>
          </div>
          {/* Progress dots — one per target, neon purple when placed */}
          <div className={styles.progressDots}>
            {TARGETS.map((target) => (
              <div
                key={target.id}
                className={`${styles.progressDot} ${isPlaced(target.id) ? styles.progressDotFilled : ""}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Game board */}
      <div className={styles.boardArea}>
        <div className={styles.boardWrapper} ref={boardRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/games/zoekenvind-board.jpg"
            alt="Zoek en vind spelbord — klaslokaal vol logo's"
            className={styles.boardImage}
            draggable={false}
          />

          {/* Placed items — green checkmarks */}
          {placed.map((item) => (
            <div
              key={item.id}
              className={`${styles.placedMarker} ${
                successId === item.id ? styles.justPlaced : ""
              }`}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
            >
              <span className={styles.placedCheck}>✓</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar — draggable logos */}
      <div className={styles.bottomBar}>
        <div className={styles.logoTray}>
          {TARGETS.map((target, index) => {
            const alreadyPlaced = isPlaced(target.id);
            const isDragging = dragState?.id === target.id;
            const isShaking = shakeId === target.id;
            const isFlashRed = flashRedId === target.id;
            // Onboarding hint: only on first item, only while onboarding is active
            const isHinting = showOnboarding && index === 0 && !alreadyPlaced;

            return (
              <div
                key={target.id}
                ref={(el) => { if (el) logoRefs.current.set(target.id, el); }}
                className={`${styles.logoItem} ${
                  alreadyPlaced ? styles.logoFound : ""
                } ${isDragging ? styles.logoHidden : ""} ${
                  isShaking ? styles.logoShake : ""
                } ${isFlashRed ? styles.logoFlashRed : ""} ${
                  isHinting ? styles.logoHint : ""
                }`}
                onPointerDown={(e) => handlePointerDown(e, target.id)}
              >
                <span className={styles.logoLabel}>{target.label}</span>
                {alreadyPlaced && <span className={styles.logoFoundCheck}>✓</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* DRAG GHOST — position:fixed above everything */}
      {dragState && dragTarget && (
        <div
          className={styles.dragGhost}
          style={{
            left: dragState.currentX - dragState.offsetX - dragState.width / 2,
            top: dragState.currentY - dragState.offsetY - dragState.height / 2,
            width: dragState.width,
            height: dragState.height,
          }}
        >
          <span className={styles.dragGhostLabel}>{dragTarget.label}</span>
        </div>
      )}

      {/* Keyboard hint */}
      <div className={styles.keyHint}>
        <kbd>Esc</kbd> terug
      </div>

      {/* ─── Onboarding overlay ─────────────────────────────── */}
      {showOnboarding && (
        <div className={styles.onboardingOverlay}>

          {/* Neon toast — absolutely centered above the buttons */}
          <div className={styles.onboardingToast}>
            <div className={styles.toastGlow} />
            <p className={styles.onboardingText}>
              Sleep naar de juiste plek in de afbeelding
            </p>
            <button
              className={styles.onboardingDismiss}
              onClick={() => setShowOnboarding(false)}
            >
              Begrepen
            </button>
          </div>

          {/*
            SVG arrow overlay — one arrow per draggable button.
            Positions come from getBoundingClientRect() on logoRefs.
            Each arrow is purely vertical, tip landing on buttonTop.
            pointer-events:none — zero interference with drag/drop.
          */}
          {arrowPositions.length > 0 && (
            <svg
              className={styles.arrowSvg}
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {arrowPositions.map((pos, i) => {
                const x     = pos.x;
                const tipY  = pos.buttonTop + 2;   // lands just on button top
                const tailY = tipY - 72;            // 72px straight up
                const hw    = 8;                    // arrowhead half-width
                const ah    = 13;                   // arrowhead height
                const delay = (i % 3) * 0.12;      // subtle stagger
                return (
                  <g
                    key={i}
                    className={styles.svgArrow}
                    style={{ animationDelay: `${delay}s` }}
                  >
                    {/* Shaft */}
                    <line
                      x1={x} y1={tailY}
                      x2={x} y2={tipY - ah}
                      stroke="#00FF9C"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    {/* Arrowhead chevron */}
                    <path
                      d={`M ${x - hw} ${tipY - ah} L ${x} ${tipY} L ${x + hw} ${tipY - ah}`}
                      stroke="#00FF9C"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </g>
                );
              })}
            </svg>
          )}

        </div>
      )}
    </div>
  );
}
