"use client";

import { useState, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import LoadingScreen from "@/components/ui/LoadingScreen";
import CustomCursor from "@/components/navigation/CustomCursor";
import HUD from "@/components/navigation/HUD";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import TechStack from "@/components/sections/TechStack";
import Performance from "@/components/sections/Performance";
import Accessibility from "@/components/sections/Accessibility";
import EngineeringLab from "@/components/sections/EngineeringLab";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import { useScrollSystem } from "@/components/three/CameraRig";
import { portfolioData } from "@/data/portfolio";
import { CursorProvider } from "@/hooks/useCursorContext";

const World = dynamic(() => import("@/components/three/World"), { ssr: false });

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  const handleLoadComplete = useCallback(() => {
    setLoading(false);
  }, []);

  const { scrollToSection } = useScrollSystem({
    onProgress: setScrollProgress,
    onSectionChange: setActiveSection,
    sectionCount: portfolioData.sections.length,
  });

  // Background gradient based on scroll
  const bgStyle = {
    background: `radial-gradient(ellipse at ${30 + scrollProgress * 40}% ${20 + scrollProgress * 60}%, rgba(0, 229, 255, ${0.02 + scrollProgress * 0.01}) 0%, transparent 60%)`,
    transition: "background 0.5s ease",
  };

  return (
    <CursorProvider>
      {/* Loading Screen */}
      {loading && <LoadingScreen onComplete={handleLoadComplete} />}

      {/* Custom Cursor */}
      <CustomCursor />

      {/* HUD Navigation */}
      {!loading && (
        <HUD activeSection={activeSection} onNavigate={scrollToSection} />
      )}

      {/* 3D World (background) */}
      {!loading && (
        <Suspense fallback={null}>
          <World scrollProgress={scrollProgress} />
        </Suspense>
      )}

      {/* Scanline overlay */}
      <div className="scanline-overlay" />

      {/* Content */}
      <main style={{ position: "relative", zIndex: 5, ...bgStyle }}>
        <Hero />

        <div style={{ position: "relative", zIndex: 10 }}>
          {/* Dark overlay for readability over 3D */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, var(--bg-primary) 0%, rgba(10, 10, 12, 0.95) 5%, rgba(10, 10, 12, 0.92) 50%, rgba(10, 10, 12, 0.95) 95%, var(--bg-primary) 100%)",
              pointerEvents: "none",
            }}
          />

          <About />
          <Experience />
          <Projects />
          <TechStack />
          <Performance />
          <Accessibility />
          <EngineeringLab />
          <Contact />
          <Footer />
        </div>
      </main>
    </CursorProvider>
  );
}
