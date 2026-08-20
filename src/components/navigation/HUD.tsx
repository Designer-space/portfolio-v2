"use client";

import { useState, useEffect, useCallback } from "react";
import { portfolioData } from "@/data/portfolio";

interface HUDProps {
  activeSection: number;
  onNavigate: (index: number) => void;
}

export default function HUD({ activeSection, onNavigate }: HUDProps) {
  const [visible, setVisible] = useState(false);
  const sections = portfolioData.sections;

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = useCallback(
    (index: number) => {
      onNavigate(index);
    },
    [onNavigate]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onNavigate(index);
      }
    },
    [onNavigate]
  );

  if (!visible) return null;

  return (
    <>
      {/* Right side nav dots */}
      <nav
        className="hud-nav"
        role="navigation"
        aria-label="Section navigation"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible
            ? "translateY(-50%) translateX(0)"
            : "translateY(-50%) translateX(20px)",
          transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {sections.map((section, i) => (
          <div
            key={section.id}
            className={`hud-nav-item ${activeSection === i ? "active" : ""}`}
            onClick={() => handleClick(i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            role="button"
            tabIndex={0}
            aria-label={`Navigate to ${section.name}`}
            aria-current={activeSection === i ? "true" : undefined}
          >
            <span className="nav-label">{section.name}</span>
            <div className="nav-dot" />
          </div>
        ))}
      </nav>

      {/* Bottom left scene progress */}
      <div className="scene-progress" aria-live="polite">
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span className="current">
            {sections[activeSection]?.index || "01"}
          </span>
          <span>/ {String(sections.length).padStart(2, "0")}</span>
        </div>
        <div
          style={{
            marginTop: "0.25rem",
            letterSpacing: "0.2em",
            color: "var(--text-secondary)",
          }}
        >
          {sections[activeSection]?.name || "HOME"}
        </div>
      </div>
    </>
  );
}
