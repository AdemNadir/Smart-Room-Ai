import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api, type ManagedUser, type Role } from "@/api";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Surface } from "@/components/ui/Surface";
import { StatusPill } from "@/components/ui/StatusPill";
import { PageHeader } from "@/components/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { useI18n } from "@/lib/i18n";
import { useApiResource } from "@/lib/useApi";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import styles from "./AdminUsersPage.module.css";

const ITEMS_PER_PAGE = 10;

export function AdminUsersPage() {
  const { t, dir, locale } = useI18n();
  useDocumentTitle(t.nav.users);
  const { data, loading, error, reload } = useApiResource(() => api.users.list(), []);
  const users = data ?? [];
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
  const [editTarget, setEditTarget] = useState<ManagedUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "professor" as Role });
  const [activities, setActivities] = useState<{ id: string; description: string; date: string }[] | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = `${user.displayName} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  async function saveEdit() {
    if (!editTarget && !creating) return;
    setBusy(true);
    setFormError(null);
    try {
      if (creating) {
        await api.users.create({ displayName: editForm.name, email: editForm.email, role: editForm.role });
      } else if (editTarget) {
        await api.users.update(editTarget.id, { displayName: editForm.name, email: editForm.email, role: editForm.role });
      }
      setEditTarget(null);
      setCreating(false);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.users.remove(deleteTarget.id);
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function openActivities(user: ManagedUser) {
    const rows = await api.users.activities(user.id);
    setActivities(rows);
  }

  return (
    <div className={styles.page} dir={dir}>
      <PageHeader
        title={t.headers.users.title}
        lead={t.headers.users.lead}
        actions={
          <Button
            onClick={() => {
              setCreating(true);
              setEditForm({ name: "", email: "", role: "professor" });
              setFormError(null);
            }}
          >
            {t.common.addUser}
          </Button>
        }
      />

      <Surface className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <Field
            placeholder={t.users.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
          <select className={styles.filterSelect} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as Role | "all")}>
            <option value="all">{t.users.columns.role}</option>
            <option value="professor">{t.user.professor}</option>
            <option value="admin">{t.user.administrator}</option>
          </select>
          <select className={styles.filterSelect} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}>
            <option value="all">{t.users.columns.status}</option>
            <option value="active">{t.users.status.active}</option>
            <option value="inactive">{t.users.status.inactive}</option>
          </select>
        </div>
        <p className={styles.resultsCount}>
          {filteredUsers.length} {t.common.results}
        </p>
      </Surface>

      <Surface className={styles.tableContainer}>
        {loading ? (
          <p>{t.common.loading}</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : filteredUsers.length === 0 ? (
          <div className={styles.emptyState}>
            <p>{t.common.noData}</p>
          </div>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.users.columns.name}</th>
                  <th>{t.users.columns.email}</th>
                  <th>{t.users.columns.role}</th>
                  <th>{t.users.columns.status}</th>
                  <th>{t.users.columns.actions}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={user.id} className={styles.row}>
                    <td>{user.displayName}</td>
                    <td>{user.email}</td>
                    <td>
                      <StatusPill status={user.role === "professor" ? "available" : "booked"} label={user.role === "professor" ? t.user.professor : t.user.administrator} />
                    </td>
                    <td>
                      <StatusPill status={user.status === "active" ? "available" : "inactive"} label={t.users.status[user.status]} />
                    </td>
                    <td className={styles.cellActions}>
                      <Button variant="quiet" size="sm" onClick={() => void openActivities(user)}>
                        {t.users.actions.activities}
                      </Button>
                      <Button
                        variant="quiet"
                        size="sm"
                        onClick={() => {
                          setEditTarget(user);
                          setEditForm({ name: user.displayName, email: user.email, role: user.role });
                          setFormError(null);
                        }}
                      >
                        {t.common.edit}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(user)}>
                        {t.common.delete}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <nav className={styles.pagination}>
                <Button variant="quiet" icon={<ChevronLeft size={18} aria-hidden />} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} />
                <span className={styles.pageInfo}>
                  {currentPage} / {totalPages}
                </span>
                <Button variant="quiet" icon={<ChevronRight size={18} aria-hidden />} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} />
              </nav>
            )}
          </>
        )}
      </Surface>

      {(editTarget || creating) && (
        <Modal
          title={creating ? t.common.addUser : t.users.edit.title}
          onClose={() => {
            setEditTarget(null);
            setCreating(false);
          }}
          actions={
            <>
              <Button variant="secondary" onClick={() => { setEditTarget(null); setCreating(false); }}>
                {t.common.cancel}
              </Button>
              <Button loading={busy} onClick={() => void saveEdit()}>
                {t.common.save}
              </Button>
            </>
          }
        >
          {formError && <p role="alert">{formError}</p>}
          <Field label={t.users.edit.name} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
          <Field label={t.users.edit.email} type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
          <Field label={t.users.edit.role} type="select" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value as Role })}>
            <option value="professor">{t.user.professor}</option>
            <option value="admin">{t.user.administrator}</option>
          </Field>
        </Modal>
      )}

      {deleteTarget && (
        <Modal
          title={t.users.deleteConfirm.title}
          onClose={() => setDeleteTarget(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                {t.common.cancel}
              </Button>
              <Button variant="danger" loading={busy} onClick={() => void confirmDelete()}>
                {t.users.deleteConfirm.confirm}
              </Button>
            </>
          }
        >
          <p>{t.users.deleteConfirm.message}</p>
          <p>
            {deleteTarget.displayName} ({deleteTarget.email})
          </p>
        </Modal>
      )}

      {activities && (
        <Modal title={t.users.activities.title} onClose={() => setActivities(null)} actions={<Button variant="secondary" onClick={() => setActivities(null)}>{t.common.close}</Button>}>
          {activities.length === 0 ? (
            <p>{t.users.activities.noActivities}</p>
          ) : (
            activities.map((item) => (
              <p key={item.id}>
                {item.description}
                <br />
                <small>{new Date(item.date).toLocaleString(locale)}</small>
              </p>
            ))
          )}
        </Modal>
      )}
    </div>
  );
}
