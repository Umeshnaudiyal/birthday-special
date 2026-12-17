import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface FlowerGardenViewProps {
  recipientName: string;
  senderName: string;
  onBackToBoxes: () => void;
  onNextSection: () => void;
}

type FlowerKind = 'sunflower' | 'peonyPink' | 'peonyCoral' | 'ivoryBloom' | 'peachBloom' | 'bud';
type SpriteKey = FlowerKind | 'sunflowerDim';

interface StemLeaf {
  t: number;
  side: -1 | 1;
  size: number;
  angle: number;
}

interface GardenFlower {
  xNorm: number;
  heightNorm: number;
  bend: number;
  layer: 0 | 1 | 2;
  kind: FlowerKind;
  radius: number;
  startDelay: number;
  growDuration: number;
  bloomDuration: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  stemWidth: number;
  stemColor: string;
  leafColor: string;
  leaves: StemLeaf[];
}

interface GrassBlade {
  xNorm: number;
  heightNorm: number;
  lean: number;
  width: number;
  shadeIdx: number;
  phase: number;
  delay: number;
}

interface FireflyMote {
  xNorm: number;
  yNorm: number;
  r: number;
  speed: number;
  phase: number;
  color: string;
}

const GRASS_SHADES = ['#74C69D', '#52B788', '#95D5B2', '#6AB08C', '#88C9A1', '#B7E4C7'];

