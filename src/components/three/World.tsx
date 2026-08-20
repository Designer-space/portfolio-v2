"use client";

import { useRef, useMemo, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

import EngineeringCoreModel from "./assets/EngineeringCoreModel";
import WorkstationModel from "./assets/WorkstationModel";
import PostProcessing from "./PostProcessing";
import ModelOverlay, { type OverlayData } from "@/components/ui/ModelOverlay";
import { CursorProvider, useCursorContext, onCursorEvent, emitCursorEvent } from "@/hooks/useCursorContext";
import { useEffect } from "react";

// Procedural fallbacks (kept for reference / runtime fallback)
// import EngineeringCoreAsset from "./assets/EngineeringCoreAsset";
// import WorkstationAsset from "./assets/WorkstationAsset";

/* ──────────────────────── Server Rack ──────────────────────── */
function ServerRack() {
  const ledsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ledsRef.current) {
      ledsRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material && "emissiveIntensity" in mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity =
            0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 1.5 + i * 0.7);
        }
      });
    }
  });

  return (
    <group position={[-3.5, -0.5, -1]}>
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={i} position={[0, i * 0.35, 0]}>
          {/* Server unit body */}
          <mesh>
            <boxGeometry args={[0.8, 0.28, 0.6]} />
            <meshStandardMaterial color="#111114" roughness={0.85} metalness={0.15} />
          </mesh>
          {/* Front panel */}
          <mesh position={[0, 0, 0.305]}>
            <planeGeometry args={[0.78, 0.26]} />
            <meshStandardMaterial color="#0d0d12" roughness={0.9} />
          </mesh>
          {/* Ventilation grille */}
          {Array.from({ length: 8 }).map((_, v) => (
            <mesh key={`v-${v}`} position={[-0.25 + v * 0.07, 0, 0.31]}>
              <planeGeometry args={[0.04, 0.18]} />
              <meshStandardMaterial color="#0a0a0e" roughness={0.95} />
            </mesh>
          ))}
          {/* LED indicators */}
          <group ref={i === 0 ? ledsRef : undefined}>
            {Array.from({ length: 4 }).map((_, j) => (
              <mesh key={j} position={[-0.3 + j * 0.12, 0.08, 0.315]}>
                <sphereGeometry args={[0.008, 6, 6]} />
                <meshStandardMaterial
                  color={j % 2 === 0 ? "#69f0ae" : "#00e5ff"}
                  emissive={j % 2 === 0 ? "#69f0ae" : "#00e5ff"}
                  emissiveIntensity={1}
                />
              </mesh>
            ))}
          </group>
          {/* Drive bay handles */}
          {Array.from({ length: 3 }).map((_, h) => (
            <mesh key={`h-${h}`} position={[0.2 + h * 0.04, -0.06, 0.312]}>
              <boxGeometry args={[0.005, 0.06, 0.002]} />
              <meshStandardMaterial color="#2a2a32" metalness={0.7} roughness={0.3} envMapIntensity={1.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Rack frame */}
      <mesh position={[-0.42, 0.85, 0]}>
        <boxGeometry args={[0.015, 2, 0.62]} />
        <meshStandardMaterial color="#1c1c22" metalness={0.6} roughness={0.3} envMapIntensity={1.4} />
      </mesh>
      <mesh position={[0.42, 0.85, 0]}>
        <boxGeometry args={[0.015, 2, 0.62]} />
        <meshStandardMaterial color="#1c1c22" metalness={0.6} roughness={0.3} envMapIntensity={1.4} />
      </mesh>
    </group>
  );
}

/* ──────────────────────── Robot Companion ──────────────────────── */
function Robot() {
  const groupRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Mesh>(null);
  const eyeRRef = useRef<THREE.Mesh>(null);
  const antennaRef = useRef<THREE.Mesh>(null);
  const chestRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const smoothHover = useRef(0);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const target = isHovered ? 1 : 0;
    smoothHover.current = THREE.MathUtils.lerp(smoothHover.current, target, 0.08);
    const h = smoothHover.current;

    if (groupRef.current) {
      groupRef.current.position.y =
        -0.8 + Math.sin(t * 0.8) * 0.08 + h * 0.05;
      groupRef.current.rotation.y =
        Math.sin(t * 0.3) * 0.25;
      groupRef.current.rotation.z =
        Math.sin(t * 0.5) * 0.03;
      // Slight scale pulse on hover
      const baseScale = 1 + h * 0.06;
      groupRef.current.scale.setScalar(baseScale);
    }
    // Eye blink effect via scale
    if (eyeLRef.current && eyeRRef.current) {
      const blink = Math.sin(t * 0.15) > 0.97 ? 0.2 : 1;
      eyeLRef.current.scale.setScalar(blink);
      eyeRRef.current.scale.setScalar(blink);
      // Eyes glow brighter on hover
      const m = eyeLRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.2 + h * 1.5;
      const m2 = eyeRRef.current.material as THREE.MeshStandardMaterial;
      m2.emissiveIntensity = 1.2 + h * 1.5;
    }
    // Antenna tip pulses on hover
    if (antennaRef.current) {
      const m = antennaRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1 + h * 2 + Math.sin(t * 3) * 0.3;
    }
    // Chest light intensifies on hover
    if (chestRef.current) {
      const m = chestRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.8 + h * 2;
    }
  });

  const onPointerOver = useCallback(() => {
    setIsHovered(true);
    emitCursorEvent({ type: "hover", isHovering: true, label: "HELLO" });
    emitCursorEvent({ type: "mode", mode: "hover" });
  }, []);

  const onPointerOut = useCallback(() => {
    setIsHovered(false);
    emitCursorEvent({ type: "hover", isHovering: false, label: "" });
    emitCursorEvent({ type: "mode", mode: "default" });
  }, []);

  return (
    <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.25}>
      <group
        ref={groupRef}
        position={[2.5, -0.8, 1]}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      >
        {/* Body */}
        <mesh>
          <boxGeometry args={[0.18, 0.22, 0.13]} />
          <meshStandardMaterial color="#2a2a32" metalness={0.55} roughness={0.25} envMapIntensity={1.3} />
        </mesh>
        {/* Body detail panel */}
        <mesh position={[0, -0.02, 0.066]}>
          <planeGeometry args={[0.14, 0.16]} />
          <meshStandardMaterial color="#1c1c22" roughness={0.8} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.14, 0.1, 0.11]} />
          <meshStandardMaterial color="#2a2a32" metalness={0.55} roughness={0.25} envMapIntensity={1.3} />
        </mesh>
        {/* Face plate */}
        <mesh position={[0, 0.2, 0.056]}>
          <planeGeometry args={[0.12, 0.08]} />
          <meshStandardMaterial color="#1a1a20" roughness={0.9} />
        </mesh>

        {/* Eyes */}
        <mesh ref={eyeLRef} position={[-0.025, 0.21, 0.06]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh ref={eyeRRef} position={[0.025, 0.21, 0.06]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={1.2}
          />
        </mesh>
        {/* Eye glow */}
        <mesh position={[-0.025, 0.21, 0.065]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={0.2}
            transparent
            opacity={0.15}
          />
        </mesh>
        <mesh position={[0.025, 0.21, 0.065]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={0.2}
            transparent
            opacity={0.15}
          />
        </mesh>

        {/* Antenna */}
        <mesh position={[0, 0.29, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.08, 4]} />
          <meshStandardMaterial color="#3a3a44" metalness={0.7} roughness={0.2} envMapIntensity={2.0} />
        </mesh>
        <mesh ref={antennaRef} position={[0, 0.34, 0]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshStandardMaterial
            color="#ffb74d"
            emissive="#ffb74d"
            emissiveIntensity={1}
          />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.12, -0.02, 0]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.035, 0.16, 0.035]} />
          <meshStandardMaterial color="#1c1c22" metalness={0.5} roughness={0.3} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0.12, -0.02, 0]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.035, 0.16, 0.035]} />
          <meshStandardMaterial color="#1c1c22" metalness={0.5} roughness={0.3} envMapIntensity={1.2} />
        </mesh>
        {/* Hand joints */}
        <mesh position={[-0.14, -0.1, 0]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshStandardMaterial color="#2a2a32" metalness={0.6} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0.14, -0.1, 0]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshStandardMaterial color="#2a2a32" metalness={0.6} envMapIntensity={1.5} />
        </mesh>

        {/* Chest light */}
        <mesh ref={chestRef} position={[0, 0, 0.066]}>
          <circleGeometry args={[0.018, 16]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={1.8}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Feet */}
        <mesh position={[-0.05, -0.13, 0.01]}>
          <boxGeometry args={[0.05, 0.02, 0.06]} />
          <meshStandardMaterial color="#1c1c22" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0.05, -0.13, 0.01]}>
          <boxGeometry args={[0.05, 0.02, 0.06]} />
          <meshStandardMaterial color="#1c1c22" metalness={0.4} roughness={0.4} />
        </mesh>
      </group>
    </Float>
  );
}

