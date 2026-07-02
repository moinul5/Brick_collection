import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ============================================================================
// SIMPLEX 2D NOISE — Proper coherent noise (Stefan Gustavson's algorithm)
// Produces smooth, organic, non-repeating values in range [-1, 1]
// ============================================================================
const GRAD3 = [[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];

// Build a seeded permutation table
function buildPerm(seed) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = p[i]; p[i] = p[j]; p[j] = tmp;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  return perm;
}

const PERM = buildPerm(42);

function simplex2D(xin, yin) {
  const F2 = 0.5 * (Math.sqrt(3) - 1);
  const G2 = (3 - Math.sqrt(3)) / 6;

  const s = (xin + yin) * F2;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const t = (i + j) * G2;

  const x0 = xin - (i - t);
  const y0 = yin - (j - t);

  const i1 = x0 > y0 ? 1 : 0;
  const j1 = x0 > y0 ? 0 : 1;

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;

  const ii = i & 255;
  const jj = j & 255;
  const gi0 = PERM[ii + PERM[jj]] & 7;
  const gi1 = PERM[ii + i1 + PERM[jj + j1]] & 7;
  const gi2 = PERM[ii + 1 + PERM[jj + 1]] & 7;

  let n0 = 0, n1 = 0, n2 = 0;

  let t0 = 0.5 - x0 * x0 - y0 * y0;
  if (t0 > 0) { t0 *= t0; n0 = t0 * t0 * (GRAD3[gi0][0] * x0 + GRAD3[gi0][1] * y0); }

  let t1 = 0.5 - x1 * x1 - y1 * y1;
  if (t1 > 0) { t1 *= t1; n1 = t1 * t1 * (GRAD3[gi1][0] * x1 + GRAD3[gi1][1] * y1); }

  let t2 = 0.5 - x2 * x2 - y2 * y2;
  if (t2 > 0) { t2 *= t2; n2 = t2 * t2 * (GRAD3[gi2][0] * x2 + GRAD3[gi2][1] * y2); }

  return 70 * (n0 + n1 + n2); // [-1, 1]
}

// ============================================================================
// FRACTAL BROWNIAN MOTION — Multi-octave simplex for natural organic detail
// ============================================================================
function fbm(x, y, octaves, lacunarity, persistence, scale) {
  let value = 0, amplitude = 1, frequency = scale, maxVal = 0;
  for (let i = 0; i < octaves; i++) {
    value += simplex2D(x * frequency, y * frequency) * amplitude;
    maxVal += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  return value / maxVal;
}

// ============================================================================
// VORONOI CELLULAR NOISE — Natural pore/cell distribution
// Returns F1 (distance to nearest cell center): small near pores, large between
// ============================================================================
function hashCell(cx, cy) {
  // Deterministic pseudo-random point position within a grid cell
  let h1 = Math.sin(cx * 127.1 + cy * 311.7) * 43758.5453;
  let h2 = Math.sin(cx * 269.5 + cy * 183.3) * 28741.3215;
  return { x: h1 - Math.floor(h1), y: h2 - Math.floor(h2) };
}

function voronoiF1(x, y, scale) {
  const sx = x * scale;
  const sy = y * scale;
  const ix = Math.floor(sx);
  const iy = Math.floor(sy);
  let minDist = 10;

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const h = hashCell(cx, cy);
      const px = cx + h.x;
      const py = cy + h.y;
      const d = Math.sqrt((sx - px) * (sx - px) + (sy - py) * (sy - py));
      if (d < minDist) minDist = d;
    }
  }
  return minDist; // [0, ~0.7]
}

