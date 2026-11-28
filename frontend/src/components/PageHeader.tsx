import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

/** Title block at the top of every screen. */
export function PageHeader({ title, lead, subtitle, actions }: { title: string; lead?: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  const description = lead ?? subtitle;
  return (
    <div className={styles.header}>
      <div className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.lead}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
