// Textures procédurales du sanctuaire — portage JavaScript de
// 3d-experience-studio (src/three/sanctumTextures.ts).
import * as THREE from "three";

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createGodRayTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const vert = ctx.createLinearGradient(0, 0, 0, h);
    vert.addColorStop(0, "rgba(255, 234, 168, 0.20)");
    vert.addColorStop(0.45, "rgba(224, 184, 92, 0.075)");
    vert.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = vert;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-in";
    const horiz = ctx.createLinearGradient(0, 0, w, 0);
    horiz.addColorStop(0, "rgba(0,0,0,0)");
    horiz.addColorStop(0.5, "rgba(0,0,0,1)");
    horiz.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = horiz;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Basalte procédural : éclats minéraux, fractures capillaires, poli irrégulier. */
export function createObsidianSurfaceTextures() {
  const size = 256;
  const color = document.createElement("canvas");
  const rough = document.createElement("canvas");
  const bump = document.createElement("canvas");
  for (const canvas of [color, rough, bump]) {
    canvas.width = size;
    canvas.height = size;
  }
  const c = color.getContext("2d");
  const r = rough.getContext("2d");
  const b = bump.getContext("2d");
  if (c && r && b) {
    c.fillStyle = "#17140f";
    c.fillRect(0, 0, size, size);
    r.fillStyle = "#a6a6a6";
    r.fillRect(0, 0, size, size);
    b.fillStyle = "#808080";
    b.fillRect(0, 0, size, size);

    for (let i = 0; i < 9000; i++) {
      const x = Math.floor(seeded(i + 11) * size);
      const y = Math.floor(seeded(i + 37) * size);
      const light = seeded(i + 71) > 0.54;
      const alpha = 0.025 + seeded(i + 91) * 0.09;
      c.fillStyle = light ? `rgba(151,132,91,${alpha})` : `rgba(0,0,0,${alpha})`;
      c.fillRect(x, y, 1 + (i % 2), 1);
      const rv = Math.round(118 + seeded(i + 113) * 86);
      r.fillStyle = `rgb(${rv},${rv},${rv})`;
      r.fillRect(x, y, 1, 1);
      const bv = Math.round(105 + seeded(i + 137) * 48);
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(x, y, 1, 1);
    }

    for (let i = 0; i < 18; i++) {
      const x = seeded(i + 301) * size;
      const y = seeded(i + 337) * size;
      c.beginPath();
      b.beginPath();
      c.moveTo(x, y);
      b.moveTo(x, y);
      for (let j = 1; j < 5; j++) {
        const px = x + (seeded(i * 17 + j + 401) - 0.5) * 70 * j;
        const py = y + j * 15 + seeded(i * 13 + j + 449) * 18;
        c.lineTo(px, py);
        b.lineTo(px, py);
      }
      c.strokeStyle = "rgba(0,0,0,0.24)";
      c.lineWidth = 0.65;
      c.stroke();
      b.strokeStyle = "rgba(55,55,55,0.5)";
      b.lineWidth = 0.8;
      b.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(color);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(rough);
  const bumpMap = new THREE.CanvasTexture(bump);
  for (const tex of [colorMap, roughnessMap, bumpMap]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 7);
    tex.anisotropy = 4;
  }
  return { colorMap, roughnessMap, bumpMap };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 7) {
  const words = text.split(" ");
  let line = "";
  let lineIndex = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      line = word;
      lineIndex += 1;
      if (lineIndex >= maxLines) return;
    } else {
      line = test;
    }
  }
  if (line && lineIndex < maxLines) ctx.fillText(line, x, y + lineIndex * lineHeight);
}

/**
 * Affiche de monolithe : cadre physique, boulons, motif de lame architecturale,
 * titre métallique et texte éditorial. C'est l'affiche de chaque salle.
 */
