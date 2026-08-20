"use client";

import { portfolioData } from "@/data/portfolio";

export default function Footer() {
  return (
    <footer
      style={{
        position: "relative",
        zIndex: 10,
        padding: "3rem clamp(2rem, 5vw, 6rem)",
        borderTop: "1px solid var(--glass-border)",
      }}
      role="contentinfo"
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.5rem",
        }}
      >
        {/* Left — Identity */}
        <div>
          <div
            style={{
              fontSize: "0.85rem",
              fontWeight: 300,
              color: "var(--text-primary)",
              marginBottom: "0.25rem",
            }}
          >
            {portfolioData.profile.name.split(" ").slice(0, 2).join(" ")}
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
            Software Developer
          </div>
        </div>

        {/* Center — Tagline */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.6rem",
            letterSpacing: "0.1em",
            color: "var(--text-muted)",
            textAlign: "center",
          }}
        >
          Built with curiosity, code and too much coffee.
        </div>

        {/* Right — Links */}
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
          }}
        >
          {[
            { label: "GitHub", href: portfolioData.profile.github },
            { label: "LinkedIn", href: portfolioData.profile.linkedin },
            { label: "Email", href: `mailto:${portfolioData.profile.email}` },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.label !== "Email" ? "_blank" : undefined}
              rel={link.label !== "Email" ? "noopener noreferrer" : undefined}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6rem",
                letterSpacing: "0.15em",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                textDecoration: "none",
                transition: "color 0.3s ease",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "var(--accent-cyan)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.color = "var(--text-muted)";
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
