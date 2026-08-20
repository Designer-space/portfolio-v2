"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─── PBR Material Presets (envMapIntensity tuned for HDRI reflections) ─── */
const mat = {
  deskSurface: () => (
    <meshStandardMaterial
      color="#1a1a20"
      roughness={0.75}
      metalness={0.15}
      envMapIntensity={0.3}
    />
  ),
  deskLeg: () => (
    <meshStandardMaterial
      color="#2a2a32"
      roughness={0.25}
      metalness={0.7}
      envMapIntensity={1.2}
    />
  ),
  monitorBody: () => (
    <meshStandardMaterial
      color="#111116"
      roughness={0.35}
      metalness={0.55}
      envMapIntensity={0.8}
    />
  ),
  screenOff: () => (
    <meshStandardMaterial
      color="#0a0a10"
      emissive="#00e5ff"
      emissiveIntensity={0.04}
      envMapIntensity={0.1}
    />
  ),
  screenGlow: (color: string, intensity: number) => (
    <meshStandardMaterial
      color="#080810"
      emissive={color}
      emissiveIntensity={intensity}
      transparent
      opacity={0.92}
      envMapIntensity={0.05}
    />
  ),
  plastic: () => (
    <meshStandardMaterial
      color="#18181e"
      roughness={0.9}
      metalness={0.05}
      envMapIntensity={0.15}
    />
  ),
  metal: () => (
    <meshStandardMaterial
      color="#2e2e38"
      roughness={0.2}
      metalness={0.8}
      envMapIntensity={1.8}
    />
  ),
  darkMetal: () => (
    <meshStandardMaterial
      color="#1c1c22"
      roughness={0.3}
      metalness={0.65}
      envMapIntensity={1.0}
    />
  ),
  screenLine: (color: string) => (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.9}
      transparent
      opacity={0.85}
      envMapIntensity={0.05}
    />
  ),
};

/* ─── Monitor with screen content ─── */
function Monitor({
  position,
  rotation = [0, 0, 0],
  width,
  height,
  screenColor,
  screenIntensity,
  screenLines,
  bezelWidth,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  screenColor: string;
  screenIntensity: number;
  screenLines: { y: number; w: number; color: string }[];
  bezelWidth: number;
}) {
  const screenLinesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (screenLinesRef.current) {
      screenLinesRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material && "emissiveIntensity" in mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity =
            screenIntensity * (0.6 + 0.4 * Math.sin(state.clock.elapsedTime * 0.5 + i * 0.8));
        }
      });
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Stand */}
      <mesh position={[0, -height * 0.5 - 0.15, 0]}>
        <cylinderGeometry args={[0.015, 0.025, 0.3, 8]} />
        {mat.deskLeg()}
      </mesh>
      {/* Base */}
      <mesh position={[0, -height * 0.5 - 0.31, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.02, 20]} />
        {mat.darkMetal()}
      </mesh>
      {/* Bezel body */}
      <mesh>
        <boxGeometry args={[width, height, 0.035]} />
        {mat.monitorBody()}
      </mesh>
      {/* Screen surface */}
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[width - bezelWidth, height - bezelWidth]} />
        {mat.screenOff()}
      </mesh>
      {/* Screen glow layer */}
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[width - bezelWidth - 0.02, height - bezelWidth - 0.02]} />
        {mat.screenGlow(screenColor, screenIntensity)}
      </mesh>
      {/* Screen content lines */}
      <group ref={screenLinesRef} position={[0, 0, 0.03]}>
        {screenLines.map((line, i) => (
          <mesh key={i} position={[-(width - bezelWidth) * 0.4 + line.w * 0.5, line.y, 0]}>
            <planeGeometry args={[line.w * (width - bezelWidth), 0.012]} />
            {mat.screenLine(line.color)}
          </mesh>
        ))}
      </group>
      {/* Top indicator LED */}
      <mesh position={[0, height * 0.5 + 0.005, 0.02]}>
        <sphereGeometry args={[0.005, 8, 8]} />
        <meshStandardMaterial
          color="#69f0ae"
          emissive="#69f0ae"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
}

