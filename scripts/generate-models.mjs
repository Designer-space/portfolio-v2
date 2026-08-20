/**
 * generate-models.mjs
 * 
 * Generates GLB models for the workstation and engineering core
 * using Three.js geometry + GLTFExporter from three-stdlib.
 * 
 * Run: node scripts/generate-models.mjs
 */

import * as THREE from "three";
import { GLTFExporter } from "three-stdlib";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "..", "public", "models");

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

/* ─── Helper: export scene to GLB buffer ─── */
async function exportToGLB(scene) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (result) => resolve(Buffer.from(result)),
      (error) => reject(error),
      { binary: true, includeCustomExtensions: false }
    );
  });
}

/* ─── Helper: create material with name ─── */
function mat(name, opts = {}) {
  const params = {
    name,
    color: new THREE.Color(opts.color || "#2a2a32"),
    roughness: opts.roughness ?? 0.5,
    metalness: opts.metalness ?? 0.3,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    wireframe: opts.wireframe ?? false,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  };
  if (opts.emissive) {
    params.emissive = new THREE.Color(opts.emissive);
  }
  return new THREE.MeshStandardMaterial(params);
}

/* ═══════════════════════════════════════════════════════════════
   WORKSTATION MODEL
   ═══════════════════════════════════════════════════════════════ */
