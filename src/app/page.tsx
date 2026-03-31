"use client";

import styles from "./page.module.css";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.badge}>DaCapo College</div>
        <h1 className={styles.title}>
          Digitale
          <br />
          <span className={styles.accent}>Vaardigheden</span>
        </h1>
        <p className={styles.subtitle}>
          Leer alles over veilig internet, mediawijsheid, AI en meer — in jouw
          eigen tempo.
        </p>
        <div className={styles.actions}>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => router.push("/login")}
          >
            Start met leren
          </button>
        </div>
      </div>
    </main>
  );
}
