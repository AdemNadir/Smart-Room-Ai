import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Calendar, Plus, Trash2, Edit, ChevronLeft, ChevronRight, Clock, XCircle } from "lucide-react";
import { api, ApiError, type Booking, type Room } from "@/api";
import { useAuth } from "@/auth/AuthContext";
import { Surface } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PageHeader } from "@/components/PageHeader";
import { useI18n } from "@/lib/i18n";
import { useApiResource } from "@/lib/useApi";
import { cx } from "@/lib/cx";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import styles from "./SchedulingPage.module.css";

const TIME_SLOTS = [
  { start: "08:00", end: "09:30", label: "08:00–09:30" },
  { start: "09:45", end: "11:15", label: "09:45–11:15" },
  { start: "11:30", end: "13:00", label: "11:30–13:00" },
  { start: "13:15", end: "14:45", label: "13:15–14:45" },
  { start: "15:00", end: "16:30", label: "15:00–16:30" },
  { start: "16:45", end: "18:15", label: "16:45–18:15" },
  { start: "18:30", end: "20:00", label: "18:30–20:00" },
];

function formatDate(dateStr: string, locale: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" });
}

function formatDateFull(dateStr: string, locale: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function SchedulingPage() {
  const { t, locale } = useI18n();
  const { user } = useAuth();
  useDocumentTitle(t.nav.scheduling);
  const [params, setParams] = useSearchParams();
  const { data: roomsData } = useApiResource(() => api.rooms.list(), []);
  const { data: bookingData, reload } = useApiResource(() => api.bookings.list(), []);
  const rooms = (roomsData ?? []) as Room[];
  const bookings = bookingData ?? [];

  const [selectedDate, setSelectedDate] = useState(() => params.get("date") || new Date().toISOString().slice(0, 10));
  const [viewMode, setViewMode] = useState<"week" | "day">("week");
  const [showBookingModal, setShowBookingModal] = useState(() => Boolean(params.get("roomId")));
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    roomId: params.get("roomId") || "",
    title: "",
    description: "",
    date: params.get("date") || selectedDate,
    startTime: params.get("start") || TIME_SLOTS[0].start,
    endTime: params.get("end") || TIME_SLOTS[0].end,
  });

  const weekDates = useMemo(() => {
    const dates: string[] = [];
    const baseDate = new Date(selectedDate + "T00:00:00");
    const dayOfWeek = baseDate.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + mondayOffset + i);
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  }, [selectedDate]);

  const today = new Date().toISOString().slice(0, 10);

  function navigateWeek(delta: number) {
    const base = new Date(selectedDate + "T00:00:00");
    base.setDate(base.getDate() + delta * 7);
    setSelectedDate(base.toISOString().slice(0, 10));
  }

  function navigateDay(delta: number) {
    const base = new Date(selectedDate + "T00:00:00");
    base.setDate(base.getDate() + delta);
    setSelectedDate(base.toISOString().slice(0, 10));
  }

  function openNew(overrides?: Partial<typeof bookingForm>) {
    setEditingBooking(null);
    setFormError(null);
    setBookingForm({
      roomId: "",
      title: "",
      description: "",
      date: selectedDate,
      startTime: TIME_SLOTS[0].start,
      endTime: TIME_SLOTS[0].end,
      ...overrides,
    });
    setShowBookingModal(true);
  }

  function handleEditBooking(booking: Booking) {
    setEditingBooking(booking);
    setFormError(null);
    setBookingForm({
      roomId: booking.roomId,
      title: booking.title,
      description: booking.description || "",
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });
    setShowBookingModal(true);
  }

  async function handleDeleteBooking(bookingId: string) {
    if (!confirm(t.scheduling.confirmDelete)) return;
    try {
      await api.bookings.cancel(bookingId);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.common.error);
    }
  }

  async function handleSubmitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setFormError(null);
    try {
      if (editingBooking) {
        await api.bookings.update(editingBooking.id, bookingForm);
      } else {
        await api.bookings.create({ ...bookingForm, userId: user.id });
      }
      setShowBookingModal(false);
      setParams({});
      await reload();
    } catch (err) {
      setFormError(err instanceof ApiError || err instanceof Error ? err.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  function getBookingForSlot(date: string, slot: (typeof TIME_SLOTS)[number], roomId: string) {
    return bookings.find((b) => b.date === date && b.roomId === roomId && b.startTime === slot.start && b.endTime === slot.end && b.status !== "cancelled");
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={t.headers.scheduling.title}
        lead={t.headers.scheduling.lead}
        actions={
          <div className={styles.headerActions}>
            <Button variant="quiet" className={styles.viewToggle} onClick={() => setViewMode("day")} aria-pressed={viewMode === "day"}>
              <Calendar size={18} aria-hidden />
              <span>{t.scheduling.dayView}</span>
            </Button>
            <Button variant="quiet" className={styles.viewToggle} onClick={() => setViewMode("week")} aria-pressed={viewMode === "week"}>
              <Calendar size={18} aria-hidden />
              <span>{t.scheduling.weekView}</span>
            </Button>
          </div>
        }
      />

      <Surface className={styles.navBar}>
        <div className={styles.navLeft}>
          <button className={styles.navBtn} onClick={() => (viewMode === "day" ? navigateDay(-1) : navigateWeek(-1))} aria-label={t.common.previous}>
            <ChevronLeft size={20} aria-hidden />
          </button>
          <div className={styles.navTitle}>{viewMode === "day" ? formatDateFull(selectedDate, locale) : `${t.scheduling.weekOf} ${formatDate(weekDates[0], locale)} – ${formatDate(weekDates[6], locale)}`}</div>
          <button className={styles.navBtn} onClick={() => (viewMode === "day" ? navigateDay(1) : navigateWeek(1))} aria-label={t.common.next}>
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
        <div className={styles.navRight}>
          <Button variant="secondary" onClick={() => setSelectedDate(today)}>
            {t.scheduling.today}
          </Button>
          <Button onClick={() => openNew()}>
            <Plus size={16} aria-hidden /> {t.scheduling.newBooking}
          </Button>
        </div>
      </Surface>

      {viewMode === "day" ? (
        <div className={styles.dayView}>
          <div className={styles.scheduleGrid}>
            <div className={styles.timeColumn}>
              <div className={styles.timeHeader} />
              {TIME_SLOTS.map((slot) => (
                <div key={slot.start} className={styles.timeSlot}>
                  <span className={styles.timeLabel}>{slot.label}</span>
                </div>
              ))}
            </div>
            {rooms.map((room) => (
              <div key={room.id} className={styles.roomColumn}>
                <div className={styles.roomHeader}>
                  <div className={styles.roomName}>{room.name}</div>
                  <div className={styles.roomMeta}>
                    <span>{room.building}</span>
                    <span>•</span>
                    <span>
                      {room.capacity} {t.scheduling.capacity}
                    </span>
                  </div>
                </div>
                <div className={styles.roomSlots}>
                  {TIME_SLOTS.map((slot) => {
                    const booking = getBookingForSlot(selectedDate, slot, room.id);
                    return (
                      <div key={slot.start} className={styles.slotCell}>
                        {booking ? (
                          <Surface tone={booking.status === "confirmed" ? "solid" : "glass"} padding="sm" className={cx(styles.bookingCard, booking.status)}>
                            <div className={styles.bookingTitle}>{booking.title}</div>
                            <div className={styles.bookingTime}>
                              <Clock size={12} aria-hidden /> {slot.label}
                            </div>
                            {booking.userId === user?.id && (
                              <div className={styles.bookingActions}>
                                <button className={styles.actionBtn} onClick={() => handleEditBooking(booking)} aria-label={t.common.edit}>
                                  <Edit size={14} aria-hidden />
                                </button>
                                <button className={styles.actionBtn} onClick={() => void handleDeleteBooking(booking.id)} aria-label={t.common.delete}>
                                  <Trash2 size={14} aria-hidden />
                                </button>
                              </div>
                            )}
                          </Surface>
                        ) : (
                          <button
                            className={styles.emptySlot}
                            onClick={() => openNew({ roomId: room.id, date: selectedDate, startTime: slot.start, endTime: slot.end })}
                            aria-label={t.scheduling.bookSlot}
                          >
                            <Plus size={18} aria-hidden className={styles.plusIcon} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.weekView}>
          <div className={styles.weekGrid}>
            <div className={styles.weekHeaderRow}>
              <div className={styles.weekTimeHeader}>{t.scheduling.time}</div>
              {weekDates.map((date) => (
                <div key={date} className={styles.weekDayHeader}>
                  <div className={styles.dayName}>{new Date(date + "T00:00:00").toLocaleDateString(locale, { weekday: "short" })}</div>
                  <div className={styles.dayNumber}>{new Date(date + "T00:00:00").toLocaleDateString(locale, { day: "numeric" })}</div>
                  {date === today && <span className={styles.todayBadge}>{t.scheduling.today}</span>}
                </div>
              ))}
            </div>
            {rooms.map((room) => (
              <div key={room.id} className={styles.weekRoomRow}>
                <div className={styles.weekRoomInfo}>
                  <div className={styles.weekRoomName}>{room.name}</div>
                  <div className={styles.weekRoomMeta}>
                    {room.building} • {room.capacity}
                  </div>
                </div>
                {weekDates.map((date) => (
                  <div key={date} className={styles.weekDayCell}>
                    {TIME_SLOTS.map((slot) => {
                      const booking = getBookingForSlot(date, slot, room.id);
                      return booking ? (
                        <Surface key={`${slot.start}-${slot.end}`} tone={booking.status === "confirmed" ? "solid" : "glass"} padding="sm" className={cx(styles.weekBookingCard, booking.status)}>
                          <div className={styles.weekBookingTime}>{slot.label}</div>
                          <div className={styles.weekBookingTitle}>{booking.title}</div>
                        </Surface>
                      ) : null;
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {showBookingModal && (
        <div className={styles.modalOverlay} onClick={() => setShowBookingModal(false)} role="presentation">
          <Surface className={styles.modal} onClick={(e: { stopPropagation: () => void }) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className={styles.modalHeader}>
              <h3>{editingBooking ? t.scheduling.editBooking : t.scheduling.newBooking}</h3>
              <button className={styles.modalClose} onClick={() => setShowBookingModal(false)} aria-label={t.common.close}>
                <XCircle size={20} aria-hidden />
              </button>
            </div>
            <form onSubmit={(e) => void handleSubmitBooking(e)} className={styles.modalForm}>
              {formError && <p role="alert">{formError}</p>}
              <Field label={t.scheduling.room} type="select" value={bookingForm.roomId} onChange={(e) => setBookingForm((prev) => ({ ...prev, roomId: e.target.value }))} required>
                <option value="">{t.scheduling.promoPlaceholder}</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name} ({room.building})
                  </option>
                ))}
              </Field>
              <Field label={t.scheduling.title} value={bookingForm.title} onChange={(e) => setBookingForm((prev) => ({ ...prev, title: e.target.value }))} required placeholder={t.scheduling.titlePlaceholder} />
              <Field label={t.scheduling.description} type="textarea" value={bookingForm.description} onChange={(e) => setBookingForm((prev) => ({ ...prev, description: e.target.value }))} placeholder={t.scheduling.descriptionPlaceholder} />
              <div className={styles.formRow}>
                <Field label={t.scheduling.date} type="date" value={bookingForm.date} onChange={(e) => setBookingForm((prev) => ({ ...prev, date: e.target.value }))} required />
                <Field label={t.scheduling.startTime} type="select" value={bookingForm.startTime} onChange={(e) => setBookingForm((prev) => ({ ...prev, startTime: e.target.value }))} required>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.start} value={slot.start}>
                      {slot.start}
                    </option>
                  ))}
                </Field>
                <Field label={t.scheduling.endTime} type="select" value={bookingForm.endTime} onChange={(e) => setBookingForm((prev) => ({ ...prev, endTime: e.target.value }))} required>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.end} value={slot.end}>
                      {slot.end}
                    </option>
                  ))}
                </Field>
              </div>
              <div className={styles.modalActions}>
                <Button variant="quiet" onClick={() => setShowBookingModal(false)}>
                  {t.common.cancel}
                </Button>
                <Button type="submit" loading={busy}>
                  {editingBooking ? t.common.save : t.scheduling.createBooking}
                </Button>
              </div>
            </form>
          </Surface>
        </div>
      )}
    </div>
  );
}
