"use client";

import { useRef, useMemo, useCallback, useState } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getCodeSnippet } from "@/components/ui/ModelOverlay";
import { emitCursorEvent } from "@/hooks/useCursorContext";

interface WorkstationModelProps {
  scrollProgress?: number;
  onOverlay?: (data: import("@/components/ui/ModelOverlay").OverlayData) => void;
}

/* ─── Hover state manager ─── */
interface HoverState {
  screen: boolean;
  secScreen: boolean;
  statusScreen: boolean;
  keyboard: boolean;
  mouse: boolean;
  headphones: boolean;
  coffeeCup: boolean;
  phone: boolean;
  lamp: boolean;
}

const INITIAL_HOVER: HoverState = {
  screen: false,
  secScreen: false,
  statusScreen: false,
  keyboard: false,
  mouse: false,
  headphones: false,
  coffeeCup: false,
  phone: false,
  lamp: false,
};

/* ─── Helper: find group by name in scene ─── */
function findGroup(scene: THREE.Object3D, name: string): THREE.Group | null {
  let found: THREE.Group | null = null;
  scene.traverse((child) => {
    if (child instanceof THREE.Group && child.name === name) {
      found = child;
    }
  });
  return found;
}

export default function WorkstationModel({ scrollProgress = 0, onOverlay }: WorkstationModelProps) {
  const { scene } = useGLTF("/models/workstation.glb");
  const groupRef = useRef<THREE.Group>(null);
  const [hover, setHover] = useState<HoverState>(INITIAL_HOVER);

  // Smooth interpolation targets
  const smoothRef = useRef({
    screenScale: 1,
    secScreenScale: 1,
    keyboardY: 0,
    mouseGlow: 0,
    headphoneTilt: 0,
    coffeeWobble: 0,
    phoneGlow: 0,
    lampIntensity: 0,
  });

  // Clone scene
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  // Cache interactive groups
  const groups = useMemo(() => ({
    mainMonitor: findGroup(clonedScene, "MainMonitor"),
    secMonitor: findGroup(clonedScene, "SecondaryMonitor"),
    statusScreen: findGroup(clonedScene, "StatusScreen"),
    keyboard: findGroup(clonedScene, "Keyboard"),
    mouse: findGroup(clonedScene, "Mouse"),
    headphones: findGroup(clonedScene, "Headphones"),
    coffeeCup: findGroup(clonedScene, "CoffeeCup"),
    phone: findGroup(clonedScene, "Phone"),
    lamp: findGroup(clonedScene, "DeskLamp"),
  }), [clonedScene]);

  // Attach pointer events to groups
  useMemo(() => {
    const attachEvents = (obj: THREE.Object3D | null, key: keyof HoverState) => {
      if (!obj) return;
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData.interactive = true;
          child.userData.hoverKey = key;
        }
      });
    };
    attachEvents(groups.mainMonitor, "screen");
    attachEvents(groups.secMonitor, "secScreen");
    attachEvents(groups.statusScreen, "statusScreen");
    attachEvents(groups.keyboard, "keyboard");
    attachEvents(groups.mouse, "mouse");
    attachEvents(groups.headphones, "headphones");
    attachEvents(groups.coffeeCup, "coffeeCup");
    attachEvents(groups.phone, "phone");
    attachEvents(groups.lamp, "lamp");
  }, [groups]);

  // Click-to-overlay mapping
  const clickMap: Record<string, string> = {
    screen: "mainMonitor",
    secScreen: "secMonitor",
    statusScreen: "statusScreen",
  };

  // Cursor label mapping
  const cursorLabels: Record<string, string> = {
    screen: "VIEW",
    secScreen: "VIEW",
    statusScreen: "VIEW",
    keyboard: "TYPE",
    mouse: "EXPLORE",
    headphones: "EXPLORE",
    coffeeCup: "EXPLORE",
    phone: "VIEW",
    lamp: "EXPLORE",
  };

  // Pointer handlers
  const onPointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const key = e.object?.userData?.hoverKey as keyof HoverState | undefined;
    if (key) {
      setHover((prev) => ({ ...prev, [key]: true }));
      emitCursorEvent({ type: "hover", isHovering: true, label: cursorLabels[key] || "" });
    }
  }, []);

  const onPointerOut = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const key = e.object?.userData?.hoverKey as keyof HoverState | undefined;
    if (key) {
      setHover((prev) => ({ ...prev, [key]: false }));
      emitCursorEvent({ type: "hover", isHovering: false, label: "" });
    }
  }, []);

  const onClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const key = e.object?.userData?.hoverKey as string | undefined;
    if (key && clickMap[key] && onOverlay) {
      const snippet = getCodeSnippet(clickMap[key]);
      if (snippet) onOverlay(snippet);
    }
  }, [onOverlay]);

  // Animation loop
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = smoothRef.current;
    const lerp = 0.08;

    // ── Main monitor hover: scale up slightly ──
    const targetScreenScale = hover.screen ? 1.03 : 1;
    s.screenScale = THREE.MathUtils.lerp(s.screenScale, targetScreenScale, lerp);
    if (groups.mainMonitor) {
      groups.mainMonitor.scale.setScalar(s.screenScale);
    }

    // ── Secondary monitor hover ──
    const targetSecScale = hover.secScreen ? 1.05 : 1;
    s.secScreenScale = THREE.MathUtils.lerp(s.secScreenScale, targetSecScale, lerp);
    if (groups.secMonitor) {
      groups.secMonitor.scale.setScalar(s.secScreenScale);
    }

    // ── Keyboard hover: keys press down ──
    const targetKeyY = hover.keyboard ? -0.003 : 0;
    s.keyboardY = THREE.MathUtils.lerp(s.keyboardY, targetKeyY, lerp);
    if (groups.keyboard) {
      groups.keyboard.traverse((child) => {
        if (child instanceof THREE.Mesh && child.name.startsWith("Key_")) {
          child.position.y = 0.01 + s.keyboardY + Math.sin(t * 0.3 + child.position.x * 20) * 0.0005;
        }
      });
    }

    // ── Mouse hover: glow ──
    const targetMouseGlow = hover.mouse ? 1 : 0;
    s.mouseGlow = THREE.MathUtils.lerp(s.mouseGlow, targetMouseGlow, lerp);
    if (groups.mouse) {
      groups.mouse.traverse((child) => {
        if (child instanceof THREE.Mesh && child.name === "DPILED") {
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 0.6 + 0.3 * Math.sin(t * 1.2) + s.mouseGlow * 1.5;
        }
      });
    }

    // ── Headphones hover: tilt ──
    const targetTilt = hover.headphones ? 0.15 : 0;
    s.headphoneTilt = THREE.MathUtils.lerp(s.headphoneTilt, targetTilt, lerp);
    if (groups.headphones) {
      groups.headphones.rotation.z = 0.1 + s.headphoneTilt;
    }

    // ── Coffee cup hover: wobble ──
    const targetWobble = hover.coffeeCup ? 1 : 0;
    s.coffeeWobble = THREE.MathUtils.lerp(s.coffeeWobble, targetWobble, lerp);
    if (groups.coffeeCup) {
      groups.coffeeCup.rotation.z = Math.sin(t * 3) * 0.05 * s.coffeeWobble;
      groups.coffeeCup.rotation.x = Math.cos(t * 2.5) * 0.03 * s.coffeeWobble;
    }

    // ── Phone hover: glow ──
    const targetPhoneGlow = hover.phone ? 1 : 0;
    s.phoneGlow = THREE.MathUtils.lerp(s.phoneGlow, targetPhoneGlow, lerp);
    if (groups.phone) {
      groups.phone.traverse((child) => {
        if (child instanceof THREE.Mesh && child.name === "Screen") {
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 0.03 + s.phoneGlow * 0.15;
        }
      });
    }

    // ── Lamp hover: brighter ──
    const targetLampIntensity = hover.lamp ? 0.4 : 0;
    s.lampIntensity = THREE.MathUtils.lerp(s.lampIntensity, targetLampIntensity, lerp);
    if (groups.lamp) {
      groups.lamp.traverse((child) => {
        if (child instanceof THREE.Mesh && child.name === "Bulb") {
          const m = child.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 1.0 + 0.2 * Math.sin(t * 0.4) + s.lampIntensity * 2;
        }
      });
    }

    // ── Ambient animations (always running) ──
    clonedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (!(child.material instanceof THREE.MeshStandardMaterial)) return;
      const m = child.material as THREE.MeshStandardMaterial;

      if (child.name === "ScreenGlow" || child.name === "SecScreen") {
        m.emissiveIntensity = 0.04 + 0.03 * Math.sin(t * 0.4);
      }
      if (child.name === "StatusGlow") {
        m.emissiveIntensity = 0.04 + 0.02 * Math.sin(t * 0.5);
      }
      if (child.name.startsWith("LED_") && !child.name.startsWith("LEDStrip")) {
        const idx = parseInt(child.name.split("_")[1]) || 0;
        m.emissiveIntensity = 0.3 + 0.4 * Math.sin(t * 0.8 + idx * 0.3);
      }
      if (child.name === "StatusLED") {
        m.emissiveIntensity = 1.2 + 0.5 * Math.sin(t * 2);
      }
      if (child.name === "LED" && child.parent?.name === "USBHub") {
        m.emissiveIntensity = 0.8 + 0.4 * Math.sin(t * 1.5);
      }
      if (child.name === "SpacebarLED") {
        m.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 0.6);
      }
    });
  });

  return (
    <group
      ref={groupRef}
      position={[3, -1.5, -2]}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload("/models/workstation.glb");
