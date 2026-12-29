/**
 * Hatched Stop-Motion Boil Typography Engine
 *
 * Closely replicates the hand-drawn blueprint title style from the reference video:
 * - Bold geometric sans-serif (黑体) glyph mass
 * - Diagonal hatched stripes running bottom-left to top-right
 * - Organic pitted chalk/risograph speckles inside the letterforms
 * - Subtle turbulent rough-edge displacement
 * - Discrete 5-frame "on-threes" stop-motion boil cycle (~8-10 fps)
 * - Soft directional shadow for crisp lift over paper or blueprint grounds
 */

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1920;

/** Exact vertical metrics measured from ___01__Sequence_01__e8c4da88.mp4 (1080x1920) */
export const REFERENCE_TEXT_METRICS = {
  yTopPct: 4.06,
  yBottomPct: 9.84,
  yCenterPct: 6.95,
  xLeftPct: 9.63,
  xRightPct: 85.74,
  pixelHeight: 111,
};

export type PaletteId = 'blueprint-blue' | 'sketch-charcoal' | 'copper-amber' | 'blueprint-banner';
export type LayoutMode = 'single' | 'double';
export type EntranceMode = 'immediate' | 'pop';

export interface TitlePalette {
  id: PaletteId;
  name: string;
  description: string;
  swatchPrimary: string;
  swatchStripe: string;
  baseColor: string;
  stripeColor: string;
  speckleColor: string;
  edgeColor: string;
  shadowColor: string;
  bannerBg?: {
    top: string;
    bottom: string;
    gridMajor: string;
    gridMinor: string;
    bottomFade?: boolean;
  };
}

export const TITLE_PALETTES: Record<PaletteId, TitlePalette> = {
  'blueprint-blue': {
    id: 'blueprint-blue',
    name: '蓝图钴蓝',
    description: '呼应参考视频蓝图色系，在米白手绘纸面上对比鲜明',
    swatchPrimary: '#1E408A',
    swatchStripe: '#4E7AD0',
    baseColor: '#254C9E',
    stripeColor: '#5D88DB',
    speckleColor: '#122652',
    edgeColor: 'rgba(14, 30, 68, 0.35)',
    shadowColor: 'rgba(20, 38, 78, 0.24)',
  },
  'sketch-charcoal': {
    id: 'sketch-charcoal',
    name: '手绘炭墨',
    description: '与电路手绘原稿的钢笔轮廓线条完全统一',
    swatchPrimary: '#232833',
    swatchStripe: '#565F73',
    baseColor: '#282E3B',
    stripeColor: '#5E687D',
    speckleColor: '#11141B',
    edgeColor: 'rgba(16, 20, 28, 0.32)',
    shadowColor: 'rgba(20, 24, 32, 0.20)',
  },
  'copper-amber': {
    id: 'copper-amber',
    name: '铜线暖棕',
    description: '取色自原动画导线与灯泡暖光，课堂氛围更柔和',
    swatchPrimary: '#983B1D',
    swatchStripe: '#D67042',
    baseColor: '#A14222',
    stripeColor: '#DC7D4E',
    speckleColor: '#5B1F0B',
    edgeColor: 'rgba(72, 24, 8, 0.30)',
    shadowColor: 'rgba(92, 34, 14, 0.22)',
  },
  'blueprint-banner': {
    id: 'blueprint-banner',
    name: '原版蓝图横幅',
    description: '1:1 复刻参考视频的深蓝方格纸与冰白斜线文字',
    swatchPrimary: '#183E88',
    swatchStripe: '#D3E2F2',
    baseColor: '#DCE8F7',
    stripeColor: '#97B0D8',
    speckleColor: '#5A73A8',
    edgeColor: 'rgba(235, 244, 255, 0.35)',
    shadowColor: 'rgba(5, 16, 48, 0.55)',
    bannerBg: {
      top: '#173A80',
      bottom: '#1D4696',
      gridMajor: 'rgba(175, 206, 255, 0.22)',
      gridMinor: 'rgba(175, 206, 255, 0.08)',
    },
  },
};

