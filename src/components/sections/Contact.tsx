"use client";

import { useRef, useState, useEffect } from "react";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [formState, setFormState] = useState<"idle" | "sending" | "sent">("idle");
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState("sending");
    setTimeout(() => setFormState("sent"), 1500);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="section-wrapper"
      style={{
        minHeight: "100vh",
        position: "relative",
        zIndex: 10,
        padding: "clamp(4rem, 8vw, 8rem) clamp(2rem, 5vw, 6rem)",
      }}
      aria-label="Contact"
    >
      <div
        style={{
          width: "100%",
          maxWidth: "700px",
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
          ◆ 09 — CONTACT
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
          COMMUNICATION CHANNEL
        </h2>

        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "3rem",
            maxWidth: "400px",
            lineHeight: 1.7,
            opacity: inView ? 1 : 0,
            transition: "opacity 0.6s ease 0.2s",
          }}
        >
          Ready to build something exceptional? Open a communication channel.
        </p>

        {/* Terminal-style form */}
        <div
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? "translateY(0)" : "translateY(30px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s",
          }}
        >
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
                communication — terminal
              </span>
            </div>

            <div className="terminal-body" style={{ padding: "2rem" }}>
              {formState === "sent" ? (
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.2em",
                      color: "var(--accent-green)",
                      textTransform: "uppercase",
                      marginBottom: "1rem",
                    }}
                  >
                    TRANSMISSION COMPLETE
                  </div>
                  <div
                    style={{
                      fontSize: "1rem",
                      color: "var(--text-primary)",
                      fontWeight: 300,
                      marginBottom: "0.5rem",
                    }}
                  >
                    THANK YOU.
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    I&apos;ll get back to you soon.
                  </div>
                  <div
                    style={{
                      marginTop: "2rem",
                      width: "40px",
                      height: "1px",
                      background: "var(--accent-green)",
                      margin: "2rem auto 0",
                      opacity: 0.5,
                    }}
                  />
                </div>
              ) : formState === "sending" ? (
                <div style={{ textAlign: "center", padding: "2rem 0" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.2em",
                      color: "var(--accent-amber)",
                      textTransform: "uppercase",
                    }}
                  >
                    TRANSMITTING...
                  </div>
                  <div
                    style={{
                      marginTop: "1rem",
                      width: "100%",
                      height: "1px",
                      background: "var(--metal-mid)",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        height: "100%",
                        background: "var(--accent-amber)",
                        width: "100%",
                        animation: "data-flow 1.5s ease-in-out infinite",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      letterSpacing: "0.2em",
                      color: "var(--accent-cyan)",
                      textTransform: "uppercase",
                      marginBottom: "1.5rem",
                    }}
                  >
                    READY TO BUILD SOMETHING?
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    <div>
                      <label
                        htmlFor="contact-name"
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.55rem",
                          letterSpacing: "0.2em",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          marginBottom: "0.5rem",
                        }}
                      >
                        NAME
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        className="contact-input"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, name: e.target.value }))
                        }
                        required
                        autoComplete="name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.55rem",
                          letterSpacing: "0.2em",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          marginBottom: "0.5rem",
                        }}
                      >
                        EMAIL
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        className="contact-input"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, email: e.target.value }))
                        }
                        required
                        autoComplete="email"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.55rem",
                          letterSpacing: "0.2em",
                          color: "var(--text-muted)",
                          textTransform: "uppercase",
                          marginBottom: "0.5rem",
                        }}
                      >
                        MESSAGE
                      </label>
                      <textarea
                        id="contact-message"
                        className="contact-input"
                        placeholder="What do you want to build?"
                        rows={4}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, message: e.target.value }))
                        }
                        required
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    <button type="submit" className="btn-primary" style={{ alignSelf: "flex-start" }}>
                      <span>START CONNECTION</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
