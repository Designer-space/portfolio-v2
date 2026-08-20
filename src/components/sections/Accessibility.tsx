"use client";

import { useRef, useState, useEffect } from "react";

export default function Accessibility() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);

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

  // Animate focus ring moving through elements
  useEffect(() => {
    if (!inView) return;

    const interval = setInterval(() => {
      setFocusIndex((prev) => (prev + 1) % 6);
    }, 1200);

    return () => clearInterval(interval);
  }, [inView]);

  const focusableElements = [
    { tag: "NAV", label: "Navigation" },
    { tag: "H1", label: "Page Title" },
    { tag: "MAIN", label: "Content" },
    { tag: "BUTTON", label: "Actions" },
    { tag: "FORM", label: "Input" },
    { tag: "FOOTER", label: "Footer" },
  ];

  const principles = [
    {
      title: "SEMANTIC HTML",
      desc: "Proper document structure with meaningful elements",
      icon: "◆",
    },
    {
      title: "ARIA LABELS",
      desc: "Accessible names and roles for interactive elements",
      icon: "◇",
    },
    {
      title: "KEYBOARD NAV",
      desc: "Full functionality without a mouse",
      icon: "⌨",
    },
    {
      title: "FOCUS STATES",
      desc: "Visible indicators for keyboard users",
      icon: "◎",
    },
    {
      title: "CONTRAST",
      desc: "WCAG 2.1 AA compliant color ratios",
      icon: "◐",
    },
    {
      title: "SCREEN READERS",
      desc: "Structured for assistive technology",
      icon: "☰",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="accessibility"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Accessibility"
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
            color: "var(--accent-green)",
            textTransform: "uppercase",
            marginBottom: "1rem",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.6s ease",
          }}
        >
          ◆ 07 — ACCESSIBILITY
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
          BUILD FOR EVERYONE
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
          Accessibility is not an afterthought — it is a foundational engineering principle.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3rem",
          }}
        >
          {/* Left — Focus demo */}
          <div
            style={{
              opacity: inView ? 1 : 0,
              transition: "opacity 0.6s ease 0.3s",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6rem",
                letterSpacing: "0.2em",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                marginBottom: "1rem",
              }}
            >
              KEYBOARD FOCUS DEMONSTRATION
            </div>

            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--glass-border)",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {focusableElements.map((el, i) => {
                const isFocused = focusIndex === i;
                return (
                  <div
                    key={el.tag}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.6rem 0.75rem",
                      background: isFocused ? "rgba(0, 229, 255, 0.05)" : "transparent",
                      border: isFocused
                        ? "2px solid var(--accent-cyan)"
                        : "2px solid transparent",
                      borderRadius: "2px",
                      transition: "all 0.3s ease",
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${el.label} element`}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.6rem",
                        letterSpacing: "0.15em",
                        color: isFocused ? "var(--accent-cyan)" : "var(--text-muted)",
                        width: "60px",
                      }}
                    >
                      {el.tag}
                    </span>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: isFocused ? "var(--text-primary)" : "var(--text-secondary)",
                      }}
                    >
                      {el.label}
                    </span>
                    {isFocused && (
                      <span
                        style={{
                          marginLeft: "auto",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.55rem",
                          color: "var(--accent-cyan)",
                          letterSpacing: "0.1em",
                        }}
                      >
                        FOCUS
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — Principles */}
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
              PRINCIPLES
            </div>

            {principles.map((principle, i) => (
              <div
                key={principle.title}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "1rem",
                  padding: "0.75rem",
                  background: "var(--bg-card)",
                  border: "1px solid var(--glass-border)",
                  opacity: inView ? 1 : 0,
                  transform: inView ? "translateX(0)" : "translateX(15px)",
                  transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${400 + i * 100}ms`,
                }}
              >
                <span
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--accent-green)",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  {principle.icon}
                </span>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.15em",
                      color: "var(--text-secondary)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {principle.title}
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-muted)",
                      lineHeight: 1.5,
                    }}
                  >
                    {principle.desc}
                  </div>
                </div>
              </div>
            ))}

            {/* WCAG badge */}
            <div
              style={{
                marginTop: "0.5rem",
                padding: "1rem",
                textAlign: "center",
                background: "rgba(105, 240, 174, 0.05)",
                border: "1px solid rgba(105, 240, 174, 0.15)",
                opacity: inView ? 1 : 0,
                transition: "opacity 0.6s ease 1s",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "1rem",
                  letterSpacing: "0.2em",
                  color: "var(--accent-green)",
                  marginBottom: "0.25rem",
                }}
              >
                WCAG 2.1 AA
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.6rem",
                  letterSpacing: "0.15em",
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                100% AUDIT FAILURES CLEARED
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
