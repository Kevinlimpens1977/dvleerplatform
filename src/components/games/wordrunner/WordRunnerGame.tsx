"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import styles from "./WordRunnerGame.module.css";
import { useAudioSystem } from "./useAudioSystem";
import {
  LevelComplete,
  CountdownOverlay,
} from "./LevelTransition";
import WordRunnerHUD from "./WordRunnerHUD";

// ─── WORD BANKS — Digital Literacy / IT themed ──────────────
const WORDS_3 = [
  "app", "web", "url", "pdf", "cpu", "ram", "lan", "usb", "dns",
  "bot", "log", "bug", "pin", "vpn", "ssd", "led", "api", "css",
  "gpu", "rom", "hub", "nfc", "gif", "jpg", "png", "svg", "sql",
  "wap", "tab", "tag", "key", "bit", "net", "mac", "ios",
];

const WORDS_4 = [
  "html", "wifi", "data", "link", "mail", "chat", "code", "spam",
  "blog", "hack", "chip", "byte", "bits", "scan", "post", "host",
  "ping", "port", "root", "boot", "bash", "node", "java", "ruby",
  "font", "icon", "menu", "disk", "file", "zoom", "muis", "site",
  "type", "copy", "edit", "undo", "ctrl", "caps", "save", "load",
  "sync", "send", "user", "loop", "grid", "form", "dark", "feed",
];

const WORDS_5_6 = [
  "wacht", "cloud", "mouse", "cyber", "media", "pixel",
  "login", "virus", "robot", "forum", "token", "cache",
  "server", "online", "cookie", "upload", "filter",
  "router", "laptop", "scherm", "toets", "kabel",
  "update", "backup", "stream", "device", "query",
  "cursor", "browse", "draad", "fiber", "proxy",
  "admin", "debug", "error", "input", "array",
  "class", "style", "print", "share", "inbox",
  "popup", "addon", "patch", "reset", "sleep",
  "script", "module", "widget", "plugin",
  "gaming", "sensor", "signal", "domain",
  "header", "footer", "margin", "border",
  "render", "kernel", "daemon", "thread",
  "socket", "packet", "crypto", "output",
  "binary", "scalar", "string", "escape",
  "tablet", "mobiel", "beacon", "slider",
  "buffer", "driver", "sprite", "vector",
  "opslag", "geheugen", "model", "motor", "zoeken", "macro",
];

const WORDS_7PLUS = [
  "privacy", "browser", "website", "netwerk", "firewall",
  "monitor", "account", "display", "hashtag", "storage",
  "software", "hardware", "database", "streamer",
  "wachtwoord", "digitaal", "tabblad", "bestand", "encryptie",
  "phishing", "algoritme", "bluetooth", "ethernet", "malware",
  "download", "platform", "protocol", "document",
  "keyboard", "trackpad", "helpdesk", "systeem",
  "werkbalk", "beperking", "draadloos", "instellen",
  "antivirus", "screenshot", "streaming", "processor",
  "interface", "framework", "frontend", "backend",
  "compiler", "debugger", "emulator", "terminal",
  "partitie", "firmware", "besturing", "microchip",
  "encoding", "thumbnail", "template", "cloudopslag",
  "bandbreedte", "thuisnetwerk", "codeertaal",
  "dataverkeer", "serverfarm", "toepassing",
  "domeinnaam", "thuisscherm", "bladwijzer",
  "zoekresultaat", "versleuteld", "tweestaps",
  "netiquette", "cyberpesten", "werkgeheugen",
  "harddrive", "herstellen", "comprimeren",
  "verwijderen", "updaten", "uploaden",
  "uitloggen", "aanmelden", "registreren",
  "navigeren", "publiceren", "installeren",
  "archiveren", "exporteren",
  "cyberveiligheid", "authenticatie", "programmeren",
  "besturingssysteem", "cloudcomputing", "virusscanner",
  "contentfilter", "databescherming", "privacybeleid",
  "mediawijsheid", "desinformatie", "digitalisering",
  "kunstmatige", "intelligentie", "internetprotocol",
  "bestandsformaat", "tweefactorauthenticatie",
  "informatiebeveiliging", "netwerkbeheerder",
  "systeembeheerder", "applicatieontwikkeling",
  "datastructuur", "clouddiensten",
  "serverruimte", "beveiligingslek", "computervirus",
  "identiteitsfraude", "wachtwoordbeheer",
  "netwerkverbinding", "toegangscontrole",
  "automatisering", "softwareontwikkelaar",
  "versiecontrole", "gebruikersinterface",
  "toegankelijkheid", "responsivedesign",
  "programmeertaal", "datavisualisatie",
  "machinelearning", "technologisch", "infrastructuur",
  "microprocessor", "telecommunicatie",
  "informatiesysteem", "gegevensopslag",
  "digitaalburgerschap", "onderhoudsmodus",
  "configuratiescherm", "opslagcapaciteit",
  "verwerkingssnelheid", "downloadsnelheid",
];

const ALL_WORDS = [...WORDS_3, ...WORDS_4, ...WORDS_5_6, ...WORDS_7PLUS];
const BONUS_LENGTHS = [4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9];

function pickNextBonusWord(level: number) {
  const targetLen = BONUS_LENGTHS[Math.min(level, BONUS_LENGTHS.length - 1)];
  const pool = ALL_WORDS.filter(w => w.length === targetLen);
  return pool[Math.floor(Math.random() * pool.length)].toUpperCase();
}

// ─── Game Configuration ─────────────────────────────────────
const GAME_DURATION = 600; // 10 minutes
const MAX_LIVES = 5;
const BASE_POINTS = 10;
const NUM_LANES = 10;

// Lane Y positions (% from top of game area, evenly distributed)
const LANE_POSITIONS = Array.from({ length: NUM_LANES }, (_, i) =>
  8 + (i * 84) / (NUM_LANES - 1) // 8% to 92%
);

// Phase system: word-count based
// Phase 1: 3-4 letters  (0-7 woorden)  → achtergrond 1
// Phase 2: 5 letters    (8-19 woorden)  → achtergrond 2
// Phase 3: 6 letters    (20-34 woorden) → achtergrond 3
// Phase 4: 7-10 letters (35+ woorden)   → achtergrond 4 (endgame)
const PHASE_THRESHOLDS = [8, 20, 35]; // Elke fase bereikbaar in een normale game

