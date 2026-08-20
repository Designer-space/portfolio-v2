"use client";

import { useEffect, useState, useRef } from "react";
import { portfolioData } from "@/data/portfolio";

export default function Hero() {
  const [visible, setVisible] = useState(false);
  const [nameRevealed, setNameRevealed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer1 = setTimeout(() => setVisible(true), 200);
    const timer2 = setTimeout(() => setNameRevealed(true), 600);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        position: "relative",
      }}
      aria-label="Hero"
    >
      {/* Content overlay on top of 3D scene */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(40px)",
          transition: "all 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* System tag */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.65rem",
            letterSpacing: "0.35em",
            color: "var(--accent-cyan)",
            textTransform: "uppercase",
            opacity: visible ? 1 : 0,
            transition: "opacity 0.8s ease 0.3s",
          }}
        >
          ◆ SYSTEM READY — VINAY.OS
        </div>

        {/* Name */}
        <h1
          className="heading-dramatic"
          style={{
            opacity: nameRevealed ? 1 : 0,
            transform: nameRevealed ? "translateY(0)" : "translateY(30px)",
            transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
            textAlign: "center",
          }}
        >
          {portfolioData.profile.name.split("").map((char, i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: nameRevealed ? 1 : 0,
                transform: nameRevealed ? "translateY(0)" : "translateY(20px)",
                transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${0.3 + i * 0.03}s`,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h1>

        {/* Title */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "clamp(0.75rem, 1.5vw, 0.9rem)",
            letterSpacing: "0.2em",
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            opacity: nameRevealed ? 1 : 0,
            transform: nameRevealed ? "translateY(0)" : "translateY(15px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.8s",
          }}
        >
          {portfolioData.profile.title} / {portfolioData.profile.subtitle}
        </div>

        {/* Tagline */}
        <p
          style={{
            maxWidth: "500px",
            fontSize: "clamp(0.85rem, 1.2vw, 1rem)",
            lineHeight: 1.7,
            color: "var(--text-muted)",
            fontWeight: 300,
            opacity: nameRevealed ? 1 : 0,
            transform: nameRevealed ? "translateY(0)" : "translateY(15px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1s",
          }}
        >
          {portfolioData.profile.tagline}
        </p>

        {/* Divider line */}
        <div
          style={{
            width: "60px",
            height: "1px",
            background: "linear-gradient(90deg, transparent, var(--accent-cyan), transparent)",
            opacity: nameRevealed ? 0.5 : 0,
            transition: "opacity 0.8s ease 1.2s",
          }}
        />

        {/* Scroll hint */}
        <div
          style={{
            position: "absolute",
            bottom: "-120px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.5rem",
            opacity: nameRevealed ? 1 : 0,
            transition: "opacity 1s ease 1.5s",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              letterSpacing: "0.3em",
              color: "var(--text-muted)",
              textTransform: "uppercase",
            }}
          >
            Scroll to Explore
          </span>
          <div
            style={{
              width: "1px",
              height: "30px",
              background: "linear-gradient(180deg, var(--accent-cyan), transparent)",
              animation: "pulse-glow 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>
    </section>
  );
}