// ============================================================================
// SEEDED PRNG for geometry deformation
// ============================================================================
function seededRandom(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// ============================================================================
// PBR TEXTURE GENERATION — Proper noise-based clay surface
// ============================================================================
function useClayTextures() {
  return useMemo(() => {
    const size = 1024;

    // --- HEIGHT MAP ---
    const heightData = new Float32Array(size * size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        const idx = y * size + x;

        // Layer 1: Broad surface undulation (clay warping from drying/firing)
        let h = fbm(u, v, 5, 2.0, 0.5, 4) * 0.25 + 0.5;

        // Layer 2: Medium dents and press marks
        h += fbm(u + 10, v + 10, 3, 2.5, 0.4, 12) * 0.08;

        // Layer 3: Large pores (Voronoi cellular — natural distribution)
        const v1 = voronoiF1(u, v, 25);
        const poreDepth1 = Math.max(0, 0.12 - v1) * 3.5;
        h -= poreDepth1;

        // Layer 4: Fine pores (higher frequency Voronoi)
        const v2 = voronoiF1(u + 5.5, v + 3.3, 60);
        const poreDepth2 = Math.max(0, 0.08 - v2) * 2.5;
        h -= poreDepth2;

        // Layer 5: Micro pores (very fine)
        const v3 = voronoiF1(u + 20.1, v + 15.7, 140);
        const poreDepth3 = Math.max(0, 0.05 - v3) * 1.8;
        h -= poreDepth3;

        // Layer 6: High-frequency clay grain noise
        h += simplex2D(u * 200, v * 200) * 0.015;
        h += simplex2D(u * 400, v * 400) * 0.006;

        // Layer 7: Occasional crack lines (using directional noise)
        const crack = Math.abs(simplex2D(u * 3 + 100, v * 30 + 100));
        if (crack < 0.015) h -= (0.015 - crack) * 8;

        const crack2 = Math.abs(simplex2D(u * 30 + 200, v * 3 + 200));
        if (crack2 < 0.012) h -= (0.012 - crack2) * 6;

        heightData[idx] = Math.max(0, Math.min(1, h));
      }
    }

    // --- HEIGHT TEXTURE (actual surface displacement) ---
    const canvasH = document.createElement('canvas');
    canvasH.width = size;
    canvasH.height = size;
    const ctxH = canvasH.getContext('2d');
    const imgH = ctxH.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const pIdx = idx * 4;
        const val = Math.max(0, Math.min(255, heightData[idx] * 255));

        imgH.data[pIdx] = imgH.data[pIdx + 1] = imgH.data[pIdx + 2] = val;
        imgH.data[pIdx + 3] = 255;
      }
    }
    ctxH.putImageData(imgH, 0, 0);

    // --- ALBEDO (COLOR) MAP ---
    const canvasC = document.createElement('canvas');
    canvasC.width = size;
    canvasC.height = size;
    const ctxC = canvasC.getContext('2d');
    const imgC = ctxC.createImageData(size, size);

    // Base fired-clay color with iron-rich red brick variation.
    const baseR = 182, baseG = 44, baseB = 32;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        const idx = y * size + x;
        const pIdx = idx * 4;
        const h = heightData[idx];

        // Color temperature variation (broad organic shifts)
        const temp = fbm(u + 50, v + 50, 3, 2.0, 0.5, 3) * 0.5; // [-0.5, 0.5]

        // Warm shift (red oxide) vs cool shift (deeper brown-red)
        let r = baseR + temp * 28;
        let g = baseG + temp * 10;
        let b = baseB + temp * 6;

        // Kiln variation: broader baked bands keep the brick from reading flat.
        const fired = fbm(u + 18.7, v + 4.1, 4, 2.1, 0.52, 7);
        r += fired * 22;
        g += fired * 5;
        b += fired * 2;

        // Iron oxide blooms add natural red richness across fired clay.
        const oxide = Math.max(0, fbm(u + 72.4, v + 13.8, 3, 2.0, 0.55, 5) - 0.08);
        r += oxide * 38;
        g -= oxide * 8;
        b -= oxide * 3;

        // Height-driven shading: cavities darker, ridges brighter
        const hShade = (h - 0.5) * 40;
        r += hShade;
        g += hShade * 0.7;
        b += hShade * 0.5;

        // Subtle kiln burn marks (large-scale dark patches)
        const soot = Math.max(0, fbm(u + 100, v + 100, 2, 2.0, 0.5, 2) - 0.3);
        r -= soot * 36;
        g -= soot * 32;
        b -= soot * 28;

        // Very fine grain color noise
        const grain = simplex2D(u * 300 + 500, v * 300 + 500) * 6;
        r += grain;
        g += grain * 0.7;
        b += grain * 0.5;

        // Mineral inclusions and small carbon flecks.
        const mineral = simplex2D(u * 185 + 33, v * 185 + 77);
        if (mineral > 0.72) {
          const f = (mineral - 0.72) / 0.28;
          r += 30 * f;
          g += 18 * f;
          b += 8 * f;
        } else if (mineral < -0.76) {
          const f = (-0.76 - mineral) / 0.24;
          r -= 44 * f;
          g -= 34 * f;
          b -= 24 * f;
        }

        // Subtle warm bright dust (sandy highlights)
        const dust = Math.max(0, fbm(u + 200, v + 200, 2, 2.0, 0.5, 5) - 0.2);
        r += dust * 20;
        g += dust * 12;
        b += dust * 6;

        imgC.data[pIdx]     = Math.max(0, Math.min(255, r));
        imgC.data[pIdx + 1] = Math.max(0, Math.min(255, g));
        imgC.data[pIdx + 2] = Math.max(0, Math.min(255, b));
        imgC.data[pIdx + 3] = 255;
      }
    }
    ctxC.putImageData(imgC, 0, 0);

    // --- NORMAL MAP (Sobel 3x3 from height data) ---
    const canvasN = document.createElement('canvas');
    canvasN.width = size;
    canvasN.height = size;
    const ctxN = canvasN.getContext('2d');
    const imgN = ctxN.createImageData(size, size);

    const nStrength = 3.0;

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const pIdx = (y * size + x) * 4;

        const tl = heightData[(y - 1) * size + (x - 1)];
        const tc = heightData[(y - 1) * size + x];
        const tr = heightData[(y - 1) * size + (x + 1)];
        const ml = heightData[y * size + (x - 1)];
        const mr = heightData[y * size + (x + 1)];
        const bl = heightData[(y + 1) * size + (x - 1)];
        const bc = heightData[(y + 1) * size + x];
        const br = heightData[(y + 1) * size + (x + 1)];

        const du = ((-tl - 2 * ml - bl) + (tr + 2 * mr + br)) * nStrength;
        const dv = ((-tl - 2 * tc - tr) + (bl + 2 * bc + br)) * nStrength;

        const nx = -du;
        const ny = -dv;
        const nz = 1.0;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

        imgN.data[pIdx]     = (nx / len + 1) * 127.5;
        imgN.data[pIdx + 1] = (ny / len + 1) * 127.5;
        imgN.data[pIdx + 2] = (nz / len + 1) * 127.5;
        imgN.data[pIdx + 3] = 255;
      }
    }
    ctxN.putImageData(imgN, 0, 0);

    // --- ROUGHNESS MAP (high roughness overall, pores even rougher) ---
    const canvasR = document.createElement('canvas');
    canvasR.width = size;
    canvasR.height = size;
    const ctxR = canvasR.getContext('2d');
    const imgR = ctxR.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const pIdx = idx * 4;
        const h = heightData[idx];

        // Roughness: still dry clay, but with enough variation to catch light.
        const rough = 0.9 - h * 0.1;
        // Micro variation
        const noise = simplex2D(x * 0.5 + 1000, y * 0.5 + 1000) * 0.018;
        const val = Math.max(0, Math.min(1, rough + noise)) * 255;

        imgR.data[pIdx] = imgR.data[pIdx + 1] = imgR.data[pIdx + 2] = val;
        imgR.data[pIdx + 3] = 255;
      }
    }
    ctxR.putImageData(imgR, 0, 0);

    // --- AO MAP (deep shadows in pores and cavities) ---
    const canvasAO = document.createElement('canvas');
    canvasAO.width = size;
    canvasAO.height = size;
    const ctxAO = canvasAO.getContext('2d');
    const imgAO = ctxAO.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const pIdx = idx * 4;
        const h = heightData[idx];

        // AO: bright on surface (h ≈ 0.5), dark in deep cavities (h ≈ 0)
        const ao = Math.min(1, h * 1.6 + 0.2);
        const val = ao * 255;

        imgAO.data[pIdx] = imgAO.data[pIdx + 1] = imgAO.data[pIdx + 2] = val;
        imgAO.data[pIdx + 3] = 255;
      }
    }
    ctxAO.putImageData(imgAO, 0, 0);

    // Create Three.js textures
    const map = new THREE.CanvasTexture(canvasC);
    const heightMap = new THREE.CanvasTexture(canvasH);
    const normalMap = new THREE.CanvasTexture(canvasN);
    const roughnessMap = new THREE.CanvasTexture(canvasR);
    const aoMap = new THREE.CanvasTexture(canvasAO);

    [heightMap, normalMap, roughnessMap, aoMap].forEach(t => {
      t.colorSpace = THREE.NoColorSpace;
    });
    map.colorSpace = THREE.SRGBColorSpace;

    [map, heightMap, normalMap, roughnessMap, aoMap].forEach(t => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
    });

    return { map, heightMap, normalMap, roughnessMap, aoMap };
  }, []);
}

