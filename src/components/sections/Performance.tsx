"use client";

import { useRef, useState, useEffect } from "react";

export default function Performance() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [score, setScore] = useState(62);
  const [optimized, setOptimized] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Animate score when in view
  useEffect(() => {
    if (!inView) return;

    const timer = setTimeout(() => {
      setOptimized(true);
      let current = 62;
      const interval = setInterval(() => {
        current++;
        setScore(current);
        if (current >= 91) clearInterval(interval);
      }, 40);
      return () => clearInterval(interval);
    }, 1000);

    return () => clearTimeout(timer);
  }, [inView]);

  const optimizations = [
    { label: "LAZY LOADING", icon: "⬇" },
    { label: "CODE SPLITTING", icon: "✂" },
    { label: "RENDER OPTIMIZATION", icon: "⚡" },
    { label: "ASSET OPTIMIZATION", icon: "📦" },
    { label: "DOM OPTIMIZATION", icon: "🔧" },
  ];

  return (
    <section
      ref={sectionRef}
      id="performance"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Performance"
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >
        {/* Section tag */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.65rem",
            letterSpacing: "0.3em",
            color: "var(--accent-cyan)",
            textTransform: "uppercase",
            marginBottom: "1rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.6s ease",
          }}
        >
          ◆ 06 — PERFORMANCE
        </div>

        <h2
          className="heading-section"
          style={{
            color: "var(--text-primary)",
            marginBottom: "1rem",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          }}
        >
          CORE WEB VITALS
        </h2>

        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "3rem",
            maxWidth: "500px",
            lineHeight: 1.7,
            opacity: inView ? 1 : 0,
            transition: "opacity 0.6s ease 0.2s",
          }}
        >
          Performance engineering that transforms user experience. From 62 to 91 — a 47% improvement.
        </p>

        {/* Score Visualization */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3rem",
            alignItems: "center",
          }}
        >
          {/* Left — Score display */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "2rem",
              opacity: inView ? 1 : 0,
              transition: "opacity 0.8s ease 0.3s",
            }}
          >
            {/* Circular gauge */}
            <div
              style={{
                position: "relative",
                width: "220px",
                height: "220px",
              }}
            >
              <svg
                viewBox="0 0 220 220"
                style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}
              >
                {/* Background circle */}
                <circle
                  cx="110"
                  cy="110"
                  r="95"
                  fill="none"
                  stroke="var(--metal-mid)"
                  strokeWidth="3"
                />
                {/* Progress circle */}
                <circle
                  cx="110"
                  cy="110"
                  r="95"
                  fill="none"
                  stroke={score >= 90 ? "var(--accent-green)" : "var(--accent-amber)"}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${(score / 100) * 597} 597`}
                  style={{ transition: "all 0.3s ease" }}
                />
              </svg>

              {/* Score number */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "3.5rem",
                    fontWeight: 200,
                    color: score >= 90 ? "var(--accent-green)" : "var(--text-primary)",
                    lineHeight: 1,
                  }}
                >
                  {score}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.2em",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    marginTop: "0.5rem",
                  }}
                >
                  PAGE SCORE
                </span>
              </div>
            </div>

            {/* Before/After */}
            <div
              style={{
                display: "flex",
                gap: "2rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ color: "var(--text-muted)", fontSize: "0.55rem", letterSpacing: "0.15em", marginBottom: "0.25rem" }}>
                  BEFORE
                </div>
                <div style={{ color: "var(--accent-red)", fontSize: "1.2rem" }}>62</div>
              </div>
              <div style={{ color: "var(--text-muted)", alignSelf: "center" }}>→</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ color: "var(--text-muted)", fontSize: "0.55rem", letterSpacing: "0.15em", marginBottom: "0.25rem" }}>
                  AFTER
                </div>
                <div style={{ color: "var(--accent-green)", fontSize: "1.2rem" }}>91</div>
              </div>
            </div>
          </div>

          {/* Right — Optimizations */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6rem",
                letterSpacing: "0.2em",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              OPTIMIZATION TECHNIQUES
            </div>

            {optimizations.map((opt, i) => (
              <div
                key={opt.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "0.75rem 1rem",
                  background: optimized ? "var(--bg-card)" : "var(--bg-tertiary)",
                  border: `1px solid ${optimized ? "var(--glass-border)" : "transparent"}`,
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateX(0)" : "translateX(20px)",
                  transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${500 + i * 150}ms`,
                }}
              >
                <span style={{ fontSize: "1rem" }}>{opt.icon}</span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    letterSpacing: "0.1em",
                    color: optimized ? "var(--text-secondary)" : "var(--text-muted)",
                  }}
                >
                  {opt.label}
                </span>
                {optimized && (
                  <span
                    style={{
                      marginLeft: "auto",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.55rem",
                      color: "var(--accent-green)",
                    }}
                  >
                    ✓ APPLIED
                  </span>
                )}
              </div>
            ))}

            {/* 40% faster */}
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                background: "rgba(105, 240, 174, 0.05)",
                border: "1px solid rgba(105, 240, 174, 0.15)",
                textAlign: "center",
                opacity: optimized ? 1 : 0,
                transition: "opacity 0.6s ease 1.5s",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "1.5rem",
                  fontWeight: 200,
                  color: "var(--accent-green)",
                }}
              >
                40%
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.15em",
                  color: "var(--text-muted)",
                  marginLeft: "0.5rem",
                  textTransform: "uppercase",
                }}
              >
                FASTER PAGE LOADS
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