export interface TitleConfig {
  text: string;
  paletteId: PaletteId;
  layoutMode: LayoutMode;
  yCenterPct: number; // % of 1920px height
  fontSize: number; // px on 1080px canvas
  letterSpacing: number; // px on 1080px canvas
  boilFps: number; // discrete frames per second (ref measured ~8-10 fps)
  wobbleAmount: number; // per-char + whole-line sway/shake multiplier (0 - 2.0)
  roughness: number; // edge displacement amplitude in px (0 - 5)
  stripeSpacing: number; // px between diagonal hatch lines (9 - 22)
  speckleIntensity: number; // 0 - 1
  textOpacity: number; // 0 - 1 (applied to all 4 color presets' text layer)
  entranceMode: EntranceMode;
  showShadow: boolean;
  showReferenceGuide: boolean;
}

export const DEFAULT_TITLE_CONFIG: TitleConfig = {
  text: '如何测量小灯泡额定功率？',
  paletteId: 'blueprint-blue',
  layoutMode: 'single',
  yCenterPct: 7.4, // Matches reference 6.95% visually while keeping generous top breathing room
  fontSize: 88,
  letterSpacing: -2,
  boilFps: 9,
  wobbleAmount: 1.0,
  roughness: 2.6,
  stripeSpacing: 13,
  speckleIntensity: 0.72,
  textOpacity: 1,
  entranceMode: 'immediate',
  showShadow: true,
  showReferenceGuide: false,
};

const BOIL_FRAME_COUNT = 5;
const STRIP_HEIGHT = 420;
const FONT_FAMILY =
  '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Source Han Sans SC", "WenQuanYi Micro Hei", sans-serif';

/** Deterministic PRNG so every boil frame is stable & crisp */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Splits text into two balanced lines around natural Chinese pause or midpoint */
function splitTitleLines(text: string, layoutMode: LayoutMode): string[] {
  const clean = text.trim() || '如何测量小灯泡额定功率？';
  if (layoutMode === 'single') return [clean];

  // Look for natural punctuation split first
  const punctIdx = clean.search(/[，,、；;]/);
  if (punctIdx >= 2 && punctIdx < clean.length - 2) {
    return [clean.slice(0, punctIdx + 1), clean.slice(punctIdx + 1)];
  }

  // Known nice semantic break for the default title
  if (clean.includes('小灯泡')) {
    const idx = clean.indexOf('小灯泡');
    if (idx >= 2) {
      return [clean.slice(0, idx), clean.slice(idx)];
    }
  }

  const chars = Array.from(clean);
  const mid = Math.ceil(chars.length / 2);
  return [chars.slice(0, mid).join(''), chars.slice(mid).join('')];
}

/** Auto-shrink font size slightly so text never clips past horizontal safe margins (44px each side) */
function computeEffectiveFontSize(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  desiredSize: number,
  letterSpacing: number,
): number {
  const maxAllowedWidth = CANVAS_WIDTH - 88;
  let size = desiredSize;

  const measureLine = (line: string, fontSize: number) => {
    ctx.font = `900 ${fontSize}px ${FONT_FAMILY}`;
    const chars = Array.from(line);
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      // Tighten trailing full-width question mark slightly just like optical CJK kerning
      const w = ctx.measureText(ch).width;
      total += ch === '？' ? w * 0.88 : w;
      if (i < chars.length - 1) total += letterSpacing;
    }
    return total;
  };

  for (const line of lines) {
    const measured = measureLine(line, size);
    if (measured > maxAllowedWidth) {
      size = Math.floor((size * maxAllowedWidth) / measured);
    }
  }

  return Math.max(40, size);
}

