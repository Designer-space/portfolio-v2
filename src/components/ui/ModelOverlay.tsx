"use client";

import { useState, useEffect, useCallback } from "react";

/* ─── Overlay Types ─── */
export interface OverlayData {
  type: "code" | "terminal" | "status" | "layer";
  title: string;
  subtitle?: string;
  content: string[];
  accentColor?: string;
}

/* ─── Code Snippets ─── */
const CODE_SNIPPETS: Record<string, OverlayData> = {
  mainMonitor: {
    type: "code",
    title: "VS CODE — SprintStack",
    subtitle: "src/app/dashboard/page.tsx",
    accentColor: "#00e5ff",
    content: [
      'import { Suspense } from "react";',
      'import { DashboardMetrics } from "@/components/metrics";',
      'import { TaskBoard } from "@/components/task-board";',
      'import { RealTimeActivity } from "@/components/activity";',
      "",
      "export default function DashboardPage() {",
      "  return (",
      '    <div className="grid grid-cols-12 gap-4">',
      "      <Suspense fallback={<MetricsSkeleton />}>",
      "        <DashboardMetrics workspaceId={workspaceId} />",
      "      </Suspense>",
      "      <TaskBoard",
      "        columns={columns}",
      "        onTaskUpdate={handleTaskUpdate}",
      "        realtime={true}",
      "      />",
      "      <RealTimeActivity",
      "        channel={`workspace:${workspaceId}`}",
      "      />",
      "    </div>",
      "  );",
      "}",
    ],
  },
  secMonitor: {
    type: "terminal",
    title: "TERMINAL — Build Output",
    subtitle: "production build",
    accentColor: "#ff6d00",
    content: [
      "$ turbo run build --filter=@sprintstack/*",
      "",
      "  Tasks:    12 successful, 12 total",
      "  Cached:    8 cached, 8 total",
      "  Time:      14.2s",
      "",
      "  @sprintstack/web:build:",
      "    Route (app)                    Size     First Load JS",
      "    ┌ ○ /                          5.2 kB        89 kB",
      "    ├ ○ /dashboard                 8.1 kB        92 kB",
      "    ├ ○ /dashboard/tasks           6.4 kB        90 kB",
      "    └ λ /api/[...convex]           0.3 kB        84 kB",
      "",
      "  ○  (Static)  prerendered as static content",
      "  λ  (Dynamic) server-rendered on demand",
      "",
      "  Build completed in 14.2s ✓",
    ],
  },
  statusScreen: {
    type: "status",
    title: "SYSTEM STATUS",
    subtitle: "all systems operational",
    accentColor: "#69f0ae",
    content: [
      "React           ONLINE",
      "Next.js 15      ONLINE",
      "Convex          ONLINE",
      "TypeScript      ONLINE",
      "Turborepo       ONLINE",
      "Node.js         ONLINE",
      "PostgreSQL      ONLINE",
      "Redis           ONLINE",
      "Docker          ONLINE",
      "CI/CD           ONLINE",
      "WebSocket       ONLINE",
      "AI SYSTEM       ONLINE",
    ],
  },
};