type GameState = "start" | "playing" | "guessing" | "gameover";

type ActiveWord = {
  id: number;
  text: string;
  x: number;
  speed: number;
  typedCount: number;
  isActive: boolean;
  lane: number; // which lane (0-9)
  specialIndices: { letterIdx: number, targetIdx: number }[]; 
};

type DroppingLetter = {
  id: number;
  char: string;
  startX: number;
  startY: number;
  targetIdx: number;
  timestamp: number;
};

type PowerUpType = "FREEZE" | "SLOW" | "DOUBLE_SCORE" | "SHIELD";

type ActivePowerUp = {
  id: number;
  type: PowerUpType;
  expiresAt: number | null; // null means it lasts until consumed (e.g. SHIELD)
  label: string;
};

type Explosion = {
  id: number;
  x: number;
  y: number;
  char: string;
  combo: number;
  timestamp: number;
};

type ScorePopup = {
  id: number;
  x: number;
  y: number;
  value: number | string; // Can be a score or a Power-Up Label
  timestamp: number;
  isPowerUp?: boolean;
};

function createWordPicker(predicate: (w: string) => boolean) {
  let pool = ALL_WORDS.filter(predicate);
  if (pool.length === 0) pool = ["FALLBACK"];
  return () => {
    if (pool.length === 0) pool = ALL_WORDS.filter(predicate);
    const idx = Math.floor(Math.random() * pool.length);
    return pool.splice(idx, 1)[0].toLowerCase();
  };
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Speed System ─────────────────────────────────────────────
// Every phase starts slow and ramps up through the phase.
// Phase 4 (max) has endgame mode where speed keeps creeping up every 2 words.

const PHASE_SPEED = [
  { base: 0.04, max: 0.09 },  // Phase 1: 3-4 letter words
  { base: 0.06, max: 0.12 },  // Phase 2: 5 letter words
  { base: 0.08, max: 0.16 },  // Phase 3: 6 letter words
  { base: 0.10, max: 0.22 },  // Phase 4: 7-10 letter words
];

// Words per phase (excluding endgame) for the ramp calculation
const PHASE_SIZES = [
  PHASE_THRESHOLDS[0],                          // 0..7   = 8 words
  PHASE_THRESHOLDS[1] - PHASE_THRESHOLDS[0],   // 8..19  = 12 words
  PHASE_THRESHOLDS[2] - PHASE_THRESHOLDS[1],   // 20..34 = 15 words
  Infinity,                                      // 35+    = endgame
];

function getWordSpeed(phase: number, wordsCompletedInPhase: number, endgameWords: number): number {
  const phaseIdx = phase - 1; // 0-indexed
  const cfg = PHASE_SPEED[Math.min(phaseIdx, 3)];

  if (phase < 4) {
    // Ramp from base to max within the phase
    const phaseSize = PHASE_SIZES[phaseIdx];
    const t = Math.min(1, wordsCompletedInPhase / phaseSize);
    return cfg.base + (cfg.max - cfg.base) * t;
  } else {
    // Endgame: start at phase4 base, creep up every 2 words
    const endgameIncrement = Math.floor(endgameWords / 2) * 0.003;
    return Math.min(cfg.base + endgameIncrement, 0.35); // hard cap
  }
}

// Word length per phase (max 10 letters)
function getWordLengthPredicate(phase: number): (w: string) => boolean {
  if (phase <= 1) return w => w.length <= 4;
  if (phase === 2) return w => w.length === 5;
  if (phase === 3) return w => w.length === 6;
  return w => w.length >= 7 && w.length <= 10; // max 10 letters
}

// ─── Performance Label Logic ──────────────────────────────────
function getPerformanceLabel(bestCombo: number, wpm: number): { label: string; sublabel: string } {
  if (bestCombo >= 20 || wpm >= 30) return { label: "ON FIRE", sublabel: "Ongekende snelheid!" };
  if (bestCombo >= 12) return { label: "COMBO MASTER", sublabel: "Je combos waren indrukwekkend." };
  if (wpm >= 20) return { label: "SNEL DENKER", sublabel: "Razendsnel getypt." };
  if (bestCombo >= 6) return { label: "GOED BEZIG", sublabel: "Mooie flow opgebouwd!" };
  return { label: "NICE TRY", sublabel: "Blijf oefenen, je komt er!" };
}

// Flow-state accent colors for Game Over continuity
const FLOW_ACCENT: Record<"calm" | "focus" | "fire", { h: string; glow: string; grad: string }> = {
  calm:  { h: "#06B6D4", glow: "rgba(6, 182, 212, 0.45)",  grad: "linear-gradient(135deg, #06B6D4, #0EA5E9)" },
  focus: { h: "#3B82F6", glow: "rgba(59, 130, 246, 0.45)", grad: "linear-gradient(135deg, #3B82F6, #6366F1)" },
  fire:  { h: "#F59E0B", glow: "rgba(245, 158, 11, 0.5)",  grad: "linear-gradient(135deg, #F97316, #F59E0B)" },
};

// ─── GameOver Screen Component ────────────────────────────────
interface GameOverProps {
  score: number;
  bestCombo: number;
  wpm: number;
  wordsCompleted: number;
  accuracy: number;
  currentPhase: number;
  lastFlowState: "calm" | "focus" | "fire";
  onReplay: () => void;
}

function GameOverScreen({
  score, bestCombo, wpm, wordsCompleted, accuracy, currentPhase, lastFlowState, onReplay,
}: GameOverProps) {
  // Score count-up
  const [displayScore, setDisplayScore] = useState(0);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    let start = 0;
    const duration = 1400; // ms
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      if (progress < 1) animFrameRef.current = requestAnimationFrame(tick);
    };
    // Small delay so animations can start
    const timer = setTimeout(() => {
      animFrameRef.current = requestAnimationFrame(tick);
    }, 500);

    return () => {
      clearTimeout(timer);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [score]);

  const accent = FLOW_ACCENT[lastFlowState];
  const { label: perfLabel, sublabel: perfSublabel } = getPerformanceLabel(bestCombo, wpm);

  const stats = [
    { value: wordsCompleted, label: "Woorden" },
    { value: `${bestCombo}x`, label: "Beste Combo" },
    { value: wpm, label: "WPM" },
    { value: `${accuracy}%`, label: "Nauwkeurigheid" },
  ];

  return (
    <div className={styles.fullscreen} data-gameover="true">

      {/* ═══════════════════════════════════════════════════
          LAYER 1 — Gameplay phase background (light blur)
          The world is still here, just frozen.
      ════════════════════════════════════════════════════ */}
      <div className={styles.goBackground}>
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bgfase1.png')`, opacity: currentPhase === 1 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase2.png')`, opacity: currentPhase === 2 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase3.png')`, opacity: currentPhase === 3 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase4.png')`, opacity: currentPhase >= 4 ? 1 : 0 }} />
      </div>

      {/* ═══════════════════════════════════════════════════
          LAYER 2 — Neon perspective world elements (outside blur)
          Same grid, lanes, and horizon that exist during gameplay.
      ════════════════════════════════════════════════════ */}
      <div className={styles.goWorldElements} aria-hidden="true">
        {/* Perspective neon grid floor */}
        <div className={styles.goGridFloor} />
        {/* Horizontal flow lanes */}
        <div className={styles.goFlowLanes} />
        {/* Neon horizon vanishing-point glow */}
        <div
          className={styles.goHorizonGlow}
          style={{ "--accent-glow": accent.glow } as React.CSSProperties}
        />
        {/* Scan line sweeping across */}
        <div className={styles.goScanLine} />
      </div>

      {/* ═══════════════════════════════════════════════════
          LAYER 3 — Vignette: dark edges, center open
          Keeps world visible center, darkens periphery.
      ════════════════════════════════════════════════════ */}
      <div className={styles.goVignette} />

      {/* ═══════════════════════════════════════════════════
          LAYER 4 — Ambient dust particles rising
      ════════════════════════════════════════════════════ */}
      <div className={styles.goParticles} aria-hidden="true">
        {Array.from({ length: 22 }).map((_, i) => (
          <div
            key={i}
            className={styles.goParticle}
            style={{
              left: `${(i * 4.3 + 3) % 96}%`,
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
              animationDelay: `${(i * 0.41) % 4}s`,
              animationDuration: `${4 + (i * 0.31) % 3}s`,
              "--accent": accent.h,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════
          LAYER 5 — Results card (embedded in scene)
      ════════════════════════════════════════════════════ */}
      <div className={styles.goCard}>

        {/* Game Over label — subtle, not dominant */}
        <div className={styles.goGameOverLabel}>GAME OVER</div>

        {/* Performance label */}
        <div className={styles.goPerfLabel} style={{ color: accent.h }}>
          {perfLabel}
        </div>
        <p className={styles.goPerfSublabel}>{perfSublabel}</p>

        {/* Score — hero element */}
        <div className={styles.goScoreBlock}>
          <div
            className={styles.goScore}
            style={{
              background: accent.grad,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: `drop-shadow(0 0 28px ${accent.glow})`,
            }}
          >
            {displayScore.toLocaleString()}
          </div>
          <div className={styles.goScoreLabel}>SCORE</div>
        </div>

        {/* Stats grid — stagger in */}
        <div className={styles.goStatsGrid}>
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={styles.goStat}
              style={{ animationDelay: `${0.65 + i * 0.1}s` }}
            >
              <span className={styles.goStatValue}>{s.value}</span>
              <span className={styles.goStatLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className={styles.goActions}>
          <button
            className={styles.goBtnPrimary}
            style={{ background: accent.grad, boxShadow: `0 4px 28px ${accent.glow}, 0 0 0 1px ${accent.h}33` }}
            onClick={onReplay}
          >
            ↻ Speel opnieuw
          </button>
          <a href="/dashboard" className={styles.goBtnSecondary}>
            ← Dashboard
          </a>
        </div>
        <span className={styles.goHint}>of druk op Spatie</span>
      </div>
    </div>
  );
}

export default function WordRunnerGame() {
  const { initAudio, playSound, isMuted, toggleMute } = useAudioSystem();

  const [gameState, setGameState] = useState<GameState>("start");
  const [words, setWords] = useState<ActiveWord[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [elapsed, setElapsed] = useState(0);
  const [totalTyped, setTotalTyped] = useState(0);
  const [correctTyped, setCorrectTyped] = useState(0);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const [scorePopups, setScorePopups] = useState<ScorePopup[]>([]);
  // Track last flow state for Game Over color continuity
  const [lastFlowState, setLastFlowState] = useState<"calm" | "focus" | "fire">("calm");
  const [shakeScreen, setShakeScreen] = useState(false);
  const [wrongFlash, setWrongFlash] = useState(false);
  
  // Bonus Word State
  const [targetBonusWord, setTargetBonusWord] = useState("");
  const [collectedIndices, setCollectedIndices] = useState<number[]>([]);
  const [droppingLetters, setDroppingLetters] = useState<DroppingLetter[]>([]);

  // Extra Guessing Mechanics
  const [bonusLevel, setBonusLevel] = useState(0);
  const [guessInput, setGuessInput] = useState("");
  const [guessFeedback, setGuessFeedback] = useState<"none" | "correct" | "wrong">("none");
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);

  // Level Transition State
  const [transitionStage, setTransitionStage] = useState<"intermission" | "countdown" | null>(null);
  const [completedLevel, setCompletedLevel] = useState(1);
  const lastCompletedPhaseRef = useRef(0); // prevents retrigger
  const isTransitionActiveRef = useRef(false); // game loop / input guard

  // Power-Up State
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);

  const gameLoopRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const wordIdRef = useRef(0);
  const explosionIdRef = useRef(0);
  const scorePopupIdRef = useRef(0);
  const dropLetterIdRef = useRef(0);
  const powerUpIdRef = useRef(0);
  const elapsedRef = useRef(0);
  const wordsRef = useRef<ActiveWord[]>([]);
  const comboRef = useRef(0);
  const scoreRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const gameStateRef = useRef<GameState>("start");
  const wordsCompletedRef = useRef(0);
  const lastLaneRef = useRef(-1);
  const laneRef = useRef<HTMLDivElement>(null);
  const targetBonusWordRef = useRef("");
  const collectedIndicesRef = useRef<number[]>([]);
  const activePowerUpsRef = useRef<ActivePowerUp[]>([]);
  // Guard: voorkomt dat StrictMode's tweede setState-updater call leven dubbel aftelt
  const lastMissedWordIdRef = useRef<number | null>(null);

  const pickersRef = useRef({
    p1: createWordPicker(w => w.length <= 4),
    p2: createWordPicker(w => w.length === 5),
    p3: createWordPicker(w => w.length === 6),
    p4: createWordPicker(w => w.length >= 7 && w.length <= 10),
  });

  // Track words completed per current phase for speed ramping
  const phaseStartCountRef = useRef(0);
  const lastPhaseRef = useRef(1);

  useEffect(() => { wordsRef.current = words; }, [words]);
  useEffect(() => {
    comboRef.current = combo;
    // Keep tracking last known flow state for Game Over screen
    if (combo >= 15) setLastFlowState("fire");
    else if (combo >= 5) setLastFlowState("focus");
    else if (combo >= 1) setLastFlowState("calm");
  }, [combo]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { livesRef.current = lives; }, [lives]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { wordsCompletedRef.current = wordsCompleted; }, [wordsCompleted]);

  // Determine phase from words completed
  const getPhase = useCallback((completed: number) => {
    if (completed < PHASE_THRESHOLDS[0]) return 1;
    if (completed < PHASE_THRESHOLDS[1]) return 2;
    if (completed < PHASE_THRESHOLDS[2]) return 3;
    return 4;
  }, []);

  const currentPhase = getPhase(wordsCompleted);

  const pickWord = useCallback((phase: number): string => {
    const p = pickersRef.current;
    return phase <= 1 ? p.p1() : phase === 2 ? p.p2() : phase === 3 ? p.p3() : p.p4();
  }, []);

  // Pick a different lane than last time for visual variety
  const pickLane = useCallback((): number => {
    let lane: number;
    do {
      lane = Math.floor(Math.random() * NUM_LANES);
    } while (lane === lastLaneRef.current && NUM_LANES > 1);
    lastLaneRef.current = lane;
    return lane;
  }, []);

  // ─── Spawn word (only if no word on screen) ──────────
  const spawnWord = useCallback(() => {
    // CRITICAL: Only 1 word at a time
    if (wordsRef.current.length > 0) return;

    const phase = getPhase(wordsCompletedRef.current);

    // Track phase transitions to compute in-phase word count
    if (phase !== lastPhaseRef.current) {
      phaseStartCountRef.current = wordsCompletedRef.current;
      lastPhaseRef.current = phase;
    }
    const wordsInPhase = wordsCompletedRef.current - phaseStartCountRef.current;
    const endgameWords = phase >= 4 ? wordsInPhase : 0;

    const text = pickWord(phase);
    const speed = getWordSpeed(phase, wordsInPhase, endgameWords) + (Math.random() * 0.008);
    const lane = pickLane();

    // Check if we can inject a special bonus letter
    const specialIndices: { letterIdx: number, targetIdx: number }[] = [];
    if (Math.random() < 0.4 && targetBonusWordRef.current.length > 0) {
      const targetArr = targetBonusWordRef.current.split("");
      for (let i = 0; i < text.length; i++) {
        const char = text[i].toUpperCase();
        const neededIdx = targetArr.findIndex((tChar, idx) => 
          tChar === char && !collectedIndicesRef.current.includes(idx) && !specialIndices.some(s => s.targetIdx === idx)
        );
        if (neededIdx !== -1) {
          specialIndices.push({ letterIdx: i, targetIdx: neededIdx });
          break; // Max 1 bonus letter per word to avoid clutter
        }
      }
    }

    const newWord: ActiveWord = {
      id: ++wordIdRef.current,
      text,
      x: -3,
      speed,
      typedCount: 0,
      isActive: true,
      lane,
      specialIndices,
    };

    setWords([newWord]);
  }, [pickWord, getPhase, pickLane]);

  // ─── Game loop ───────────────────────────────────────
  const gameLoop = useCallback(
    (timestamp: number) => {
      if (gameStateRef.current !== "playing") return;

      // Pause all game logic during level transitions.
      // Keep RAF alive so the loop restarts cleanly when transition ends.
      if (isTransitionActiveRef.current) {
        gameLoopRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const delta = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 16.67 : 1;
      lastTimeRef.current = timestamp;

      elapsedRef.current += delta / 60;
      setElapsed(elapsedRef.current);

      if (elapsedRef.current >= GAME_DURATION) {
        setGameState("gameover");
        return;
      }

      // Power-up Loop logic
      const now = performance.now();
      const currentPowerUps = activePowerUpsRef.current;
      
      // Filter out expired power-ups
      const validPowerUps = currentPowerUps.filter(p => p.expiresAt === null || p.expiresAt > now);
      if (validPowerUps.length !== currentPowerUps.length) {
        activePowerUpsRef.current = validPowerUps;
        setActivePowerUps(validPowerUps);
      }

      const hasFreeze = validPowerUps.some(p => p.type === "FREEZE");
      const hasSlow = validPowerUps.some(p => p.type === "SLOW");
      
      // Calculate effective delta based on power-ups
      let effectiveDelta = delta;
      if (hasFreeze) {
        effectiveDelta = 0; // Stop movement entirely
      } else if (hasSlow) {
        effectiveDelta = delta * 0.4; // 60% reduction in speed
      }

      // Auto-spawn if no word on screen (must use regular delta, otherwise FREEZE blocks new spawns!)
      if (wordsRef.current.length === 0) {
        spawnTimerRef.current += delta * 16.67;
        if (spawnTimerRef.current >= 400) { // 400ms pause between words
          spawnTimerRef.current = 0;
          spawnWord();
        }
      }

      setWords((prev) => {
        let updated = prev.map((w) => ({ ...w, x: w.x + w.speed * effectiveDelta }));

        const missed = updated.filter((w) => w.x > 95);
        if (missed.length > 0) {
          // Guard: beide calls van StrictMode krijgen hetzelfde prev,
          // dus ook hetzelfde gemiste woord. Track het ID zodat de
          // side effects (leven aftellen) maar één keer lopen.
          const missedId = missed[0].id;
          if (lastMissedWordIdRef.current !== missedId) {
            lastMissedWordIdRef.current = missedId;
            const newLives = livesRef.current - 1;
            setLives(Math.max(0, newLives));
            livesRef.current = Math.max(0, newLives);
            setCombo(0);
            comboRef.current = 0;

            if (newLives <= 0) {
              setGameState("gameover");
              return [];
            }
          }

          // Verwijder woord — volgende spawn via game loop
          return [];
        }

        return updated;
      });

      setDroppingLetters((prev) => prev.filter((d) => timestamp - d.timestamp < 1500));
      setExplosions((prev) => prev.filter((e) => timestamp - e.timestamp < 600));
      setScorePopups((prev) => prev.filter((p) => timestamp - p.timestamp < 1000));

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    },
    [spawnWord, getPhase]
  );

  // ─── Start game ──────────────────────────────────────
  const startGame = useCallback(() => {
    initAudio();
    pickersRef.current = {
      p1: createWordPicker(w => w.length <= 4),
      p2: createWordPicker(w => w.length === 5),
      p3: createWordPicker(w => w.length === 6),
      p4: createWordPicker(w => w.length >= 7 && w.length <= 10),
    };

    lastCompletedPhaseRef.current = 0;
    isTransitionActiveRef.current = false;
    phaseStartCountRef.current = 0;
    lastPhaseRef.current = 1;

    setTransitionStage(null);
    setCompletedLevel(1);

    setGameState("playing");
    setWords([]);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setLives(MAX_LIVES);
    setElapsed(0);
    setTotalTyped(0);
    setCorrectTyped(0);
    setWordsCompleted(0);
    setExplosions([]);
    setScorePopups([]);
    setDroppingLetters([]);
    
    // Pick first bonus word
    setBonusLevel(0);
    const firstBonus = pickNextBonusWord(0);
    targetBonusWordRef.current = firstBonus;
    setTargetBonusWord(firstBonus);
    setShuffledIndices(shuffleArray(Array.from({length: firstBonus.length}, (_, i) => i)));
    setCollectedIndices([]);
    collectedIndicesRef.current = [];
    
    activePowerUpsRef.current = [];
    setActivePowerUps([]);

    elapsedRef.current = 0;
    comboRef.current = 0;
    scoreRef.current = 0;
    livesRef.current = MAX_LIVES;
    wordsCompletedRef.current = 0;
    lastLaneRef.current = -1;
    spawnTimerRef.current = 0;
    lastTimeRef.current = 0;
    wordIdRef.current = 0;

    setTimeout(() => spawnWord(), 300);
  }, [spawnWord]);

  useEffect(() => {
    if (gameState === "playing") {
      lastTimeRef.current = 0;
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameState, gameLoop]);

  // ─── Guessing logic ──────────────────────────────────
  const handleGuessSubmit = useCallback(() => {
    if (guessInput.trim().toUpperCase() === targetBonusWordRef.current) {
      setGuessFeedback("correct");
      playSound('combo', 5); // Huge sound
      
      const bonusPoints = 1000 * targetBonusWordRef.current.length;
      scoreRef.current += bonusPoints;
      setScore(scoreRef.current);

      // --- GRANT RANDOM POWER-UP ---
      const puTypes: {type: PowerUpType, label: string, dur: number | null}[] = [
        { type: "FREEZE", label: "❄️ FREEZE", dur: 4000 },
        { type: "SLOW", label: "🐌 SLOW", dur: 8000 },
        { type: "DOUBLE_SCORE", label: "💎 2X SCORE", dur: 12000 },
        { type: "SHIELD", label: "🛡️ SHIELD", dur: null }
      ];
      const wonPU = puTypes[Math.floor(Math.random() * puTypes.length)];
      
      const newBuff: ActivePowerUp = {
        id: ++powerUpIdRef.current,
        type: wonPU.type,
        label: wonPU.label,
        expiresAt: wonPU.dur ? performance.now() + wonPU.dur : null
      };
      
      activePowerUpsRef.current = [...activePowerUpsRef.current, newBuff];
      setActivePowerUps([...activePowerUpsRef.current]);

      setTimeout(() => {
        setBonusLevel(lvl => {
          const nextLvl = lvl + 1;
          const nextBonus = pickNextBonusWord(nextLvl);
          targetBonusWordRef.current = nextBonus;
          setTargetBonusWord(nextBonus);
          setShuffledIndices(shuffleArray(Array.from({length: nextBonus.length}, (_, i) => i)));
          return nextLvl;
        });
        collectedIndicesRef.current = [];
        setCollectedIndices([]);
        
        setGameState("playing");
      }, 3000);
    } else {
      setGuessFeedback("wrong");
      playSound('error');
      
      scoreRef.current = Math.max(0, scoreRef.current - 500);
      setScore(scoreRef.current);
      
      setTimeout(() => {
        const nextBonus = pickNextBonusWord(bonusLevel);
        targetBonusWordRef.current = nextBonus;
        setTargetBonusWord(nextBonus);
        setShuffledIndices(shuffleArray(Array.from({length: nextBonus.length}, (_, i) => i)));
        collectedIndicesRef.current = [];
        setCollectedIndices([]);

        setGameState("playing");
      }, 2000);
    }
  }, [guessInput, bonusLevel, playSound]);

  // ─── Keyboard handler ────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((gameState === "start" || gameState === "gameover") && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        initAudio();
        startGame();
        return;
      }
      // Block all input during level transitions (intermission / countdown)
      if (isTransitionActiveRef.current) return;
      if (gameState !== "playing") return;
      if (e.key === "Escape") { window.location.href = "/dashboard"; return; }
      if (e.key.length !== 1) return;
      e.preventDefault();

      const typed = e.key.toLowerCase();
      setTotalTyped((p) => p + 1);

      // ── Lees de actieve word DIRECT van de ref (niet via setWords callback)
      // Dit voorkomt dat React StrictMode de updater twee keer uitvoert
      // en daarmee wordsCompleted/score dubbel telt.
      const currentWords = wordsRef.current;
      const activeWord = currentWords.find((w) => w.isActive);
      if (!activeWord) return;

      const expectedChar = activeWord.text[activeWord.typedCount]?.toLowerCase();

      if (typed === expectedChar) {
        setCorrectTyped((p) => p + 1);
        const newCombo = comboRef.current + 1;
        setCombo(newCombo);
        comboRef.current = newCombo;

        playSound('click', Math.min(10, Math.floor(newCombo / 5)));
        setBestCombo((p) => Math.max(p, newCombo));

        const letterProgress = activeWord.typedCount / activeWord.text.length;
        const wordWidthEstimate = activeWord.text.length * 1.2;
        const explosionX = activeWord.x + letterProgress * wordWidthEstimate;
        const explosionY = LANE_POSITIONS[activeWord.lane];

        // Check special bonus letter
        const specialHit = activeWord.specialIndices.find(s => s.letterIdx === activeWord.typedCount);
        if (specialHit && !collectedIndicesRef.current.includes(specialHit.targetIdx)) {
          playSound('success');
          collectedIndicesRef.current = [...collectedIndicesRef.current, specialHit.targetIdx];
          setCollectedIndices([...collectedIndicesRef.current]);
          setDroppingLetters(p => [
            ...p,
            {
              id: ++dropLetterIdRef.current,
              char: activeWord.text[activeWord.typedCount].toUpperCase(),
              startX: explosionX,
              startY: explosionY,
              targetIdx: specialHit.targetIdx,
              timestamp: performance.now(),
            }
          ]);
        }

        setExplosions((p) => [
          ...p,
          {
            id: ++explosionIdRef.current,
            x: explosionX,
            y: explosionY,
            char: activeWord.text[activeWord.typedCount],
            combo: newCombo,
            timestamp: performance.now(),
          },
        ]);

        const newTypedCount = activeWord.typedCount + 1;
        const wordComplete = newTypedCount >= activeWord.text.length;

        if (wordComplete) {
          // ── Alle side effects buiten setWords — voorkomt double-count in StrictMode
          const hasDouble = activePowerUpsRef.current.some(p => p.type === "DOUBLE_SCORE");
          const scoreMultiplier = (hasDouble ? 2 : 1) * Math.max(1, Math.floor(newCombo / 3));
          const wordPoints = BASE_POINTS * activeWord.text.length * scoreMultiplier;
          const newScore = scoreRef.current + wordPoints;
          setScore(newScore);
          scoreRef.current = newScore;

          // ── wordsCompleted: één keer ophogen, buiten de setWords updater
          const newCompleted = wordsCompletedRef.current + 1;
          setWordsCompleted(newCompleted);
          wordsCompletedRef.current = newCompleted;

          // ── Level transition detectie
          const justCrossed = PHASE_THRESHOLDS.findIndex(
            (t) => newCompleted === t && lastCompletedPhaseRef.current < t
          );
          if (justCrossed !== -1) {
            const finishedLevel = justCrossed + 1;
            lastCompletedPhaseRef.current = PHASE_THRESHOLDS[justCrossed];
            isTransitionActiveRef.current = true;
            setCompletedLevel(finishedLevel);
            setTransitionStage("intermission");
          }

          setScorePopups((p) => [
            ...p,
            {
              id: ++scorePopupIdRef.current,
              x: activeWord.x + activeWord.text.length * 0.6,
              y: LANE_POSITIONS[activeWord.lane] - 5,
              value: wordPoints,
              timestamp: performance.now(),
            },
          ]);

          if (newCombo >= 5 && newCombo % 5 === 0) {
            playSound('combo', Math.min(10, Math.floor(newCombo / 5)));
          } else {
            playSound('success');
          }

          // Word done — clear screen (pure state update)
          setWords([]);
          wordsRef.current = [];
        } else {
          // Partial progress — pure state update
          const updated = currentWords.map((w) =>
            w.id === activeWord.id ? { ...w, typedCount: newTypedCount } : w
          );
          setWords(updated);
          wordsRef.current = updated;
        }
      } else {
        playSound('error');

        const shieldIdx = activePowerUpsRef.current.findIndex(p => p.type === "SHIELD");
        if (shieldIdx !== -1) {
          activePowerUpsRef.current.splice(shieldIdx, 1);
          setActivePowerUps([...activePowerUpsRef.current]);
        } else {
          setCombo(0);
          comboRef.current = 0;
        }

        setShakeScreen(true);
        setWrongFlash(true);
        setTimeout(() => setShakeScreen(false), 300);
        setTimeout(() => setWrongFlash(false), 200);
      }
    };


    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, startGame]);

  const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100;
  const wpm = elapsed > 0 ? Math.round(wordsCompleted / (elapsed / 60)) : 0;
  const timeRemaining = Math.max(0, GAME_DURATION - elapsed);
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const sessionProgress = Math.min(100, (elapsed / GAME_DURATION) * 100);
  const comboTier = combo >= 10 ? "intense" : combo >= 5 ? "pulse" : combo >= 3 ? "glow" : "normal";

  // ─── START SCREEN ────────────────────────────────────
  if (gameState === "start") {
    return (
      <div className={styles.fullscreen}>

        {/* Layer 1 — Gameplay world background (phase 1) */}
        <div className={`${styles.goBackground} ${styles.goBackgroundStart}`}>
          <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bgfase1.png')`, opacity: 1 }} />
        </div>

        {/* Layer 2 — Neon world elements */}
        <div className={styles.goWorldElements} aria-hidden="true">
          <div className={styles.goGridFloor} />
          <div className={styles.goFlowLanes} />
          <div
            className={styles.goHorizonGlow}
            style={{ "--accent-glow": "rgba(6, 182, 212, 0.55)" } as React.CSSProperties}
          />
          <div className={styles.goScanLine} />
        </div>

        {/* Layer 3 — Vignette */}
        <div className={styles.goVignette} />

        {/* Layer 4 — Particles */}
        <div className={styles.goParticles} aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className={styles.goParticle}
              style={{
                left: `${(i * 5.3 + 2) % 95}%`,
                width: `${1 + (i % 3)}px`,
                height: `${1 + (i % 3)}px`,
                animationDelay: `${(i * 0.44) % 4}s`,
                animationDuration: `${4.5 + (i * 0.28) % 3}s`,
                "--accent": "#06B6D4",
              } as React.CSSProperties}
            />
          ))}
        </div>

        {/* Layer 5 — Start card */}
        <div className={styles.startCard}>
          <h1 className={styles.startCardTitle}>Word Runner</h1>
          <p className={styles.startCardSubtitle}>
            Typ de woorden voordat ze de eindzone bereiken
          </p>

          <div className={styles.startRulesGrid}>
            <div className={styles.startRule}>
              <span className={styles.startRuleIcon}>⚡</span>
              <span className={styles.startRuleText}>Typ elke letter correct voor punten</span>
            </div>
            <div className={styles.startRule}>
              <span className={styles.startRuleIcon}>🔥</span>
              <span className={styles.startRuleText}>Bouw combo&apos;s op voor extra score</span>
            </div>
            <div className={styles.startRule}>
              <span className={styles.startRuleIcon}>❤️</span>
              <span className={styles.startRuleText}>{MAX_LIVES} levens — elk gemist woord kost er één</span>
            </div>
            <div className={styles.startRule}>
              <span className={styles.startRuleIcon}>⏱️</span>
              <span className={styles.startRuleText}>10 minuten — haal de hoogste score!</span>
            </div>
          </div>

          <button className={styles.startCardBtn} onClick={startGame}>
            ▶ Start Game
          </button>
          <span className={styles.startCardHint}>of druk op Spatie</span>

          <Link href="/dashboard" className={styles.startCardBack}>
            ← Terug naar dashboard
          </Link>
        </div>
      </div>
    );
  }


  // ─── GAME OVER SCREEN ───────────────────────────────
  if (gameState === "gameover") {
    return (
      <GameOverScreen
        score={score}
        bestCombo={bestCombo}
        wpm={wpm}
        wordsCompleted={wordsCompleted}
        accuracy={accuracy}
        currentPhase={currentPhase}
        lastFlowState={lastFlowState}
        onReplay={startGame}
      />
    );
  }

  // ─── PLAYING STATE ───────────────────────────────────
  const activeWord = words.find((w) => w.isActive);

  return (
    <div
      className={`${styles.fullscreen} ${shakeScreen ? styles.shakeScreen : ""} ${
        wrongFlash ? styles.wrongFlash : ""
      } ${styles[`tier_${comboTier}`]}`}
    >

      {/* Level Transition Overlays */}
      {transitionStage === "intermission" && (
        <LevelComplete
          completedLevel={completedLevel}
          score={score}
          bestCombo={bestCombo}
          lives={lives}
          maxLives={MAX_LIVES}
          onContinue={() => {
            setTransitionStage("countdown");
          }}
        />
      )}
      {transitionStage === "countdown" && (
        <CountdownOverlay
          nextLevel={completedLevel + 1}
          playSound={playSound}
          onDone={() => {
            // Release transition guard — gameState is already "playing"
            // The game loop will automatically resume in the next RAF tick
            isTransitionActiveRef.current = false;
            setTransitionStage(null);
            setWords([]); // clear any lingering word, new one spawns via loop
            spawnTimerRef.current = 0;
            lastTimeRef.current = 0;
          }}
        />
      )}

      {/* ─── HUD v3 ─── */}
      <WordRunnerHUD
        score={score}
        combo={combo}
        lives={lives}
        maxLives={MAX_LIVES}
        elapsed={elapsed}
        gameDuration={GAME_DURATION}
        wordsCompleted={wordsCompleted}
        thresholds={PHASE_THRESHOLDS}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        activePowerUps={activePowerUps}
        onMicroShake={() => {
          setShakeScreen(true);
          setTimeout(() => setShakeScreen(false), 400);
        }}
      />

      {/* BIG typing display — top center */}
      <div className={styles.typingDisplay}>
        {activeWord ? (
          <div className={styles.typingBig}>
            {activeWord.text.split("").map((char, i) => (
              <span
                key={i}
                className={
                  i < activeWord.typedCount
                    ? styles.bigDone
                    : i === activeWord.typedCount
                    ? styles.bigCurrent
                    : styles.bigPending
                }
              >
                {char}
              </span>
            ))}
          </div>
        ) : (
          <div className={styles.typingBigWait}>wachten...</div>
        )}
      </div>

      {/* Session progress */}
      <div className={styles.sessionBar}>
        <div className={styles.sessionFill} style={{ width: `${sessionProgress}%` }} />
      </div>

      {/* BACKGROUND & ENVIRONMENT LAYER */}
      <div className={styles.environment}>
        {/* Phase background images — fade between phases */}
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bgfase1.png')`, opacity: currentPhase === 1 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase2.png')`, opacity: currentPhase === 2 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase3.png')`, opacity: currentPhase === 3 ? 1 : 0 }} />
        <div className={styles.bgLayer} style={{ backgroundImage: `url('/games/wordrunner/bg-fase4.png')`, opacity: currentPhase >= 4 ? 1 : 0 }} />
        {/* Overlays on top of image */}
        <div className={styles.bgGrid} />
        <div className={styles.bgFlowLanes} />
        <div 
          className={styles.bgDangerZone} 
          style={{ opacity: activeWord && activeWord.x > 70 ? 0.3 + ((activeWord.x - 70) / 30) * 0.7 : 0.1 }}
        />
      </div>

      {/* Game lane */}
      <div className={styles.gameLane} ref={laneRef}>
        <div className={styles.dangerZone} />

        {/* Lane guide lines */}
        {LANE_POSITIONS.map((y, i) => (
          <div key={i} className={styles.laneGuide} style={{ top: `${y}%` }} />
        ))}

        {/* Moving words — each on its own lane */}
        {words.map((word) => {
          const isCritical = word.x > 75;
          return (
          <div
            key={word.id}
            className={`${styles.movingWord} ${word.isActive ? styles.wordActive : ""} ${isCritical ? styles.wordCritical : ""}`}
            style={{
              left: `${word.x}%`,
              top: `${LANE_POSITIONS[word.lane]}%`,
            }}
          >
            {word.text.split("").map((char, i) => {
              const isSpecial = word.specialIndices.some(s => s.letterIdx === i);
              return (
              <span
                key={i}
                className={`${styles.letter} ${
                  i < word.typedCount ? styles.letterTyped : ""
                } ${i === word.typedCount && word.isActive ? styles.letterCurrent : ""} ${
                  isSpecial && i >= word.typedCount ? styles.letterSpecial : ""
                }`}
              >
                {i < word.typedCount ? "" : char}
              </span>
              );
            })}
          </div>
          );
        })}

        {/* Explosions */}
        {explosions.map((exp) => (
          <div
            key={exp.id}
            className={styles.explosion}
            style={{ left: `${exp.x}%`, top: `${exp.y}%` }}
          >
            <span className={styles.explosionChar}>{exp.char}</span>
            {Array.from({ length: Math.min(8, 4 + Math.floor(exp.combo / 3)) }).map((_, i) => (
              <div
                key={i}
                className={styles.particle}
                style={{
                  "--angle": `${(360 / 8) * i}deg`,
                  "--distance": `${20 + Math.random() * 20}px`,
                  "--hue": `${exp.combo > 5 ? 30 : 180}`,
                } as React.CSSProperties}
              />
            ))}
          </div>
        ))}

        {/* Dropping letters animation overlay */}
        {droppingLetters.map((drop) => {
          const targetSlotX = 50 + (drop.targetIdx - targetBonusWord.length / 2) * 5; // Approx percent X
          return (
            <div
              key={drop.id}
              className={styles.droppingLetter}
              style={{
                "--startX": `${drop.startX}%`,
                "--startY": `${drop.startY}%`,
                "--endX": `${targetSlotX}%`,
                "--endY": "150%", // Drops below the lane
              } as React.CSSProperties}
            >
              {drop.char}
            </div>
          );
        })}

        {/* Score popups & PowerUp popups */}
        {scorePopups.map((popup) => (
          <div
            key={popup.id}
            className={`${styles.scorePopup} ${popup.isPowerUp ? styles.powerUpPopup : ""}`}
            style={{ left: `${popup.x}%`, top: `${popup.y}%` }}
          >
            {popup.isPowerUp ? popup.value : `+${popup.value}`}
          </div>
        ))}
      </div>

      {/* LETTER BANK UI */}
      {targetBonusWord && (
        <div className={styles.letterBankContainer}>
          <div className={styles.letterBankTitle}>BONUS WOORD (Niveau {bonusLevel + 1})</div>
          <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
            <div className={styles.letterBankSlots}>
              {shuffledIndices.map((originalIdx, index) => {
                const isCollected = collectedIndices.includes(originalIdx);
                const char = targetBonusWord[originalIdx];
                return (
                  <div 
                    key={index} 
                    className={`${styles.bankSlot} ${isCollected ? styles.bankSlotFilled : ""}`}
                  >
                    {isCollected ? char : ""}
                  </div>
                );
              })}
            </div>
            
            {collectedIndices.length > 0 && (
              <button 
                className={styles.ikWeetHetBtn}
                onClick={() => { setGameState("guessing"); setGuessInput(""); setGuessFeedback("none"); }}
              >
                Ik weet het woord!
              </button>
            )}
          </div>
        </div>
      )}

      {/* GUESSING MODAL */}
      {gameState === "guessing" && (
        <div className={styles.guessingOverlay}>
          <div className={`${styles.guessingModal} ${guessFeedback === "correct" ? styles.confettiFx : ""} ${guessFeedback === "wrong" ? styles.wrongShakeFx : ""}`}>
            <h2 className={styles.guessModalTitle}>Raad het Bonuswoord!</h2>
            
            {guessFeedback === "none" && (
              <>
                <p className={styles.guessModalDesc}>Welk woord vormen de verzamelde letters?</p>
                <input 
                  type="text"
                  autoFocus
                  className={styles.guessInput}
                  value={guessInput}
                  onChange={e => setGuessInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") handleGuessSubmit();
                    e.stopPropagation();
                  }}
                  autoComplete="off"
                  spellCheck="false"
                />
                <div className={styles.guessActions}>
                  <button className={styles.guessSubmitBtn} onClick={handleGuessSubmit}>Controleer</button>
                  <button className={styles.guessCancelBtn} onClick={() => setGameState("playing")}>Terug naar spel</button>
                </div>
              </>
            )}

            {guessFeedback === "correct" && (
              <div className={styles.guessFeedbackContent}>
                 <div className={styles.confettiContainer}>
                   {Array.from({ length: 40 }).map((_, i) => (
                     <div 
                       key={i} 
                       className={styles.confettiPiece} 
                       style={{ 
                         left: `${Math.random() * 100}%`,
                         animationDelay: `${Math.random() * 1.5}s`,
                         animationDuration: `${1.5 + Math.random() * 1.5}s`,
                         backgroundColor: ['#FBBF24', '#FDE68A', '#D97706', '#FFF'][Math.floor(Math.random() * 4)]
                       }} 
                     />
                   ))}
                 </div>
                 <span className={styles.guessStars}>✨⭐✨</span>
                 <p className={styles.guessFeedbackTitleCorrect}>GOED GEDAAN!</p>
                 <div className={styles.guessBonusPoints}>+{1000 * targetBonusWord.length} PUNTEN</div>
                 <div className={styles.guessPowerupReward}>{activePowerUps[activePowerUps.length - 1]?.label} Geactiveerd!</div>
              </div>
            )}

            {guessFeedback === "wrong" && (
              <div className={styles.guessFeedbackContent}>
                 <span className={styles.guessCross}>❌</span>
                 <p className={styles.guessFeedbackTitleWrong}>Helaas, dat is niet juist!</p>
                 <div className={styles.guessPenalty}>-500 PUNTEN</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