/* ──────────────────────── Floating UI Panels ──────────────────────── */
function FloatingPanels() {
  const panelsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (panelsRef.current) {
      panelsRef.current.children.forEach((panel, i) => {
        panel.position.y =
          Math.sin(state.clock.elapsedTime * 0.3 + i * 1.5) * 0.15;
        panel.rotation.y = Math.sin(state.clock.elapsedTime * 0.2 + i) * 0.05;
      });
    }
  });

  return (
    <group ref={panelsRef}>
      {/* Panel 1 - Code */}
      <group position={[-2, 1.5, -1]} rotation={[0, 0.3, 0]}>
        <mesh>
          <planeGeometry args={[1, 0.6]} />
          <meshStandardMaterial
            color="#0d0d14"
            emissive="#00e5ff"
            emissiveIntensity={0.02}
            transparent
            opacity={0.8}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.PlaneGeometry(1, 0.6)]} />
          <lineBasicMaterial color="#00e5ff" transparent opacity={0.2} />
        </lineSegments>
        {/* Screen content lines */}
        {[0.2, 0.1, 0, -0.1, -0.2].map((y, i) => (
          <mesh key={i} position={[-0.3 + i * 0.05, y, 0.001]}>
            <planeGeometry args={[0.3 + (i % 3) * 0.1, 0.008]} />
            <meshStandardMaterial
              color="#00e5ff"
              emissive="#00e5ff"
              emissiveIntensity={0.3}
              transparent
              opacity={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* Panel 2 - Terminal */}
      <group position={[1.5, 2, -1.5]} rotation={[0, -0.2, 0]}>
        <mesh>
          <planeGeometry args={[0.8, 0.5]} />
          <meshStandardMaterial
            color="#0d0d14"
            emissive="#69f0ae"
            emissiveIntensity={0.02}
            transparent
            opacity={0.8}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.PlaneGeometry(0.8, 0.5)]} />
          <lineBasicMaterial color="#69f0ae" transparent opacity={0.2} />
        </lineSegments>
      </group>

      {/* Panel 3 - System Status */}
      <group position={[-1, 2.5, -2]} rotation={[0.1, 0.1, 0]}>
        <mesh>
          <planeGeometry args={[0.6, 0.4]} />
          <meshStandardMaterial
            color="#0d0d14"
            emissive="#ffb74d"
            emissiveIntensity={0.02}
            transparent
            opacity={0.8}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.PlaneGeometry(0.6, 0.4)]} />
          <lineBasicMaterial color="#ffb74d" transparent opacity={0.2} />
        </lineSegments>
      </group>
    </group>
  );
}