/* ─── Layer Info ─── */
const LAYER_INFO: Record<string, OverlayData> = {
  Layer_Frontend: {
    type: "layer",
    title: "FRONTEND",
    subtitle: "React · Next.js · TypeScript",
    accentColor: "#00e5ff",
    content: [
      "Scalable component architecture",
      "50+ reusable React components",
      "Core Web Vitals optimized",
      "WCAG 2.1 AA accessible",
      "Server-side rendering",
      "Code splitting & lazy loading",
    ],
  },
  Layer_Backend: {
    type: "layer",
    title: "BACKEND",
    subtitle: "Node.js · Nest.js · Express",
    accentColor: "#ff6d00",
    content: [
      "RESTful API design",
      "GraphQL integration",
      "WebSocket real-time systems",
      "20+ production APIs",
      "Microservices architecture",
      "Authentication & authorization",
    ],
  },
  Layer_Cloud: {
    type: "layer",
    title: "CLOUD",
    subtitle: "AWS · Docker · Kubernetes",
    accentColor: "#76ff03",
    content: [
      "AWS EC2, S3, Lambda",
      "Docker containerization",
      "Kubernetes orchestration",
      "CI/CD pipelines",
      "Infrastructure as code",
      "Auto-scaling deployments",
    ],
  },
  Layer_Data: {
    type: "layer",
    title: "DATA",
    subtitle: "PostgreSQL · MongoDB · Redis",
    accentColor: "#e040fb",
    content: [
      "Relational & document databases",
      "Redis caching layers",
      "Schema design & optimization",
      "Data migration strategies",
      "Query performance tuning",
      "Real-time data sync",
    ],
  },
  Layer_RealTime: {
    type: "layer",
    title: "REAL-TIME",
    subtitle: "WebSockets · WebRTC · Kafka",
    accentColor: "#ffea00",
    content: [
      "WebSocket-driven updates",
      "Live typing indicators",
      "@mention notifications",
      "Kafka event streaming",
      "WebRTC peer connections",
      "Reactive subscriptions",
    ],
  },
  Layer_AI: {
    type: "layer",
    title: "AI",
    subtitle: "Machine Learning Integration",
    accentColor: "#18ffff",
    content: [
      "AI-powered features",
      "MCP agent integration",
      "Intelligent search",
      "Automated workflows",
      "Natural language processing",
      "Predictive analytics",
    ],
  },
  Layer_Accessibility: {
    type: "layer",
    title: "ACCESSIBILITY",
    subtitle: "WCAG 2.1 AA · ARIA · Semantic HTML",
    accentColor: "#69f0ae",
    content: [
      "100% audit failures cleared",
      "Keyboard navigation",
      "Focus indicator management",
      "Screen reader optimization",
      "Color contrast compliance",
      "Reduced motion support",
    ],
  },
  Layer_Performance: {
    type: "layer",
    title: "PERFORMANCE",
    subtitle: "Core Web Vitals · Optimization",
    accentColor: "#ff8a80",
    content: [
      "Page score: 62 → 91",
      "40% faster page loads",
      "Lazy loading & code splitting",
      "Image optimization",
      "DOM optimization",
      "Resource prioritization",
    ],
  },
  InnerCore: {
    type: "layer",
    title: "VINAY MAURYA",
    subtitle: "Software Developer · Full-Stack Engineer",
    accentColor: "#00e5ff",
    content: [
      "4+ years MERN stack experience",
      "Scalable web applications",
      "Performance optimization",
      "Accessibility advocacy",
      "Real-time systems",
      "Engineering leadership",
    ],
  },
};

/* ─── Overlay Component ─── */
interface ModelOverlayProps {
  data: OverlayData | null;
  onClose: () => void;
}

