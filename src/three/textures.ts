"use client";

import * as THREE from "three";
import type { Fragrance } from "@/data/fragrances";

const labelCache = new Map<string, THREE.CanvasTexture>();
let walnutTexCache: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
let travertineTexCache: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;

/**
 * Generates a 1024x768 cotton-rag paper label texture with metallic gold framing
 * and warm-tinted stock to prevent ACES filmic tone mapping from bleaching highlights.
 */
export function getLabelTexture(fragrance: Fragrance): THREE.CanvasTexture {
  const cached = labelCache.get(fragrance.id);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const isDarkLabel =
    fragrance.labelText === "#eee4da" ||
    fragrance.labelText === "#e9dccb" ||
    fragrance.labelText === "#efe5d8" ||
    fragrance.labelText === "#eadbcb";

  // Base cotton-stock paper
  ctx.fillStyle = fragrance.labelBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical cotton-rag texture & paper fibers
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(43,20,22,0.025)" : "rgba(255,248,238,0.032)";
    ctx.fillRect(x, y, 3, 1.5);
  }

  // Soft vignette around label perimeter for tactile depth
  const edgeGrad = ctx.createRadialGradient(
    512,
    384,
    220,
    512,
    384,
    640
  );
  edgeGrad.addColorStop(0, "rgba(0,0,0,0)");
  edgeGrad.addColorStop(1, "rgba(43,20,22,0.08)");
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer metallic gold foil border
  ctx.strokeStyle = "#cfa54e";
  ctx.lineWidth = 5;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

  // Inner fine rule
  ctx.strokeStyle = isDarkLabel
    ? "rgba(238,228,218,0.28)"
    : "rgba(43,20,22,0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, canvas.width - 108, canvas.height - 108);

  ctx.fillStyle = fragrance.labelText;
  ctx.textAlign = "center";

  // Top Maison brand
  ctx.font = "600 34px sans-serif";
  ctx.fillText("C O N S E I", canvas.width / 2, 146);

  ctx.font = "500 20px sans-serif";
  ctx.globalAlpha = 0.72;
  ctx.fillText("MAISON DE PARFUM  •  GRASSE", canvas.width / 2, 192);
  ctx.globalAlpha = 1;

  // Gold foil ornament divider
  ctx.fillStyle = "#cfa54e";
  ctx.fillRect(canvas.width / 2 - 82, 232, 164, 2.5);

  // Fragrance Name
  ctx.fillStyle = fragrance.labelText;
  const parts = fragrance.name.split(" ");
  if (parts.length >= 2) {
    ctx.font = "italic 600 88px Georgia, serif";
    ctx.fillText(parts[0], canvas.width / 2, 368);
    ctx.fillText(parts.slice(1).join(" "), canvas.width / 2, 468);
  } else {
    ctx.font = "italic 600 96px Georgia, serif";
    ctx.fillText(fragrance.name, canvas.width / 2, 420);
  }

  // Bottom number & concentration
  ctx.font = "500 21px sans-serif";
  ctx.globalAlpha = 0.78;
  ctx.fillText(
    `N° ${fragrance.number}   •   EXTRAIT DE PARFUM   •   ${fragrance.concentration}`,
    canvas.width / 2,
    632
  );
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  labelCache.set(fragrance.id, tex);
  return tex;
}

/**
 * Procedural 1024px walnut wood grain color + bump maps.
 */
export function getWalnutTextures(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  if (walnutTexCache) return walnutTexCache;

  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#68422b";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave =
      Math.sin(y * 0.036) * 0.5 +
      Math.sin(y * 0.11 + 1.4) * 0.3 +
      Math.cos(y * 0.25) * 0.2;
    const lum = Math.floor(wave * 20);
    const r = Math.min(255, Math.max(0, 106 + lum));
    const g = Math.min(255, Math.max(0, 68 + Math.floor(lum * 0.72)));
    const b = Math.min(255, Math.max(0, 44 + Math.floor(lum * 0.5)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 1);

    const bVal = Math.min(255, Math.max(0, 128 + lum * 2));
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 950; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 70 + Math.random() * 240;
    cCtx.fillStyle = "rgba(38, 20, 12, 0.16)";
    cCtx.fillRect(x, y, w, 2);
    bCtx.fillStyle = "rgba(40, 40, 40, 0.22)";
    bCtx.fillRect(x, y, w, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;

  walnutTexCache = { map, bump };
  return walnutTexCache;
}

/**
 * Procedural 1024px travertine stone color + bump maps.
 */
export function getTravertineTextures(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  if (travertineTexCache) return travertineTexCache;

  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#ded0bd";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#999999";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    const shift = Math.sin(y * 0.028) * 11 + (Math.random() - 0.5) * 9;
    const r = Math.min(255, Math.max(0, 222 + shift));
    const g = Math.min(255, Math.max(0, 208 + shift * 0.9));
    const b = Math.min(255, Math.max(0, 189 + shift * 0.8));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 4);
  }

  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 8 + Math.random() * 44;
    const h = 2 + Math.random() * 5;
    cCtx.fillStyle = "rgba(130, 108, 86, 0.25)";
    cCtx.fillRect(x, y, w, h);
    bCtx.fillStyle = "rgba(35, 35, 35, 0.45)";
    bCtx.fillRect(x, y, w, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;

  travertineTexCache = { map, bump };
  return travertineTexCache;
}