function buildWorkstation() {
  const root = new THREE.Group();
  root.name = "Workstation";

  // ── Desk ──
  const desk = new THREE.Group();
  desk.name = "Desk";

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.045, 1.2),
    mat("DeskSurface", { color: "#1a1a20", roughness: 0.75, metalness: 0.15 })
  );
  deskTop.name = "DeskTop";
  desk.add(deskTop);

  // Edge trim
  const edgeTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.005, 0.005),
    mat("EdgeTrim", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  edgeTrim.position.set(0, -0.025, 0.6);
  edgeTrim.name = "EdgeTrim";
  desk.add(edgeTrim);

  // Legs
  const legPositions = [
    [-1.3, -0.5, -0.5], [1.3, -0.5, -0.5],
    [-1.3, -0.5, 0.5], [1.3, -0.5, 0.5],
  ];
  legPositions.forEach((pos, i) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.025, 1, 8),
      mat("DeskLeg", { color: "#2a2a32", roughness: 0.25, metalness: 0.7 })
    );
    leg.position.set(...pos);
    leg.name = `Leg_${i}`;
    desk.add(leg);

    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.01, 12),
      mat("Foot", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
    );
    foot.position.set(pos[0], pos[1] - 0.5, pos[2]);
    foot.name = `Foot_${i}`;
    desk.add(foot);
  });

  // Cable tray
  const cableTray = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.02, 0.15),
    mat("CableTray", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  cableTray.position.set(0, -0.35, -0.3);
  cableTray.name = "CableTray";
  desk.add(cableTray);

  root.add(desk);

  // ── Main Monitor ──
  const mainMonitor = new THREE.Group();
  mainMonitor.name = "MainMonitor";
  mainMonitor.position.set(0, 0.65, -0.38);

  // Stand
  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.025, 0.3, 8),
    mat("MonitorStand", { color: "#2a2a32", roughness: 0.25, metalness: 0.7 })
  );
  stand.position.y = -0.15;
  stand.name = "Stand";
  mainMonitor.add(stand);

  // Base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.02, 20),
    mat("MonitorBase", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  base.position.y = -0.31;
  base.name = "Base";
  mainMonitor.add(base);

  // Bezel
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.85, 0.035),
    mat("MonitorBody", { color: "#111116", roughness: 0.35, metalness: 0.55 })
  );
  bezel.name = "Bezel";
  mainMonitor.add(bezel);

  // Screen
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.79),
    mat("Screen", { color: "#0a0a10", emissive: "#00e5ff", emissiveIntensity: 0.04 })
  );
  screen.position.z = 0.018;
  screen.name = "Screen";
  mainMonitor.add(screen);

  // Screen glow
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.77),
    mat("ScreenGlow", { color: "#080810", emissive: "#00e5ff", emissiveIntensity: 0.06, transparent: true, opacity: 0.92 })
  );
  screenGlow.position.z = 0.025;
  screenGlow.name = "ScreenGlow";
  mainMonitor.add(screenGlow);

  // Status LED
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.005, 8, 8),
    mat("StatusLED", { color: "#69f0ae", emissive: "#69f0ae", emissiveIntensity: 1.5 })
  );
  led.position.set(0, 0.43, 0.02);
  led.name = "StatusLED";
  mainMonitor.add(led);

  root.add(mainMonitor);

  // ── Secondary Monitor ──
  const secMonitor = new THREE.Group();
  secMonitor.name = "SecondaryMonitor";
  secMonitor.position.set(1.15, 0.5, -0.28);
  secMonitor.rotation.y = -0.25;

  const secBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.48, 0.03),
    mat("SecMonitorBody", { color: "#111116", roughness: 0.35, metalness: 0.55 })
  );
  secBezel.name = "Bezel";
  secMonitor.add(secBezel);

  const secScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.71, 0.44),
    mat("SecScreen", { color: "#0a0a10", emissive: "#ff6d00", emissiveIntensity: 0.04 })
  );
  secScreen.position.z = 0.016;
  secScreen.name = "Screen";
  secMonitor.add(secScreen);

  root.add(secMonitor);

  // ── Status Screen ──
  const statusScreen = new THREE.Group();
  statusScreen.name = "StatusScreen";
  statusScreen.position.set(-0.85, 0.35, -0.3);
  statusScreen.rotation.y = 0.1;

  const statusBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.25, 0.015),
    mat("StatusBody", { color: "#111116", roughness: 0.35, metalness: 0.55 })
  );
  statusBody.name = "Body";
  statusScreen.add(statusBody);

  const statusGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.2),
    mat("StatusGlow", { color: "#080810", emissive: "#69f0ae", emissiveIntensity: 0.05, transparent: true, opacity: 0.92 })
  );
  statusGlow.position.z = 0.009;
  statusGlow.name = "Glow";
  statusScreen.add(statusGlow);

  root.add(statusScreen);

  // ── Keyboard ──
  const keyboard = new THREE.Group();
  keyboard.name = "Keyboard";
  keyboard.position.set(0, 0.03, 0.28);
  keyboard.rotation.x = -0.08;

  const kbBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.012, 0.18),
    mat("KeyboardBody", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  kbBody.name = "Body";
  keyboard.add(kbBody);

  // Keycaps
  const keyGeo = new THREE.BoxGeometry(0.032, 0.008, 0.032);
  const keyMat = mat("Keycap", { color: "#18181e", roughness: 0.9, metalness: 0.05 });
  const rows = 5, cols = 14;
  const keySize = 0.035, gap = 0.004;
  const startX = -((cols - 1) * (keySize + gap)) / 2;
  const startZ = -((rows - 1) * (keySize + gap)) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 4 && (c < 2 || c > 11)) continue;
      const key = new THREE.Mesh(keyGeo, keyMat);
      key.position.set(
        startX + c * (keySize + gap),
        0.01,
        startZ + r * (keySize + gap)
      );
      key.name = `Key_${r}_${c}`;
      keyboard.add(key);
    }
  }

  // Spacebar LED
  const spaceLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.001, 0.003),
    mat("SpacebarLED", { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.9 })
  );
  spaceLed.position.set(0, -0.006, 0.055);
  spaceLed.name = "SpacebarLED";
  keyboard.add(spaceLed);

  root.add(keyboard);

  // ── Mouse ──
  const mouse = new THREE.Group();
  mouse.name = "Mouse";
  mouse.position.set(0.42, 0.03, 0.3);

  const mouseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.015, 0.07),
    mat("MouseBody", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  mouseBody.name = "Body";
  mouse.add(mouseBody);

  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.012, 8),
    mat("ScrollWheel", { color: "#18181e", roughness: 0.9, metalness: 0.05 })
  );
  scrollWheel.position.set(0, 0.01, -0.015);
  scrollWheel.rotation.x = Math.PI / 2;
  scrollWheel.name = "ScrollWheel";
  mouse.add(scrollWheel);

  const dpiLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.003, 6, 6),
    mat("DPILED", { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.8 })
  );
  dpiLed.position.set(0, 0.009, -0.025);
  dpiLed.name = "DPILED";
  mouse.add(dpiLed);

  root.add(mouse);

  // ── Headphones ──
  const headphones = new THREE.Group();
  headphones.name = "Headphones";
  headphones.position.set(0.85, 0.12, 0.18);

  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.07, 0.005, 8, 16, Math.PI),
    mat("Headband", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  headband.rotation.z = 0.15;
  headband.name = "Headband";
  headphones.add(headband);

  [-0.065, 0.065].forEach((x, i) => {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.015, 12),
      mat(`EarCup_${i}`, { color: "#18181e", roughness: 0.9, metalness: 0.05 })
    );
    cup.position.set(x, -0.04, 0);
    cup.name = `EarCup_${i}`;
    headphones.add(cup);

    const padding = new THREE.Mesh(
      new THREE.CircleGeometry(0.022, 12),
      mat(`Padding_${i}`, { color: "#111116", roughness: 0.95 })
    );
    padding.position.set(x, -0.04, 0.008);
    padding.name = `Padding_${i}`;
    headphones.add(padding);
  });

  root.add(headphones);

  // ── Desk Lamp ──
  const lamp = new THREE.Group();
  lamp.name = "DeskLamp";
  lamp.position.set(-1.15, 0.02, -0.18);

  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 0.02, 16),
    mat("LampBase", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  lampBase.position.y = 0.01;
  lampBase.name = "Base";
  lamp.add(lampBase);

  const armLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.35, 6),
    mat("LarmLower", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  armLower.position.set(0.05, 0.18, 0);
  armLower.rotation.z = 0.3;
  armLower.name = "ArmLower";
  lamp.add(armLower);

  const joint = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 8, 8),
    mat("LampJoint", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  joint.position.set(0.12, 0.35, 0);
  joint.name = "Joint";
  lamp.add(joint);

  const armUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6),
    mat("ArmUpper", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  armUpper.position.set(0.05, 0.5, 0);
  armUpper.rotation.z = -0.2;
  armUpper.name = "ArmUpper";
  lamp.add(armUpper);

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.04, 0.03, 12, 1, true),
    mat("LampShade", { color: "#2a2a32", roughness: 0.3, metalness: 0.6, doubleSide: true })
  );
  shade.position.y = 0.62;
  shade.name = "Shade";
  lamp.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 8, 8),
    mat("Bulb", { color: "#ffb74d", emissive: "#ffb74d", emissiveIntensity: 1.2 })
  );
  bulb.position.y = 0.61;
  bulb.name = "Bulb";
  lamp.add(bulb);

  root.add(lamp);

  // ── Coffee Cup ──
  const cup = new THREE.Group();
  cup.name = "CoffeeCup";
  cup.position.set(-0.75, 0.02, 0.18);

  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.022, 0.07, 12),
    mat("CupBody", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  cupBody.position.y = 0.04;
  cupBody.name = "Body";
  cup.add(cupBody);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.015, 0.003, 6, 12, Math.PI),
    mat("CupHandle", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  handle.position.set(0.035, 0.04, 0);
  handle.name = "Handle";
  cup.add(handle);

  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.026, 12),
    mat("Coffee", { color: "#1a0e08", roughness: 0.6, metalness: 0.1 })
  );
  coffee.position.set(0, 0.072, 0);
  coffee.rotation.x = -Math.PI / 2;
  coffee.name = "Coffee";
  cup.add(coffee);

  root.add(cup);

  // ── Phone ──
  const phone = new THREE.Group();
  phone.name = "Phone";
  phone.position.set(0.65, 0.02, 0.15);
  phone.rotation.set(-0.05, 0.1, 0);

  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.005, 0.07),
    mat("PhoneBody", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  phoneBody.name = "Body";
  phone.add(phoneBody);

  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.03, 0.06),
    mat("PhoneScreen", { color: "#080810", emissive: "#00e5ff", emissiveIntensity: 0.03, transparent: true, opacity: 0.92 })
  );
  phoneScreen.position.y = 0.003;
  phoneScreen.name = "Screen";
  phone.add(phoneScreen);

  root.add(phone);

  // ── Notebook ──
  const notebook = new THREE.Group();
  notebook.name = "Notebook";
  notebook.position.set(-0.45, 0.02, 0.25);
  notebook.rotation.y = 0.15;

  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.003, 0.14),
    mat("NotebookCover", { color: "#1a1a20", roughness: 0.95 })
  );
  cover.name = "Cover";
  notebook.add(cover);

  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.006, 0.135),
    mat("Pages", { color: "#e8e4dc", roughness: 0.95 })
  );
  pages.position.y = 0.002;
  pages.name = "Pages";
  notebook.add(pages);

  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.002, 0.002, 0.12, 6),
    mat("Pen", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  pen.position.set(0.06, 0.006, 0.02);
  pen.rotation.y = 0.3;
  pen.name = "Pen";
  notebook.add(pen);

  root.add(notebook);

  // ── USB Hub ──
  const usbHub = new THREE.Group();
  usbHub.name = "USBHub";
  usbHub.position.set(-0.9, 0.025, -0.1);

  const hubBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.008, 0.03),
    mat("HubBody", { color: "#1c1c22", roughness: 0.3, metalness: 0.65 })
  );
  hubBody.name = "Body";
  usbHub.add(hubBody);

  [0, 1, 2, 3].forEach((i) => {
    const port = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.004, 0.002),
      mat(`Port_${i}`, { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
    );
    port.position.set(-0.025 + i * 0.017, 0, 0.016);
    port.name = `Port_${i}`;
    usbHub.add(port);
  });

  const hubLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.002, 6, 6),
    mat("HubLED", { color: "#69f0ae", emissive: "#69f0ae", emissiveIntensity: 1 })
  );
  hubLed.position.set(0.035, 0.005, 0.016);
  hubLed.name = "LED";
  usbHub.add(hubLed);

  root.add(usbHub);

  // ── Monitor Arm ──
  const monitorArm = new THREE.Group();
  monitorArm.name = "MonitorArm";
  monitorArm.position.set(0.5, 0, -0.35);

  const clamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.1, 0.03),
    mat("Clamp", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  clamp.position.y = -0.05;
  clamp.name = "Clamp";
  monitorArm.add(clamp);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.7, 8),
    mat("Pole", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  pole.position.y = 0.35;
  pole.name = "Pole";
  monitorArm.add(pole);

  const armBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6),
    mat("ArmBar", { color: "#2e2e38", roughness: 0.2, metalness: 0.8 })
  );
  armBar.position.set(-0.25, 0.65, 0);
  armBar.rotation.z = 0.15;
  armBar.name = "ArmBar";
  monitorArm.add(armBar);

  root.add(monitorArm);

  // ── LED Strip ──
  const ledStrip = new THREE.Group();
  ledStrip.name = "LEDStrip";
  ledStrip.position.set(0, -0.005, 0.55);

  for (let i = 0; i < 16; i++) {
    const ledDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.004, 6, 6),
      mat(`LEDDot_${i}`, { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.5 })
    );
    ledDot.position.set(-0.6 + i * 0.08, 0, 0);
    ledDot.name = `LED_${i}`;
    ledStrip.add(ledDot);
  }

  root.add(ledStrip);

  return root;
}

