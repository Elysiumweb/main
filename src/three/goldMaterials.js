// Matériaux or du logo 3D — portage JavaScript de 3d-experience-studio
// (src/three/goldMaterials.ts).
import * as THREE from "three";

function createBrushedMetalMap() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const wave = Math.sin(y * 0.45) * 14 + Math.cos(y * 1.9) * 10;
      const v = Math.max(92, Math.min(182, Math.round(132 + wave)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 420; i++) {
      const sx = (i * 73) % size;
      const sy = (i * 41) % size;
      const sw = 18 + (i % 54);
      const bright = i % 2 === 0 ? 195 : 85;
      ctx.fillStyle = `rgba(${bright},${bright},${bright},0.18)`;
      ctx.fillRect(sx, sy, sw, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255, 232, 165, 0.56)");
    g.addColorStop(0.28, "rgba(216, 180, 96, 0.24)");
    g.addColorStop(0.62, "rgba(145, 104, 42, 0.08)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSanctuaryFloorTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, size / 2);
    bg.addColorStop(0, "rgba(216, 186, 103, 0.16)");
    bg.addColorStop(0.45, "rgba(180, 140, 62, 0.06)");
    bg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(216, 186, 103, 0.22)";
    ctx.lineWidth = 1;
    [70, 130, 190, 240].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = "rgba(216, 186, 103, 0.14)";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
      ctx.lineTo(cx + Math.cos(a) * 245, cy + Math.sin(a) * 245);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGoldMaterialBundle() {
  const brushedMap = createBrushedMetalMap();
  const glowTexture = createGlowTexture();
  const floorTexture = createSanctuaryFloorTexture();

  const faceMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#e3c572"),
    metalness: 0.92,
    roughness: 0.3,
    roughnessMap: brushedMap,
    bumpMap: brushedMap,
    bumpScale: 0.018,
    clearcoat: 0.68,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.95,
    emissive: new THREE.Color("#523c10"),
    emissiveIntensity: 0.24,
  });

  const bevelMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#f3de98"),
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.26,
    envMapIntensity: 2.2,
    emissive: new THREE.Color("#6b4e16"),
    emissiveIntensity: 0.28,
  });

  return {
    faceMaterial,
    bevelMaterial,
    glowTexture,
    floorTexture,
    dispose: () => {
      brushedMap.dispose();
      glowTexture.dispose();
      floorTexture.dispose();
      faceMaterial.dispose();
      bevelMaterial.dispose();
    },
  };
}
