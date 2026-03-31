"use client";

import { useState } from "react";
import styles from "./QuizBlock.module.css";
import type { LessonBlock } from "@/types";

interface QuizBlockProps {
  block: LessonBlock;
  onAnswer?: (blockId: string, selectedIndex: number, correct: boolean) => void;
  savedAnswer?: number | null;
}

export default function QuizBlock({
  block,
  onAnswer,
  savedAnswer,
}: QuizBlockProps) {
  const data = block.data;
  if (data.type !== "quiz") return null;

  const [selected, setSelected] = useState<number | null>(savedAnswer ?? null);
  const [submitted, setSubmitted] = useState(
    savedAnswer !== null && savedAnswer !== undefined
  );

  const isCorrect = selected === data.correctIndex;

  const handleSelect = (index: number) => {
    if (submitted && !data.retryAllowed) return;
    if (submitted && data.retryAllowed) {
      setSubmitted(false);
    }
    setSelected(index);
  };

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);
    onAnswer?.(block.id, selected, selected === data.correctIndex);
  };

  const handleRetry = () => {
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.questionBadge}>Quiz</div>
      <h3 className={styles.question}>{data.question}</h3>

      <div className={styles.choices}>
        {data.choices.map((choice, index) => {
          let choiceClass = styles.choice;
          if (selected === index) choiceClass += ` ${styles.selected}`;
          if (submitted && index === data.correctIndex) {
            choiceClass += ` ${styles.correct}`;
          }
          if (submitted && selected === index && !isCorrect) {
            choiceClass += ` ${styles.incorrect}`;
          }

          return (
            <button
              key={index}
              className={choiceClass}
              onClick={() => handleSelect(index)}
              disabled={submitted && !data.retryAllowed}
            >
              <span className={styles.choiceLetter}>
                {String.fromCharCode(65 + index)}
              </span>
              <span className={styles.choiceText}>{choice}</span>
            </button>
          );
        })}
      </div>

      {!submitted && (
        <button
          className={styles.submitBtn}
          onClick={handleSubmit}
          disabled={selected === null}
        >
          Controleer antwoord
        </button>
      )}

      {submitted && (
        <div
          className={`${styles.feedback} ${
            isCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect
          }`}
        >
          <div className={styles.feedbackHeader}>
            {isCorrect ? "✓ Goed!" : "✗ Helaas"}
          </div>
          <p className={styles.explanation}>{data.explanation}</p>
          {!isCorrect && data.retryAllowed && (
            <button className={styles.retryBtn} onClick={handleRetry}>
              ↻ Probeer opnieuw
            </button>
          )}
        </div>
      )}
    </div>
  );
}
