import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./StatusPill.module.css";

/** The five room states defined in the project specification (section 11). */
export type RoomStatus = "available" | "occupied" | "booked" | "pending" | "inactive";

const DEFAULT_LABELS: Record<RoomStatus, string> = {
  available: "Available",
  occupied: "Occupied (official timetable)",
  booked: "Booked (additional session)",
  pending: "Pending approval",
  inactive: "Inactive",
};

type StatusPillProps = {
  status: RoomStatus;
  /** Override the text (for translation or a shorter form). */
  label?: string;
  className?: string;
  size?: "sm" | "md";
  children?: ReactNode;
};

export function StatusPill({ status, label, className, size = "md", children }: StatusPillProps) {
  return (
    <span className={cx(styles.pill, styles[status], size === "sm" && styles.sm, className)}>
      <span className={styles.mark} aria-hidden="true" />
      {children ?? label ?? DEFAULT_LABELS[status]}
    </span>
  );
}