/* ─── Mechanical Keyboard ─── */
function Keyboard() {
  const keysRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (keysRef.current) {
      // Subtle key bounce animation
      keysRef.current.children.forEach((key, i) => {
        const mesh = key as THREE.Mesh;
        mesh.position.y =
          0.01 + Math.sin(state.clock.elapsedTime * 0.3 + i * 0.15) * 0.001;
      });
    }
  });

  const keys = useMemo(() => {
    const result: { x: number; z: number }[] = [];
    const rows = 5;
    const cols = 14;
    const keySize = 0.035;
    const gap = 0.004;
    const startX = -((cols - 1) * (keySize + gap)) / 2;
    const startZ = -((rows - 1) * (keySize + gap)) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Skip some keys for realistic layout
        if (r === 4 && (c < 2 || c > 11)) continue;
        result.push({
          x: startX + c * (keySize + gap),
          z: startZ + r * (keySize + gap),
        });
      }
    }
    return result;
  }, []);

  return (
    <group position={[0, 0.03, 0.28]} rotation={[-0.08, 0, 0]}>
      {/* Keyboard body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.52, 0.012, 0.18]} />
        {mat.darkMetal()}
      </mesh>
      {/* Keycaps */}
      <group ref={keysRef}>
        {keys.map((key, i) => (
          <mesh key={i} position={[key.x, 0.01, key.z]}>
            <boxGeometry args={[0.032, 0.008, 0.032]} />
            {mat.plastic()}
          </mesh>
        ))}
      </group>
      {/* Spacebar LED */}
      <mesh position={[0, -0.006, 0.055]}>
        <boxGeometry args={[0.15, 0.001, 0.003]} />
        {mat.screenLine("#00e5ff")}
      </mesh>
    </group>
  );
}

/* ─── Mouse ─── */
function Mouse() {
  return (
    <group position={[0.42, 0.03, 0.3]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[0.04, 0.015, 0.07]} />
        {mat.darkMetal()}
      </mesh>
      {/* Scroll wheel */}
      <mesh position={[0, 0.01, -0.015]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.012, 8]} />
        {mat.plastic()}
      </mesh>
      {/* DPI indicator */}
      <mesh position={[0, 0.009, -0.025]}>
        <sphereGeometry args={[0.003, 6, 6]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}

/* ─── Headphones ─── */
function Headphones() {
  return (
    <group position={[0.85, 0.12, 0.18]}>
      {/* Headband */}
      <mesh rotation={[0, 0, 0.15]}>
        <torusGeometry args={[0.07, 0.005, 8, 16, Math.PI]} />
        {mat.darkMetal()}
      </mesh>
      {/* Left ear cup */}
      <mesh position={[-0.065, -0.04, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.015, 12]} />
        {mat.plastic()}
      </mesh>
      <mesh position={[-0.065, -0.04, 0.008]}>
        <circleGeometry args={[0.022, 12]} />
        <meshStandardMaterial color="#111116" roughness={0.95} envMapIntensity={0.05} />
      </mesh>
      {/* Right ear cup */}
      <mesh position={[0.065, -0.04, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.015, 12]} />
        {mat.plastic()}
      </mesh>
      <mesh position={[0.065, -0.04, 0.008]}>
        <circleGeometry args={[0.022, 12]} />
        <meshStandardMaterial color="#111116" roughness={0.95} envMapIntensity={0.05} />
      </mesh>
    </group>
  );
}

/* ─── Desk Lamp ─── */
function DeskLamp() {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity =
        0.5 + Math.sin(state.clock.elapsedTime * 0.4) * 0.05;
    }
  });

  return (
    <group position={[-1.15, 0.02, -0.18]}>
      {/* Base */}
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.02, 16]} />
        {mat.darkMetal()}
      </mesh>
      {/* Arm lower */}
      <mesh position={[0.05, 0.18, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.006, 0.006, 0.35, 6]} />
        {mat.metal()}
      </mesh>
      {/* Joint */}
      <mesh position={[0.12, 0.35, 0]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        {mat.metal()}
      </mesh>
      {/* Arm upper */}
      <mesh position={[0.05, 0.5, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.3, 6]} />
        {mat.metal()}
      </mesh>
      {/* Shade */}
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.04, 0.03, 12, 1, true]} />
        <meshStandardMaterial
          color="#2a2a32"
          side={THREE.DoubleSide}
          metalness={0.6}
          roughness={0.3}
          envMapIntensity={1.4}
        />
      </mesh>
      {/* Bulb glow */}
      <mesh position={[0, 0.61, 0]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial
          color="#ffb74d"
          emissive="#ffb74d"
          emissiveIntensity={1.2}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.6, 0]}
        color="#ffb74d"
        intensity={0.5}
        distance={2.5}
        decay={2}
      />
    </group>
  );
}

