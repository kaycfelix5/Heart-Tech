"use client";

import styles from "@/app/landing/landing.module.css";

export default function Toast({ toasts, dismiss }) {
  return (
    <div className={styles.toastContainer}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className={styles.toastItem}
          style={{ borderLeftColor: t.color || "var(--ht-primary)" }}
        >
          <span className={styles.toastIcon}>{t.icon}</span>

          <div className={styles.toastBody}>
            <div className={styles.toastTitle}>{t.title}</div>
            {t.desc && <div className={styles.toastDesc}>{t.desc}</div>}
          </div>

          <button
            type="button"
            className={styles.toastClose}
            onClick={() => dismiss(t.id)}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
