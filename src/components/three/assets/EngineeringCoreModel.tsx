"use client";

import { useRef, useMemo, useCallback, useState, useEffect } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getLayerInfo } from "@/components/ui/ModelOverlay";
import { emitCursorEvent } from "@/hooks/useCursorContext";

interface EngineeringCoreModelProps {
  scrollProgress: number;
  onOverlay?: (data: import("@/components/ui/ModelOverlay").OverlayData) => void;
}

/* ─── Hover state ─── */
interface HoverState {
  core: boolean;
  layers: boolean;
  nodes: boolean;
  energy: boolean;
}

const INITIAL_HOVER: HoverState = {
  core: false,
  layers: false,
  nodes: false,
  energy: false,
};

/* ─── Drag state ─── */
interface DragState {
  isDragging: boolean;
  leftDuringDrag: boolean;
  lastX: number;
  lastY: number;
  velocityX: number;
  velocityY: number;
}

export default function EngineeringCoreModel({ scrollProgress, onOverlay }: EngineeringCoreModelProps) {
  const { scene } = useGLTF("/models/engineering-core.glb");
  const groupRef = useRef<THREE.Group>(null);
  const [hover, setHover] = useState<HoverState>(INITIAL_HOVER);

  // Drag state — mutable ref for rAF performance
  const dragRef = useRef<DragState>({
    isDragging: false,
    leftDuringDrag: false,
    lastX: 0,
    lastY: 0,
    velocityX: 0,
    velocityY: 0,
  });

  // Accumulated rotation from dragging
  const dragRotationRef = useRef({ x: 0, y: 0 });

  // Smooth interpolation
  const smoothRef = useRef({
    corePulse: 1,
    layerSpin: 1,
    nodeGlow: 1,
    energyExpand: 1,
  });

  // Clone scene
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = false;
        child.receiveShadow = false;
      }
    });
    return clone;
  }, [scene]);

  // Cache layer groups
  const layerGroups = useMemo(() => {
    const groups: THREE.Group[] = [];
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Group && child.name.startsWith("Layer_")) {
        groups.push(child);
      }
    });
    return groups;
  }, [clonedScene]);

  // Cache inner core
  const innerCore = useMemo<THREE.Group | null>(() => {
    let core: THREE.Group | null = null;
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Group && child.name === "InnerCore") {
        core = child;
      }
    });
    return core;
  }, [clonedScene]);

  // Cache energy ring
  const energyRing = useMemo<THREE.Mesh | null>(() => {
    let ring: THREE.Mesh | null = null;
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.name === "EnergyRing") {
        ring = child;
      }
    });
    return ring;
  }, [clonedScene]);

  // Tag meshes with hover regions + click layer names
  useMemo(() => {
    if (innerCore) {
      innerCore.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData.hoverRegion = "core";
          child.userData.clickLayer = "InnerCore";
        }
      });
    }

    layerGroups.forEach((group) => {
      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.name.startsWith("Node_") || child.name.startsWith("NodeGlow_")) {
            child.userData.hoverRegion = "nodes";
          } else {
            child.userData.hoverRegion = "layers";
          }
          child.userData.clickLayer = group.name;
        }
      });
    });

    if (energyRing) {
      energyRing.userData.hoverRegion = "energy";
      energyRing.userData.clickLayer = "InnerCore";
    }
  }, [innerCore, layerGroups, energyRing]);

  /* ─── Window-level drag handlers ─── */
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.isDragging) return;

      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;

      // Convert pixel delta to rotation (sensitivity)
      const sensitivity = 0.008;
      dragRotationRef.current.y += dx * sensitivity;
      dragRotationRef.current.x += dy * sensitivity;

      // Clamp vertical rotation
      dragRotationRef.current.x = THREE.MathUtils.clamp(
        dragRotationRef.current.x,
        -Math.PI / 4,
        Math.PI / 4
      );

      // Track velocity for inertia
      d.velocityX = dx * sensitivity;
      d.velocityY = dy * sensitivity;

      d.lastX = e.clientX;
      d.lastY = e.clientY;
    };

    const onPointerUp = () => {
      const d = dragRef.current;
      d.isDragging = false;
      // Only show GRAB if pointer is still over the core
      if (!d.leftDuringDrag) {
        emitCursorEvent({ type: "hover", isHovering: true, label: "GRAB" });
        emitCursorEvent({ type: "mode", mode: "grab" });
      } else {
        emitCursorEvent({ type: "hover", isHovering: false, label: "" });
        emitCursorEvent({ type: "mode", mode: "default" });
        d.leftDuringDrag = false;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  // Cursor labels for each region
  const cursorLabels: Record<string, string> = {
    core: "EXPLORE",
    layers: "ROTATE",
    nodes: "INSPECT",
    energy: "VIEW",
  };

  /* ─── R3F pointer handlers ─── */
  const onPointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const region = e.object?.userData?.hoverRegion as keyof HoverState | undefined;
    if (region) {
      setHover((prev) => ({ ...prev, [region]: true }));
      emitCursorEvent({ type: "hover", isHovering: true, label: cursorLabels[region] || "" });
      emitCursorEvent({ type: "mode", mode: "grab" });
    }
  }, []);

  const onPointerOut = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const region = e.object?.userData?.hoverRegion as keyof HoverState | undefined;
    if (region) {
      setHover((prev) => ({ ...prev, [region]: false }));
      // If dragging, mark that we left the core (cursor label stays DRAG)
      if (dragRef.current.isDragging) {
        dragRef.current.leftDuringDrag = true;
        // Don't reset cursor — it stays in DRAG state
      } else {
        emitCursorEvent({ type: "hover", isHovering: false, label: "" });
        emitCursorEvent({ type: "mode", mode: "default" });
      }
    }
  }, []);

  const onPointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const d = dragRef.current;
    d.isDragging = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.velocityX = 0;
    d.velocityY = 0;
    emitCursorEvent({ type: "hover", isHovering: true, label: "DRAG" });
    emitCursorEvent({ type: "mode", mode: "grabbing" });
  }, []);

  const onClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Only trigger click if not a drag (minimal movement)
    const d = dragRef.current;
    if (Math.abs(d.velocityX) > 0.001 || Math.abs(d.velocityY) > 0.001) return;

    const layerName = e.object?.userData?.clickLayer as string | undefined;
    if (layerName && onOverlay) {
      const info = getLayerInfo(layerName);
      if (info) onOverlay(info);
    }
  }, [onOverlay]);

  /* ─── Animation loop ─── */
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = smoothRef.current;
    const d = dragRef.current;
    const lerp = 0.06;

    // ── Drag rotation with inertia ──
    if (!d.isDragging) {
      // Apply inertia (exponential decay)
      const inertiaFactor = 0.94;
      d.velocityX *= inertiaFactor;
      d.velocityY *= inertiaFactor;

      dragRotationRef.current.y += d.velocityX;
      dragRotationRef.current.x += d.velocityY;

      // Clamp vertical
      dragRotationRef.current.x = THREE.MathUtils.clamp(
        dragRotationRef.current.x,
        -Math.PI / 4,
        Math.PI / 4
      );

      // Slowly return vertical to center
      dragRotationRef.current.x *= 0.995;
    }

    // ── Whole group rotation ──
    const spinMult = hover.core ? 0.3 : 1;
    s.layerSpin = THREE.MathUtils.lerp(s.layerSpin, spinMult, lerp);

    if (groupRef.current) {
      // Combine auto-rotation + drag rotation
      // During drag, pause auto-rotation so user has full control
      const dragFactor = d.isDragging ? 0 : 1;
      const autoY = t * 0.06 * s.layerSpin * dragFactor;
      const autoX = Math.sin(t * 0.04) * 0.08 * dragFactor;

      groupRef.current.rotation.y = autoY + dragRotationRef.current.y;
      groupRef.current.rotation.x = autoX + dragRotationRef.current.x;
    }

    // ── Scroll-driven layer separation (amplified on hover) ──
    const hoverSep = hover.layers ? 0.8 : 0;
    layerGroups.forEach((layerGroup, i) => {
      const separation = scrollProgress * 2.5 + hoverSep;
      const targetY = (i - 3.5) * separation * 0.6;
      layerGroup.position.y = THREE.MathUtils.lerp(
        layerGroup.position.y,
        targetY,
        0.04
      );

      // Hover: spin layers faster (only when not dragging)
      if (!d.isDragging) {
        const spinSpeed = hover.layers ? 0.02 : 0;
        layerGroup.rotation.y += spinSpeed * (i % 2 === 0 ? 1 : -1);
      }
    });

    // ── Inner core animations ──
    const corePulseTarget = hover.core ? 1.3 : 1;
    s.corePulse = THREE.MathUtils.lerp(s.corePulse, corePulseTarget, lerp);

    if (innerCore) {
      innerCore.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;

        if (child.name === "Icosahedron") {
          // Counter-rotate icosahedron when dragging for visual interest
          const dragCounterRot = d.isDragging ? dragRotationRef.current.y * 0.5 : 0;
          child.rotation.x = t * 0.15 * s.corePulse + dragRotationRef.current.x * 0.3;
          child.rotation.z = t * 0.1 * s.corePulse + dragCounterRot;
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 0.35 * s.corePulse;
        }

        if (child.name === "GlowSphere") {
          const baseScale = 1 + Math.sin(t * 0.6) * 0.05;
          child.scale.setScalar(baseScale * s.corePulse);
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 0.7 * s.corePulse;
          m.opacity = 0.12 * s.corePulse;
        }

        if (child.name === "BrightPoint") {
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 2 * s.corePulse;
          m.opacity = 0.6 * s.corePulse;
        }
      });
    }

    // ── Energy ring hover: expand ──
    const energyTarget = hover.energy ? 1.15 : 1;
    s.energyExpand = THREE.MathUtils.lerp(s.energyExpand, energyTarget, lerp);

    if (energyRing) {
      const baseScale = 1 + Math.sin(t * 0.3) * 0.08;
      energyRing.scale.setScalar(baseScale * s.energyExpand);
      const m = energyRing.material as THREE.MeshStandardMaterial;
      m.opacity = (0.08 + 0.06 * Math.sin(t * 0.5)) * (hover.energy ? 2 : 1);
    }

    // ── Node emissive (boosted on hover) ──
    const nodeGlowTarget = hover.nodes ? 2 : 1;
    s.nodeGlow = THREE.MathUtils.lerp(s.nodeGlow, nodeGlowTarget, lerp);

    clonedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!(child.material instanceof THREE.MeshStandardMaterial)) return;
      const m = child.material as THREE.MeshStandardMaterial;

      if (child.name.startsWith("NodeGlow_")) {
        const idx = parseInt(child.name.split("_")[1] || "0");
        m.emissiveIntensity = (0.2 + 0.15 * Math.sin(t * 0.8 + idx * 0.5)) * s.nodeGlow;
        const targetGlowScale = hover.nodes ? 1.8 : 1;
        const currentScale = child.scale.x;
        const newScale = THREE.MathUtils.lerp(currentScale, targetGlowScale, lerp);
        child.scale.setScalar(newScale);
      }

      if (child.name.startsWith("Node_") && !child.name.startsWith("NodeGlow")) {
        m.emissiveIntensity = (1.0 + 0.3 * Math.sin(t * 0.6)) * s.nodeGlow;
      }

      if (child.name.startsWith("Endpoint_")) {
        const idx = parseInt(child.name.split("_")[1] || "0");
        m.emissiveIntensity = 0.6 + 0.3 * Math.sin(t * 0.5 + idx * 0.4);
      }

      if (child.name.startsWith("Fragment_")) {
        const idx = parseInt(child.name.split("_")[1] || "0");
        child.position.y += Math.sin(t * 0.4 + idx * 1.2) * 0.0003;
      }
    });
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0.3, 0]}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload("/models/engineering-core.glb");