/* ─── Coffee Cup ─── */
function CoffeeCup() {
  return (
    <group position={[-0.75, 0.02, 0.18]}>
      {/* Cup body */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.028, 0.022, 0.07, 12]} />
        {mat.metal()}
      </mesh>
      {/* Handle */}
      <mesh position={[0.035, 0.04, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.015, 0.003, 6, 12, Math.PI]} />
        {mat.metal()}
      </mesh>
      {/* Coffee surface */}
      <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.026, 12]} />
        <meshStandardMaterial color="#1a0e08" roughness={0.6} metalness={0.1} envMapIntensity={0.2} />
      </mesh>
      {/* Steam particle */}
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.005, 6, 6]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.08}
        />
      </mesh>
    </group>
  );
}

/* ─── Phone ─── */
function Phone() {
  return (
    <group position={[0.65, 0.02, 0.15]} rotation={[-0.05, 0.1, 0]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[0.035, 0.005, 0.07]} />
        {mat.darkMetal()}
      </mesh>
      {/* Screen */}
      <mesh position={[0, 0.003, 0]}>
        <planeGeometry args={[0.03, 0.06]} />
        {mat.screenGlow("#00e5ff", 0.03)}
      </mesh>
      {/* Camera */}
      <mesh position={[0, 0.003, -0.028]}>
        <sphereGeometry args={[0.002, 6, 6]} />
        <meshStandardMaterial color="#111116" metalness={0.8} roughness={0.2} envMapIntensity={2.0} />
      </mesh>
    </group>
  );
}

/* ─── Notebook ─── */
function Notebook() {
  return (
    <group position={[-0.45, 0.02, 0.25]} rotation={[0, 0.15, 0]}>
      {/* Cover */}
      <mesh>
        <boxGeometry args={[0.1, 0.003, 0.14]} />
        <meshStandardMaterial color="#1a1a20" roughness={0.95} envMapIntensity={0.1} />
      </mesh>
      {/* Pages */}
      <mesh position={[0, 0.002, 0]}>
        <boxGeometry args={[0.095, 0.006, 0.135]} />
        <meshStandardMaterial color="#e8e4dc" roughness={0.95} envMapIntensity={0.05} />
      </mesh>
      {/* Pen */}
      <mesh position={[0.06, 0.006, 0.02]} rotation={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.12, 6]} />
        {mat.metal()}
      </mesh>
    </group>
  );
}

/* ─── USB Hub ─── */
function USBHub() {
  return (
    <group position={[-0.9, 0.025, -0.1]}>
      <mesh>
        <boxGeometry args={[0.08, 0.008, 0.03]} />
        {mat.darkMetal()}
      </mesh>
      {/* Ports */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.025 + i * 0.017, 0, 0.016]}>
          <boxGeometry args={[0.01, 0.004, 0.002]} />
          {mat.metal()}
        </mesh>
      ))}
      {/* Status LED */}
      <mesh position={[0.035, 0.005, 0.016]}>
        <sphereGeometry args={[0.002, 6, 6]} />
        <meshStandardMaterial
          color="#69f0ae"
          emissive="#69f0ae"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

