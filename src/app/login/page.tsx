"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import styles from "./login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      // Admin gaat naar admin panel, studenten naar dashboard
      if (email.toLowerCase() === "k.limpens@stichtinglvo.nl") {
        router.push("/admin/lessen");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Er ging iets mis";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.badge}>DaCapo College</div>
          <h1 className={styles.title}>Inloggen</h1>
          <p className={styles.subtitle}>
            Vul je e-mailadres en wachtwoord in om te beginnen.
          </p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="email" className="label">
              E-mailadres
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="naam@school.nl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className="label">
              Wachtwoord
            </label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.submitBtn}`}
            disabled={isLoading}
          >
            {isLoading ? "Bezig..." : "Log in"}
          </button>
        </form>

        <p className={styles.demo}>
          💡 Demo modus: elk e-mailadres en wachtwoord werkt.
        </p>
      </div>
    </main>
  );
}
