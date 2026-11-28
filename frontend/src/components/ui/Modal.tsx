import type { MouseEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { Surface } from "./Surface";
import styles from "./Modal.module.css";

export function Modal({
  title,
  children,
  actions,
  onClose,
  labelledBy = "modal-title",
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  onClose: () => void;
  labelledBy?: string;
}) {
  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <Surface
        tone="solid"
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event: MouseEvent) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h3 id={labelledBy} className={styles.title}>
            {title}
          </h3>
          <Button variant="quiet" size="sm" icon={<X size={18} aria-hidden />} onClick={onClose} aria-label="Close" />
        </div>
        <div className={styles.body}>{children}</div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </Surface>
    </div>
  );
}