// ============================================================================
// CROWN LOGO ENGRAVING (bump map for front face)
// ============================================================================
function useLogoEngraving() {
  return useMemo(() => {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, sz, sz);
    ctx.filter = 'blur(1.8px)';
    ctx.fillStyle = '#000';

    const cx = sz / 2, cy = sz / 2 - 35, s = 135;

    // Crown
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.35, cy + s * 0.05);
    ctx.lineTo(cx - s * 0.42, cy - s * 0.22);
    ctx.lineTo(cx - s * 0.2, cy - s * 0.1);
    ctx.lineTo(cx, cy - s * 0.32);
    ctx.lineTo(cx + s * 0.2, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.42, cy - s * 0.22);
    ctx.lineTo(cx + s * 0.35, cy + s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - s * 0.38, cy + s * 0.06, s * 0.76, s * 0.045);

    // Brick stack
    const bricks = [
      [cx - s * 0.16, cy + s * 0.14, s * 0.32, s * 0.1],
      [cx - s * 0.34, cy + s * 0.26, s * 0.32, s * 0.1],
      [cx + s * 0.02, cy + s * 0.26, s * 0.32, s * 0.1],
      [cx - s * 0.44, cy + s * 0.38, s * 0.26, s * 0.1],
      [cx - s * 0.13, cy + s * 0.38, s * 0.26, s * 0.1],
      [cx + s * 0.18, cy + s * 0.38, s * 0.26, s * 0.1],
    ];
    bricks.forEach(([bx, by, bw, bh]) => ctx.fillRect(bx, by, bw, bh));

    ctx.font = '600 40px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BRICKÉ', cx, cy + s * 0.72);

    return new THREE.CanvasTexture(c);
  }, []);
}

