"use client";

import { useEffect, useRef, useCallback } from "react";
import Lenis from "lenis";

interface ScrollSystemOptions {
  onProgress: (progress: number) => void;
  onSectionChange: (index: number) => void;
  sectionCount: number;
}

export function useScrollSystem({
  onProgress,
  onSectionChange,
  sectionCount,
}: ScrollSystemOptions) {
  const lenisRef = useRef<Lenis | null>(null);
  const sectionsRef = useRef<HTMLElement[]>([]);

  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollTop / docHeight : 0;
    onProgress(Math.min(Math.max(progress, 0), 1));

    // Determine active section
    const sectionHeight = docHeight / sectionCount;
    const activeIndex = Math.min(
      Math.floor(scrollTop / sectionHeight),
      sectionCount - 1
    );
    onSectionChange(activeIndex);
  }, [onProgress, onSectionChange, sectionCount]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReduced) {
      try {
        lenisRef.current = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          touchMultiplier: 2,
        });

        const raf = (time: number) => {
          lenisRef.current?.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      } catch {
        // Lenis not available
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      lenisRef.current?.destroy();
    };
  }, [handleScroll]);

  const scrollToSection = useCallback((index: number) => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const sectionHeight = docHeight / sectionCount;
    const targetScroll = sectionHeight * index;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetScroll, { duration: 1.5 });
    } else {
      window.scrollTo({
        top: targetScroll,
        behavior: "smooth",
      });
    }
  }, [sectionCount]);

  return { scrollToSection };
}