/* ═══════════════════════════════════════════════════════════════
   ENGINEERING CORE MODEL
   ═══════════════════════════════════════════════════════════════ */
function buildEngineeringCore() {
  const root = new THREE.Group();
  root.name = "EngineeringCore";

  const LAYERS = [
    { name: "Frontend",      color: "#00e5ff", radius: 1.15, tube: 0.018, segs: 48 },
    { name: "Backend",       color: "#ff6d00", radius: 1.45, tube: 0.016, segs: 52 },
    { name: "Cloud",         color: "#76ff03", radius: 1.75, tube: 0.014, segs: 56 },
    { name: "Data",          color: "#e040fb", radius: 2.05, tube: 0.013, segs: 60 },
    { name: "RealTime",      color: "#ffea00", radius: 2.35, tube: 0.012, segs: 64 },
    { name: "AI",            color: "#18ffff", radius: 2.65, tube: 0.011, segs: 68 },
    { name: "Accessibility", color: "#69f0ae", radius: 2.95, tube: 0.010, segs: 72 },
    { name: "Performance",   color: "#ff8a80", radius: 3.25, tube: 0.009, segs: 76 },
  ];

  // ── Inner Core ──
  const innerCore = new THREE.Group();
  innerCore.name = "InnerCore";

  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 2),
    mat("CoreWireframe", { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.35, wireframe: true, transparent: true, opacity: 0.55 })
  );
  ico.name = "Icosahedron";
  innerCore.add(ico);

  const dodec = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.35, 0),
    mat("CoreDodecahedron", { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.2, wireframe: true, transparent: true, opacity: 0.3 })
  );
  dodec.rotation.set(0.3, 0.5, 0);
  dodec.name = "Dodecahedron";
  innerCore.add(dodec);

  const glowSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 20, 20),
    mat("CoreGlow", { color: "#00e5ff", emissive: "#00e5ff", emissiveIntensity: 0.7, transparent: true, opacity: 0.12 })
  );
  glowSphere.name = "GlowSphere";
  innerCore.add(glowSphere);

  const brightPoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    mat("CoreBright", { color: "#ffffff", emissive: "#00e5ff", emissiveIntensity: 2, transparent: true, opacity: 0.6 })
  );
  brightPoint.name = "BrightPoint";
  innerCore.add(brightPoint);

  root.add(innerCore);

  // ── Orbital Layers ──
  LAYERS.forEach((layer, i) => {
    const layerGroup = new THREE.Group();
    layerGroup.name = `Layer_${layer.name}`;

    // Main torus
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(layer.radius, layer.tube, 8, layer.segs),
      mat(`Torus_${layer.name}`, {
        color: layer.color,
        emissive: layer.color,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.45,
        roughness: 0.3,
        metalness: 0.4,
      })
    );
    const tilt = [
      (i * 0.618 * Math.PI) % Math.PI,
      ((i * 0.618 + 0.3) * Math.PI) % Math.PI,
      ((i * 0.618 + 0.7) * Math.PI) % Math.PI,
    ];
    torus.rotation.set(...tilt);
    torus.name = "MainTorus";
    layerGroup.add(torus);

    // Secondary thinner ring
    const thinRing = new THREE.Mesh(
      new THREE.TorusGeometry(layer.radius + 0.02, layer.tube * 0.4, 6, layer.segs),
      mat(`ThinRing_${layer.name}`, {
        color: layer.color,
        emissive: layer.color,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.2,
      })
    );
    thinRing.rotation.set(tilt[0] + 0.05, tilt[1] + 0.05, tilt[2] + 0.05);
    thinRing.name = "ThinRing";
    layerGroup.add(thinRing);

    // Nodes
    const nodeCount = 4 + (i % 3);
    for (let j = 0; j < nodeCount; j++) {
      const angle = (j / nodeCount) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.018 + (i % 2) * 0.008, 8, 8),
        mat(`Node_${layer.name}_${j}`, {
          color: layer.color,
          emissive: layer.color,
          emissiveIntensity: 1.2,
        })
      );
      node.position.set(
        Math.cos(angle) * layer.radius,
        0,
        Math.sin(angle) * layer.radius
      );
      node.name = `Node_${j}`;
      layerGroup.add(node);

      // Node glow
      const nodeGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 8, 8),
        mat(`NodeGlow_${layer.name}_${j}`, {
          color: layer.color,
          emissive: layer.color,
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.15,
        })
      );
      nodeGlow.position.copy(node.position);
      nodeGlow.name = `NodeGlow_${j}`;
      layerGroup.add(nodeGlow);
    }

    // Spokes (first 3 layers)
    if (i < 3) {
      for (let s = 0; s < 6; s++) {
        const angle = (s / 6) * Math.PI * 2;
        const innerR = 0.65;
        const spoke = new THREE.Mesh(
          new THREE.CylinderGeometry(0.003, 0.003, layer.radius - innerR, 4),
          mat(`Spoke_${layer.name}_${s}`, {
            color: layer.color,
            emissive: layer.color,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.25,
          })
        );
        spoke.position.set(
          Math.cos(angle) * ((innerR + layer.radius) / 2),
          0,
          Math.sin(angle) * ((innerR + layer.radius) / 2)
        );
        spoke.rotation.z = angle + Math.PI / 2;
        spoke.name = `Spoke_${s}`;
        layerGroup.add(spoke);
      }
    }

    root.add(layerGroup);
  });

  // ── Data Pathways ──
  const pathways = new THREE.Group();
  pathways.name = "DataPathways";

  const pathwayColors = ["#00e5ff", "#69f0ae", "#ffb74d", "#e040fb"];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const length = 0.3 + (i % 3) * 0.1;
    const r = 0.7;

    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.002, length, 4),
      mat(`Pathway_${i}`, {
        color: pathwayColors[i % 4],
        emissive: pathwayColors[i % 4],
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.35,
      })
    );
    line.position.set(
      Math.cos(angle) * (r + length / 2),
      0,
      Math.sin(angle) * (r + length / 2)
    );
    line.rotation.z = angle + Math.PI / 2;
    line.name = `Line_${i}`;
    pathways.add(line);

    const endpoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 6, 6),
      mat(`Endpoint_${i}`, {
        color: pathwayColors[i % 4],
        emissive: pathwayColors[i % 4],
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.6,
      })
    );
    endpoint.position.set(
      Math.cos(angle) * (r + length),
      0,
      Math.sin(angle) * (r + length)
    );
    endpoint.name = `Endpoint_${i}`;
    pathways.add(endpoint);
  }

  root.add(pathways);

  // ── Code Fragments ──
  const fragments = new THREE.Group();
  fragments.name = "CodeFragments";

  const fragColors = ["#00e5ff", "#69f0ae", "#ffb74d", "#e040fb", "#ff8a80"];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = 3.5 + Math.random() * 0.5;
    const frag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.08 + Math.random() * 0.12, 0.006),
      mat(`Fragment_${i}`, {
        color: fragColors[i % 5],
        emissive: fragColors[i % 5],
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.2,
        doubleSide: true,
      })
    );
    frag.position.set(
      Math.cos(angle) * r,
      (Math.random() - 0.5) * 1.5,
      Math.sin(angle) * r
    );
    frag.name = `Fragment_${i}`;
    fragments.add(frag);
  }

  root.add(fragments);

  // ── Energy Ring ──
  const energyRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.005, 4, 100),
    mat("EnergyRing", {
      color: "#00e5ff",
      emissive: "#00e5ff",
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.12,
    })
  );
  energyRing.rotation.x = Math.PI / 2;
  energyRing.name = "EnergyRing";
  root.add(energyRing);

  return root;
}

