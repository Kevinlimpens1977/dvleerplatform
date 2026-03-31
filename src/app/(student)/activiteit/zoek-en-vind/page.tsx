"use client";

import GameBoard from "@/components/games/zoekenvind/GameBoard";
import styles from "./zoekenvind.module.css";
import Link from "next/link";

export default function ZoekEnVindPage() {
  return (
    <div className={styles.page}>
      <GameBoard />
    </div>
  );
}