export default function ModelOverlay({ data, onClose }: ModelOverlayProps) {
  const [visible, setVisible] = useState(false);
  const [typedLines, setTypedLines] = useState<string[]>([]);

  useEffect(() => {
    if (data) {
      setVisible(true);
      setTypedLines([]);
    } else {
      setVisible(false);
    }
  }, [data]);

  // Typewriter effect for code/terminal
  useEffect(() => {
    if (!data || !visible) return;
    if (data.type === "status") {
      setTypedLines(data.content);
      return;
    }

    let lineIndex = 0;
    const interval = setInterval(() => {
      if (lineIndex < data.content.length) {
        setTypedLines((prev) => [...prev, data.content[lineIndex]]);
        lineIndex++;
      } else {
        clearInterval(interval);
      }
    }, data.type === "terminal" ? 80 : 50);

    return () => clearInterval(interval);
  }, [data, visible]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!data) return null;

  const accent = data.accentColor || "#00e5ff";

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9990,
          background: "rgba(0, 0, 0, 0.6)",
          backdropFilter: "blur(4px)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.3s ease",
          cursor: "pointer",
        }}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-label={data.title}
        aria-modal="true"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: visible
            ? "translate(-50%, -50%) scale(1)"
            : "translate(-50%, -50%) scale(0.95)",
          zIndex: 9991,
          width: "min(680px, 90vw)",
          maxHeight: "80vh",
          background: "#0d0d10",
          border: `1px solid ${accent}22`,
          borderRadius: "2px",
          overflow: "hidden",
          opacity: visible ? 1 : 0,
          transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.75rem 1rem",
            borderBottom: `1px solid ${accent}15`,
            background: "#111114",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {/* Traffic lights */}
            <div style={{ display: "flex", gap: "0.35rem" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff5f56" }} />
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ffbd2e" }} />
              <div
                onClick={onClose}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClose(); }}
                aria-label="Close overlay"
                style={{ width: 8, height: 8, borderRadius: "50%", background: "#27c93f", cursor: "pointer" }}
              />
            </div>
            <div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.15em",
                  color: accent,
                  textTransform: "uppercase",
                }}
              >
                {data.title}
              </div>
              {data.subtitle && (
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.55rem",
                    color: "var(--text-muted)",
                    marginTop: "0.1rem",
                  }}
                >
                  {data.subtitle}
                </div>
              )}
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              letterSpacing: "0.1em",
              cursor: "pointer",
              padding: "0.3rem 0.5rem",
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.color = accent; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.color = "var(--text-muted)"; }}
          >
            [ESC]
          </button>
        </div>

        {/* Content */}
        <div
          style={{
            padding: "1.25rem 1.5rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.7rem",
            lineHeight: 1.8,
            maxHeight: "calc(80vh - 60px)",
            overflowY: "auto",
          }}
        >
          {data.type === "code" && typedLines.map((line, i) => (
            <div key={i} style={{ display: "flex", gap: "1rem" }}>
              <span
                style={{
                  color: "var(--text-muted)",
                  minWidth: "2rem",
                  textAlign: "right",
                  userSelect: "none",
                  opacity: 0.4,
                }}
              >
                {i + 1}
              </span>
              <span style={{ color: "var(--text-secondary)" }}>
                {highlightCode(line, accent)}
              </span>
            </div>
          ))}

          {data.type === "terminal" && typedLines.map((line, i) => (
            <div key={i} style={{ color: line.startsWith("$") ? "var(--text-primary)" : "var(--text-muted)" }}>
              {line}
            </div>
          ))}

          {data.type === "status" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {typedLines.map((line, i) => {
                const [name, status] = line.split(/\s{2,}/);
                const isOnline = status === "ONLINE";
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0.3rem 0",
                      borderBottom: "1px solid var(--glass-border)",
                      opacity: visible ? 1 : 0,
                      transform: visible ? "translateX(0)" : "translateX(-10px)",
                      transition: `all 0.3s ease ${i * 50}ms`,
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>{name}</span>
                    <span style={{ color: isOnline ? "var(--accent-green)" : "var(--accent-red)" }}>
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {data.type === "layer" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {typedLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.4rem 0",
                    borderBottom: "1px solid var(--glass-border)",
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateX(0)" : "translateX(-10px)",
                    transition: `all 0.3s ease ${100 + i * 80}ms`,
                  }}
                >
                  <span style={{ color: accent, fontSize: "0.5rem" }}>▸</span>
                  <span style={{ color: "var(--text-secondary)" }}>{line}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ─── Helper: simple syntax highlighting ─── */
function highlightCode(line: string, accent: string) {
  if (!line) return <span>&nbsp;</span>;

  // Keywords
  const keywords = /\b(import|from|export|default|function|return|const|let|var|if|else|new|class|interface|type)\b/g;
  // Strings
  const strings = /(["'`])(.*?)\1/g;
  // Comments
  const comments = /(\/\/.*$)/g;

  let result = line;

  // Apply basic highlighting via spans
  const parts: React.ReactNode[] = [];
  let remaining = result;
  let key = 0;

  // Check for comment
  const commentMatch = remaining.match(comments);
  if (commentMatch) {
    const idx = remaining.indexOf(commentMatch[0]);
    if (idx > 0) parts.push(<span key={key++}>{remaining.slice(0, idx)}</span>);
    parts.push(
      <span key={key++} style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
        {commentMatch[0]}
      </span>
    );
    remaining = "";
  }

  if (remaining) {
    // Highlight keywords
    const keywordMatches = remaining.matchAll(new RegExp(keywords.source, "g"));
    let lastIdx = 0;
    for (const match of keywordMatches) {
      if (match.index! > lastIdx) {
        parts.push(<span key={key++}>{remaining.slice(lastIdx, match.index)}</span>);
      }
      parts.push(
        <span key={key++} style={{ color: accent }}>
          {match[0]}
        </span>
      );
      lastIdx = match.index! + match[0].length;
    }
    if (lastIdx < remaining.length) {
      parts.push(<span key={key++}>{remaining.slice(lastIdx)}</span>);
    }
  }

  return parts.length > 0 ? parts : line;
}

/* ─── Public lookup functions ─── */
export function getCodeSnippet(key: string): OverlayData | undefined {
  return CODE_SNIPPETS[key];
}

export function getLayerInfo(key: string): OverlayData | undefined {
  return LAYER_INFO[key];
}
