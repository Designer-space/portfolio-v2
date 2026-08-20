"use client";

import { useRef, useState, useEffect } from "react";

export default function EngineeringLab() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);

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

  // Terminal typing effect
  useEffect(() => {
    if (!inView) return;

    const commands = [
      "$ docker build --tag sprintstack .",
      "✓ Image built successfully (2.1s)",
      "$ kubectl apply -f deployment.yaml",
      "✓ Deployment created: sprintstack-prod",
      "$ redis-cli ping",
      "PONG",
      "$ curl -s /api/health",
      '{"status":"healthy","uptime":"99.99%"}',
      "$ kafka-topics --list",
      "task-updates, notifications, metrics",
    ];

    let lineIndex = 0;
    const interval = setInterval(() => {
      if (lineIndex < commands.length) {
        setTerminalLines((prev) => [...prev, commands[lineIndex]]);
        lineIndex++;
      } else {
        clearInterval(interval);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [inView]);

  const infrastructure = [
    {
      from: "CLIENT",
      to: "API",
      color: "var(--accent-cyan)",
    },
    {
      from: "API",
      to: "NODE / NEST",
      color: "var(--accent-amber)",
    },
    {
      from: "NODE / NEST",
      to: "DATABASE",
      color: "var(--accent-purple)",
    },
    {
      from: "DATABASE",
      to: "REDIS",
      color: "var(--accent-red)",
    },
    {
      from: "REDIS",
      to: "AWS",
      color: "var(--accent-green)",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="engineering-lab"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Engineering Lab"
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
          ◆ 08 — LAB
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
          ENGINEERING LAB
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
          A peek into the infrastructure, tooling, and systems architecture.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
          }}
        >
          {/* Terminal */}
          <div
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s",
            }}
          >
            <div className="terminal" style={{ height: "100%" }}>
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
                  lab — bash
                </span>
              </div>
              <div className="terminal-body" style={{ minHeight: "300px" }}>
                {terminalLines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      opacity: 1,
                      marginBottom: "0.25rem",
                      color: line.startsWith("$")
                        ? "var(--text-primary)"
                        : line.startsWith("✓") || line.startsWith("PONG") || line.startsWith("{")
                        ? "var(--accent-green)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {line}
                  </div>
                ))}
                <span
                  style={{
                    display: "inline-block",
                    width: "8px",
                    height: "14px",
                    background: "var(--accent-green)",
                    animation: "pulse-glow 1s ease-in-out infinite",
                    verticalAlign: "middle",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Architecture Flow */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.5s",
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
              INFRASTRUCTURE FLOW
            </div>

            {infrastructure.map((item, i) => (
              <div key={i}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "0.75rem 1rem",
                    background: "var(--bg-card)",
                    border: "1px solid var(--glass-border)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      letterSpacing: "0.1em",
                      color: item.color,
                      minWidth: "80px",
                    }}
                  >
                    {item.from}
                  </span>
                  <span
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "0.8rem",
                    }}
                  >
                    →
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      letterSpacing: "0.1em",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {item.to}
                  </span>
                </div>
                {i < infrastructure.length - 1 && (
                  <div
                    style={{
                      width: "1px",
                      height: "12px",
                      background: "var(--metal-mid)",
                      marginLeft: "1.5rem",
                    }}
                  />
                )}
              </div>
            ))}

            {/* System components */}
            <div
              style={{
                marginTop: "1rem",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
              }}
            >
              {[
                { name: "DOCKER", status: "RUNNING" },
                { name: "REDIS", status: "CONNECTED" },
                { name: "KAFKA", status: "ACTIVE" },
                { name: "AWS", status: "DEPLOYED" },
              ].map((sys) => (
                <div
                  key={sys.name}
                  style={{
                    padding: "0.5rem 0.75rem",
                    background: "var(--bg-card)",
                    border: "1px solid var(--glass-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      letterSpacing: "0.1em",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {sys.name}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.5rem",
                      letterSpacing: "0.1em",
                      color: "var(--accent-green)",
                    }}
                  >
                    {sys.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