/* ═══════════════════════════════════════════════════════════════
   MAIN — Generate and save both models
   ═══════════════════════════════════════════════════════════════ */
async function main() {
  console.log("🔧 Generating GLB models...\n");

  // Workstation
  console.log("  → Building workstation...");
  const wsScene = new THREE.Scene();
  wsScene.name = "WorkstationScene";
  const ws = buildWorkstation();
  wsScene.add(ws);

  const wsBuffer = await exportToGLB(wsScene);
  const wsPath = join(OUTPUT_DIR, "workstation.glb");
  writeFileSync(wsPath, wsBuffer);
  console.log(`  ✓ Saved: ${wsPath} (${(wsBuffer.length / 1024).toFixed(1)} KB)`);

  // Engineering Core
  console.log("  → Building engineering core...");
  const ecScene = new THREE.Scene();
  ecScene.name = "EngineeringCoreScene";
  const ec = buildEngineeringCore();
  ecScene.add(ec);

  const ecBuffer = await exportToGLB(ecScene);
  const ecPath = join(OUTPUT_DIR, "engineering-core.glb");
  writeFileSync(ecPath, ecBuffer);
  console.log(`  ✓ Saved: ${ecPath} (${(ecBuffer.length / 1024).toFixed(1)} KB)`);

  console.log("\n✅ All models generated successfully!");
}

main().catch((err) => {
  console.error("❌ Generation failed:", err);
  process.exit(1);
});