/* ─── LED Strip under desk ─── */
function DeskLEDStrip() {
  const ledRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ledRef.current) {
      ledRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material && "emissiveIntensity" in mesh.material) {
          const m = mesh.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity =
            0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 0.8 + i * 0.3);
        }
      });
    }
  });

  const leds = useMemo(() => {
    const result: number[] = [];
    for (let i = 0; i < 16; i++) result.push(i);
    return result;
  }, []);

  return (
    <group ref={ledRef} position={[0, -0.005, 0.55]}>
      {leds.map((i) => (
        <mesh key={i} position={[-0.6 + i * 0.08, 0, 0]}>
          <sphereGeometry args={[0.004, 6, 6]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ─── Monitor Arm / Mount ─── */
function MonitorArm() {
  return (
    <group position={[0.5, 0, -0.35]}>
      {/* Clamp */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[0.04, 0.1, 0.03]} />
        {mat.metal()}
      </mesh>
      {/* Vertical pole */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.7, 8]} />
        {mat.metal()}
      </mesh>
      {/* Arm */}
      <mesh position={[-0.25, 0.65, 0]} rotation={[0, 0, 0.15]}>
        <cylinderGeometry args={[0.006, 0.006, 0.5, 6]} />
        {mat.metal()}
      </mesh>
    </group>
  );
}

/* ─── Desk Cable Bundle ─── */
function DeskCables() {
  const cables = useMemo(() => {
    const curves: THREE.Vector3[][] = [
      [
        new THREE.Vector3(-0.3, 0, 0.5),
        new THREE.Vector3(-0.5, -0.1, 0.6),
        new THREE.Vector3(-0.8, -0.3, 0.5),
        new THREE.Vector3(-1.2, -0.5, 0.3),
      ],
      [
        new THREE.Vector3(0.3, 0, 0.5),
        new THREE.Vector3(0.5, -0.05, 0.55),
        new THREE.Vector3(0.8, -0.2, 0.5),
        new THREE.Vector3(1.2, -0.5, 0.3),
      ],
      [
        new THREE.Vector3(0, 0, -0.55),
        new THREE.Vector3(0, -0.15, -0.7),
        new THREE.Vector3(0.1, -0.4, -0.9),
        new THREE.Vector3(0.3, -0.6, -1.2),
      ],
    ];
    return curves.map((points) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const pts = curve.getPoints(20);
      const geometry = new THREE.BufferGeometry().setFromPoints(pts);
      const material = new THREE.LineBasicMaterial({
        color: "#1c1c22",
        transparent: true,
        opacity: 0.5,
      });
      return new THREE.Line(geometry, material);
    });
  }, []);

  return (
    <>
      {cables.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
    </>
  );
}

/* ─── Main Workstation Export ─── */
export default function WorkstationAsset() {
  const screenLines1 = useMemo(
    () => [
      { y: 0.25, w: 0.6, color: "#00e5ff" },
      { y: 0.2, w: 0.8, color: "#69f0ae" },
      { y: 0.15, w: 0.5, color: "#ffb74d" },
      { y: 0.1, w: 0.9, color: "#00e5ff" },
      { y: 0.05, w: 0.4, color: "#e040fb" },
      { y: 0, w: 0.7, color: "#69f0ae" },
      { y: -0.05, w: 0.6, color: "#00e5ff" },
      { y: -0.1, w: 0.3, color: "#ffb74d" },
      { y: -0.15, w: 0.8, color: "#69f0ae" },
      { y: -0.2, w: 0.5, color: "#00e5ff" },
      { y: -0.25, w: 0.7, color: "#e040fb" },
      { y: -0.3, w: 0.4, color: "#69f0ae" },
    ],
    []
  );

  const screenLines2 = useMemo(
    () => [
      { y: 0.12, w: 0.7, color: "#ff6d00" },
      { y: 0.06, w: 0.5, color: "#ffb74d" },
      { y: 0, w: 0.8, color: "#ff6d00" },
      { y: -0.06, w: 0.6, color: "#ffb74d" },
      { y: -0.12, w: 0.4, color: "#ff6d00" },
    ],
    []
  );

  return (
    <group position={[3, -1.5, -2]}>
      {/* ── Desk ── */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[3, 0.045, 1.2]} />
        {mat.deskSurface()}
      </mesh>
      {/* Desk edge trim */}
      <mesh position={[0, -0.025, 0.6]}>
        <boxGeometry args={[3, 0.005, 0.005]} />
        {mat.metal()}
      </mesh>
      {/* Desk legs */}
      {[
        [-1.3, -0.5, -0.5],
        [1.3, -0.5, -0.5],
        [-1.3, -0.5, 0.5],
        [1.3, -0.5, 0.5],
      ].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh>
            <cylinderGeometry args={[0.02, 0.025, 1, 8]} />
            {mat.deskLeg()}
          </mesh>
          {/* Foot */}
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.01, 12]} />
            {mat.darkMetal()}
          </mesh>
        </group>
      ))}
      {/* Under-desk cable tray */}
      <mesh position={[0, -0.35, -0.3]}>
        <boxGeometry args={[1.5, 0.02, 0.15]} />
        {mat.darkMetal()}
      </mesh>

      {/* ── Main Monitor (VS Code) ── */}
      <Monitor
        position={[0, 0.65, -0.38]}
        width={1.5}
        height={0.85}
        screenColor="#00e5ff"
        screenIntensity={0.06}
        screenLines={screenLines1}
        bezelWidth={0.06}
      />

      {/* ── Secondary Monitor (Terminal) ── */}
      <Monitor
        position={[1.15, 0.5, -0.28]}
        rotation={[0, -0.25, 0]}
        width={0.75}
        height={0.48}
        screenColor="#ff6d00"
        screenIntensity={0.04}
        screenLines={screenLines2}
        bezelWidth={0.04}
      />

      {/* ── Small Status Screen ── */}
      <group position={[-0.85, 0.35, -0.3]} rotation={[0, 0.1, 0]}>
        <mesh>
          <boxGeometry args={[0.4, 0.25, 0.015]} />
          {mat.monitorBody()}
        </mesh>
        <mesh position={[0, 0, 0.009]}>
          <planeGeometry args={[0.35, 0.2]} />
          {mat.screenGlow("#69f0ae", 0.05)}
        </mesh>
        {/* Status text lines */}
        {[0.06, 0.02, -0.02, -0.06].map((y, i) => (
          <mesh key={i} position={[-0.08, y, 0.01]}>
            <planeGeometry args={[0.15, 0.008]} />
            {mat.screenLine(i % 2 === 0 ? "#69f0ae" : "#00e5ff")}
          </mesh>
        ))}
      </group>

      {/* ── Keyboard ── */}
      <Keyboard />

      {/* ── Mouse ── */}
      <Mouse />

      {/* ── Monitor Arm ── */}
      <MonitorArm />

      {/* ── Headphones ── */}
      <Headphones />

      {/* ── Desk Lamp ── */}
      <DeskLamp />

      {/* ── Coffee Cup ── */}
      <CoffeeCup />

      {/* ── Phone ── */}
      <Phone />

      {/* ── Notebook ── */}
      <Notebook />

      {/* ── USB Hub ── */}
      <USBHub />

      {/* ── LED Strip ── */}
      <DeskLEDStrip />

      {/* ── Cables ── */}
      <DeskCables />
    </group>
  );
}
