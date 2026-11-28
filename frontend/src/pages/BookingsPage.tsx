import { useMemo, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { api, type Booking } from "@/api";
import { useAuth } from "@/auth/AuthContext";
import { Surface } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { StatusPill } from "@/components/ui/StatusPill";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { useI18n } from "@/lib/i18n";
import { useApiResource } from "@/lib/useApi";
import { cx } from "@/lib/cx";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import styles from "./BookingsPage.module.css";

function formatDate(dateStr: string, locale: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function statusVariant(status: Booking["status"]) {
  if (status === "confirmed") return "available" as const;
  if (status === "pending") return "pending" as const;
  return "inactive" as const;
}

export function BookingsPage() {
  const { t, dir, locale } = useI18n();
  const { user } = useAuth();
  useDocumentTitle(t.nav.myBookings);
  const { data, loading, error, reload } = useApiResource(() => api.bookings.list(user?.id), [user?.id]);
  const bookings = data ?? [];
  const [statusFilter, setStatusFilter] = useState<"all" | "upcoming" | "past" | "cancelled">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [details, setDetails] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const now = new Date();
  const filtered = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesSearch = [booking.title, booking.roomName, booking.building].join(" ").toLowerCase().includes(searchQuery.toLowerCase());
      const end = new Date(`${booking.date}T${booking.endTime}`);
      if (statusFilter === "upcoming") return booking.status !== "cancelled" && end >= now && matchesSearch;
      if (statusFilter === "past") return booking.status !== "cancelled" && end < now && matchesSearch;
      if (statusFilter === "cancelled") return booking.status === "cancelled" && matchesSearch;
      return matchesSearch;
    });
  }, [bookings, searchQuery, statusFilter, now]);

  const upcomingCount = bookings.filter((b) => b.status !== "cancelled" && new Date(`${b.date}T${b.endTime}`) >= now).length;
  const pastCount = bookings.filter((b) => b.status !== "cancelled" && new Date(`${b.date}T${b.endTime}`) < now).length;
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length;

  async function confirmCancel() {
    if (!cancelTarget) return;
    setBusy(true);
    setFormError(null);
    try {
      await api.bookings.cancel(cancelTarget.id);
      setCancelTarget(null);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  const tabs = [
    { key: "all" as const, label: t.common.all, count: bookings.length },
    { key: "upcoming" as const, label: t.common.upcoming, count: upcomingCount },
    { key: "past" as const, label: t.common.past, count: pastCount },
    { key: "cancelled" as const, label: t.common.cancelled, count: cancelledCount },
  ];

  return (
    <div className={styles.page} dir={dir}>
      <PageHeader title={t.headers.myBookings.title} lead={t.headers.myBookings.lead} />

      <Surface className={styles.statsBar}>
        <div className={styles.statsGrid}>
          {tabs.slice(1).map((tab) => (
            <div key={tab.key} className={styles.statItem}>
              <span className={styles.statValue}>{tab.count}</span>
              <span className={styles.statLabel}>{tab.label}</span>
            </div>
          ))}
        </div>
      </Surface>

      <Surface className={styles.toolbar}>
        <Field placeholder={t.common.search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} aria-label={t.common.search} />
        <div className={styles.tabGroup} role="tablist">
          {tabs.map((tab) => (
            <button key={tab.key} type="button" role="tab" aria-selected={statusFilter === tab.key} className={cx(styles.tab, statusFilter === tab.key && styles.active)} onClick={() => setStatusFilter(tab.key)}>
              {tab.label}
              <span className={styles.tabCount}>{tab.count}</span>
            </button>
          ))}
        </div>
      </Surface>

      <Surface className={styles.listContainer}>
        {loading ? (
          <p>{t.common.loading}</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <Calendar size={48} aria-hidden className={styles.emptyIcon} />
            <h3>{t.scheduling.noBookings}</h3>
            <p>{t.scheduling.noBookingsDesc}</p>
          </div>
        ) : (
          <div className={styles.bookingList} role="list">
            {filtered.map((booking) => (
              <article key={booking.id} className={cx(styles.bookingCard, booking.status)} role="listitem">
                <div className={styles.bookingMain}>
                  <div className={styles.bookingInfo}>
                    <div className={styles.bookingHeader}>
                      <h3 className={styles.bookingTitle}>{booking.title}</h3>
                      <StatusPill status={statusVariant(booking.status)} label={t.scheduling[booking.status]} />
                    </div>
                    <div className={styles.bookingMeta}>
                      <span className={styles.metaItem}>
                        <Calendar size={14} aria-hidden />
                        {formatDate(booking.date, locale)}
                      </span>
                      <span className={styles.metaItem}>
                        <Clock size={14} aria-hidden />
                        {booking.startTime} – {booking.endTime}
                      </span>
                      <span className={styles.metaItem}>
                        {booking.roomName} ({booking.building})
                      </span>
                    </div>
                  </div>
                  <div className={styles.bookingActions}>
                    <Button variant="quiet" onClick={() => setDetails(booking)}>
                      {t.common.view}
                    </Button>
                    {booking.status === "confirmed" && new Date(`${booking.date}T${booking.endTime}`) >= now && (
                      <Button variant="danger" onClick={() => setCancelTarget(booking)}>
                        {t.scheduling.cancelBooking}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Surface>

      {details && (
        <Modal
          title={t.scheduling.bookingDetails}
          onClose={() => setDetails(null)}
          actions={
            <Button variant="secondary" onClick={() => setDetails(null)}>
              {t.common.close}
            </Button>
          }
        >
          <p>
            <strong>{details.title}</strong>
          </p>
          <p>
            {details.roomName} ({details.building})
          </p>
          <p>
            {formatDate(details.date, locale)} · {details.startTime} – {details.endTime}
          </p>
          <p>{details.description || "—"}</p>
          <StatusPill status={statusVariant(details.status)} label={t.scheduling[details.status]} />
        </Modal>
      )}

      {cancelTarget && (
        <Modal
          title={t.scheduling.cancelBooking}
          onClose={() => setCancelTarget(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setCancelTarget(null)}>
                {t.common.close}
              </Button>
              <Button variant="danger" loading={busy} onClick={() => void confirmCancel()}>
                {t.scheduling.cancelBooking}
              </Button>
            </>
          }
        >
          {formError && <p role="alert">{formError}</p>}
          <p>{t.scheduling.confirmDelete}</p>
          <p>
            {cancelTarget.title} · {cancelTarget.roomName}
          </p>
        </Modal>
      )}
    </div>
  );
}
