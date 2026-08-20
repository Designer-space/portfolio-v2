"use client";

import { useRef, useState, useEffect } from "react";
import { portfolioData } from "@/data/portfolio";

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const project = portfolioData.projects[0];

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Projects"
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
          ◆ 04 — WORK
        </div>

        <h2
          className="heading-section"
          style={{
            color: "var(--text-primary)",
            marginBottom: "3rem",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          }}
        >
          FEATURED PROJECT
        </h2>

        {/* Project Card */}
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--glass-border)",
            overflow: "hidden",
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0) scale(1)" : "translateY(30px) scale(0.98)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s",
          }}
        >
          {/* Project Header */}
          <div
            style={{
              padding: "3rem",
              borderBottom: "1px solid var(--glass-border)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Background grid pattern */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)
                `,
                backgroundSize: "40px 40px",
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "2rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.2em",
                    color: "var(--accent-green)",
                    textTransform: "uppercase",
                    marginBottom: "1rem",
                  }}
                >
                  PRODUCTION-GRADE PROJECT
                </div>
                <h3
                  style={{
                    fontSize: "clamp(2rem, 4vw, 3rem)",
                    fontWeight: 200,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {project.name}
                </h3>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--text-secondary)",
                    marginTop: "0.5rem",
                  }}
                >
                  {project.description}
                </p>
              </div>

              {/* Tech badges */}
              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                }}
              >
                {project.tech.map((tech) => (
                  <span
                    key={tech}
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      letterSpacing: "0.1em",
                      padding: "0.3rem 0.6rem",
                      border: "1px solid var(--glass-border)",
                      color: "var(--text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Architecture Comparison */}
          <div
            style={{
              padding: "2rem 3rem",
              borderBottom: "1px solid var(--glass-border)",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.65rem",
                letterSpacing: "0.2em",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                marginBottom: "1.5rem",
              }}
            >
              ARCHITECTURE TRANSFORMATION
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                gap: "2rem",
                alignItems: "center",
              }}
            >
              {/* Before */}
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.15em",
                    color: "var(--text-muted)",
                    marginBottom: "0.75rem",
                  }}
                >
                  BEFORE
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {project.architecture.before.map((item) => (
                    <div
                      key={item}
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.7rem",
                        color: "var(--text-secondary)",
                        padding: "0.4rem 0.6rem",
                        background: "var(--bg-tertiary)",
                        border: "1px solid var(--glass-border)",
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <div
                style={{
                  fontSize: "1.5rem",
                  color: "var(--accent-cyan)",
                  animation: "float 3s ease-in-out infinite",
                }}
              >
                ↓
              </div>

              {/* After */}
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.15em",
                    color: "var(--accent-green)",
                    marginBottom: "0.75rem",
                  }}
                >
                  AFTER
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {project.architecture.after.map((item) => (
                    <div
                      key={item}
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.7rem",
                        color: "var(--accent-green)",
                        padding: "0.4rem 0.6rem",
                        background: "rgba(105, 240, 174, 0.05)",
                        border: "1px solid rgba(105, 240, 174, 0.2)",
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Achievement */}
            <div
              style={{
                marginTop: "2rem",
                textAlign: "center",
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                letterSpacing: "0.15em",
                color: "var(--accent-cyan)",
              }}
            >
              {project.achievement}
            </div>
          </div>

          {/* Features */}
          <div
            style={{
              padding: "2rem 3rem",
              borderBottom: "1px solid var(--glass-border)",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.65rem",
                letterSpacing: "0.2em",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                marginBottom: "1rem",
              }}
            >
              KEY FEATURES
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "0.5rem",
              }}
            >
              {project.features.map((feature, i) => (
                <div
                  key={feature}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.65rem",
                    color: "var(--text-muted)",
                    padding: "0.5rem 0",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    borderBottom: "1px solid var(--glass-border)",
                  }}
                >
                  <span style={{ color: "var(--accent-cyan)", fontSize: "0.5rem" }}>▸</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Terminal Demo */}
          <div style={{ padding: "2rem 3rem" }}>
            <div className="terminal">
              <div className="terminal-header">
                <div className="terminal-dot red" />
                <div className="terminal-dot yellow" />
                <div className="terminal-dot green" />
                <span
                  style={{
                    marginLeft: "0.5rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6rem",
                    color: "var(--text-muted)",
                    letterSpacing: "0.1em",
                  }}
                >
                  sprintstack — terminal
                </span>
              </div>
              <div className="terminal-body">
                <div>
                  <span className="prompt">$ </span>
                  <span className="command">npx sprintstack init --template production</span>
                </div>
                <div className="output">✓ Turborepo monorepo initialized</div>
                <div className="output">✓ Next.js 15 configured</div>
                <div className="output">✓ Convex backend connected</div>
                <div className="output">✓ TypeScript strict mode enabled</div>
                <div style={{ marginTop: "0.5rem" }}>
                  <span className="prompt">$ </span>
                  <span className="command">sprintstack deploy</span>
                </div>
                <div className="output" style={{ color: "var(--accent-green)" }}>
                  ✓ Build successful — 70% less complexity
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
