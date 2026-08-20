"use client";

import { useEffect, useState, useRef } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  { label: "LOADING CORE", duration: 300 },
  { label: "RENDER ENGINE", duration: 250 },
  { label: "COMPONENT SYSTEM", duration: 350 },
  { label: "REAL-TIME ENGINE", duration: 200 },
  { label: "PROJECT DATABASE", duration: 300 },
  { label: "VISUAL SYSTEM", duration: 250 },
];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [progress, setProgress] = useState(0);
  const [showTitle, setShowTitle] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setProgress(100);
      setVisibleLines(BOOT_LINES.map((_, i) => i));
      setTimeout(() => onComplete(), 300);
      return;
    }

    // Show title first
    const titleTimer = setTimeout(() => setShowTitle(true), 200);

    // Animate boot lines
    let lineIndex = 0;
    const totalDuration = BOOT_LINES.reduce((s, l) => s + l.duration, 0);
    let elapsed = 0;

    const animateLine = () => {
      if (lineIndex >= BOOT_LINES.length) return;

      const line = BOOT_LINES[lineIndex];
      elapsed += line.duration;

      setVisibleLines((prev) => [...prev, lineIndex]);
      setProgress(Math.round((elapsed / totalDuration) * 100));
      lineIndex++;

      if (lineIndex < BOOT_LINES.length) {
        setTimeout(animateLine, line.duration);
      } else {
        // All lines done — fade out
        setTimeout(() => {
          setFadeOut(true);
          setTimeout(onComplete, 800);
        }, 400);
      }
    };

    const startTimer = setTimeout(animateLine, 800);

    return () => {
      clearTimeout(titleTimer);
      clearTimeout(startTimer);
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="loading-screen"
      style={{
        opacity: fadeOut ? 0 : 1,
        transition: "opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      role="status"
      aria-label="Loading portfolio"
    >
      {/* Scanline effect */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 229, 255, 0.008) 2px,
            rgba(0, 229, 255, 0.008) 4px
          )`,
          pointerEvents: "none",
        }}
      />

      {/* Title */}
      <div
        className="boot-title"
        style={{
          opacity: showTitle ? 1 : 0,
          transform: showTitle ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        VINAY<span style={{ color: "var(--accent-cyan)" }}>.OS</span>
      </div>

      {/* Boot lines */}
      <div className="boot-lines">
        {BOOT_LINES.map((line, i) => (
          <div
            key={line.label}
            className="boot-line"
            style={{
              opacity: visibleLines.includes(i) ? 1 : 0,
              transform: visibleLines.includes(i)
                ? "translateY(0)"
                : "translateY(8px)",
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <span className="label">[ {line.label} ]</span>
            <span className="status">
              {visibleLines.includes(i) ? "✓ ONLINE" : "—"}
            </span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="boot-progress">
        <div
          className="boot-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Percentage */}
      <div className="boot-percent">{progress}%</div>

      {/* Bottom tagline */}
      <div
        style={{
          position: "absolute",
          bottom: "2rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.6rem",
          letterSpacing: "0.3em",
          color: "var(--text-muted)",
          textTransform: "uppercase",
        }}
      >
        IMMERSIVE DEVELOPER PORTFOLIO — v1.0
      </div>
    </div>
  );
}
