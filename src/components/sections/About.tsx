"use client";

import { useRef, useState } from "react";
import { portfolioData } from "@/data/portfolio";

export default function About() {
  const [hovered, setHovered] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const skills = [
    "React.js", "Next.js", "Node.js", "Nest.js", "TypeScript",
    "AWS", "PostgreSQL", "MongoDB", "Docker", "Kubernetes",
    "GraphQL", "WebRTC", "Redis", "CI/CD",
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
      }}
      aria-label="About"
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1100px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "4rem",
          alignItems: "center",
        }}
      >
        {/* Left — Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Section tag */}
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.65rem",
              letterSpacing: "0.3em",
              color: "var(--accent-cyan)",
              textTransform: "uppercase",
            }}
          >
            ◆ 02 — IDENTITY
          </div>

          <h2 className="heading-section" style={{ color: "var(--text-primary)" }}>
            THE ENGINEER
          </h2>

          <div
            style={{
              width: "40px",
              height: "1px",
              background: "var(--accent-cyan)",
              opacity: 0.5,
            }}
          />

          <p
            style={{
              fontSize: "clamp(0.9rem, 1.1vw, 1rem)",
              lineHeight: 1.8,
              color: "var(--text-secondary)",
              fontWeight: 300,
            }}
          >
            {portfolioData.profile.summary}
          </p>

          {/* Key strengths */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              marginTop: "1rem",
            }}
          >
            {[
              "Scalable frontend architecture",
              "Reusable component systems",
              "Performance optimization",
              "WCAG 2.1 AA accessibility",
              "Real-time systems",
              "AI-powered features",
            ].map((strength, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  letterSpacing: "0.05em",
                  color: "var(--text-muted)",
                }}
              >
                <span style={{ color: "var(--accent-cyan)", fontSize: "0.5rem" }}>▸</span>
                {strength}
              </div>
            ))}
          </div>
        </div>

        {/* Right — Skill Constellation */}
        <div
          style={{
            position: "relative",
            height: "400px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Central label */}
          <div
            style={{
              position: "absolute",
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              letterSpacing: "0.3em",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            CORE STACK
          </div>

          {/* Orbiting skills */}
          {skills.map((skill, i) => {
            const angle = (i / skills.length) * Math.PI * 2;
            const radius = 140;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isHovered = hovered === skill;

            return (
              <div
                key={skill}
                className="tech-node"
                onMouseEnter={() => setHovered(skill)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  position: "absolute",
                  left: `calc(50% + ${x}px - 35px)`,
                  top: `calc(50% + ${y}px - 12px)`,
                  transform: isHovered
                    ? "scale(1.15) translateY(-3px)"
                    : "scale(1) translateY(0)",
                  borderColor: isHovered ? "var(--accent-cyan)" : undefined,
                  color: isHovered ? "var(--accent-cyan)" : undefined,
                  boxShadow: isHovered
                    ? "0 4px 20px rgba(0, 229, 255, 0.15)"
                    : undefined,
                  whiteSpace: "nowrap",
                }}
              >
                {skill}
              </div>
            );
          })}

          {/* Connecting lines (SVG) */}
          <svg
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            {skills.map((_, i) => {
              const angle1 = (i / skills.length) * Math.PI * 2;
              const angle2 = ((i + 1) / skills.length) * Math.PI * 2;
              const r = 140;
              const cx = 200;
              const cy = 200;

              return (
                <line
                  key={i}
                  x1={cx + Math.cos(angle1) * r}
                  y1={cy + Math.sin(angle1) * r}
                  x2={cx + Math.cos(angle2) * r}
                  y2={cy + Math.sin(angle2) * r}
                  stroke="rgba(0, 229, 255, 0.08)"
                  strokeWidth="1"
                />
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
