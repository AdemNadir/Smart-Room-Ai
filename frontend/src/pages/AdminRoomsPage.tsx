import { useState } from "react";
import { api, type Room } from "@/api";
import { PageHeader } from "@/components/PageHeader";
import { Surface } from "@/components/ui/Surface";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { StatusPill } from "@/components/ui/StatusPill";
import { Modal } from "@/components/ui/Modal";
import { useI18n } from "@/lib/i18n";
import { useApiResource } from "@/lib/useApi";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import styles from "./AdminUsersPage.module.css";

export function AdminRoomsPage() {
  const { t, dir } = useI18n();
  useDocumentTitle(t.nav.rooms);
  const { data, loading, error, reload } = useApiResource(() => api.rooms.list(), []);
  const rooms = data ?? [];
  const [query, setQuery] = useState("");
  const [edit, setEdit] = useState<Room | null>(null);
  const [capacity, setCapacity] = useState(0);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = rooms.filter((room) => `${room.name} ${room.building}`.toLowerCase().includes(query.toLowerCase()));

  function openEdit(room: Room) {
    setEdit(room);
    setCapacity(room.capacity);
    setFormError(null);
  }

  async function save() {
    if (!edit) return;
    setBusy(true);
    try {
      await api.rooms.update(edit.id, { capacity });
      setEdit(null);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page} dir={dir}>
      <PageHeader title={t.nav.rooms} lead={t.admin.nav.rooms.desc} />
      <Surface className={styles.toolbar}>
        <Field placeholder={t.common.search} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t.common.search} />
      </Surface>
      <Surface className={styles.tableContainer}>
        {loading ? (
          <p>{t.common.loading}</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t.scheduling.classroom}</th>
                <th>{t.common.buildings}</th>
                <th>{t.scheduling.capacity}</th>
                <th>{t.common.status}</th>
                <th>{t.users.columns.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((room) => (
                <tr key={room.id} className={styles.row}>
                  <td>{room.name}</td>
                  <td>
                    {room.building} · F{room.floor}
                  </td>
                  <td>{room.capacity}</td>
                  <td>
                    <StatusPill status={room.status} label={t.common[room.status]} />
                  </td>
                  <td>
                    <Button variant="quiet" size="sm" onClick={() => openEdit(room)}>
                      {t.common.edit}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Surface>
      {edit && (
        <Modal
          title={edit.name}
          onClose={() => setEdit(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setEdit(null)}>
                {t.common.cancel}
              </Button>
              <Button loading={busy} onClick={() => void save()}>
                {t.common.save}
              </Button>
            </>
          }
        >
          {formError && <p role="alert">{formError}</p>}
          <p>{edit.equipment.join(", ")}</p>
          <Field label={t.scheduling.capacity} type="number" min={1} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
        </Modal>
      )}
    </div>
  );
}
