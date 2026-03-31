"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { getLesson, updateLesson } from "@/lib/services/lessonService";
import { getBlocksByLesson, createBlock, updateBlock, deleteBlock, batchUpdateBlockOrder } from "@/lib/services/blockService";
import type { Lesson, LessonBlock, BlockType } from "@/types";
import EditorBlockCard from "@/components/admin/EditorBlockCard";
import AddBlockMenu from "@/components/admin/AddBlockMenu";
import AiSidebar from "@/components/admin/AiSidebar";
import styles from "./editor.module.css";

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [blocks, setBlocks] = useState<LessonBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [showAddMenu, setShowAddMenu] = useState<number | null>(null);

  // Load lesson & blocks
  useEffect(() => {
    async function load() {
      try {
        const [lessonData, blockData] = await Promise.all([
          getLesson(lessonId),
          getBlocksByLesson(lessonId),
        ]);
        setLesson(lessonData);
        setBlocks(blockData);
        setTitleDraft(lessonData?.title || "");
      } catch (err) {
        console.error("Failed to load editor data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [lessonId]);

  // Save lesson title
  const saveTitle = useCallback(async () => {
    if (!lesson || titleDraft === lesson.title) {
      setEditingTitle(false);
      return;
    }
    setSaving(true);
    try {
      await updateLesson(lessonId, { title: titleDraft });
      setLesson((prev) => prev ? { ...prev, title: titleDraft } : prev);
    } catch (err) {
      console.error("Failed to save title:", err);
    } finally {
      setSaving(false);
      setEditingTitle(false);
    }
  }, [lesson, lessonId, titleDraft]);

  // Add new block
  const handleAddBlock = useCallback(async (type: BlockType, afterIndex: number) => {
    setSaving(true);
    setShowAddMenu(null);
    
    const newOrder = afterIndex >= 0 && afterIndex < blocks.length
      ? blocks[afterIndex].order + 50
      : (blocks.length > 0 ? blocks[blocks.length - 1].order + 100 : 100);

    const defaultData = getDefaultBlockData(type);
    
    try {
      const id = await createBlock({
        lessonId,
        type,
        order: newOrder,
        timeEstimateSec: type === "video" ? 300 : type === "quiz" ? 180 : 120,
        data: defaultData,
      });
      
      setBlocks((prev) => {
        const newBlock: LessonBlock = {
          id,
          lessonId,
          type,
          order: newOrder,
          timeEstimateSec: 120,
          data: defaultData,
        };
        const updated = [...prev, newBlock];
        return updated.sort((a, b) => a.order - b.order);
      });
    } catch (err) {
      console.error("Failed to add block:", err);
    } finally {
      setSaving(false);
    }
  }, [blocks, lessonId]);

  // Update block data
  const handleUpdateBlock = useCallback(async (blockId: string, data: Record<string, unknown>) => {
    setSaving(true);
    try {
      await updateBlock(blockId, { data: data as unknown as LessonBlock["data"] });
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? { ...b, data: data as unknown as LessonBlock["data"] } : b))
      );
    } catch (err) {
      console.error("Failed to update block:", err);
    } finally {
      setSaving(false);
    }
  }, []);

  // Delete block
  const handleDeleteBlock = useCallback(async (blockId: string) => {
    setSaving(true);
    try {
      await deleteBlock(blockId);
      setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    } catch (err) {
      console.error("Failed to delete block:", err);
    } finally {
      setSaving(false);
    }
  }, []);

  // Move block up/down
  const handleMoveBlock = useCallback(async (blockId: string, direction: "up" | "down") => {
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx < 0) return;
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === blocks.length - 1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    const newBlocks = [...blocks];
    const tempOrder = newBlocks[idx].order;
    newBlocks[idx] = { ...newBlocks[idx], order: newBlocks[swapIdx].order };
    newBlocks[swapIdx] = { ...newBlocks[swapIdx], order: tempOrder };
    newBlocks.sort((a, b) => a.order - b.order);
    setBlocks(newBlocks);

    setSaving(true);
    try {
      await batchUpdateBlockOrder([
        { id: newBlocks[idx].id, order: newBlocks[idx].order },
        { id: newBlocks[swapIdx].id, order: newBlocks[swapIdx].order },
      ]);
    } catch (err) {
      console.error("Failed to reorder:", err);
    } finally {
      setSaving(false);
    }
  }, [blocks]);

  // Publish toggle
  const handlePublishToggle = useCallback(async () => {
    if (!lesson) return;
    setSaving(true);
    try {
      await updateLesson(lessonId, { published: !lesson.published });
      setLesson((prev) => prev ? { ...prev, published: !prev.published } : prev);
    } catch (err) {
      console.error("Failed to toggle publish:", err);
    } finally {
      setSaving(false);
    }
  }, [lesson, lessonId]);

  // AI: Insert generated text as new block
  const handleAiInsertText = useCallback(async (html: string) => {
    const newOrder = blocks.length > 0 ? blocks[blocks.length - 1].order + 100 : 100;
    setSaving(true);
    try {
      const id = await createBlock({
        lessonId,
        type: "text",
        order: newOrder,
        timeEstimateSec: 120,
        data: { type: "text", content: html, format: "html" },
      });
      setBlocks((prev) => [...prev, {
        id, lessonId, type: "text", order: newOrder, timeEstimateSec: 120,
        data: { type: "text", content: html, format: "html" },
      }]);
    } catch (err) {
      console.error("Failed to insert AI text block:", err);
    } finally {
      setSaving(false);
    }
  }, [blocks, lessonId]);

  // AI: Insert generated quiz as new block
  const handleAiInsertQuiz = useCallback(async (quiz: {
    question: string; choices: string[]; correctIndex: number; explanation: string;
  }) => {
    const newOrder = blocks.length > 0 ? blocks[blocks.length - 1].order + 100 : 100;
    setSaving(true);
    try {
      const id = await createBlock({
        lessonId,
        type: "quiz",
        order: newOrder,
        timeEstimateSec: 180,
        data: { type: "quiz", ...quiz, retryAllowed: true },
      });
      setBlocks((prev) => [...prev, {
        id, lessonId, type: "quiz", order: newOrder, timeEstimateSec: 180,
        data: { type: "quiz", ...quiz, retryAllowed: true },
      }]);
    } catch (err) {
      console.error("Failed to insert AI quiz block:", err);
    } finally {
      setSaving(false);
    }
  }, [blocks, lessonId]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Editor laden...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className={styles.notFound}>
        <h2>Les niet gevonden</h2>
        <button className="btn btn-secondary" onClick={() => router.push("/admin/lessen")}>
          Terug naar overzicht
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Top toolbar */}
      <div className={styles.toolbar}>
        <button className="btn btn-ghost" onClick={() => router.push("/admin/lessen")}>
          ← Terug
        </button>
        <div className={styles.toolbarCenter}>
          <span className={styles.saveStatus}>
            {saving ? "Opslaan..." : "Opgeslagen"}
          </span>
        </div>
        <div className={styles.toolbarRight}>
          <span className={`${styles.publishBadge} ${lesson.published ? styles.published : styles.draft}`}>
            {lesson.published ? "Gepubliceerd" : "Draft"}
          </span>
          <button
            className={`btn ${lesson.published ? "btn-secondary" : "btn-primary"}`}
            onClick={handlePublishToggle}
          >
            {lesson.published ? "Unpublish" : "Publiceren"}
          </button>
        </div>
      </div>

      {/* Lesson header */}
      <div className={styles.header}>
        <div className={styles.lessonMeta}>
          <span className="badge badge-primary">{lesson.origin}</span>
          <span className={styles.orderIndex}>orderIndex: {lesson.orderIndex}</span>
          {lesson.baselineLocked && <span className={styles.lockBadge}>🔒 Baseline locked</span>}
        </div>

        {editingTitle ? (
          <input
            className={styles.titleInput}
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === "Enter" && saveTitle()}
            autoFocus
          />
        ) : (
          <h1 className={styles.title} onClick={() => setEditingTitle(true)}>
            {lesson.title}
            <span className={styles.editHint}>✏️</span>
          </h1>
        )}

        <p className={styles.blockCount}>
          {blocks.length} block{blocks.length !== 1 ? "s" : ""} · {lesson.durationMin} min
        </p>
      </div>

      {/* Block list */}
      <div className={styles.blockList}>
        {blocks.length === 0 && (
          <div className={styles.emptyBlocks}>
            <p>Nog geen content blocks.</p>
            <button
              className="btn btn-primary"
              onClick={() => setShowAddMenu(-1)}
            >
              + Eerste block toevoegen
            </button>
          </div>
        )}

        {blocks.map((block, index) => (
          <div key={block.id}>
            <EditorBlockCard
              block={block}
              index={index}
              totalBlocks={blocks.length}
              onUpdate={handleUpdateBlock}
              onDelete={handleDeleteBlock}
              onMove={handleMoveBlock}
            />

            {/* Add block button between blocks */}
            <div className={styles.addBetween}>
              <button
                className={styles.addBetweenBtn}
                onClick={() => setShowAddMenu(showAddMenu === index ? null : index)}
              >
                +
              </button>
              {showAddMenu === index && (
                <AddBlockMenu
                  onAdd={(type) => handleAddBlock(type, index)}
                  onClose={() => setShowAddMenu(null)}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* AI Sidebar */}
      <AiSidebar
        lessonTitle={lesson.title}
        lessonContext={blocks
          .filter((b) => b.type === "text")
          .map((b) => (b.data as { content?: string }).content || "")
          .join("\n")
          .slice(0, 2000)}
        onInsertText={handleAiInsertText}
        onInsertQuiz={handleAiInsertQuiz}
      />
    </div>
  );
}

function getDefaultBlockData(type: BlockType): LessonBlock["data"] {
  switch (type) {
    case "text":
      return { type: "text", content: "<p>Nieuwe tekst...</p>", format: "html" };
    case "video":
      return { type: "video", provider: "youtube", embedUrl: "", title: "" };
    case "quiz":
      return {
        type: "quiz",
        question: "Nieuwe vraag?",
        choices: ["Antwoord A", "Antwoord B", "Antwoord C", "Antwoord D"],
        correctIndex: 0,
        explanation: "Uitleg...",
        retryAllowed: true,
      };
    case "image":
      return { type: "image", url: "", alt: "", caption: "" };
    case "audio":
      return { type: "audio", url: "", title: "" };
    case "assignment":
      return { type: "assignment", instruction: "Nieuwe opdracht...", submissionType: "text" };
    case "transcript":
      return { type: "transcript", content: "" };
    default:
      return { type: "text", content: "", format: "html" };
  }
}