/* ──────────────────────── Data Particles ──────────────────────── */
function DataParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 300;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    return pos;
  }, []);

  const colors = useMemo(() => {
    const col = new Float32Array(count * 3);
    const palette = [
      [0, 0.898, 1],     // cyan
      [0.412, 0.941, 0.678], // green
      [1, 0.718, 0.302],  // amber
    ];
    for (let i = 0; i < count; i++) {
      const c = palette[i % palette.length];
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    return col;
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.008;
      particlesRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.004) * 0.03;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.012}
        transparent
        opacity={0.35}
        sizeAttenuation
        vertexColors
      />
    </points>
  );
}

/* ──────────────────────── Cable Connections ──────────────────────── */
function Cables() {
  const cablePoints = useMemo(() => {
    const curves: THREE.Vector3[][] = [];
    curves.push([
      new THREE.Vector3(-3, 0, -1),
      new THREE.Vector3(-2, -0.8, -0.5),
      new THREE.Vector3(-1, -1.2, 0),
      new THREE.Vector3(1, -1.4, -1),
    ]);
    curves.push([
      new THREE.Vector3(-2, -1.5, 1),
      new THREE.Vector3(0, -1.4, 0.5),
      new THREE.Vector3(2, -1.5, -0.5),
    ]);
    curves.push([
      new THREE.Vector3(-3.5, -1, -0.7),
      new THREE.Vector3(-3, -1.3, 0),
      new THREE.Vector3(-2.5, -1.5, 0.8),
      new THREE.Vector3(-2, -1.5, 1.2),
    ]);
    return curves;
  }, []);

  const lineObjects = useMemo(() => {
    return cablePoints.map((points) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const curvePoints = curve.getPoints(30);
      const geometry = new THREE.BufferGeometry().setFromPoints(curvePoints);
      const material = new THREE.LineBasicMaterial({
        color: "#2a2a32",
        transparent: true,
        opacity: 0.4,
      });
      return new THREE.Line(geometry, material);
    });
  }, [cablePoints]);

  return (
    <>
      {lineObjects.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
    </>
  );
}

