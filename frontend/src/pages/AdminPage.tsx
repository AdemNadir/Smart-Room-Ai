import { BarChart3, Users, Brain, Building2, Calendar, Settings, AlertTriangle, ArrowRight, TrendingUp } from "lucide-react";
import { api } from "@/api";
import { Surface } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/PageHeader";
import { useI18n } from "@/lib/i18n";
import { useNavigate } from "react-router";
import { useApiResource } from "@/lib/useApi";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { cx } from "@/lib/cx";
import styles from "./AdminPage.module.css";

export function AdminPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  useDocumentTitle(t.nav.administration);
  const { data } = useApiResource(() => api.stats.overview(), []);
  const stats = data;

  const cards = [
    { key: "statistics", icon: BarChart3, title: t.admin.nav.statistics.title, description: t.admin.nav.statistics.desc, path: "/admin/statistics" },
    { key: "aiReports", icon: Brain, title: t.admin.nav.aiReports.title, description: t.admin.nav.aiReports.desc, path: "/admin/ai-reports" },
    { key: "users", icon: Users, title: t.admin.nav.users.title, description: t.admin.nav.users.desc, path: "/admin/users" },
    { key: "rooms", icon: Building2, title: t.admin.nav.rooms.title, description: t.admin.nav.rooms.desc, path: "/admin/rooms" },
    { key: "timetable", icon: Calendar, title: t.admin.nav.timetable.title, description: t.admin.nav.timetable.desc, path: "/admin/timetable" },
    { key: "settings", icon: Settings, title: t.admin.nav.settings.title, description: t.admin.nav.settings.desc, path: "/admin/settings" },
  ];

  return (
    <div className={styles.page} dir={dir}>
      <PageHeader title={t.headers.administration.title} lead={t.headers.administration.lead} />

      <Surface className={styles.overviewSection}>
        <div className={styles.overviewGrid}>
          {[
            { label: t.admin.totalRoomsAdmin, value: stats?.totalRooms ?? "—", icon: Building2, color: "var(--c-accent)" },
            { label: t.admin.totalProfessors, value: stats?.totalProfessors ?? "—", icon: Users, color: "var(--c-success)" },
            { label: t.admin.totalBookings, value: stats?.totalBookings ?? "—", icon: Calendar, color: "var(--c-info)" },
            { label: t.admin.avgUtilization, value: stats ? `${stats.avgUtilization}%` : "—", icon: TrendingUp, color: "var(--c-warning)" },
          ].map((stat) => (
            <div key={stat.label} className={styles.overviewCard}>
              <div className={styles.overviewIcon} style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                <stat.icon size={24} aria-hidden />
              </div>
              <div className={styles.overviewContent}>
                <p className={styles.overviewLabel}>{stat.label}</p>
                <div className={styles.overviewValueRow}>
                  <span className={styles.overviewValue}>{stat.value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Surface>

      <section className={styles.navSection}>
        <h2 className={styles.navTitle}>{t.admin.quickAccess}</h2>
        <p className={styles.navSubtitle}>{t.admin.quickAccessDesc}</p>
        <div className={styles.navGrid}>
          {cards.map((card) => (
            <article key={card.key} className={styles.navCard} onClick={() => navigate(card.path)} onKeyDown={(e) => e.key === "Enter" && navigate(card.path)} tabIndex={0} role="button">
              <div className={styles.navCardHeader}>
                <div className={styles.navCardIcon}>
                  <card.icon size={28} aria-hidden />
                </div>
              </div>
              <h3 className={styles.navCardTitle}>{card.title}</h3>
              <p className={styles.navCardDesc}>{card.description}</p>
              <div className={styles.navCardAction}>
                <span>{t.common.view}</span>
                <ArrowRight size={16} aria-hidden />
              </div>
            </article>
          ))}
        </div>
      </section>

      <Surface className={styles.activitySection}>
        <div className={styles.activityHeader}>
          <h2 className={styles.activityTitle}>
            <AlertTriangle size={20} aria-hidden className={styles.activityIcon} />
            {t.admin.recentAlerts}
          </h2>
          <Button variant="quiet" size="sm" onClick={() => navigate("/admin/statistics")}>
            {t.admin.viewAll}
            <ArrowRight size={14} aria-hidden />
          </Button>
        </div>
        <div className={styles.activityList}>
          {[
            { type: "warning", title: t.admin.alerts.lowUtilization, desc: t.admin.alerts.lowUtilizationDesc },
            { type: "info", title: t.admin.alerts.newUsers, desc: t.admin.alerts.newUsersDesc },
            { type: "danger", title: t.admin.alerts.conflicts, desc: t.admin.alerts.conflictsDesc },
            { type: "success", title: t.admin.alerts.milestone, desc: t.admin.alerts.milestoneDesc },
          ].map((alert) => (
            <div key={alert.title} className={cx(styles.activityItem, styles[alert.type])}>
              <div className={styles.activityDot} aria-hidden />
              <div className={styles.activityContent}>
                <h4 className={styles.activityItemTitle}>{alert.title}</h4>
                <p className={styles.activityItemDesc}>{alert.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
}
