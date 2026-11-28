import { useEffect, useRef, useState } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Surface } from "./Surface";
import { cx } from "@/lib/cx";
import styles from "./LanguageSelector.module.css";

const LOCALES = [
  { code: "en", nativeLabel: "English" },
  { code: "fr", nativeLabel: "Français" },
  { code: "ar", nativeLabel: "العربية" },
] as const;

export function LanguageSelector() {
  const { locale, setLocale, t, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  return (
    <div className={styles.wrapper} ref={rootRef}>
      <Surface
        as="button"
        tone="glass"
        padding="none"
        className={cx(styles.trigger, dir === "rtl" && styles.rtl)}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.common.language}
      >
        <Globe size={18} aria-hidden />
        <span className={styles.current}>{LOCALES.find((item) => item.code === locale)?.nativeLabel}</span>
        <ChevronDown size={16} aria-hidden className={styles.chevron} />
      </Surface>

      {open && (
        <Surface tone="glass" padding="none" className={styles.dropdown} role="listbox" aria-label={t.common.language}>
          {LOCALES.map(({ code, nativeLabel }) => (
            <button
              key={code}
              type="button"
              role="option"
              aria-selected={locale === code}
              className={cx(styles.option, locale === code && styles.active)}
              onClick={() => {
                setLocale(code);
                setOpen(false);
              }}
            >
              <span className={styles.label}>{nativeLabel}</span>
              {locale === code && <Check size={16} aria-hidden className={styles.check} />}
            </button>
          ))}
        </Surface>
      )}
    </div>
  );
}
