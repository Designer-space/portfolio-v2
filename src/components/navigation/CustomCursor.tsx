"use client";

import { useEffect, useRef } from "react";
import { useCursorContext } from "@/hooks/useCursorContext";

export default function CustomCursor() {
  const { x, y, isHovering, label, mode } = useCursorContext();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // Use refs for the target position so the rAF loop never restarts
  const targetRef = useRef({ x: 0, y: 0 });
  const smoothPos = useRef({ x: 0, y: 0 });

  // Keep target in sync with context
  targetRef.current.x = x;
  targetRef.current.y = y;

  // Persistent rAF loop — runs once, reads from refs
  useEffect(() => {
    let raf: number;
    const animate = () => {
      const target = targetRef.current;
      smoothPos.current.x += (target.x - smoothPos.current.x) * 0.15;
      smoothPos.current.y += (target.y - smoothPos.current.y) * 0.15;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${smoothPos.current.x}px, ${smoothPos.current.y}px) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${smoothPos.current.x}px, ${smoothPos.current.y}px) translate(-50%, -50%)`;
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []); // Empty deps — runs once, reads refs

  // Label color based on mode
  const labelColor =
    mode === "grab" || mode === "grabbing"
      ? "var(--accent-amber)"
      : label === "OPEN"
      ? "var(--accent-green)"
      : "var(--accent-cyan)";

  const modeClass = isHovering ? "hovering" : "";

  return (
    <>
      {/* Precision dot */}
      <div
        ref={dotRef}
        className={`custom-cursor ${modeClass}`}
        style={{ left: 0, top: 0 }}
        aria-hidden="true"
      >
        <span
          className="cursor-label"
          style={{ color: labelColor }}
        >
          {label}
        </span>
      </div>

      {/* Outer ring */}
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          width: isHovering ? "56px" : "28px",
          height: isHovering ? "56px" : "28px",
          border: `1.5px solid ${isHovering ? labelColor : "rgba(255,255,255,0.15)"}`,
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 99998,
          transition: "width 0.3s cubic-bezier(0.16, 1, 0.3, 1), height 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease",
          left: 0,
          top: 0,
          mixBlendMode: "difference",
        }}
        aria-hidden="true"
      />
    </>
  );
}