export function createMonolithPlaqueTexture(eyebrow, headline, subline, accentHex) {
  const w = 768;
  const h = 960;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#1b1812");
    grad.addColorStop(0.48, "#100f0c");
    grad.addColorStop(1, "#080807");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const spot = ctx.createRadialGradient(w * 0.72, h * 0.18, 12, w * 0.72, h * 0.18, 510);
    spot.addColorStop(0, `${accentHex}2e`);
    spot.addColorStop(0.55, `${accentHex}0c`);
    spot.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Grain minéral fin et grille éditoriale discrète.
    for (let i = 0; i < 12500; i++) {
      const x = seeded(i + 701) * w;
      const y = seeded(i + 751) * h;
      ctx.fillStyle = seeded(i + 799) > 0.5 ? "rgba(255,244,213,0.025)" : "rgba(0,0,0,0.055)";
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.strokeStyle = `${accentHex}14`;
    ctx.lineWidth = 1;
    for (let x = 52; x < w; x += 82) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, h - 42);
      ctx.stroke();
    }

    // Motif de lame architecturale — anguleux, jamais d'anneau autour de l'emblème.
    ctx.fillStyle = `${accentHex}12`;
    ctx.beginPath();
    ctx.moveTo(w * 0.64, 0);
    ctx.lineTo(w * 0.82, 0);
    ctx.lineTo(w * 0.42, h);
    ctx.lineTo(w * 0.29, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `${accentHex}75`;
    ctx.beginPath();
    ctx.moveTo(w - 44, 0);
    ctx.lineTo(w - 38, 0);
    ctx.lineTo(w * 0.56, h);
    ctx.lineTo(w * 0.56 - 5, h);
    ctx.closePath();
    ctx.fill();

    // Double cadre physique, coins de repérage et boulons imprimés.
    ctx.strokeStyle = `${accentHex}8a`;
    ctx.lineWidth = 2;
    ctx.strokeRect(25, 25, w - 50, h - 50);
    ctx.strokeStyle = `${accentHex}30`;
    ctx.strokeRect(35, 35, w - 70, h - 70);
    for (const [x, y] of [
      [48, 48],
      [w - 48, 48],
      [48, h - 48],
      [w - 48, h - 48],
    ]) {
      const bolt = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 8);
      bolt.addColorStop(0, "#fff0b5");
      bolt.addColorStop(0.35, accentHex);
      bolt.addColorStop(1, "#352814");
      ctx.fillStyle = bolt;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = accentHex;
    ctx.fillRect(64, 78, 104, 5);
    ctx.font = "600 25px 'Chakra Petch', sans-serif";
    ctx.letterSpacing = "2px";
    wrapText(ctx, String(eyebrow).toUpperCase(), 64, 137, w - 128, 32, 2);

    const lines = String(headline).toUpperCase().split("\n");
    const longest = Math.max(...lines.map((line) => line.length));
    const fontSize = Math.min(100, Math.max(62, 720 / Math.max(7, longest)));
    ctx.font = `900 ${fontSize}px 'Orbitron', sans-serif`;
    ctx.letterSpacing = "-2px";
    lines.forEach((line, index) => {
      const y = 276 + index * (fontSize + 12);
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillText(line, 67, y + 4);
      const metal = ctx.createLinearGradient(64, y - fontSize, 64, y + 8);
      metal.addColorStop(0, "#fff6da");
      metal.addColorStop(0.5, "#e9d69e");
      metal.addColorStop(1, "#a98a48");
      ctx.fillStyle = metal;
      ctx.fillText(line, 64, y);
    });

    const dividerY = 300 + lines.length * (fontSize + 12);
    ctx.fillStyle = `${accentHex}70`;
    ctx.fillRect(64, dividerY, w - 128, 2);
    ctx.fillStyle = accentHex;
    ctx.fillRect(64, dividerY, 118, 4);

    ctx.fillStyle = "#c4bdac";
    ctx.font = "500 30px 'Rajdhani', sans-serif";
    ctx.letterSpacing = "0px";
    wrapText(ctx, subline, 64, dividerY + 68, w - 128, 43, 6);

    ctx.fillStyle = `${accentHex}b0`;
    ctx.font = "700 19px 'Chakra Petch', sans-serif";
    ctx.letterSpacing = "3px";
    ctx.fillText("ELYSIUM · NOT GIVEN. EARNED.", 64, h - 72);
    ctx.fillStyle = `${accentHex}55`;
    ctx.font = "500 15px 'Chakra Petch', sans-serif";
    ctx.fillText("OBSIDIENNE / OR DIVIN · COLLECTION 2026", 64, h - 42);

    // Le logo officiel reste intact : il n'est imprimé qu'en filigrane.
    const logo = new Image();
    logo.onload = () => {
      ctx.save();
      ctx.globalAlpha = 0.055;
      const targetWidth = 390;
      const targetHeight = targetWidth * (logo.naturalHeight / logo.naturalWidth);
      ctx.drawImage(logo, w - targetWidth - 30, 160, targetWidth, targetHeight);
      ctx.restore();
      tex.needsUpdate = true;
    };
    logo.src = "/brand/logo-vertical-gold.png";
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
