import * as THREE from 'three';
import { IllustratedSceneKey } from '../types/gift';

export interface ProceduralTextureBundle {
  paperAlbedo: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  auroraHalo: THREE.CanvasTexture;
  portraitTexture: THREE.CanvasTexture;
  vinylGroove: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Draws a warm, painterly illustrated keepsake scene onto an HTML5 2D canvas.
 */
export function drawIllustratedMemory(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sceneKey: IllustratedSceneKey | 'portrait',
  recipientName = 'Lallu baby',
) {
  ctx.save();

  if (sceneKey === 'portrait') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#FFF0F5');
    bg.addColorStop(0.5, '#FFD1DF');
    bg.addColorStop(1, '#F7A1C4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const bokeh = [
      { x: w * 0.2, y: h * 0.22, r: w * 0.16, col: 'rgba(255, 240, 198, 0.34)' },
      { x: w * 0.78, y: h * 0.18, r: w * 0.19, col: 'rgba(255, 190, 232, 0.32)' },
      { x: w * 0.85, y: h * 0.5, r: w * 0.12, col: 'rgba(165, 230, 255, 0.22)' },
      { x: w * 0.14, y: h * 0.62, r: w * 0.1, col: 'rgba(255, 224, 150, 0.22)' },
    ];
    bokeh.forEach((b) => {
      const rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      rg.addColorStop(0, b.col);
      rg.addColorStop(1, 'rgba(255, 245, 214, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(95, 42, 62, 0.38)';
    ctx.lineWidth = w * 0.006;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.14);
    ctx.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.96, h * 0.12);
    ctx.stroke();

    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      const lx = w * (0.04 + 0.92 * t);
      const ly = h * (0.14 * (1 - t) * (1 - t) + 0.26 * 2 * (1 - t) * t + 0.12 * t * t);
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.05);
      glow.addColorStop(0, 'rgba(255, 250, 220, 0.98)');
      glow.addColorStop(0.4, 'rgba(255, 206, 128, 0.55)');
      glow.addColorStop(1, 'rgba(255, 206, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, w * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3B1E2E';
    ctx.beginPath();
    ctx.ellipse(w * 0.36, h * 0.88, w * 0.25, h * 0.28, -0.1, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F2C5A5';
    ctx.beginPath();
    ctx.ellipse(w * 0.39, h * 0.48, w * 0.125, h * 0.15, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2B1722';
    ctx.beginPath();
    ctx.ellipse(w * 0.38, h * 0.41, w * 0.14, h * 0.11, -0.12, Math.PI * 0.92, Math.PI * 2.15);
    ctx.fill();
    ctx.strokeStyle = '#6B3B38';
    ctx.lineWidth = w * 0.008;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(w * 0.36, h * 0.47, w * 0.014, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.43, h * 0.465, w * 0.014, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.395, h * 0.525, w * 0.032, 0.2, Math.PI - 0.25);
    ctx.stroke();

    ctx.fillStyle = '#9D4F78';
    ctx.beginPath();
    ctx.ellipse(w * 0.64, h * 0.92, w * 0.24, h * 0.26, 0.12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#532B24';
    ctx.beginPath();
    ctx.ellipse(w * 0.61, h * 0.62, w * 0.16, h * 0.21, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F6CEB2';
    ctx.beginPath();
    ctx.ellipse(w * 0.59, h * 0.56, w * 0.115, h * 0.135, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4A2520';
    ctx.beginPath();
    ctx.ellipse(w * 0.595, h * 0.49, w * 0.125, h * 0.085, 0.14, Math.PI * 0.95, Math.PI * 2.1);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 114, 146, 0.32)';
    ctx.beginPath();
    ctx.arc(w * 0.54, h * 0.585, w * 0.025, 0, Math.PI * 2);
    ctx.arc(w * 0.64, h * 0.605, w * 0.025, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B3B38';
    ctx.beginPath();
    ctx.arc(w * 0.555, h * 0.555, w * 0.013, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.625, h * 0.57, w * 0.013, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.585, h * 0.61, w * 0.028, 0.25, Math.PI - 0.15);
    ctx.stroke();

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.55);
    vig.addColorStop(0, 'rgba(255, 240, 245, 0)');
    vig.addColorStop(1, 'rgba(184, 37, 95, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle floating cherry blossom petals in the portrait
    const petals = [
      { x: w * 0.16, y: h * 0.28, r: 0.4 },
      { x: w * 0.82, y: h * 0.24, r: -0.5 },
      { x: w * 0.2, y: h * 0.72, r: 0.9 },
      { x: w * 0.84, y: h * 0.66, r: -0.3 },
    ];
    petals.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.022, w * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = 'rgba(74, 25, 44, 0.92)';
    ctx.font = `italic 700 ${Math.round(w * 0.066)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`For ${recipientName}`, w * 0.5, h * 0.91);
  } else if (sceneKey === 'cafe') {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#FBE2B9');
    bg.addColorStop(0.55, '#F0B88D');
    bg.addColorStop(1, '#A96B5A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 250, 224, 0.34)';
    ctx.beginPath();
    ctx.moveTo(w * 0.1, 0);
    ctx.lineTo(w * 0.58, 0);
    ctx.lineTo(w * 0.88, h);
    ctx.lineTo(w * 0.32, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFF7EB';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.86, w * 0.54, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawCup = (cx: number, cy: number, color: string) => {
      ctx.fillStyle = 'rgba(82, 34, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx + 6, cy + h * 0.08, w * 0.12, h * 0.04, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.085, cy - h * 0.07, w * 0.17, h * 0.14, 14);
      ctx.fill();

      ctx.fillStyle = '#B8764C';
      ctx.beginPath();
      ctx.ellipse(cx, cy - h * 0.06, w * 0.075, h * 0.026, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF5E6';
      ctx.beginPath();
      ctx.arc(cx - w * 0.012, cy - h * 0.062, w * 0.014, 0, Math.PI * 2);
      ctx.arc(cx + w * 0.012, cy - h * 0.062, w * 0.014, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 252, 245, 0.65)';
      ctx.lineWidth = w * 0.008;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.015, cy - h * 0.12);
      ctx.quadraticCurveTo(cx - w * 0.04, cy - h * 0.18, cx - w * 0.005, cy - h * 0.24);
      ctx.stroke();
    };

    drawCup(w * 0.34, h * 0.72, '#F7D4DE');
    drawCup(w * 0.66, h * 0.74, '#D9C2F2');

    ctx.fillStyle = '#E8A55F';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.85, w * 0.09, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sceneKey === 'sunset') {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.66);
    sky.addColorStop(0, '#5E4B9E');
    sky.addColorStop(0.45, '#E47DA8');
    sky.addColorStop(1, '#FFD59E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.66);

    const sunGrad = ctx.createRadialGradient(w * 0.52, h * 0.58, 0, w * 0.52, h * 0.58, w * 0.24);
    sunGrad.addColorStop(0, '#FFF6D8');
    sunGrad.addColorStop(0.45, 'rgba(255, 214, 150, 0.85)');
    sunGrad.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.58, w * 0.24, 0, Math.PI * 2);
    ctx.fill();

    const sea = ctx.createLinearGradient(0, h * 0.64, 0, h);
    sea.addColorStop(0, '#D47B9E');
    sea.addColorStop(0.45, '#5E417B');
    sea.addColorStop(1, '#2D1A44');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.64, w, h * 0.36);

    ctx.fillStyle = 'rgba(255, 236, 185, 0.55)';
    for (let i = 0; i < 12; i++) {
      const ry = h * (0.67 + i * 0.025);
      const rw = w * (0.24 - i * 0.014);
      ctx.fillRect(w * 0.52 - rw * 0.5, ry, rw, h * 0.008);
    }

    ctx.fillStyle = '#24112E';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.2, h * 0.62, w * 0.34, h * 0.78);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  } else if (sceneKey === 'rooftop') {
    const night = ctx.createLinearGradient(0, 0, 0, h);
    night.addColorStop(0, '#161032');
    night.addColorStop(0.6, '#3A2464');
    night.addColorStop(1, '#82407A');
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 42; i++) {
      const sx = (((i * 79) % 97) / 100) * w;
      const sy = (((i * 43) % 62) / 100) * h;
      const sr = (i % 3 === 0 ? 2.8 : 1.5) * (w / 512);
      ctx.fillStyle = i % 4 === 0 ? '#FFE8A3' : i % 3 === 0 ? '#9BF4FF' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFF4CC';
    ctx.beginPath();
    ctx.arc(w * 0.76, h * 0.24, w * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241848';
    ctx.beginPath();
    ctx.arc(w * 0.79, h * 0.22, w * 0.072, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 224, 165, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.38);
    ctx.quadraticCurveTo(w * 0.5, h * 0.58, w, h * 0.35);
    ctx.stroke();

    for (let i = 1; i <= 8; i++) {
      const t = i / 9;
      const bx = w * t;
      const by = h * (0.38 * (1 - t) * (1 - t) + 0.58 * 2 * (1 - t) * t + 0.35 * t * t);
      const glow = ctx.createRadialGradient(bx, by, 0, bx, by, w * 0.055);
      glow.addColorStop(0, '#FFF8D6');
      glow.addColorStop(0.4, 'rgba(255, 190, 120, 0.55)');
      glow.addColorStop(1, 'rgba(255, 190, 120, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, w * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#140C28';
    const bars = [0.18, 0.24, 0.14, 0.28, 0.2, 0.25, 0.16, 0.22];
    bars.forEach((bh, idx) => {
      const bw = w / bars.length;
      ctx.fillRect(idx * bw, h * (1 - bh), bw + 2, h * bh);
    });
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#C7E6FF');
    sky.addColorStop(0.55, '#FAD2E6');
    sky.addColorStop(1, '#FFF1D9');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#6B4249';
    ctx.lineWidth = w * 0.022;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, h * 0.28);
    ctx.quadraticCurveTo(w * 0.38, h * 0.18, w * 0.82, h * 0.34);
    ctx.stroke();

    const clusters = [
      [0.14, 0.24, 0.11],
      [0.28, 0.2, 0.13],
      [0.46, 0.22, 0.12],
      [0.64, 0.27, 0.11],
      [0.78, 0.32, 0.09],
      [0.36, 0.32, 0.08],
    ];
    clusters.forEach(([cx, cy, r]) => {
      const g = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, w * r);
      g.addColorStop(0, '#FFF5F9');
      g.addColorStop(0.65, '#F8A9C8');
      g.addColorStop(1, 'rgba(248, 169, 200, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * cx, h * cy, w * r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#F79AC0';
    for (let i = 0; i < 18; i++) {
      const px = (((i * 59 + 23) % 94) / 100) * w;
      const py = (((i * 41 + 35) % 60 + 35) / 100) * h;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(i * 0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.018, h * 0.009, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

export function createMemoryDataUrl(sceneKey: IllustratedSceneKey, recipientName: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawIllustratedMemory(ctx, 640, 480, sceneKey, recipientName);
  }
  return canvas.toDataURL('image/jpeg', 0.9);
}

export function updatePortraitCanvasTexture(
  texture: THREE.CanvasTexture,
  recipientName: string,
  customImageUrl?: string,
) {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (!customImageUrl) {
    drawIllustratedMemory(ctx, canvas.width, canvas.height, 'portrait', recipientName);
    texture.needsUpdate = true;
    return;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    texture.needsUpdate = true;
  };
  img.onerror = () => {
    drawIllustratedMemory(ctx, canvas.width, canvas.height, 'portrait', recipientName);
    texture.needsUpdate = true;
  };
  img.src = customImageUrl;
}

export function createProceduralTextures(
  maxAnisotropy: number,
  recipientName: string,
  customPortraitUrl?: string,
): ProceduralTextureBundle {
  const safeAniso = Math.min(maxAnisotropy, 4);

  // 1. Fine Sakura-Blush Cotton Paper (lightweight 256px albedo + bump)
  const paperCanvas = document.createElement('canvas');
  paperCanvas.width = 256;
  paperCanvas.height = 256;
  const pctx = paperCanvas.getContext('2d')!;
  pctx.fillStyle = '#FFF0F5';
  pctx.fillRect(0, 0, 256, 256);

  const paperBumpCanvas = document.createElement('canvas');
  paperBumpCanvas.width = 256;
  paperBumpCanvas.height = 256;
  const pbctx = paperBumpCanvas.getContext('2d')!;
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = (i * 131) % 256;
    const y = (i * 197) % 256;
    const len = 3 + (i % 7);
    pctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(110,66,185,0.08)';
    pctx.fillRect(x, y, len, 1);
    pbctx.fillStyle = i % 2 === 0 ? '#929292' : '#6E6E6E';
    pbctx.fillRect(x, y, len, 1);
  }

  const paperAlbedo = new THREE.CanvasTexture(paperCanvas);
  paperAlbedo.colorSpace = THREE.SRGBColorSpace;
  paperAlbedo.anisotropy = safeAniso;

  const paperBump = new THREE.CanvasTexture(paperBumpCanvas);

  // 2. Soft Radial Contact Shadow Texture (128px is silky smooth and ultra-fast)
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const sctx = shCanvas.getContext('2d')!;
  const rg = sctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  rg.addColorStop(0, 'rgba(4, 2, 12, 0.72)');
  rg.addColorStop(0.55, 'rgba(4, 2, 12, 0.32)');
  rg.addColorStop(1, 'rgba(4, 2, 12, 0)');
  sctx.fillStyle = rg;
  sctx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shCanvas);

  // 3. Additive Radial Glow Sprite (64px is plenty for soft additive bokeh)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 64;
  glowCanvas.height = 64;
  const gctx = glowCanvas.getContext('2d')!;
  const gg = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gg.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gg.addColorStop(0.28, 'rgba(255, 255, 255, 0.78)');
  gg.addColorStop(0.6, 'rgba(255, 255, 255, 0.22)');
  gg.addColorStop(1, 'rgba(255, 255, 255, 0)');
  gctx.fillStyle = gg;
  gctx.fillRect(0, 0, 64, 64);
  const glowSprite = new THREE.CanvasTexture(glowCanvas);
  glowSprite.colorSpace = THREE.SRGBColorSpace;

  // 4. Luminous Multi-Color Aurora Floor Halo Ring Texture (256px)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hctx = haloCanvas.getContext('2d')!;
  const hgrad = hctx.createConicGradient(0, 128, 128);
  hgrad.addColorStop(0, '#FF5CA8');
  hgrad.addColorStop(0.25, '#9D6BFF');
  hgrad.addColorStop(0.5, '#4CE8FF');
  hgrad.addColorStop(0.75, '#FFD166');
  hgrad.addColorStop(1, '#FF5CA8');
  hctx.fillStyle = hgrad;
  hctx.fillRect(0, 0, 256, 256);

  hctx.globalCompositeOperation = 'destination-in';
  const maskGrad = hctx.createRadialGradient(128, 128, 64, 128, 128, 128);
  maskGrad.addColorStop(0, 'rgba(255,255,255,0)');
  maskGrad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  maskGrad.addColorStop(0.72, 'rgba(255,255,255,0.68)');
  maskGrad.addColorStop(1, 'rgba(255,255,255,0)');
  hctx.fillStyle = maskGrad;
  hctx.fillRect(0, 0, 256, 256);

  const auroraHalo = new THREE.CanvasTexture(haloCanvas);
  auroraHalo.colorSpace = THREE.SRGBColorSpace;

  // 5. Portrait Medallion Texture (512px)
  const portCanvas = document.createElement('canvas');
  portCanvas.width = 512;
  portCanvas.height = 512;
  const portraitTexture = new THREE.CanvasTexture(portCanvas);
  portraitTexture.colorSpace = THREE.SRGBColorSpace;
  portraitTexture.anisotropy = safeAniso;
  updatePortraitCanvasTexture(portraitTexture, recipientName, customPortraitUrl);

  // 6. Glossy Grooved Vinyl LP Texture (512px crisp grooves & pink label)
  const vCanvas = document.createElement('canvas');
  vCanvas.width = 512;
  vCanvas.height = 512;
  const vctx = vCanvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  vctx.fillStyle = '#0D0B12';
  vctx.fillRect(0, 0, 512, 512);

  const sweep = vctx.createConicGradient(0.4, cx, cy);
  sweep.addColorStop(0.0, '#100E18');
  sweep.addColorStop(0.11, '#3A3252');
  sweep.addColorStop(0.18, '#14111E');
  sweep.addColorStop(0.48, '#0D0B14');
  sweep.addColorStop(0.61, '#44355E');
  sweep.addColorStop(0.69, '#120F1B');
  sweep.addColorStop(1.0, '#100E18');
  vctx.fillStyle = sweep;
  vctx.beginPath();
  vctx.arc(cx, cy, 252, 0, Math.PI * 2);
  vctx.fill();

  for (let r = 94; r < 248; r += 2.6) {
    const isTrackGap = Math.abs(r - 138) < 1.5 || Math.abs(r - 185) < 1.5 || Math.abs(r - 226) < 1.5;
    vctx.strokeStyle = isTrackGap
      ? 'rgba(255, 165, 220, 0.25)'
      : Math.floor(r) % 5 === 0
        ? 'rgba(255, 255, 255, 0.09)'
        : 'rgba(0, 0, 0, 0.42)';
    vctx.lineWidth = isTrackGap ? 1.5 : 0.8;
    vctx.beginPath();
    vctx.arc(cx, cy, r, 0, Math.PI * 2);
    vctx.stroke();
  }

  const labelGrad = vctx.createRadialGradient(cx - 12, cy - 12, 6, cx, cy, 88);
  labelGrad.addColorStop(0, '#FFA3CE');
  labelGrad.addColorStop(0.55, '#FF68A8');
  labelGrad.addColorStop(1, '#C93878');
  vctx.fillStyle = labelGrad;
  vctx.beginPath();
  vctx.arc(cx, cy, 88, 0, Math.PI * 2);
  vctx.fill();

  vctx.strokeStyle = 'rgba(255, 232, 182, 0.72)';
  vctx.lineWidth = 2.2;
  vctx.beginPath();
  vctx.arc(cx, cy, 78, 0, Math.PI * 2);
  vctx.stroke();

  vctx.fillStyle = '#FFF6F9';
  vctx.font = 'italic 700 20px Georgia, serif';
  vctx.textAlign = 'center';
  vctx.fillText(`For ${recipientName}`, cx, cy - 26);

  vctx.fillStyle = 'rgba(255, 240, 245, 0.85)';
  vctx.font = '600 11px monospace';
  vctx.fillText('SIDE A · 33⅓ RPM', cx, cy + 44);

  vctx.fillStyle = '#090612';
  vctx.beginPath();
  vctx.arc(cx, cy, 12, 0, Math.PI * 2);
  vctx.fill();

  const vinylGroove = new THREE.CanvasTexture(vCanvas);
  vinylGroove.colorSpace = THREE.SRGBColorSpace;
  vinylGroove.anisotropy = safeAniso;

  return {
    paperAlbedo,
    paperBump,
    contactShadow,
    glowSprite,
    auroraHalo,
    portraitTexture,
    vinylGroove,
    dispose: () => {
      paperAlbedo.dispose();
      paperBump.dispose();
      contactShadow.dispose();
      glowSprite.dispose();
      auroraHalo.dispose();
      portraitTexture.dispose();
      vinylGroove.dispose();
    },
  };
}
