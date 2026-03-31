"use client";

import { useState, useRef, useCallback } from "react";
import type { LessonBlock } from "@/types";
import styles from "./EditorBlockCard.module.css";

interface EditorBlockCardProps {
  block: LessonBlock;
  index: number;
  totalBlocks: number;
  onUpdate: (blockId: string, data: Record<string, unknown>) => Promise<void>;
  onDelete: (blockId: string) => Promise<void>;
  onMove: (blockId: string, direction: "up" | "down") => Promise<void>;
}

const BLOCK_ICONS: Record<string, string> = {
  text: "📝",
  video: "🎬",
  quiz: "❓",
  image: "🖼️",
  audio: "🎵",
  assignment: "📋",
  transcript: "📄",
};

export default function EditorBlockCard({
  block,
  index,
  totalBlocks,
  onUpdate,
  onDelete,
  onMove,
}: EditorBlockCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedUpdate = useCallback(
    (data: Record<string, unknown>) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onUpdate(block.id, data);
      }, 800);
    },
    [block.id, onUpdate]
  );

  const handleDelete = () => {
    if (deleting) {
      onDelete(block.id);
    } else {
      setDeleting(true);
      setTimeout(() => setDeleting(false), 3000);
    }
  };

  return (
    <div className={`${styles.card} ${expanded ? styles.expanded : ""}`}>
      {/* Block header */}
      <div className={styles.header} onClick={() => setExpanded(!expanded)}>
        <div className={styles.headerLeft}>
          <span className={styles.icon}>{BLOCK_ICONS[block.type] || "📦"}</span>
          <span className={styles.type}>{block.type}</span>
          <span className={styles.orderBadge}>#{index + 1}</span>
        </div>
        <div className={styles.headerRight}>
          <button
            className={styles.moveBtn}
            onClick={(e) => { e.stopPropagation(); onMove(block.id, "up"); }}
            disabled={index === 0}
            title="Omhoog"
          >
            ↑
          </button>
          <button
            className={styles.moveBtn}
            onClick={(e) => { e.stopPropagation(); onMove(block.id, "down"); }}
            disabled={index === totalBlocks - 1}
            title="Omlaag"
          >
            ↓
          </button>
          <button
            className={`${styles.deleteBtn} ${deleting ? styles.confirmDelete : ""}`}
            onClick={(e) => { e.stopPropagation(); handleDelete(); }}
          >
            {deleting ? "Bevestig verwijdering" : "🗑️"}
          </button>
          <span className={styles.chevron}>{expanded ? "▼" : "▶"}</span>
        </div>
      </div>

      {/* Block preview (collapsed) */}
      {!expanded && (
        <div className={styles.preview}>
          <BlockPreview block={block} />
        </div>
      )}

      {/* Block editor (expanded) */}
      {expanded && (
        <div className={styles.editor}>
          <BlockEditor block={block} onUpdate={debouncedUpdate} />
        </div>
      )}
    </div>
  );
}

/* === Preview Components === */
function BlockPreview({ block }: { block: LessonBlock }) {
  const data = block.data;
  switch (block.type) {
    case "text":
      return (
        <p className={styles.previewText}>
          {stripHtml((data as { content?: string }).content || "").slice(0, 120)}...
        </p>
      );
    case "video":
      return (
        <p className={styles.previewText}>
          🎬 {(data as { title?: string }).title || (data as { embedUrl?: string }).embedUrl || "Geen video"}
        </p>
      );
    case "quiz":
      return (
        <p className={styles.previewText}>
          ❓ {(data as { question?: string }).question || "Geen vraag"}
        </p>
      );
    case "image":
      return (
        <p className={styles.previewText}>
          🖼️ {(data as { alt?: string }).alt || (data as { caption?: string }).caption || "Afbeelding"}
        </p>
      );
    default:
      return <p className={styles.previewText}>Block content</p>;
  }
}

/* === Editor Components === */
function BlockEditor({
  block,
  onUpdate,
}: {
  block: LessonBlock;
  onUpdate: (data: Record<string, unknown>) => void;
}) {
  switch (block.type) {
    case "text":
      return <TextEditor data={block.data as TextData} onUpdate={onUpdate} />;
    case "video":
      return <VideoEditor data={block.data as VideoData} onUpdate={onUpdate} />;
    case "quiz":
      return <QuizEditor data={block.data as QuizData} onUpdate={onUpdate} />;
    case "image":
      return <ImageEditor data={block.data as ImageData} onUpdate={onUpdate} />;
    default:
      return <GenericEditor data={block.data} onUpdate={onUpdate} />;
  }
}

/* --- Text Editor --- */
interface TextData { type: string; content: string; format: string }

function TextEditor({ data, onUpdate }: { data: TextData; onUpdate: (d: Record<string, unknown>) => void }) {
  const [content, setContent] = useState(data.content || "");

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>HTML Content</label>
      <textarea
        className={styles.textarea}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          onUpdate({ ...data, content: e.target.value });
        }}
        rows={10}
        placeholder="<h2>Titel</h2><p>Inhoud...</p>"
      />
      <div className={styles.previewBox}>
        <label className={styles.label}>Preview</label>
        <div
          className={styles.htmlPreview}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  );
}

/* --- Video Editor --- */
interface VideoData { type: string; provider: string; embedUrl: string; title: string }

