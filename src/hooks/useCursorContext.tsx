"use client";

import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import type { ReactNode } from "react";

/* ─── Types ─── */
interface CursorContextValue {
  /** Current cursor position */
  x: number;
  y: number;
  /** Whether hovering an interactive 3D object */
  isHovering: boolean;
  /** Label to display inside cursor ring (e.g. "EXPLORE", "VIEW") */
  label: string;
  /** Set hover state + label from 3D model hover events */
  setHover: (isHovering: boolean, label?: string) => void;
  /** Update position from mouse move */
  setPosition: (x: number, y: number) => void;
  /** Current cursor mode for CSS class */
  mode: "default" | "hover" | "grab" | "grabbing";
  setMode: (mode: "default" | "hover" | "grab" | "grabbing") => void;
}

const CursorContext = createContext<CursorContextValue | null>(null);

/* ─── Provider ─── */
export function CursorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    x: 0,
    y: 0,
    isHovering: false,
    label: "",
    mode: "default" as CursorContextValue["mode"],
  });

  // Use ref for rAF performance
  const posRef = useRef({ x: 0, y: 0 });

  const setPosition = useCallback((x: number, y: number) => {
    posRef.current = { x, y };
    setState((prev) => ({ ...prev, x, y }));
  }, []);

  const setHover = useCallback((isHovering: boolean, label = "") => {
    setState((prev) => ({ ...prev, isHovering, label }));
  }, []);

  const setMode = useCallback((mode: CursorContextValue["mode"]) => {
    setState((prev) => ({ ...prev, mode }));
  }, []);

  // Track mouse position globally
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      setState((prev) => ({ ...prev, x: e.clientX, y: e.clientY }));
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  return (
    <CursorContext.Provider
      value={{ ...state, setPosition, setHover, setMode }}
    >
      {children}
    </CursorContext.Provider>
  );
}

/* ─── Hook for DOM components (cursor, page) ─── */
export function useCursorContext() {
  const ctx = useContext(CursorContext);
  if (!ctx) throw new Error("useCursorContext must be used within CursorProvider");
  return ctx;
}

/* ─── Hook for R3F components (3D models inside Canvas) ─── */
// R3F components can't use regular React context easily,
// so we use a global event bus pattern instead.
type CursorEvent = { type: "hover"; isHovering: boolean; label: string }
  | { type: "mode"; mode: CursorContextValue["mode"] };

type CursorEventListener = (event: CursorEvent) => void;

const listeners = new Set<CursorEventListener>();

export function emitCursorEvent(event: CursorEvent) {
  listeners.forEach((fn) => fn(event));
}

export function onCursorEvent(fn: CursorEventListener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