function easeOutCubic(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

function easeOutBack(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  const c1 = 1.35;
  const c3 = c1 + 1;
  const m = c - 1;
  return 1 + c3 * m * m * m + c1 * m * m;
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Pre-renders every flower head ONCE onto offscreen canvases (128x128) so each frame
 * draws a single GPU-accelerated drawImage() instead of 36+ rotated Bezier paths & gradients.
 */
function buildFlowerSpriteCache(): Record<SpriteKey, HTMLCanvasElement> {
  const size = 128;
  const half = size / 2;
  const r = 46;

  const makeCanvas = (draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    ctx.translate(half, half);
    draw(ctx);
    return c;
  };

  const renderSunflower = (ctx: CanvasRenderingContext2D, dim: boolean) => {
    const petalCount = 18;
    ctx.fillStyle = dim ? '#996D18' : '#E59A10';
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((i / petalCount) * Math.PI * 2 + 0.14);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.25);
      ctx.quadraticCurveTo(r * 0.2, -r * 0.65, 0, -r * 1.12);
      ctx.quadraticCurveTo(-r * 0.2, -r * 0.65, 0, -r * 0.25);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = dim ? '#B88924' : '#FFCA28';
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((i / petalCount) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.22);
      ctx.quadraticCurveTo(r * 0.17, -r * 0.62, 0, -r * 1.04);
      ctx.quadraticCurveTo(-r * 0.17, -r * 0.62, 0, -r * 0.22);
      ctx.fill();
      ctx.restore();
    }
    const coreR = r * 0.42;
    const coreGrad = ctx.createRadialGradient(-coreR * 0.2, -coreR * 0.2, coreR * 0.1, 0, 0, coreR);
    coreGrad.addColorStop(0, '#5A3418');
    coreGrad.addColorStop(0.68, '#381C0C');
    coreGrad.addColorStop(1, '#241007');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 210, 96, 0.58)';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * coreR * 0.72, Math.sin(a) * coreR * 0.72, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const renderPeony = (
    ctx: CanvasRenderingContext2D,
    outerCol: string,
    midCol: string,
    innerCol: string,
    centerCol: string,
  ) => {
    const rings = [
      { count: 10, dist: r * 0.46, pr: r * 0.48, col: outerCol, rot: 0 },
      { count: 9, dist: r * 0.34, pr: r * 0.4, col: midCol, rot: 0.35 },
      { count: 7, dist: r * 0.22, pr: r * 0.32, col: innerCol, rot: 0.7 },
      { count: 5, dist: r * 0.11, pr: r * 0.22, col: outerCol, rot: 1.1 },
    ];
    for (let ri = 0; ri < rings.length; ri++) {
      const ring = rings[ri];
      ctx.fillStyle = ring.col;
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2 + ring.rot;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * ring.dist, Math.sin(a) * ring.dist, ring.pr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = centerCol;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  };

  return {
    sunflower: makeCanvas((ctx) => renderSunflower(ctx, false)),
    sunflowerDim: makeCanvas((ctx) => renderSunflower(ctx, true)),
    peonyPink: makeCanvas((ctx) => renderPeony(ctx, '#F8B4CB', '#F492B4', '#FFD1E1', '#D9668E')),
    peonyCoral: makeCanvas((ctx) => renderPeony(ctx, '#E56C82', '#F0889B', '#C94E66', '#8F2940')),
    ivoryBloom: makeCanvas((ctx) => renderPeony(ctx, '#F8F2E4', '#FFFDF8', '#EADCC4', '#D9A84E')),
    peachBloom: makeCanvas((ctx) => renderPeony(ctx, '#F6C694', '#FAD8B2', '#E8A86E', '#B56B38')),
    bud: makeCanvas((ctx) => {
      ctx.fillStyle = '#E05A78';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.35, r * 0.58, r * 1.05, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF99B2';
      ctx.beginPath();
      ctx.ellipse(-r * 0.12, -r * 0.42, r * 0.28, r * 0.72, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }),
  };
}

let _cachedSprites: Record<SpriteKey, HTMLCanvasElement> | null = null;
function getFlowerSprites(): Record<SpriteKey, HTMLCanvasElement> {
  if (!_cachedSprites) {
    _cachedSprites = buildFlowerSpriteCache();
  }
  return _cachedSprites;
}

function buildGardenEntities(seed = 42): {
  layer0: GardenFlower[];
  layer1: GardenFlower[];
  layer2: GardenFlower[];
  backGrass: GrassBlade[];
  frontGrass: GrassBlade[];
  motes: FireflyMote[];
} {
  const rand = createSeededRandom(seed);
  const layer0: GardenFlower[] = [];
  const layer1: GardenFlower[] = [];
  const layer2: GardenFlower[] = [];

  const makeLeaves = (count: number, layer: number): StemLeaf[] => {
    const out: StemLeaf[] = [];
    for (let i = 0; i < count; i++) {
      out.push({
        t: 0.22 + (i / Math.max(1, count)) * 0.48 + (rand() - 0.5) * 0.08,
        side: i % 2 === 0 ? -1 : 1,
        size: (layer === 2 ? 17 : layer === 1 ? 13 : 8) * (0.8 + rand() * 0.45),
        angle: 0.45 + rand() * 0.35,
      });
    }
    return out;
  };

  // Layer 0: 28 tall distant twilight flowers fading softly into the dark background
  const bgKinds: FlowerKind[] = ['peonyCoral', 'peonyPink', 'sunflower', 'peachBloom', 'bud'];
  for (let i = 0; i < 28; i++) {
    const xNorm = (i + 0.3 + rand() * 0.5) / 28;
    const kind = bgKinds[Math.floor(rand() * bgKinds.length)];
    const hue = Math.round(128 + rand() * 18);
    layer0.push({
      xNorm,
      heightNorm: 0.56 + rand() * 0.34,
      bend: (rand() - 0.5) * 75,
      layer: 0,
      kind,
      radius: kind === 'bud' ? 6 : 11 + rand() * 7,
      startDelay: 0.1 + rand() * 1.15,
      growDuration: 1.1 + rand() * 0.65,
      bloomDuration: 0.75 + rand() * 0.4,
      swayPhase: rand() * Math.PI * 2,
      swaySpeed: 0.6 + rand() * 0.45,
      swayAmp: 6 + rand() * 6,
      stemWidth: 1.3 + rand() * 0.6,
      stemColor: `hsla(${hue}, 36%, 24%, 0.48)`,
      leafColor: 'rgba(38, 86, 46, 0.42)',
      leaves: makeLeaves(2, 0),
    });
  }

  // Layer 1: 34 rich midground flowers
  const midKinds: FlowerKind[] = [
    'sunflower',
    'peonyPink',
    'peonyCoral',
    'peachBloom',
    'ivoryBloom',
    'sunflower',
    'peonyPink',
    'bud',
  ];
  for (let i = 0; i < 34; i++) {
    const xNorm = (i + 0.15 + rand() * 0.7) / 34;
    const kind = midKinds[Math.floor(rand() * midKinds.length)];
    const hue = Math.round(122 + rand() * 18);
    layer1.push({
      xNorm,
      heightNorm: 0.28 + rand() * 0.44,
      bend: (rand() - 0.5) * 90,
      layer: 1,
      kind,
      radius: kind === 'bud' ? 7 : kind === 'sunflower' ? 21 + rand() * 9 : 18 + rand() * 10,
      startDelay: 0.35 + rand() * 1.45,
      growDuration: 1.0 + rand() * 0.6,
      bloomDuration: 0.8 + rand() * 0.45,
      swayPhase: rand() * Math.PI * 2,
      swaySpeed: 0.75 + rand() * 0.5,
      swayAmp: 7 + rand() * 8,
      stemWidth: 2.2 + rand() * 1.1,
      stemColor: `hsl(${hue}, 46%, 32%)`,
      leafColor: '#2F7A3E',
      leaves: makeLeaves(3, 1),
    });
  }

  // Layer 2: 24 lush large foreground hero blooms
  const fgKinds: FlowerKind[] = [
    'peonyPink',
    'sunflower',
    'ivoryBloom',
    'peonyCoral',
    'sunflower',
    'peachBloom',
    'peonyPink',
    'ivoryBloom',
  ];
  for (let i = 0; i < 24; i++) {
    const xNorm = (i + 0.2 + rand() * 0.6) / 24;
    const kind = fgKinds[i % fgKinds.length];
    const hue = Math.round(118 + rand() * 16);
    layer2.push({
      xNorm,
      heightNorm: 0.13 + rand() * 0.32,
      bend: (rand() - 0.5) * 65,
      layer: 2,
      kind,
      radius: kind === 'sunflower' ? 27 + rand() * 10 : 24 + rand() * 11,
      startDelay: 0.75 + rand() * 1.45,
      growDuration: 0.9 + rand() * 0.5,
      bloomDuration: 0.85 + rand() * 0.45,
      swayPhase: rand() * Math.PI * 2,
      swaySpeed: 0.85 + rand() * 0.45,
      swayAmp: 6 + rand() * 7,
      stemWidth: 3.1 + rand() * 1.2,
      stemColor: `hsl(${hue}, 52%, 38%)`,
      leafColor: '#3C914B',
      leaves: makeLeaves(3, 2),
    });
  }

  // Dense emerald meadow grass split into back/front arrays and color-batched for 6x faster fills
  const backGrass: GrassBlade[] = [];
  const frontGrass: GrassBlade[] = [];
  for (let i = 0; i < 150; i++) {
    const blade: GrassBlade = {
      xNorm: (i + rand()) / 150,
      heightNorm: 0.08 + rand() * 0.17,
      lean: (rand() - 0.5) * 46,
      width: 2.4 + rand() * 3.4,
      shadeIdx: Math.floor(rand() * GRASS_SHADES.length),
      phase: rand() * Math.PI * 2,
      delay: rand() * 0.85,
    };
    if (i % 2 === 0) backGrass.push(blade);
    else frontGrass.push(blade);
  }
  backGrass.sort((a, b) => a.shadeIdx - b.shadeIdx);
  frontGrass.sort((a, b) => a.shadeIdx - b.shadeIdx);

  const motes: FireflyMote[] = [];
  const moteColors = ['#FFE8A8', '#FFC6DC', '#FFF6DC', '#FFD18C'];
  for (let i = 0; i < 24; i++) {
    motes.push({
      xNorm: rand(),
      yNorm: 0.18 + rand() * 0.78,
      r: 1.1 + rand() * 1.8,
      speed: 0.012 + rand() * 0.018,
      phase: rand() * Math.PI * 2,
      color: moteColors[i % moteColors.length],
    });
  }

  return { layer0, layer1, layer2, backGrass, frontGrass, motes };
}

export const FlowerGardenView: React.FC<FlowerGardenViewProps> = ({
  recipientName,
  senderName,
  onBackToBoxes,
  onNextSection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gardenRef = useRef(buildGardenEntities(77));
  const startTimeRef = useRef<number>(performance.now());
  const [quoteVisible, setQuoteVisible] = useState(false);

  const restartBloom = useCallback(() => {
    audioEngine.playRomanticChord();
    gardenRef.current = buildGardenEntities(Math.floor(Math.random() * 9000) + 10);
    startTimeRef.current = performance.now();
    setQuoteVisible(false);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / rect.width;
    const clickYFromBottom = 1 - (e.clientY - rect.top) / rect.height;
    const heightNorm = Math.max(0.16, Math.min(0.74, clickYFromBottom));
    const kinds: FlowerKind[] = ['sunflower', 'peonyPink', 'ivoryBloom', 'peonyCoral', 'peachBloom'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const elapsedNow = (performance.now() - startTimeRef.current) / 1000;

    const fg = gardenRef.current.layer2;
    if (fg.length > 52) fg.shift();
    fg.push({
      xNorm,
      heightNorm,
      bend: (Math.random() - 0.5) * 45,
      layer: 2,
      kind,
      radius: kind === 'sunflower' ? 30 : 27,
      startDelay: elapsedNow,
      growDuration: 0.85,
      bloomDuration: 0.75,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.9,
      swayAmp: 7,
      stemWidth: 3.2,
      stemColor: 'hsl(124, 52%, 38%)',
      leafColor: '#3C914B',
      leaves: [
        { t: 0.35, side: -1, size: 16, angle: 0.55 },
        { t: 0.58, side: 1, size: 15, angle: 0.55 },
      ],
    });
    audioEngine.playKeyClick(Math.floor(Math.random() * 5) + 2);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Opaque 2D context enables browser compositor fast path
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const sprites = getFlowerSprites();
    startTimeRef.current = performance.now();
    audioEngine.playRomanticChord();

    let rafId = 0;
    let quoteTriggered = false;
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    // Pre-rendered midnight + warm twilight mist background buffer (rebuilt only on resize!)
    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d', { alpha: false })!;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgCanvas.width = Math.max(1, Math.floor(viewW));
      bgCanvas.height = Math.max(1, Math.floor(viewH));
      const sky = bgCtx.createLinearGradient(0, 0, 0, viewH);
      sky.addColorStop(0, '#FFF6F9');
      sky.addColorStop(0.55, '#FFE8F0');
      sky.addColorStop(1, '#FFD6E5');
      bgCtx.fillStyle = sky;
      bgCtx.fillRect(0, 0, viewW, viewH);
      const mist = bgCtx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.52,
        10,
        viewW * 0.5,
        viewH * 0.52,
        Math.max(viewW, viewH) * 0.52,
      );
      mist.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      mist.addColorStop(0.5, 'rgba(255, 214, 228, 0.35)');
      mist.addColorStop(1, 'rgba(255, 232, 240, 0)');
      bgCtx.fillStyle = mist;
      bgCtx.fillRect(0, 0, viewW, viewH);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawGrassBatch = (
      blades: GrassBlade[],
      elapsed: number,
      w: number,
      h: number,
      heightMult: number,
      swaySpeed: number,
      swayScale: number,
    ) => {
      let currentShade = -1;
      for (let i = 0; i < blades.length; i++) {
        const g = blades[i];
        const gp = easeOutCubic((elapsed - g.delay) / 0.95);
        if (gp <= 0) continue;

        if (g.shadeIdx !== currentShade) {
          if (currentShade !== -1) ctx.fill();
          currentShade = g.shadeIdx;
          ctx.fillStyle = GRASS_SHADES[currentShade];
          ctx.beginPath();
        }

        const gx = g.xNorm * w;
        const gh = g.heightNorm * h * heightMult * gp;
        const sway = Math.sin(elapsed * swaySpeed + g.phase) * swayScale * gp;
        ctx.moveTo(gx - g.width, h + 4);
        ctx.quadraticCurveTo(
          gx + g.lean * 0.35 + sway * 0.5,
          h - gh * 0.55,
          gx + g.lean + sway,
          h - gh,
        );
        ctx.quadraticCurveTo(
          gx + g.lean * 0.35 + g.width * 0.4 + sway * 0.5,
          h - gh * 0.55,
          gx + g.width,
          h + 4,
        );
      }
      if (currentShade !== -1) ctx.fill();
    };

    const drawFlowerLayer = (
      list: GardenFlower[],
      elapsed: number,
      w: number,
      h: number,
      scaleFactor: number,
    ) => {
      const spriteScaleRatio = 128 / 92; // 128px canvas for 2 * 46px bloom radius
      for (let i = 0; i < list.length; i++) {
        const fl = list[i];
        const localT = elapsed - fl.startDelay;
        if (localT <= 0) continue;

        const growP = easeOutCubic(localT / fl.growDuration);
        const bloomRaw = (localT - fl.growDuration * 0.72) / fl.bloomDuration;
        const bloomP = bloomRaw < 0 ? 0 : bloomRaw > 1 ? 1 : bloomRaw;

        const baseX = fl.xNorm * w;
        const baseY = h + 10;
        const fullH = fl.heightNorm * h;
        const sway = Math.sin(elapsed * fl.swaySpeed + fl.swayPhase) * fl.swayAmp * growP;

        const tipX = baseX + (fl.bend * scaleFactor + sway) * growP;
        const tipY = baseY - fullH * growP;
        const ctrlX = baseX + (fl.bend * 0.45 * scaleFactor + sway * 0.4) * growP;
        const ctrlY = baseY - fullH * 0.52 * growP;

        // Organic curved stem
        ctx.strokeStyle = fl.stemColor;
        ctx.lineWidth = fl.stemWidth * scaleFactor;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();

        // Sprouting botanical leaves
        ctx.fillStyle = fl.leafColor;
        for (let li = 0; li < fl.leaves.length; li++) {
          const leaf = fl.leaves[li];
          if (growP < leaf.t + 0.08) continue;
          const leafOpen = easeOutCubic((growP - leaf.t) / 0.25);
          const u = leaf.t / Math.max(0.01, growP);
          const uC = u > 0.92 ? 0.92 : u;
          const invU = 1 - uC;
          const lx = invU * invU * baseX + 2 * invU * uC * ctrlX + uC * uC * tipX;
          const ly = invU * invU * baseY + 2 * invU * uC * ctrlY + uC * uC * tipY;
          const lLen = leaf.size * scaleFactor * leafOpen;

          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(leaf.side * leaf.angle - 0.15);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(leaf.side * lLen * 0.6, -lLen * 0.55, leaf.side * lLen * 1.15, -lLen * 0.95);
          ctx.quadraticCurveTo(leaf.side * lLen * 0.45, -lLen * 0.12, 0, 0);
          ctx.fill();
          ctx.restore();
        }

        // Single GPU-accelerated pre-rendered bloom sprite blit!
        if (bloomP > 0.01) {
          const open = easeOutBack(bloomP);
          const drawSize = fl.radius * 2 * scaleFactor * spriteScaleRatio * open;
          const spriteKey: SpriteKey =
            fl.kind === 'sunflower' && fl.layer === 0 ? 'sunflowerDim' : fl.kind;
          const img = sprites[spriteKey];

          ctx.save();
          if (fl.layer === 0) ctx.globalAlpha = 0.46;
          else if (fl.layer === 1) ctx.globalAlpha = 0.94;
          ctx.translate(tipX, tipY);
          ctx.rotate((sway / 120) * 0.7);
          ctx.drawImage(img, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        }
      }
    };

    const render = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const elapsed = (now - startTimeRef.current) / 1000;
      const w = viewW;
      const h = viewH;
      const scaleFactor = Math.min(1.15, Math.max(0.7, w / 1280));

      if (!quoteTriggered && elapsed >= 3.2) {
        quoteTriggered = true;
        setQuoteVisible(true);
      }

      // 1. Single fast blit of cached midnight + warm mist background
      ctx.drawImage(bgCanvas, 0, 0, w, h);

      const { layer0, layer1, layer2, backGrass, frontGrass, motes } = gardenRef.current;

      // 2. Subtle rising golden & rose pollen motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const yPos = (((m.yNorm - elapsed * m.speed) % 1) + 1) % 1;
        const xPos = m.xNorm * w + Math.sin(elapsed * 0.8 + m.phase) * 18;
        ctx.globalAlpha = Math.max(0.06, 0.25 + Math.sin(elapsed * 1.9 + m.phase) * 0.2);
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(xPos, yPos * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Layered midnight garden meadow (far blooms → mid blooms → back grass → hero blooms → front grass)
      drawFlowerLayer(layer0, elapsed, w, h, scaleFactor);
      drawFlowerLayer(layer1, elapsed, w, h, scaleFactor);
      drawGrassBatch(backGrass, elapsed, w, h, 1.0, 1.1, 7);
      drawFlowerLayer(layer2, elapsed, w, h, scaleFactor);
      drawGrassBatch(frontGrass, elapsed, w, h, 0.85, 1.25, 8);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      className="fixed inset-0 z-20 overflow-hidden bg-[#FFF6F9]"
      aria-label="Cherry Blossom Flower Garden"
    >
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="fixed inset-0 w-full h-full block cursor-pointer"
        title="Click anywhere in the garden to bloom another flower"
      />

      {/* Top Navigation Controls */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-3 pointer-events-none">
        <button
          type="button"
          onClick={onBackToBoxes}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Gift Boxes</span>
        </button>

        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={restartBloom}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay Bloom</span>
          </button>

          <button
            type="button"
            onClick={onNextSection}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] hover:brightness-105 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(255,92,151,0.35)] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Next: Unwrap Final Box</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Editorial Luxury Quote — Fades Gracefully Above the Blooming Flowers When Animation Completes */}
      <div
        className={`relative z-10 pointer-events-none max-w-3xl mx-auto px-6 pt-6 sm:pt-10 text-center transition-all duration-1000 ease-out ${
          quoteVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8255F] mb-3 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
          <span>Blooming Only For {recipientName}</span>
        </div>

        <h1 className="font-display italic font-semibold text-3xl sm:text-5xl lg:text-[54px] leading-[1.15] text-transparent bg-clip-text bg-gradient-to-r from-[#B8255F] via-[#FF5C97] to-[#D6336C]">
          “Even a garden of a hundred cherry blossoms pales beside your grace — beautiful blooms for the most beautiful girl in my world.”
        </h1>

        <p className="mt-3 font-display italic text-lg sm:text-xl font-semibold text-[#7A3B52]">
          — Forever admiring you, {senderName}
        </p>

        <p className="mt-2 text-[11px] font-medium text-[#8C4A63]">
          Tap anywhere in the garden to bloom another flower
        </p>
      </div>
    </section>
  );
};
