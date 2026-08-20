"use client";

import { useRef, useState, useEffect } from "react";
import { portfolioData } from "@/data/portfolio";

export default function TechStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);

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

  const categories = [
    { name: "LANGUAGES", techs: portfolioData.technologies.languages, color: "var(--accent-cyan)" },
    { name: "FRONTEND", techs: portfolioData.technologies.frontend, color: "var(--accent-cyan)" },
    { name: "BACKEND", techs: portfolioData.technologies.backend, color: "var(--accent-amber)" },
    { name: "CLOUD", techs: portfolioData.technologies.cloud, color: "var(--accent-green)" },
    { name: "DATABASES", techs: portfolioData.technologies.databases, color: "var(--accent-purple)" },
    { name: "TOOLS", techs: portfolioData.technologies.tools, color: "var(--text-muted)" },
  ];

  return (
    <section
      ref={sectionRef}
      id="techstack"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Technology Stack"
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
          ◆ 05 — STACK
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
          TECHNOLOGY ECOSYSTEM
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
          Hover over any technology to explore the ecosystem. Each node connects to related technologies.
        </p>

        {/* Tech Categories */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "3rem",
          }}
        >
          {categories.map((category, catIndex) => (
            <div
              key={category.name}
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? "translateY(0)" : "translateY(20px)",
                transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${catIndex * 100}ms`,
              }}
            >
              {/* Category label */}
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.6rem",
                  letterSpacing: "0.25em",
                  color: category.color,
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <span
                  style={{
                    width: "20px",
                    height: "1px",
                    background: category.color,
                    opacity: 0.5,
                  }}
                />
                {category.name}
              </div>

              {/* Tech nodes */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                {category.techs.map((tech) => {
                  const isHovered = hoveredTech === tech;
                  return (
                    <div
                      key={tech}
                      className="tech-node"
                      onMouseEnter={() => setHoveredTech(tech)}
                      onMouseLeave={() => setHoveredTech(null)}
                      style={{
                        borderColor: isHovered ? category.color : undefined,
                        color: isHovered ? category.color : undefined,
                        transform: isHovered ? "translateY(-3px)" : undefined,
                        boxShadow: isHovered
                          ? `0 4px 20px ${category.color}22`
                          : undefined,
                      }}
                    >
                      {tech}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Summary stat */}
        <div
          style={{
            marginTop: "3rem",
            padding: "1.5rem",
            background: "var(--bg-card)",
            border: "1px solid var(--glass-border)",
            display: "flex",
            justifyContent: "center",
            gap: "3rem",
            flexWrap: "wrap",
            opacity: inView ? 1 : 0,
            transition: "opacity 0.6s ease 0.5s",
          }}
        >
          {[
            { value: "4+", label: "Languages" },
            { value: "9+", label: "Frontend" },
            { value: "3", label: "Backend" },
            { value: "3", label: "Cloud" },
            { value: "5", label: "Databases" },
            { value: "8+", label: "Tools" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{ textAlign: "center" }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "1.5rem",
                  fontWeight: 200,
                  color: "var(--accent-cyan)",
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.55rem",
                  letterSpacing: "0.15em",
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  marginTop: "0.25rem",
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
