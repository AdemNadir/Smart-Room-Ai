import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router";
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Search,
  Calendar,
  BarChart2,
  MessageSquare,
  Users,
  Building2,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/api";
import { useAuth } from "@/auth/AuthContext";
import { Logo } from "@/components/ui/Logo";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useI18n } from "@/lib/i18n";
import type { Translations } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import styles from "./AppShell.module.css";

type NavItem = { to: string; labelKey: keyof Translations["nav"]; icon: LucideIcon; roles: Role[]; end?: boolean };

const NAV_ITEMS: NavItem[] = [
  { to: "/", labelKey: "findRoom", icon: Search, roles: ["professor", "admin"], end: true },
  { to: "/bookings", labelKey: "myBookings", icon: CalendarCheck, roles: ["professor"] },
  { to: "/scheduling", labelKey: "scheduling", icon: Calendar, roles: ["professor"] },
  { to: "/admin", labelKey: "dashboard", icon: LayoutDashboard, roles: ["admin"], end: true },
  { to: "/admin/statistics", labelKey: "statistics", icon: BarChart2, roles: ["admin"] },
  { to: "/admin/ai-reports", labelKey: "aiReports", icon: MessageSquare, roles: ["admin"] },
  { to: "/admin/users", labelKey: "users", icon: Users, roles: ["admin"] },
  { to: "/admin/rooms", labelKey: "rooms", icon: Building2, roles: ["admin"] },
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function AppShell() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!user) return null;

  async function signOut() {
    await logout();
    navigate("/login", { replace: true });
  }

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const nav = (
    <nav className={styles.nav} aria-label="Main">
      {visibleItems.map(({ to, labelKey, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => cx(styles.link, isActive && styles.active)}
          onClick={() => setMenuOpen(false)}
        >
          <Icon size={18} aria-hidden />
          {t.nav[labelKey]}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className={styles.shell}>
      <aside className={cx(styles.sidebar, menuOpen && styles.sidebarOpen)}>
        <Link to={user.role === "admin" ? "/admin" : "/"} className={styles.brand} aria-label="Smart Room, home" onClick={() => setMenuOpen(false)}>
          <Logo size={32} />
          <span>
            Smart Room
            <small>AI</small>
          </span>
        </Link>
        {nav}
        <div className={styles.sidebarFoot}>
          <div className={styles.who}>
            <span className={styles.avatar} aria-hidden="true">
              {initials(user.displayName)}
            </span>
            <span>
              <strong>{user.displayName}</strong>
              <em>{t.user[user.role === "professor" ? "professor" : "administrator"]}</em>
            </span>
          </div>
          <button type="button" className={styles.signOut} onClick={signOut} aria-label={t.auth.signOut}>
            <LogOut size={18} aria-hidden />
            {t.auth.signOut}
          </button>
        </div>
      </aside>

      {menuOpen && <button type="button" className={styles.scrim} aria-label={t.common.close} onClick={() => setMenuOpen(false)} />}

      <div className={styles.content}>
        <header className={styles.topbar}>
          <button type="button" className={styles.menuBtn} onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">
            {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
          <div className={styles.actions}>
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </header>
        <main className={styles.main} id="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
