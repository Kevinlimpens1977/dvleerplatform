"use client";

import styles from "./AdminLayout.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";

const NAV_ITEMS = [
  { label: "Lessen", href: "/admin/lessen", icon: "📚" },
  { label: "Media", href: "/admin/media", icon: "🎬" },
  { label: "AI-Paneel", href: "/admin/ai-paneel", icon: "🤖" },
  { label: "Klassen", href: "/admin/klassen", icon: "👥" },
  { label: "Analytics", href: "/admin/analytics", icon: "📊" },
  { label: "Instellingen", href: "/admin/instellingen", icon: "⚙️" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link href="/admin/lessen" className={styles.logo}>
            <span className={styles.logoAccent}>DV</span> Admin
          </Link>
        </div>
        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${
                pathname?.startsWith(item.href) ? styles.navItemActive : ""
              }`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <span className={styles.userAvatar}>
              {(user?.email?.[0] || "A").toUpperCase()}
            </span>
            <div className={styles.userMeta}>
              <span className={styles.userName}>
                {user?.displayName || user?.email?.split("@")[0]}
              </span>
              <span className={styles.userRole}>Administrator</span>
            </div>
          </div>
          <button onClick={logout} className="btn btn-ghost btn-sm">
            Uit
          </button>
        </div>
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
