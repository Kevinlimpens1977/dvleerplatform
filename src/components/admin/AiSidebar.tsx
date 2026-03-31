"use client";

import { useState, useCallback } from "react";
import styles from "./AiSidebar.module.css";

interface AiSidebarProps {
  lessonTitle: string;
  lessonContext?: string;
  onInsertText: (html: string) => void;
  onInsertQuiz: (quiz: {
    question: string;
    choices: string[];
    correctIndex: number;
    explanation: string;
  }) => void;
}

type AiAction = "text" | "quiz" | "summary" | "translate" | "simplify" | "rewrite";

const AI_ACTIONS: { type: AiAction; icon: string; label: string; placeholder: string }[] = [
  { type: "text", icon: "📝", label: "Tekst genereren", placeholder: "Schrijf een uitleg over..." },
  { type: "quiz", icon: "❓", label: "Quiz genereren", placeholder: "Maak een quiz over..." },
  { type: "rewrite", icon: "✍️", label: "Herschrijven", placeholder: "Verbeter deze tekst..." },
  { type: "summary", icon: "📋", label: "Samenvatten", placeholder: "Vat de volgende tekst samen..." },
  { type: "simplify", icon: "✨", label: "NT2 versimpelen", placeholder: "Herschrijf eenvoudiger voor NT2..." },
  { type: "translate", icon: "🌍", label: "Vertalen (B1)", placeholder: "Vertaal naar eenvoudig NL: ..." },
];

export default function AiSidebar({
  lessonTitle,
  lessonContext,
  onInsertText,
  onInsertQuiz,
}: AiSidebarProps) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<AiAction>("text");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [resultType, setResultType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          context: lessonContext,
          type: action,
          lessonTitle,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "AI generatie mislukt");
      }

      if (data.type === "quiz" && typeof data.content === "object") {
        setResult(JSON.stringify(data.content, null, 2));
        setResultType("quiz");
      } else {
        setResult(data.content);
        setResultType("text");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onbekende fout");
    } finally {
      setLoading(false);
    }
  }, [prompt, action, lessonContext, lessonTitle]);

  const handleInsert = () => {
    if (!result) return;
    if (resultType === "quiz") {
      try {
        const quiz = JSON.parse(result);
        onInsertQuiz({
          question: quiz.question,
          choices: quiz.choices,
          correctIndex: quiz.correctIndex,
          explanation: quiz.explanation,
        });
        setResult(null);
        setPrompt("");
      } catch {
        setError("Quiz data kon niet worden verwerkt");
      }
    } else {
      onInsertText(result);
      setResult(null);
      setPrompt("");
    }
  };

  if (!open) {
    return (
      <button className={styles.floatingBtn} onClick={() => setOpen(true)} title="AI Assistent">
        <span className={styles.sparkle}>✨</span>
        <span>AI</span>
      </button>
    );
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.sparkle}>✨</span>
          <h3 className={styles.title}>AI Assistent</h3>
        </div>
        <button className={styles.closeBtn} onClick={() => setOpen(false)}>✕</button>
      </div>

      {/* Action selector */}
      <div className={styles.actions}>
        {AI_ACTIONS.map((a) => (
          <button
            key={a.type}
            className={`${styles.actionBtn} ${action === a.type ? styles.actionActive : ""}`}
            onClick={() => { setAction(a.type); setResult(null); }}
          >
            <span>{a.icon}</span>
            <span>{a.label}</span>
          </button>
        ))}
      </div>

      {/* Prompt input */}
      <div className={styles.promptSection}>
        <textarea
          className={styles.promptInput}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={AI_ACTIONS.find((a) => a.type === action)?.placeholder}
          rows={4}
        />
        <button
          className={styles.generateBtn}
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
        >
          {loading ? (
            <>
              <span className={styles.spinnerSmall} />
              Genereren...
            </>
          ) : (
            "✨ Genereren"
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className={styles.errorBox}>
          <span>❌</span> {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={styles.resultSection}>
          <div className={styles.resultHeader}>
            <span className={styles.resultLabel}>Resultaat</span>
            <button className={styles.insertBtn} onClick={handleInsert}>
              ➕ Invoegen als block
            </button>
          </div>
          {resultType === "quiz" ? (
            <div className={styles.resultPreview}>
              <pre className={styles.jsonPreview}>{result}</pre>
            </div>
          ) : (
            <div
              className={styles.resultPreview}
              dangerouslySetInnerHTML={{ __html: result }}
            />
          )}
        </div>
      )}

      <div className={styles.footer}>
        <span className={styles.footerText}>
          Powered by Gemini via OpenRouter · Les: {lessonTitle}
        </span>
      </div>
    </div>
  );
}
