"use client";

import styles from "./StudentLayout.module.css";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.logo}>
          <span className={styles.logoAccent}>DV</span> Leerplatform
        </Link>
        <div className={styles.headerRight}>
          <span className={styles.userName}>
            {user?.displayName || user?.email?.split("@")[0]}
          </span>
          <button onClick={logout} className="btn btn-ghost btn-sm">
            Uitloggen
          </button>
        </div>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