/** Lightweight organic displacement pass mimicking AE Turbulent Displace on the alpha mask */
function displaceAlphaMask(
  srcCanvas: HTMLCanvasElement,
  roughness: number,
  seed: number,
): HTMLCanvasElement {
  if (roughness <= 0.05) return srcCanvas;

  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return srcCanvas;

  const srcData = srcCtx.getImageData(0, 0, w, h);
  const dstCanvas = document.createElement('canvas');
  dstCanvas.width = w;
  dstCanvas.height = h;
  const dstCtx = dstCanvas.getContext('2d');
  if (!dstCtx) return srcCanvas;

  const dstData = dstCtx.createImageData(w, h);
  const src = srcData.data;
  const dst = dstData.data;

  // Randomized phases per boil frame so edges dance between frames
  const rand = mulberry32(seed * 7919 + 1031);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  const p4 = rand() * Math.PI * 2;

  const amp = roughness;

  // Precompute 1D trig lookup tables for fast ~8ms baking on 1080x420
  const sinX1 = new Float32Array(w);
  const cosX2 = new Float32Array(w);
  const sinX3 = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    sinX1[x] = Math.sin(x * 0.055 + p1);
    cosX2[x] = Math.cos(x * 0.14 + p2);
    sinX3[x] = Math.sin(x * 0.31 + p3);
  }

  for (let y = 0; y < h; y++) {
    const sy1 = Math.cos(y * 0.062 + p2);
    const sy2 = Math.sin(y * 0.16 + p4);
    const sy3 = Math.cos(y * 0.29 + p1);
    const rowOff = y * w;

    for (let x = 0; x < w; x++) {
      const dx = (sinX1[x] * sy1 * 0.55 + cosX2[x] * sy2 * 0.3 + sinX3[x] * sy3 * 0.15) * amp;
      const dy = (cosX2[x] * sy1 * 0.55 + sinX3[x] * sy2 * 0.3 + sinX1[x] * sy3 * 0.15) * amp;

      let sx = (x + dx + 0.5) | 0;
      let sy = (y + dy + 0.5) | 0;
      if (sx < 0) sx = 0;
      else if (sx >= w) sx = w - 1;
      if (sy < 0) sy = 0;
      else if (sy >= h) sy = h - 1;

      const sIdx = (sy * w + sx) * 4;
      const dIdx = (rowOff + x) * 4;
      const a = src[sIdx + 3];
      if (a === 0) continue;

      // Subtle dry-brush threshold sharpen for crisp hand-cut edges
      dst[dIdx] = src[sIdx];
      dst[dIdx + 1] = src[sIdx + 1];
      dst[dIdx + 2] = src[sIdx + 2];
      dst[dIdx + 3] = a;
    }
  }

  dstCtx.putImageData(dstData, 0, 0);
  return dstCanvas;
}