/* ──────────────────────── Main World Scene ──────────────────────── */
function Scene({
  scrollProgress,
  onOverlay,
}: {
  scrollProgress: number;
  onOverlay?: (data: OverlayData) => void;
}) {
  return (
    <>
      {/* HDRI Environment — provides realistic reflections on metallic surfaces */}
      <Environment
        preset="night"
        background={false}
        environmentIntensity={0.35}
        backgroundBlurriness={1}
      />

      {/* Lighting */}
      <ambientLight intensity={0.12} />
      <directionalLight position={[5, 5, 5]} intensity={0.3} color="#e8e8ec" />
      <pointLight position={[0, 2, 0]} intensity={0.4} color="#00e5ff" distance={8} />
      <pointLight position={[-3, 1, -2]} intensity={0.2} color="#ffb74d" distance={6} />
      <pointLight position={[3, -0.5, 1]} intensity={0.15} color="#69f0ae" distance={5} />
      <spotLight
        position={[3, 4, 2]}
        angle={0.3}
        penumbra={0.8}
        intensity={0.3}
        color="#e8e8ec"
      />

      {/* Fog */}
      <fog attach="fog" args={["#0a0a0c", 5, 22]} />

      {/* Objects — loaded from pre-built GLB models */}
      <EngineeringCoreModel scrollProgress={scrollProgress} onOverlay={onOverlay} />
      <WorkstationModel onOverlay={onOverlay} />
      <ServerRack />
      <Robot />
      <FloatingPanels />
      <DataParticles />
      <Cables />

      {/* Stars background */}
      <Stars
        radius={35}
        depth={60}
        count={1200}
        factor={2}
        saturation={0}
        fade
        speed={0.3}
      />

      {/* Contact shadows */}
      <ContactShadows
        position={[0, -1.55, 0]}
        opacity={0.25}
        scale={18}
        blur={2.5}
        far={4}
      />

      {/* Post-processing — cinematic effects */}
      <PostProcessing />
    </>
  );
}

/* ──────────────────────── Cursor Event Bridge ──────────────────────── */
// Listens to events emitted from R3F models and updates CursorContext
function CursorEventBridge() {
  const { setHover, setMode } = useCursorContext();

  useEffect(() => {
    const unsub = onCursorEvent((event) => {
      if (event.type === "hover") {
        setHover(event.isHovering, event.label);
      } else if (event.type === "mode") {
        setMode(event.mode);
      }
    });
    return unsub;
  }, [setHover, setMode]);

  return null;
}

/* ──────────────────────── Canvas Export ──────────────────────── */
interface WorldProps {
  scrollProgress: number;
}

export default function World({ scrollProgress }: WorldProps) {
  const [overlay, setOverlay] = useState<OverlayData | null>(null);

  const handleOverlay = useCallback((data: OverlayData) => {
    setOverlay(data);
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
  }, []);

  return (
    <>
      <CursorEventBridge />

      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 6], fov: 50 }}
          dpr={[1, 1.5]}
        >
          <Scene scrollProgress={scrollProgress} onOverlay={handleOverlay} />
        </Canvas>
      </div>

      {/* Overlay panel — rendered outside Canvas */}
      <ModelOverlay data={overlay} onClose={closeOverlay} />
    </>
  );
}
