"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface CursorState {
  x: number;
  y: number;
  isHovering: boolean;
  label: string;
}

export function useCursor() {
  const [cursor, setCursor] = useState<CursorState>({
    x: 0,
    y: 0,
    isHovering: false,
    label: "",
  });

  const rafRef = useRef<number>(0);
  const posRef = useRef({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    posRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  useEffect(() => {
    const animate = () => {
      setCursor((prev) => ({
        ...prev,
        x: posRef.current.x,
        y: posRef.current.y,
      }));
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [handleMouseMove]);

  const setHovering = useCallback((isHovering: boolean, label = "") => {
    setCursor((prev) => ({ ...prev, isHovering, label }));
  }, []);

  return { ...cursor, setHovering };
}