/** Draw diagonal hatching + chalk speckles clipped inside the displaced glyph mask */
function renderSingleBoilFrame(
  config: TitleConfig,
  palette: TitlePalette,
  frameIndex: number,
): HTMLCanvasElement {
  const w = CANVAS_WIDTH;
  const h = STRIP_HEIGHT;
  const rand = mulberry32(4201 + frameIndex * 1337);

  // 1. Raw bold glyph mask with subtle per-character stop-motion micro-jitter
  const rawMask = document.createElement('canvas');
  rawMask.width = w;
  rawMask.height = h;
  const mCtx = rawMask.getContext('2d')!;
  mCtx.textBaseline = 'middle';
  mCtx.textAlign = 'center';

  const lines = splitTitleLines(config.text, config.layoutMode);
  const fontSize = computeEffectiveFontSize(mCtx, lines, config.fontSize, config.letterSpacing);
  const lineHeight = fontSize * 1.18;
  const totalBlockHeight = lineHeight * lines.length;
  const startY = h / 2 - totalBlockHeight / 2 + lineHeight / 2;

  mCtx.font = `900 ${fontSize}px ${FONT_FAMILY}`;
  mCtx.fillStyle = '#000000';

  lines.forEach((line, lineIdx) => {
    const chars = Array.from(line);
    const widths = chars.map((ch) => {
      const base = mCtx.measureText(ch).width;
      return ch === '？' ? base * 0.88 : base;
    });
    const totalW =
      widths.reduce((acc, cw) => acc + cw, 0) + config.letterSpacing * Math.max(0, chars.length - 1);

    // Slight centering optical shift when trailing punctuation is full-width
    let cursorX = w / 2 - totalW / 2;
    const baseY = startY + lineIdx * lineHeight;

    chars.forEach((ch, ci) => {
      const cw = widths[ci];
      const cx = cursorX + cw / 2;
      cursorX += cw + config.letterSpacing;

      // Lively, unmistakable stop-motion per-character wobble (alternating poles so neighbors visibly dance)
      const wobble = Math.max(0, config.wobbleAmount);
      const pole = (ci + frameIndex) % 2 === 0 ? 1 : -1;
      const altPole = (ci * 3 + frameIndex) % 2 === 0 ? 1 : -1;
      const jx = (pole * (2.6 + rand() * 3.0) + (rand() - 0.5) * 1.4) * wobble;
      const jy = (altPole * (3.8 + rand() * 4.6) + (rand() - 0.5) * 1.6) * wobble;
      const rot = (pole * (0.042 + rand() * 0.036)) * wobble; // ~±2.4° to ±4.5° crisp alternating tilt
      const sc = 1 + altPole * (0.015 + rand() * 0.022) * wobble; // ~±1.5% to ±3.7% breathe

      mCtx.save();
      mCtx.translate(cx + jx, baseY + jy);
      mCtx.rotate(rot);
      mCtx.scale(sc, sc);
      mCtx.fillText(ch, 0, 0);
      // Slight extra weight stroke makes the bold sans match heavy poster/chalk titles
      mCtx.strokeStyle = '#000000';
      mCtx.lineWidth = Math.max(1.5, fontSize * 0.022);
      mCtx.lineJoin = 'round';
      mCtx.strokeText(ch, 0, 0);
      mCtx.restore();
    });
  });

  // 2. Apply organic turbulent displacement to the glyph alpha mask
  const roughMask = displaceAlphaMask(rawMask, config.roughness, frameIndex + 1);

  // 3. Paint diagonal hatch stripes + speckles across the entire strip
  const fillCanvas = document.createElement('canvas');
  fillCanvas.width = w;
  fillCanvas.height = h;
  const fCtx = fillCanvas.getContext('2d')!;

  fCtx.fillStyle = palette.baseColor;
  fCtx.fillRect(0, 0, w, h);

  // Diagonal hatch stripes angled bottom-left to top-right (~ -38° to match ref_top_1s.png)
  const spacing = Math.max(8, config.stripeSpacing);
  const stripeThickness = spacing * 0.44;
  const phaseShift = (frameIndex / BOIL_FRAME_COUNT) * spacing * 0.85;

  fCtx.save();
  fCtx.translate(w / 2, h / 2);
  fCtx.rotate((-38 * Math.PI) / 180);
  fCtx.strokeStyle = palette.stripeColor;
  fCtx.lineCap = 'round';

  const diagSpan = Math.hypot(w, h) * 0.72;
  for (let y = -diagSpan + phaseShift; y <= diagSpan; y += spacing) {
    fCtx.lineWidth = stripeThickness * (0.88 + rand() * 0.24);
    fCtx.beginPath();
    const steps = 16;
    const xStart = -diagSpan;
    const stepW = (diagSpan * 2) / steps;
    for (let s = 0; s <= steps; s++) {
      const x = xStart + s * stepW;
      const wobble = (rand() - 0.5) * 1.45;
      if (s === 0) fCtx.moveTo(x, y + wobble);
      else fCtx.lineTo(x, y + wobble);
    }
    fCtx.stroke();
  }
  fCtx.restore();

  // Organic pitted speckles / ink flecks inside the letterforms (signature look of reference video!)
  if (config.speckleIntensity > 0.02) {
    const speckleCount = Math.floor(340 * config.speckleIntensity);
    for (let i = 0; i < speckleCount; i++) {
      const sx = rand() * w;
      const sy = rand() * h;
      const r =
        rand() < 0.72
          ? 1.2 + rand() * 2.4 // fine chalk grit
          : 3.0 + rand() * 3.6; // occasional larger ink pit like inside 保/热/?
      fCtx.globalAlpha = 0.25 + rand() * 0.55;
      fCtx.fillStyle = rand() < 0.88 ? palette.speckleColor : palette.baseColor;
      fCtx.beginPath();
      fCtx.ellipse(sx, sy, r, r * (0.72 + rand() * 0.45), rand() * Math.PI, 0, Math.PI * 2);
      fCtx.fill();
    }
    fCtx.globalAlpha = 1;
  }

  // Mask filled hatch texture inside the rough glyph silhouette
  fCtx.globalCompositeOperation = 'destination-in';
  fCtx.drawImage(roughMask, 0, 0);
  fCtx.globalCompositeOperation = 'source-over';

  // Crisp very subtle inner edge ink definition so characters pop cleanly
  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = w;
  edgeCanvas.height = h;
  const eCtx = edgeCanvas.getContext('2d')!;
  eCtx.drawImage(roughMask, 0, 0);
  eCtx.globalCompositeOperation = 'source-in';
  eCtx.fillStyle = palette.edgeColor;
  eCtx.fillRect(0, 0, w, h);

  // 4. Final strip composite with subtle soft directional shadow
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d')!;

  if (config.showShadow) {
    oCtx.save();
    oCtx.shadowColor = palette.shadowColor;
    oCtx.shadowBlur = palette.bannerBg ? 12 : 9;
    oCtx.shadowOffsetX = 3;
    oCtx.shadowOffsetY = 5;
    oCtx.drawImage(edgeCanvas, 0, 0);
    oCtx.restore();
  }

  oCtx.drawImage(fCtx.canvas, 0, 0);
  return out;
}