function VideoEditor({ data, onUpdate }: { data: VideoData; onUpdate: (d: Record<string, unknown>) => void }) {
  const [url, setUrl] = useState(data.embedUrl || "");
  const [title, setTitle] = useState(data.title || "");

  const getYoutubeId = (youtubeUrl: string) => {
    const match = youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    return match ? match[1] : null;
  };

  const videoId = getYoutubeId(url);

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>Video URL</label>
      <input
        className={styles.input}
        value={url}
        onChange={(e) => {
          setUrl(e.target.value);
          onUpdate({ ...data, embedUrl: e.target.value });
        }}
        placeholder="https://www.youtube.com/watch?v=..."
      />
      <label className={styles.label}>Titel</label>
      <input
        className={styles.input}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          onUpdate({ ...data, title: e.target.value });
        }}
        placeholder="Videotitel"
      />
      {videoId && (
        <div className={styles.videoPreview}>
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className={styles.videoIframe}
          />
        </div>
      )}
    </div>
  );
}

/* --- Quiz Editor --- */
interface QuizData {
  type: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  retryAllowed: boolean;
}

function QuizEditor({ data, onUpdate }: { data: QuizData; onUpdate: (d: Record<string, unknown>) => void }) {
  const [question, setQuestion] = useState(data.question || "");
  const [choices, setChoices] = useState<string[]>(data.choices || ["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(data.correctIndex || 0);
  const [explanation, setExplanation] = useState(data.explanation || "");

  const updateAll = (updates: Partial<QuizData>) => {
    const merged = { ...data, question, choices, correctIndex, explanation, ...updates };
    onUpdate(merged);
  };

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>Vraag</label>
      <input
        className={styles.input}
        value={question}
        onChange={(e) => {
          setQuestion(e.target.value);
          updateAll({ question: e.target.value });
        }}
        placeholder="Stel een vraag..."
      />

      <label className={styles.label}>Antwoordopties</label>
      {choices.map((choice, i) => (
        <div key={i} className={styles.choiceRow}>
          <input
            type="radio"
            name={`correct-${data.question}`}
            checked={correctIndex === i}
            onChange={() => {
              setCorrectIndex(i);
              updateAll({ correctIndex: i });
            }}
          />
          <input
            className={styles.input}
            value={choice}
            onChange={(e) => {
              const newChoices = [...choices];
              newChoices[i] = e.target.value;
              setChoices(newChoices);
              updateAll({ choices: newChoices });
            }}
            placeholder={`Optie ${String.fromCharCode(65 + i)}`}
          />
          {correctIndex === i && <span className={styles.correctMark}>✅</span>}
        </div>
      ))}

      <button
        className="btn btn-ghost"
        onClick={() => {
          const newChoices = [...choices, ""];
          setChoices(newChoices);
          updateAll({ choices: newChoices });
        }}
        style={{ alignSelf: "flex-start", marginTop: "0.5rem" }}
      >
        + Optie toevoegen
      </button>

      <label className={styles.label}>Uitleg (na beantwoording)</label>
      <textarea
        className={styles.textarea}
        value={explanation}
        onChange={(e) => {
          setExplanation(e.target.value);
          updateAll({ explanation: e.target.value });
        }}
        rows={3}
        placeholder="Toelichting bij het juiste antwoord..."
      />
    </div>
  );
}

/* --- Image Editor --- */
interface ImageData { type: string; url: string; alt: string; caption?: string }

function ImageEditor({ data, onUpdate }: { data: ImageData; onUpdate: (d: Record<string, unknown>) => void }) {
  const [url, setUrl] = useState(data.url || "");
  const [alt, setAlt] = useState(data.alt || "");
  const [caption, setCaption] = useState(data.caption || "");

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>Afbeelding URL</label>
      <input
        className={styles.input}
        value={url}
        onChange={(e) => {
          setUrl(e.target.value);
          onUpdate({ ...data, url: e.target.value });
        }}
        placeholder="https://example.com/image.jpg"
      />
      <label className={styles.label}>Alt tekst</label>
      <input
        className={styles.input}
        value={alt}
        onChange={(e) => {
          setAlt(e.target.value);
          onUpdate({ ...data, alt: e.target.value });
        }}
        placeholder="Beschrijving van de afbeelding"
      />
      <label className={styles.label}>Bijschrift (optioneel)</label>
      <input
        className={styles.input}
        value={caption}
        onChange={(e) => {
          setCaption(e.target.value);
          onUpdate({ ...data, caption: e.target.value });
        }}
        placeholder="Bijschrift onder de afbeelding"
      />
      {url && (
        <div className={styles.imagePreview}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={alt} className={styles.previewImg} />
        </div>
      )}
    </div>
  );
}

/* --- Generic/Fallback Editor --- */
function GenericEditor({ data, onUpdate }: { data: LessonBlock["data"]; onUpdate: (d: Record<string, unknown>) => void }) {
  const [json, setJson] = useState(JSON.stringify(data, null, 2));

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>Block Data (JSON)</label>
      <textarea
        className={styles.textarea}
        value={json}
        onChange={(e) => {
          setJson(e.target.value);
          try {
            const parsed = JSON.parse(e.target.value);
            onUpdate(parsed);
          } catch {
            // invalid JSON, skip
          }
        }}
        rows={8}
      />
    </div>
  );
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}