function useTextEngraving(text) {
  return useMemo(() => {
    const label = (text || '').trim().toUpperCase();
    if (!label) return null;

    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, sz, sz);

    const cx = sz / 2;
    const cy = sz / 2;
    const maxWidth = sz * 0.68;
    let fontSize = 64;

    do {
      ctx.font = `800 ${fontSize}px "Inter", "Playfair Display", Georgia, serif`;
      fontSize -= 2;
    } while (ctx.measureText(label).width > maxWidth && fontSize > 28);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft low area around the letters so the bump map reads as carved clay.
    ctx.save();
    ctx.filter = 'blur(5px)';
    ctx.fillStyle = '#777';
    ctx.fillText(label, cx, cy + 4);
    ctx.restore();

    // Slight raised clay lip on the upper edge of the cut.
    ctx.lineWidth = Math.max(2, fontSize * 0.055);
    ctx.strokeStyle = '#f4f4f4';
    ctx.strokeText(label, cx - 1.5, cy - 2);

    // Deepest part of the engraving.
    ctx.fillStyle = '#050505';
    ctx.fillText(label, cx, cy + 1);

    // Fine inner shadow for sharper letter walls.
    ctx.lineWidth = Math.max(1, fontSize * 0.035);
    ctx.strokeStyle = '#202020';
    ctx.strokeText(label, cx, cy + 1);

    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [text]);
}