export interface BakedBoilFrames {
  frames: HTMLCanvasElement[];
  palette: TitlePalette;
  stripHeight: number;
}

/** Pre-bakes all 5 stop-motion boil frames once per config change for zero-overhead 60fps compositing */
export function bakeBoilFrames(config: TitleConfig): BakedBoilFrames {
  const palette = TITLE_PALETTES[config.paletteId] || TITLE_PALETTES['blueprint-blue'];
  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < BOIL_FRAME_COUNT; i++) {
    frames.push(renderSingleBoilFrame(config, palette, i));
  }
  return {
    frames,
    palette,
    stripHeight: STRIP_HEIGHT,
  };
}

/** Optional deep-blue blueprint top header strip matching the original reference background */
function drawBlueprintBanner(
  ctx: CanvasRenderingContext2D,
  palette: TitlePalette,
  bannerHeight: number,
): void {
  if (!palette.bannerBg) return;

  const grad = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    bannerHeight * 0.45,
    40,
    CANVAS_WIDTH * 0.5,
    bannerHeight * 0.5,
    CANVAS_WIDTH * 0.72,
  );
  grad.addColorStop(0, '#2250AB');
  grad.addColorStop(1, palette.bannerBg.top);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, bannerHeight);

  // Blueprint grid lines (exact square cadence mimicking ref video)
  const minor = 36;
  const major = 144;

  ctx.strokeStyle = palette.bannerBg.gridMinor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= CANVAS_WIDTH; x += minor) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, bannerHeight);
  }
  for (let y = 0; y <= bannerHeight; y += minor) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CANVAS_WIDTH, y + 0.5);
  }
  ctx.stroke();

  ctx.strokeStyle = palette.bannerBg.gridMajor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= CANVAS_WIDTH; x += major) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, bannerHeight);
  }
  for (let y = 0; y <= bannerHeight; y += major) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CANVAS_WIDTH, y + 0.5);
  }
  ctx.stroke();

  // Crisp subtle bottom rule line transitioning onto the sketch paper
  ctx.fillStyle = 'rgba(13, 32, 74, 0.25)';
  ctx.fillRect(0, bannerHeight - 2, CANVAS_WIDTH, 2);
  ctx.restore();
}

