"use client";

import { useEffect, useState } from "react";
import styles from "@/app/landing/landing.module.css";

export default function BreathingExercise({ onClose }) {
  const [state, setState] = useState({ phase: "inhale", sec: 4, cycles: 0 });

  useEffect(() => {
    if (state.cycles >= 4) return;

    const tick = setInterval(() => {
      setState((prev) => {
        if (prev.cycles >= 4) return prev;
        if (prev.sec > 1) {
          return { ...prev, sec: prev.sec - 1 };
        }
        if (prev.phase === "inhale") {
          return { ...prev, phase: "hold", sec: 4 };
        }
        if (prev.phase === "hold") {
          return { ...prev, phase: "exhale", sec: 6 };
        }
        return { phase: "inhale", sec: 4, cycles: prev.cycles + 1 };
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [state.cycles]);

  const { phase, sec, cycles } = state;

  const labels = {
    inhale: "Inspire devagar... 🌬️",
    hold: "Segure suavemente...",
    exhale: "Solte o ar... 💨",
  };

  const colors = {
    inhale: "#169868",
    hold: "#d97724",
    exhale: "#0e7490",
  };

  return (
    <div className={styles.modalOverlay}>
      <div
        className={styles.modalCard}
        style={{ textAlign: "center", maxWidth: 460 }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: 900,
            color: "#0f4c5c",
            marginBottom: 6,
          }}
        >
          🌿 Pausa & Respiração Guiada
        </h2>

        <p style={{ color: "#5c707a", fontSize: "0.92rem", marginBottom: 20 }}>
          Acompanhe o ritmo do círculo para descansar e recuperar o equilíbrio.{" "}
          {cycles >= 4 ? "Exercício concluído! 🎉" : `Ciclo ${cycles + 1} de 4`}
        </p>

        <div className={styles.breathingVisualContainer}>
          <div
            className={`${styles.breathingCircle} ${styles[phase]}`}
            style={{
              background: `radial-gradient(circle, ${colors[phase]}aa, ${colors[phase]})`,
            }}
          >
            <span className={styles.breathingTimerSec}>{sec}</span>
            <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>seg</span>
          </div>

          <div className={styles.breathingInstruction}>{labels[phase]}</div>
        </div>

        {cycles >= 4 && (
          <p style={{ color: "#169868", fontWeight: 700, marginBottom: 14 }}>
            Você completou todos os ciclos! Ótimo trabalho. 🌟
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="btn-primary"
          style={{ width: "100%", marginTop: 12 }}
        >
          {cycles >= 4 ? "✓ Pronto, me sinto melhor" : "Fechar (continuar depois)"}
        </button>
      </div>
    </div>
  );
}
