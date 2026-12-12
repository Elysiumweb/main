// Textures procédurales du sanctuaire — portage JavaScript de
// 3d-experience-studio (src/three/sanctumTextures.ts).
import * as THREE from "three";

export function createGodRayTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const vert = ctx.createLinearGradient(0, 0, 0, h);
    vert.addColorStop(0, "rgba(255, 234, 168, 0.24)");
    vert.addColorStop(0.45, "rgba(224, 184, 92, 0.10)");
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

/** Réduit la taille de police jusqu'à ce que `text` tienne dans `maxWidth`. */
function fitFont(ctx, text, weight, size, minSize, maxWidth) {
  let fontSize = size;
  ctx.font = `${weight} ${fontSize}px sans-serif`;
  while (ctx.measureText(text).width > maxWidth && fontSize > minSize) {
    fontSize -= 2;
    ctx.font = `${weight} ${fontSize}px sans-serif`;
  }
}

export function createMonolithPlaqueTexture(eyebrow, headline, subline, accentHex, options = {}) {
  const w = options.width ?? 512;
  const h = options.height ?? 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#14120e");
    grad.addColorStop(1, "#0b0a08");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.22, 10, w * 0.5, h * 0.22, 340);
    spot.addColorStop(0, `${accentHex}33`);
    spot.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Crisp technical border & corner ticks
    ctx.strokeStyle = `${accentHex}88`;
    ctx.lineWidth = options.border ?? 3;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Accent top bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(46, 56, 72, 4);

    // Eyebrow
    ctx.fillStyle = accentHex;
    fitFont(ctx, eyebrow.toUpperCase(), 600, 22, 14, w - 92);
    ctx.fillText(eyebrow.toUpperCase(), 46, 102);

    // Giant headline
    ctx.fillStyle = "#f7f3e8";
    fitFont(ctx, headline.toUpperCase(), 900, 78, 34, w - 92);
    ctx.fillText(headline.toUpperCase(), 46, 224);

    // Divider line
    ctx.fillStyle = `${accentHex}66`;
    ctx.fillRect(46, 266, w - 92, 2);

    // Wrapped subline
    ctx.fillStyle = "#b8b1a2";
    ctx.font = "500 28px sans-serif";
    const words = subline.split(" ");
    let line = "";
    let y = 330;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 92) {
        ctx.fillText(line, 46, y);
        line = word;
        y += 40;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 46, y);

    // Footer stamp
    ctx.fillStyle = `${accentHex}aa`;
    ctx.font = "700 18px sans-serif";
    ctx.fillText("ELYSIUM · NOT GIVEN. EARNED.", 46, h - 52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
