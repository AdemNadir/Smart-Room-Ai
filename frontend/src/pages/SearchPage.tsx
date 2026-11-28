import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Search, Filter, X, Loader2, Calendar, Users, ChevronDown, ChevronUp } from "lucide-react";
import { api, type RoomWithAvailability } from "@/api";
import { realAiApi } from "@/api/realApi";
import { Surface } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { StatusPill } from "@/components/ui/StatusPill";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import styles from "./SearchPage.module.css";

const NATURAL_LANGUAGE_KEYWORDS = ["find", "search", "look", "need", "want", "for", "with", "tomorrow", "next", "today", "class", "lab", "amphitheatre", "lecture", "projector", "مختبر", "قاعة", "مدرج", "فصل", "معمل"];

const TIME_SLOTS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

export function SearchPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  useDocumentTitle(t.nav.findRoom);

  const [query, setQuery] = useState("");
  const [capacity, setCapacity] = useState<number | "">("");
  const [equipment, setEquipment] = useState<string[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [building, setBuilding] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [buildings, setBuildings] = useState<string[]>([]);
  const [equipmentOptions, setEquipmentOptions] = useState<string[]>([]);
  const [results, setResults] = useState<RoomWithAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<RoomWithAvailability | null>(null);
  const [aiSearchRunning, setAiSearchRunning] = useState(false);

  useEffect(() => {
    void api.rooms.buildings().then(setBuildings);
    void api.rooms.equipment().then(setEquipmentOptions);
  }, []);

  const isNaturalLanguageQuery = (q: string): boolean => {
    const lower = q.toLowerCase().trim();
    if (lower.length < 3) return false;
    const hasNLKeyword = NATURAL_LANGUAGE_KEYWORDS.some(k => lower.includes(k));
    if (!hasNLKeyword) return false;
    if (lower.includes(",") || lower.includes("and") || lower.includes("or")) return false;
    const hasRoomType = ["class", "lab", "amphitheatre", "lecture", "قاعة", "مختبر", "مدرج", "فصل"].some(t => lower.includes(t));
    const hasEquipment = ["projector", "whiteboard", "computer", "جهاز عرض", "لوح أبيض", "حاسوب", "كمبيوتر"].some(e => lower.includes(e));
    return hasRoomType || hasEquipment;
  };

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setAiSearchRunning(false);

      if (isNaturalLanguageQuery(query)) {
        setAiSearchRunning(true);
        try {
          const res = await realAiApi.search(query);
          const rooms = (res.available_rooms || []).map((r: any) => ({
            id: r.room_id || r.name || "",
            name: r.room_name || r.name || "",
            building: r.building || "",
            capacity: r.capacity || 0,
            equipment: r.equipment || [],
            floor: 1,
            active: r.active !== false,
            status: "available" as const,
            room_type: r.room_type,
          }));
          if (!active) return;
          setResults(rooms);
          setError(null);
          setLoading(false);
          setAiSearchRunning(false);
          return;
        } catch (err: any) {
          if (!active) return;
          console.error("AI search failed, falling back:", err);
        }
      }

      api.rooms
        .list({
          query,
          capacity: capacity === "" ? undefined : capacity,
          equipment,
          building: building || undefined,
          date,
          startTime,
          endTime,
        })
        .then((rooms) => {
          if (!active) return;
          setResults(rooms);
          setError(null);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : t.common.error);
        })
        .finally(() => {
          if (active) setLoading(false);
          setAiSearchRunning(false);
        });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, capacity, equipment, building, date, startTime, endTime, t.common.error]);

  const hasActiveFilters = capacity !== "" || equipment.length > 0 || building !== "";

  function clearFilters() {
    setCapacity("");
    setEquipment([]);
    setBuilding("");
    setQuery("");
  }

  function bookRoom(room: RoomWithAvailability) {
    const params = new URLSearchParams({ roomId: room.id, date, start: startTime, end: endTime });
    navigate(`/scheduling?${params.toString()}`);
  }

  return (
    <div className={styles.page} dir={dir}>
      <PageHeader title={t.headers.findRoom.title} lead={t.headers.findRoom.lead} />

      <Surface className={styles.searchSection}>
        <div className={styles.searchBox}>
          <Search size={22} aria-hidden className={styles.searchIcon} />
          <Field
            label=""
            placeholder={`e.g., "Room for 30 with projector"`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={styles.searchInput}
            aria-label={t.common.search}
          />
        </div>
      </Surface>

      <Surface className={styles.filtersSection}>
        <Button variant="quiet" className={styles.filterToggle} onClick={() => setShowAdvanced(!showAdvanced)} aria-expanded={showAdvanced}>
          <Filter size={18} aria-hidden />
          <span>{t.common.filter}</span>
          {showAdvanced ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
        </Button>

        {showAdvanced && (
          <div className={styles.advancedFilters}>
            <div className={styles.filterRow}>
              <Field label={t.scheduling.capacity} type="number" min={1} max={200} placeholder={t.common.minCapacity} value={capacity} onChange={(e) => setCapacity(e.target.value === "" ? "" : Number(e.target.value))} />
              <Field label={t.common.buildings} type="select" value={building} onChange={(e) => setBuilding(e.target.value)}>
                <option value="">{t.common.buildings}</option>
                {buildings.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Field>
            </div>
            <div className={styles.filterRow}>
              <Field label={t.scheduling.date} type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().slice(0, 10)} />
              <Field label={t.scheduling.startTime} type="select" value={startTime} onChange={(e) => setStartTime(e.target.value)}>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Field>
              <Field label={t.scheduling.endTime} type="select" value={endTime} onChange={(e) => setEndTime(e.target.value)}>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Field>
            </div>
            <fieldset className={styles.equipmentFieldset}>
              <legend className={styles.equipmentLegend}>{t.common.equipment}</legend>
              <div className={styles.equipmentGrid}>
                {equipmentOptions.map((item) => (
                  <label key={item} className={cx(styles.equipmentChip, equipment.includes(item) && styles.selected)}>
                    <input
                      type="checkbox"
                      checked={equipment.includes(item)}
                      onChange={() => setEquipment((prev) => (prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]))}
                      className={styles.equipmentCheckbox}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {hasActiveFilters && (
              <Button variant="quiet" className={styles.clearBtn} onClick={clearFilters}>
                <X size={16} aria-hidden /> {t.common.clearFilters}
              </Button>
            )}
          </div>
        )}
      </Surface>

      <Surface className={styles.resultsSection}>
        <div className={styles.resultsHeader}>
          <p className={styles.resultsCount}>
            {loading ? (
              <span className={styles.loading}>
                <Loader2 size={16} aria-hidden className={styles.spinner} />
                {aiSearchRunning ? "AI is searching..." : t.common.searching}
              </span>
            ) : error ? (
              error
            ) : (
              `${results.length} ${t.common.roomsFound}`
            )}
          </p>
        </div>

        {!loading && results.length === 0 ? (
          <div className={styles.emptyState}>
            <Search size={48} aria-hidden className={styles.emptyIcon} />
            <h3>{t.common.noRooms}</h3>
            <p>{t.common.noRoomsDesc}</p>
            {hasActiveFilters && (
              <Button variant="secondary" onClick={clearFilters}>
                {t.common.clearFilters}
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.resultsGrid} role="list">
            {results.map((room) => (
              <article key={room.id} className={styles.roomCard} role="listitem">
                <div className={styles.roomHeader}>
                  <div className={styles.roomInfo}>
                    <h3 className={styles.roomName}>{room.name}</h3>
                    <div className={styles.roomMeta}>
                      <span>{room.building}</span>
                      {room.room_type && (
                        <span>
                          • {t.common.roomType[room.room_type as keyof typeof t.common.roomType] ?? room.room_type}
                        </span>
                      )}
                    </div>
                  </div>
                  <StatusPill status={room.status} label={t.common[room.status]} />
                </div>
                <div className={styles.roomDetails}>
                  <div className={styles.detailItem}>
                    <Users size={16} aria-hidden />
                    <span>
                      {room.capacity} {t.common.seats}
                    </span>
                  </div>
                  <div className={styles.equipmentList}>
                    {room.equipment.slice(0, 4).map((eq) => (
                      <span key={eq} className={styles.equipmentTag}>
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={styles.roomActions}>
                  <Button variant="secondary" className={styles.viewBtn} onClick={() => setSelected(room)}>
                    {t.common.viewDetails}
                  </Button>
                  <Button className={styles.bookBtn} onClick={() => bookRoom(room)} disabled={room.status !== "available"}>
                    {t.common.bookNow}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Surface>

      <Surface className={styles.recommendationsSection}>
        <h2 className={styles.recommendationsTitle}>{t.recommendations.title}</h2>
        <p className={styles.recommendationsSubtitle}>{t.recommendations.subtitle}</p>
        <div className={styles.recommendationsGrid}>
          {[
            { key: "findRoom" as const, icon: Search, action: () => setShowAdvanced(true) },
            { key: "bookSession" as const, icon: Users, action: () => navigate("/scheduling") },
            { key: "checkAvailability" as const, icon: Calendar, action: () => setShowAdvanced(true) },
            { key: "viewSchedule" as const, icon: Calendar, action: () => navigate("/scheduling") },
          ].map((item) => {
            const rec = t.recommendations.items[item.key];
            return (
              <Button key={item.key} variant="quiet" className={styles.recommendationCard} onClick={item.action}>
                <item.icon size={24} aria-hidden className={styles.recIcon} />
                <div className={styles.recContent}>
                  <span className={styles.recTitle}>{rec.title}</span>
                  <span className={styles.recDesc}>{rec.description}</span>
                </div>
              </Button>
            );
          })}
        </div>
      </Surface>

      {selected && (
        <Modal
          title={selected.name}
          onClose={() => setSelected(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                {t.common.close}
              </Button>
              <Button onClick={() => bookRoom(selected)} disabled={selected.status !== "available"}>
                {t.common.bookNow}
              </Button>
            </>
          }
        >
          <p>
            {selected.building} · Floor {selected.floor} · {selected.capacity} {t.common.seats}
          </p>
          <p>{selected.equipment.join(", ")}</p>
          <StatusPill status={selected.status} label={t.common[selected.status]} />
        </Modal>
      )}
    </div>
  );
}