// ============================================================================
// BRICK COMPONENT
// ============================================================================
const Brick = React.memo(function Brick({
  position = [0, 0.8, 0],
  rotation = [0.15, -0.4, 0],
  scale = 1.0,
  floating = true,
  mouseOffset,
  engravingMap = null,
  engravingText = '',
}) {
  const brickRef = useRef();
  const textures = useClayTextures();
  const defaultEngraving = useLogoEngraving();
  const textEngraving = useTextEngraving(engravingText);
  const activeEngraving = engravingMap || textEngraving || defaultEngraving;

  useEffect(() => {
    return () => {
      textures.map.dispose();
      textures.heightMap.dispose();
      textures.normalMap.dispose();
      textures.roughnessMap.dispose();
      textures.aoMap.dispose();
      defaultEngraving.dispose();
      textEngraving?.dispose();
    };
  }, [textures, defaultEngraving, textEngraving]);

  // ========================================================================
  // GEOMETRY — High-subdivision box with handmade imperfections
  // Standing: 1.1 × 2.3 × 0.75 (≈230×110×75mm)
  // ========================================================================
  const brickGeometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(1.1, 2.3, 0.75, 64, 96, 48);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    const rng = seededRandom(12345);

    // Corner chip locations
    const chips = [];
    for (let c = 0; c < 14; c++) {
      chips.push({
        x: (rng() > 0.5 ? 1 : -1) * 0.55,
        y: (rng() > 0.5 ? 1 : -1) * 1.15,
        z: (rng() > 0.5 ? 1 : -1) * 0.375,
        r: 0.06 + rng() * 0.12,
        d: 0.02 + rng() * 0.05,
      });
    }

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const halfX = 0.55, halfY = 1.15, halfZ = 0.375;
      const dx = halfX - Math.abs(v.x);
      const dy = halfY - Math.abs(v.y);
      const dz = halfZ - Math.abs(v.z);

      // Surface waves (clay warping)
      const wave = Math.sin(v.x * 3.2 + 1.7) * Math.cos(v.z * 2.8) * 0.018
        + Math.sin(v.y * 5.5 + 0.4) * Math.cos(v.x * 4.1) * 0.012
        + Math.sin(v.x * 12 + v.y * 8) * 0.004;

      // Edge erosion
      const et = 0.08;
      if (dx < et && dz < et) {
        const e = Math.max(0, Math.sin(v.y * 40 + 2.1) * 0.022 + Math.cos(v.y * 85 + 1.3) * 0.012 + Math.sin(v.y * 150) * 0.005 + (rng() - 0.5) * 0.008);
        v.x -= Math.sign(v.x) * e; v.z -= Math.sign(v.z) * e * 0.75;
      }
      if (dy < et && dz < et) {
        const e = Math.max(0, Math.sin(v.x * 40 + 0.8) * 0.022 + Math.cos(v.x * 85 + 2.5) * 0.012 + Math.sin(v.x * 150) * 0.005 + (rng() - 0.5) * 0.008);
        v.y -= Math.sign(v.y) * e; v.z -= Math.sign(v.z) * e * 0.75;
      }
      if (dx < et && dy < et) {
        const e = Math.max(0, Math.sin(v.z * 40 + 3.0) * 0.022 + Math.cos(v.z * 85 + 0.5) * 0.012 + Math.sin(v.z * 150) * 0.005 + (rng() - 0.5) * 0.008);
        v.x -= Math.sign(v.x) * e; v.y -= Math.sign(v.y) * e * 0.75;
      }

      // Soft bevel
      const bv = 0.05;
      if (dx < bv) v.x -= Math.sign(v.x) * (bv - dx) * 0.45;
      if (dy < bv) v.y -= Math.sign(v.y) * (bv - dy) * 0.45;
      if (dz < bv) v.z -= Math.sign(v.z) * (bv - dz) * 0.45;

      // Corner chips
      for (const cp of chips) {
        const dist = Math.sqrt((v.x - cp.x) ** 2 + (v.y - cp.y) ** 2 + (v.z - cp.z) ** 2);
        if (dist < cp.r) {
          const f = 1 - dist / cp.r;
          v.x -= Math.sign(v.x) * f * cp.d;
          v.y -= Math.sign(v.y) * f * cp.d * 0.8;
          v.z -= Math.sign(v.z) * f * cp.d * 0.6;
        }
      }

      // Asymmetry
      if (v.y < -1.0) v.y += (rng() - 0.3) * 0.003;
      else if (v.y > 1.0) v.y += (rng() - 0.5) * 0.01;

      // Micro bumps
      const m = 0.003;
      pos.setXYZ(i, v.x + (rng() - 0.5) * m, v.y + wave + (rng() - 0.5) * m, v.z + (rng() - 0.5) * m);
    }

    geo.setAttribute('uv2', geo.attributes.uv.clone());
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => { return () => brickGeometry.dispose(); }, [brickGeometry]);

  // ========================================================================
  // PBR MATERIAL — Physically based fired clay
  // ========================================================================
  const materials = useMemo(() => {
    const base = new THREE.MeshPhysicalMaterial({
      map: textures.map,
      displacementMap: textures.heightMap,
      displacementScale: 0.026,
      displacementBias: -0.01,
      normalMap: textures.normalMap,
      normalScale: new THREE.Vector2(1.65, 1.65),
      roughnessMap: textures.roughnessMap,
      roughness: 0.82,
      metalness: 0.0,
      aoMap: textures.aoMap,
      aoMapIntensity: 0.9,
      clearcoat: 0.045,
      clearcoatRoughness: 0.78,
      envMapIntensity: 0.62,
      specularIntensity: 0.38,
      specularColor: new THREE.Color('#f0b08a'),
      sheen: 0.0,
    });

    const arr = [];
    for (let i = 0; i < 6; i++) {
      if (i === 4) {
        const front = base.clone();
        front.bumpMap = activeEngraving;
        front.bumpScale = engravingText ? 0.018 : 0.008;
        arr.push(front);
      } else {
        arr.push(base);
      }
    }
    return arr;
  }, [textures, activeEngraving, engravingText]);

  useEffect(() => { return () => materials.forEach(m => m.dispose()); }, [materials]);

  // ========================================================================
  // ANIMATION
  // ========================================================================
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!brickRef.current) return;
    if (floating) {
      brickRef.current.position.y = position[1] + Math.sin(t * 1.1) * 0.06;
      brickRef.current.rotation.y = rotation[1] + Math.sin(t * 0.15) * 0.05;
    } else {
      brickRef.current.position.y = position[1];
      brickRef.current.rotation.y = rotation[1];
    }
    if (mouseOffset) {
      brickRef.current.rotation.x = rotation[0] + mouseOffset.y * 0.18;
      brickRef.current.rotation.z = rotation[2] - mouseOffset.x * 0.18;
      brickRef.current.position.x = position[0] + mouseOffset.x * 0.15;
    }
  });

  return (
    <mesh
      ref={brickRef}
      position={position}
      rotation={rotation}
      scale={scale}
      geometry={brickGeometry}
      material={materials}
      castShadow
      receiveShadow
    />
  );
});

export default Brick;
