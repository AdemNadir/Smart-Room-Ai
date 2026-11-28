import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import type React from "react";
import { cx } from "@/lib/cx";
import styles from "./Field.module.css";

type Shared = {
  label?: string;
  hint?: string;
  error?: string;
  trailing?: ReactNode;
  className?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
};

type InputFieldProps = Shared &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "onChange"> & {
    type?: Exclude<InputHTMLAttributes<HTMLInputElement>["type"], "select">;
  };

type SelectFieldProps = Shared &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "onChange"> & {
    type: "select";
    children?: ReactNode;
  };

type TextareaFieldProps = Shared &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "onChange"> & {
    type: "textarea";
  };

export type FieldProps = InputFieldProps | SelectFieldProps | TextareaFieldProps;

/** A labelled control. Label, hint and error are wired up for assistive technology. */
export function Field(props: FieldProps) {
  const { label, hint, error, trailing, className, type, ...rest } = props;
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  const controlClass = cx(styles.control, trailing ? styles.hasTrailing : false, className);
  const hiddenLabel = typeof (rest as { "aria-label"?: string })["aria-label"] === "string"
    ? (rest as { "aria-label"?: string })["aria-label"]
    : "Input";

  return (
    <div className={styles.field}>
      {label ? (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      ) : (
        <label className="sr-only" htmlFor={id}>
          {hiddenLabel}
        </label>
      )}
      <div className={styles.wrap}>
        {type === "select" ? (
          <select
            id={id}
            className={controlClass}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...(rest as Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">)}
          >
            {(props as SelectFieldProps).children}
          </select>
        ) : type === "textarea" ? (
          <textarea
            id={id}
            className={controlClass}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...(rest as Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">)}
          />
        ) : (
          <input
            id={id}
            type={type}
            className={controlClass}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...(rest as Omit<InputHTMLAttributes<HTMLInputElement>, "id">)}
          />
        )}
        {trailing ? <div className={styles.trailing}>{trailing}</div> : null}
      </div>
      {hint && !error && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
