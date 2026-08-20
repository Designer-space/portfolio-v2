"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

/* ─── Layer definitions matching portfolio tech layers ─── */
const CORE_LAYERS = [
  { name: "Frontend", color: "#00e5ff", radius: 1.15, tubeRadius: 0.018, speed: 0.12, segments: 48 },
  { name: "Backend", color: "#ff6d00", radius: 1.45, tubeRadius: 0.016, speed: -0.09, segments: 52 },
  { name: "Cloud", color: "#76ff03", radius: 1.75, tubeRadius: 0.014, speed: 0.07, segments: 56 },
  { name: "Data", color: "#e040fb", radius: 2.05, tubeRadius: 0.013, speed: -0.06, segments: 60 },
  { name: "Real-Time", color: "#ffea00", radius: 2.35, tubeRadius: 0.012, speed: 0.05, segments: 64 },
  { name: "AI", color: "#18ffff", radius: 2.65, tubeRadius: 0.011, speed: -0.04, segments: 68 },
  { name: "Accessibility", color: "#69f0ae", radius: 2.95, tubeRadius: 0.01, speed: 0.03, segments: 72 },
  { name: "Performance", color: "#ff8a80", radius: 3.25, tubeRadius: 0.009, speed: -0.025, segments: 76 },
];

/* ─── Inner Core ─── */
function InnerCore() {
  const wireRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (wireRef.current) {
      wireRef.current.rotation.x = state.clock.elapsedTime * 0.15;
      wireRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    }
    if (glowRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.6) * 0.05;
      glowRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group>
      {/* Wireframe icosahedron */}
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[0.55, 2]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.35}
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Inner dodecahedron */}
      <mesh rotation={[0.3, 0.5, 0]}>
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.2}
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Core glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.42, 20, 20]} />
        <MeshDistortMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.7}
          transparent
          opacity={0.12}
          distort={0.15}
          speed={2}
        />
      </mesh>

      {/* Central bright point */}
      <mesh>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#00e5ff"
          emissiveIntensity={2}
          transparent
          opacity={0.6}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Point light at core */}
      <pointLight color="#00e5ff" intensity={0.8} distance={5} decay={2} />
    </group>
  );
}

/* ─── Single Orbital Layer ─── */
function OrbitalLayer({
  layer,
  index,
  scrollProgress,
}: {
  layer: (typeof CORE_LAYERS)[0];
  index: number;
  scrollProgress: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const nodesGroupRef = useRef<THREE.Group>(null);

  // Pre-compute random tilt angles (stable across renders)
  const tilt = useMemo(
    () => [
      (index * 0.618 * Math.PI) % Math.PI,
      ((index * 0.618 + 0.3) * Math.PI) % Math.PI,
      ((index * 0.618 + 0.7) * Math.PI) % Math.PI,
    ],
    [index]
  );

  // Node positions on this ring
  const nodeCount = 4 + (index % 3);
  const nodes = useMemo(() => {
    return Array.from({ length: nodeCount }).map((_, j) => {
      const angle = (j / nodeCount) * Math.PI * 2;
      return {
        angle,
        size: 0.018 + (index % 2) * 0.008,
      };
    });
  }, [nodeCount, index]);

  // Connection lines between adjacent nodes
  const connectionLines = useMemo(() => {
    const lines: { from: number; to: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      lines.push({ from: i, to: (i + 1) % nodeCount });
    }
    return lines;
  }, [nodeCount]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += layer.speed * 0.02;
      meshRef.current.rotation.y += layer.speed * 0.015;
    }
    if (nodesGroupRef.current) {
      // Scroll-driven separation
      const separation = scrollProgress * 2.5;
      const targetY = (index - 3.5) * separation * 0.6;
      nodesGroupRef.current.position.y = THREE.MathUtils.lerp(
        nodesGroupRef.current.position.y,
        targetY,
        0.04
      );
    }
  });

  const nodePositions = useMemo(() => {
    return nodes.map((n) => [
      Math.cos(n.angle) * layer.radius,
      0,
      Math.sin(n.angle) * layer.radius,
    ] as [number, number, number]);
  }, [nodes, layer.radius]);

  return (
    <group ref={nodesGroupRef}>
      {/* Main torus ring */}
      <mesh
        ref={meshRef}
        rotation={[tilt[0], tilt[1], tilt[2]]}
      >
        <torusGeometry args={[layer.radius, layer.tubeRadius, 8, layer.segments]} />
        <meshStandardMaterial
          color={layer.color}
          emissive={layer.color}
          emissiveIntensity={0.45}
          transparent
          opacity={0.45}
          roughness={0.3}
          metalness={0.4}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Secondary thinner ring (double-ring effect) */}
      <mesh rotation={[tilt[0] + 0.05, tilt[1] + 0.05, tilt[2] + 0.05]}>
        <torusGeometry
          args={[layer.radius + 0.02, layer.tubeRadius * 0.4, 6, layer.segments]}
        />
        <meshStandardMaterial
          color={layer.color}
          emissive={layer.color}
          emissiveIntensity={0.25}
          transparent
          opacity={0.2}
        />
      </mesh>

      {/* Nodes on ring */}
      <group>
        {nodes.map((node, j) => (
          <group key={j} position={nodePositions[j]}>
            {/* Node sphere */}
            <mesh>
              <sphereGeometry args={[node.size, 8, 8]} />
              <meshStandardMaterial
                color={layer.color}
                emissive={layer.color}
                emissiveIntensity={1.2}
              />
            </mesh>
            {/* Node glow */}
            <mesh>
              <sphereGeometry args={[node.size * 2.5, 8, 8]} />
              <meshStandardMaterial
                color={layer.color}
                emissive={layer.color}
                emissiveIntensity={0.3}
                transparent
                opacity={0.15}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Radial spokes connecting ring to inner area */}
      {index < 3 &&
        Array.from({ length: 6 }).map((_, s) => {
          const angle = (s / 6) * Math.PI * 2;
          const innerR = 0.65;
          return (
            <group key={`spoke-${index}-${s}`}>
              <mesh
                position={[
                  Math.cos(angle) * ((innerR + layer.radius) / 2),
                  0,
                  Math.sin(angle) * ((innerR + layer.radius) / 2),
                ]}
                rotation={[0, 0, angle + Math.PI / 2]}
              >
                <cylinderGeometry args={[0.003, 0.003, layer.radius - innerR, 4]} />
                <meshStandardMaterial
                  color={layer.color}
                  emissive={layer.color}
                  emissiveIntensity={0.3}
                  transparent
                  opacity={0.25}
                />
              </mesh>
            </group>
          );
        })}
    </group>
  );
}