/** Optional dashed reference alignment band showing exact y = 4.06% – 9.84% from ___01__Sequence_01__ */
function drawReferenceGuide(ctx: CanvasRenderingContext2D): void {
  const yTop = (REFERENCE_TEXT_METRICS.yTopPct / 100) * CANVAS_HEIGHT;
  const yBot = (REFERENCE_TEXT_METRICS.yBottomPct / 100) * CANVAS_HEIGHT;
  const yMid = (REFERENCE_TEXT_METRICS.yCenterPct / 100) * CANVAS_HEIGHT;

  ctx.save();
  ctx.fillStyle = 'rgba(30, 64, 138, 0.06)';
  ctx.fillRect(0, yTop, CANVAS_WIDTH, yBot - yTop);

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.65)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(0, yTop);
  ctx.lineTo(CANVAS_WIDTH, yTop);
  ctx.moveTo(0, yBot);
  ctx.lineTo(CANVAS_WIDTH, yBot);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, yMid);
  ctx.lineTo(CANVAS_WIDTH, yMid);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.85)';
  ctx.font = '600 22px "IBM Plex Mono", "Noto Sans SC", monospace';
  ctx.fillText('参考视频文字区 y: 78–189px (4.1%–9.8%)', 28, yBot + 30);
  ctx.restore();
}

/** Discrete whole-line sway offsets stepped at boilFps with clear alternating contrast */
const WHOLE_LINE_SWAY: Array<{ dx: number; dy: number; deg: number }> = [
  { dx: -5.5, dy: 4.5, deg: -1.15 },
  { dx: 6.5, dy: -5.0, deg: 1.35 },
  { dx: -6.8, dy: -4.2, deg: -1.45 },
  { dx: 5.2, dy: 5.8, deg: 1.1 },
  { dx: -3.2, dy: 3.6, deg: -0.95 },
];

/** Draw the animated kinetic title frame onto a 1080x1920 target canvas context */
export function drawTitleOverlay(
  ctx: CanvasRenderingContext2D,
  baked: BakedBoilFrames,
  config: TitleConfig,
  timeSec: number,
  options?: { drawGuide?: boolean; reducedMotion?: boolean },
): void {
  const boilFps = options?.reducedMotion ? 0 : config.boilFps;
  const safeTime = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const frameIdx =
    boilFps > 0 ? Math.floor(safeTime * boilFps) % baked.frames.length : 0;
  const frameCanvas = baked.frames[frameIdx];

  const yCenterPx = (config.yCenterPct / 100) * CANVAS_HEIGHT;

  // Optional blueprint top strip spanning smoothly behind the text (stays opaque even when text opacity fades)
  if (baked.palette.bannerBg) {
    const bannerBottom = Math.max(
      config.layoutMode === 'double' ? 330 : 258,
      Math.round(yCenterPx + (config.layoutMode === 'double' ? 148 : 108)),
    );
    drawBlueprintBanner(ctx, baked.palette, bannerBottom);
  }

  // Whole-line discrete sway in sync with each boil frame
  const sway =
    options?.reducedMotion || boilFps <= 0
      ? { dx: 0, dy: 0, deg: 0 }
      : WHOLE_LINE_SWAY[frameIdx];
  const wobble = Math.max(0, config.wobbleAmount);
  const swayX = sway.dx * wobble;
  const swayY = sway.dy * wobble;
  const swayRad = ((sway.deg * wobble) * Math.PI) / 180;

  // Optional subtle pop-in entrance (only when selected; default matches reference immediate boil)
  let scale = 1;
  let alpha = 1;
  let offsetY = 0;

  if (config.entranceMode === 'pop' && !options?.reducedMotion) {
    const t = Math.min(1, Math.max(0, timeSec / 0.42));
    if (t < 1) {
      // Smooth spring-like overshoot settling cleanly to 1.0
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      scale = 0.86 + 0.14 * eased;
      alpha = Math.min(1, t * 2.4);
      offsetY = (1 - eased) * 18;
    }
  }

  const finalAlpha = alpha * Math.max(0, Math.min(1, config.textOpacity));

  ctx.save();
  ctx.globalAlpha = finalAlpha;
  ctx.translate(CANVAS_WIDTH / 2 + swayX, yCenterPx + offsetY + swayY);
  ctx.rotate(swayRad);
  ctx.scale(scale, scale);
  ctx.drawImage(frameCanvas, -CANVAS_WIDTH / 2, -baked.stripHeight / 2);
  ctx.restore();

  if (options?.drawGuide) {
    drawReferenceGuide(ctx);
  }
}
