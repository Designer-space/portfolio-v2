"use client";

import { useRef, useState, useEffect } from "react";
import { portfolioData } from "@/data/portfolio";

function AnimatedMetric({
  value,
  label,
  delay,
  inView,
}: {
  value: string;
  label: string;
  delay: number;
  inView: boolean;
}) {
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!inView) return;

    const timer = setTimeout(() => {
      // Check if value is a number-like string
      const numericMatch = value.match(/^(\d+)/);
      if (numericMatch) {
        const target = parseInt(numericMatch[1]);
        const suffix = value.replace(numericMatch[1], "");
        let current = 0;
        const increment = Math.ceil(target / 30);
        const interval = setInterval(() => {
          current = Math.min(current + increment, target);
          setDisplayValue(`${current}${suffix}`);
          if (current >= target) clearInterval(interval);
        }, 30);
        return () => clearInterval(interval);
      } else {
        setDisplayValue(value);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [inView, value, delay]);

  return (
    <div
      className="metric-card"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(20px)",
        transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      <div className="metric-value">{displayValue}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

function ExperienceCard({
  exp,
  index,
  inView,
}: {
  exp: (typeof portfolioData.experience)[0];
  index: number;
  inView: boolean;
}) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(30px)",
        transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${index * 200}ms`,
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              letterSpacing: "0.2em",
              color: exp.type === "current" ? "var(--accent-green)" : "var(--text-muted)",
              textTransform: "uppercase",
              marginBottom: "0.5rem",
            }}
          >
            {exp.type === "current" ? "◆ CURRENT" : "○ PREVIOUS"}
          </div>
          <h3
            style={{
              fontSize: "clamp(1.2rem, 2vw, 1.6rem)",
              fontWeight: 300,
              color: "var(--text-primary)",
              letterSpacing: "0.02em",
            }}
          >
            {exp.role}
          </h3>
          <div
            style={{
              fontSize: "0.85rem",
              color: "var(--text-secondary)",
              marginTop: "0.25rem",
            }}
          >
            {exp.company}
          </div>
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.7rem",
            letterSpacing: "0.1em",
            color: "var(--text-muted)",
            padding: "0.4rem 0.8rem",
            border: "1px solid var(--glass-border)",
          }}
        >
          {exp.period}
        </div>
      </div>

      {/* Metrics Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "1rem",
        }}
      >
        {exp.metrics.map((metric, i) => (
          <AnimatedMetric
            key={metric.label}
            value={metric.value}
            label={metric.label}
            delay={i * 100}
            inView={inView}
          />
        ))}
      </div>

      {/* Highlights */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
        }}
      >
        {exp.highlights.map((highlight, i) => (
          <div
            key={i}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "flex-start",
              gap: "0.75rem",
              lineHeight: 1.6,
              opacity: inView ? 1 : 0,
              transform: inView ? "translateX(0)" : "translateX(-10px)",
              transition: `all 0.5s ease ${300 + i * 80}ms`,
            }}
          >
            <span style={{ color: "var(--accent-cyan)", flexShrink: 0, marginTop: "2px" }}>—</span>
            {highlight}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Experience"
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
          ◆ 03 — EXPERIENCE
        </div>

        <h2
          className="heading-section"
          style={{
            color: "var(--text-primary)",
            marginBottom: "4rem",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          }}
        >
          ENGINEERING CAREER
        </h2>

        {/* Timeline line */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "4rem",
          }}
        >
          {/* Vertical line */}
          <div
            style={{
              position: "absolute",
              left: "0",
              top: "0",
              bottom: "0",
              width: "1px",
              background: "linear-gradient(180deg, var(--accent-cyan), transparent)",
              opacity: 0.3,
            }}
          />

          {portfolioData.experience.map((exp, i) => (
            <div
              key={exp.id}
              style={{
                paddingLeft: "2rem",
                position: "relative",
              }}
            >
              {/* Timeline dot */}
              <div
                style={{
                  position: "absolute",
                  left: "-4px",
                  top: "0.5rem",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background:
                    exp.type === "current"
                      ? "var(--accent-green)"
                      : "var(--accent-cyan)",
                  boxShadow:
                    exp.type === "current"
                      ? "0 0 12px var(--accent-green)"
                      : "0 0 12px var(--accent-cyan)",
                }}
              />
              <ExperienceCard exp={exp} index={i} inView={inView} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