/* ─── Data Pathways (inner ring connections) ─── */
function DataPathways() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  const pathways = useMemo(() => {
    const result: { angle: number; length: number; color: string }[] = [];
    const colors = ["#00e5ff", "#69f0ae", "#ffb74d", "#e040fb"];
    for (let i = 0; i < 16; i++) {
      result.push({
        angle: (i / 16) * Math.PI * 2,
        length: 0.3 + (i % 3) * 0.1,
        color: colors[i % colors.length],
      });
    }
    return result;
  }, []);

  return (
    <group ref={groupRef}>
      {pathways.map((p, i) => {
        const r = 0.7;
        return (
          <group key={i}>
            {/* Radial line */}
            <mesh
              position={[
                Math.cos(p.angle) * (r + p.length / 2),
                (Math.random() - 0.5) * 0.1,
                Math.sin(p.angle) * (r + p.length / 2),
              ]}
              rotation={[0, 0, p.angle + Math.PI / 2]}
            >
              <cylinderGeometry args={[0.004, 0.002, p.length, 4]} />
              <meshStandardMaterial
                color={p.color}
                emissive={p.color}
                emissiveIntensity={0.5}
                transparent
                opacity={0.35}
              />
            </mesh>
            {/* Endpoint node */}
            <mesh
              position={[
                Math.cos(p.angle) * (r + p.length),
                0,
                Math.sin(p.angle) * (r + p.length),
              ]}
            >
              <sphereGeometry args={[0.012, 6, 6]} />
              <meshStandardMaterial
                color={p.color}
                emissive={p.color}
                emissiveIntensity={0.8}
                transparent
                opacity={0.6}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ─── Floating Code Fragments ─── */
function CodeFragments() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      groupRef.current.children.forEach((child, i) => {
        child.position.y =
          Math.sin(state.clock.elapsedTime * 0.4 + i * 1.2) * 0.08;
      });
    }
  });

  const fragments = useMemo(() => {
    const result: { pos: [number, number, number]; size: [number, number]; color: string }[] = [];
    const colors = ["#00e5ff", "#69f0ae", "#ffb74d", "#e040fb", "#ff8a80"];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const r = 3.5 + Math.random() * 0.5;
      result.push({
        pos: [Math.cos(angle) * r, (Math.random() - 0.5) * 1.5, Math.sin(angle) * r],
        size: [0.08 + Math.random() * 0.12, 0.006],
        color: colors[i % colors.length],
      });
    }
    return result;
  }, []);

  return (
    <group ref={groupRef}>
      {fragments.map((f, i) => (
        <mesh key={i} position={f.pos}>
          <planeGeometry args={[f.size[0], f.size[1]]} />
          <meshStandardMaterial
            color={f.color}
            emissive={f.color}
            emissiveIntensity={0.4}
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ─── Energy Ring (outer pulse ring) ─── */
function EnergyRing() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
      meshRef.current.scale.setScalar(scale);
      meshRef.current.material &&
        "opacity" in meshRef.current.material &&
        ((meshRef.current.material as THREE.MeshStandardMaterial).opacity =
          0.08 + 0.06 * Math.sin(state.clock.elapsedTime * 0.5));
    }
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[3.6, 0.005, 4, 100]} />
      <meshStandardMaterial
        color="#00e5ff"
        emissive="#00e5ff"
        emissiveIntensity={0.8}
        transparent
        opacity={0.12}
      />
    </mesh>
  );
}

/* ─── Main Engineering Core Export ─── */
interface EngineeringCoreAssetProps {
  scrollProgress: number;
}

export default function EngineeringCoreAsset({ scrollProgress }: EngineeringCoreAssetProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.06;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.04) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.3, 0]}>
      {/* Inner core */}
      <InnerCore />

      {/* Orbital layers */}
      {CORE_LAYERS.map((layer, i) => (
        <OrbitalLayer
          key={layer.name}
          layer={layer}
          index={i}
          scrollProgress={scrollProgress}
        />
      ))}

      {/* Data pathways */}
      <DataPathways />

      {/* Floating code fragments */}
      <CodeFragments />

      {/* Outer energy ring */}
      <EnergyRing />
    </group>
  );
}
