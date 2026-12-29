/**
 * 11s–26s Formula & Fault Storyboard Canvas2D Overlay Renderer
 * Exact coordinates measured on 1080×1920 final frame of circuit-animation-slowed-11s.mp4:
 * - Voltmeter dial center: (544, 922) | body center for red ×: (558, 955), size ~225px
 * - Ammeter dial center:   (822, 918) | body center for red ×: (828, 945), size ~205px
 * - Bottom blank region:   y = 1520..1920, formula centered cleanly at (540, 1690)
 */

import { CANVAS_WIDTH } from './hatchedBoilText';

export const VIDEO_SEGMENT_DURATION = 11.0;
export const TOTAL_DURATION = 26.0;

const FORMULA_FONT_FAMILY =
  '"Comic Sans MS", "Comic Neue", "Chalkboard SE", "Marker Felt", cursive, sans-serif';

const VOLTMETER_DIAL = { x: 544, y: 922 };
const AMMETER_DIAL = { x: 822, y: 918 };

const VOLTMETER_BODY = { x: 558, y: 955, size: 222 };
const AMMETER_BODY = { x: 828, y: 945, size: 202 };

const FORMULA_Y = 1690;

// Colors: crisp vivid red (regular unbolded) for all formula glyphs, crosses, and ? marks
const FORMULA_RED_TOP = '#EB2A3A';
const FORMULA_RED_BOT = '#C21020';
const RED_CROSS = '#E11D2E';
const RED_CROSS_STROKE = '#7A0D18';

export interface StoryboardCue {
  time: number;
  label: string;
}

export const STORYBOARD_CUES: StoryboardCue[] = [
  { time: 0.0, label: '0s 开场标题' },
  { time: 11.0, label: '11s Ue出现' },
  { time: 13.0, label: '13s I出现' },
  { time: 14.2, label: '14s 飞入公式' },
  { time: 16.0, label: '16s 公式保持' },
  { time: 20.1, label: '20s 电流表×' },
  { time: 21.1, label: '21s 电压表×' },
  { time: 22.8, label: '22s 问号+横线' },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Measure exact slot width of a symbol with subscript (e.g. Pe, Ue) */
function measureSubscriptPair(
  ctx: CanvasRenderingContext2D,
  main: string,
  sub: string,
  mainSize: number,
  subSize: number,
): { mainW: number; subW: number; totalW: number; subGap: number } {
  ctx.font = `400 ${mainSize}px ${FORMULA_FONT_FAMILY}`;
  const mainW = ctx.measureText(main).width;
  ctx.font = `400 ${subSize}px ${FORMULA_FONT_FAMILY}`;
  const subW = ctx.measureText(sub).width;
  const subGap = -4;
  return { mainW, subW, totalW: mainW + subGap + subW, subGap };
}

/** Draw a clean unbolded red Comic Sans glyph with subtle readability halo */
function drawFormulaRedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
): void {
  ctx.save();
  ctx.font = `400 ${fontSize}px ${FORMULA_FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft white paper halo keeps unbolded red clearly readable over meter dial lines
  ctx.strokeStyle = 'rgba(255, 252, 252, 0.92)';
  ctx.lineWidth = Math.max(5, fontSize * 0.07);
  ctx.strokeText(text, x, y);

  // Subtle soft drop shadow
  ctx.shadowColor = 'rgba(130, 16, 26, 0.16)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 1.5;
  ctx.shadowOffsetY = 2;

  // Pure vivid red gradient fill (regular weight, no bold outline)
  const grad = ctx.createLinearGradient(x, y - fontSize * 0.45, x, y + fontSize * 0.45);
  grad.addColorStop(0, FORMULA_RED_TOP);
  grad.addColorStop(1, FORMULA_RED_BOT);
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);

  ctx.restore();
}

/** Draw a symbol + subscript pair centered around (cx, cy) */
function drawRedSubscriptPair(
  ctx: CanvasRenderingContext2D,
  main: string,
  sub: string,
  cx: number,
  cy: number,
  mainSize: number,
  subSize: number,
): void {
  const { mainW, subW, totalW, subGap } = measureSubscriptPair(
    ctx,
    main,
    sub,
    mainSize,
    subSize,
  );
  const startX = cx - totalW / 2;
  drawFormulaRedText(ctx, main, startX + mainW / 2, cy, mainSize);
  drawFormulaRedText(
    ctx,
    sub,
    startX + mainW + subGap + subW / 2,
    cy + mainSize * 0.24,
    subSize,
  );
}

/** Draw an unbolded red question mark sized identically to Ue */
function drawRedQuestionMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number,
): void {
  drawFormulaRedText(ctx, '?', cx, cy, fontSize);
}

/** Draw a crisp, bold, rounded red X matching the meter size */
function drawRedCross(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  progress: number,
): void {
  // Smooth elastic pop-in during first 0.22s
  const scale = progress < 0.22 ? 0.5 + 0.5 * easeOutBack(clamp01(progress / 0.22)) : 1;
  const half = size * 0.46;
  const strokeW = Math.max(24, size * 0.16);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // White halo behind the red X so it reads razor-clear over the meters and wires
  ctx.shadowColor = 'rgba(100, 10, 18, 0.34)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = strokeW + 14;
  ctx.beginPath();
  ctx.moveTo(-half, -half);
  ctx.lineTo(half, half);
  ctx.moveTo(half, -half);
  ctx.lineTo(-half, half);
  ctx.stroke();

  ctx.shadowColor = 'transparent';

  // Deep crimson border
  ctx.strokeStyle = RED_CROSS_STROKE;
  ctx.lineWidth = strokeW + 5;
  ctx.beginPath();
  ctx.moveTo(-half, -half);
  ctx.lineTo(half, half);
  ctx.moveTo(half, -half);
  ctx.lineTo(-half, half);
  ctx.stroke();

  // Bright vivid red cross fill
  ctx.strokeStyle = RED_CROSS;
  ctx.lineWidth = strokeW - 2;
  ctx.beginPath();
  ctx.moveTo(-half, -half);
  ctx.lineTo(half, half);
  ctx.moveTo(half, -half);
  ctx.lineTo(-half, half);
  ctx.stroke();

  ctx.restore();
}

/** Precompute balanced horizontal slots for "Pe = Ue · I" centered around x = 540 */
function computeFormulaSlots(ctx: CanvasRenderingContext2D) {
  const mainSize = 118;
  const subSize = 72;
  const opSize = 104;
  const gap = 22;

  const pe = measureSubscriptPair(ctx, 'P', 'e', mainSize, subSize);
  const ue = measureSubscriptPair(ctx, 'U', 'e', mainSize, subSize);

  ctx.font = `400 ${opSize}px ${FORMULA_FONT_FAMILY}`;
  const eqW = ctx.measureText('=').width;
  const dotW = Math.max(36, ctx.measureText('·').width);

  ctx.font = `400 ${mainSize}px ${FORMULA_FONT_FAMILY}`;
  const iW = ctx.measureText('I').width;

  const totalW = pe.totalW + gap + eqW + gap + ue.totalW + gap + dotW + gap + iW;
  let x = CANVAS_WIDTH / 2 - totalW / 2;

  const peX = x + pe.totalW / 2;
  x += pe.totalW + gap;
  const eqX = x + eqW / 2;
  x += eqW + gap;
  const ueX = x + ue.totalW / 2;
  x += ue.totalW + gap;
  const dotX = x + dotW / 2;
  x += dotW + gap;
  const iX = x + iW / 2;

  return { mainSize, subSize, opSize, peX, peMainW: pe.mainW, peTotalW: pe.totalW, eqX, ueX, dotX, iX, y: FORMULA_Y };
}

/** Renders the complete 11.0s–26.0s physics explanation & fault animation overlay */
export function drawFormulaStoryboard(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
): void {
  if (timeSec < 11.0) return;

  const slots = computeFormulaSlots(ctx);

  // Key timeline constants
  const T_UE_SHOW = 11.0;
  const T_I_SHOW = 13.0;
  const T_FLY_START = 14.0;
  const T_FLY_END = 15.4;
  const T_I_CROSS_START = 20.0;
  const T_I_CROSS_END = 21.0;
  const T_UE_CROSS_START = 21.0;
  const T_UE_CROSS_END = 25.0;
  const T_QMARKS_START = 22.0;
  const T_UNDERLINE_START = 22.35;

  // --- 1. Draw Ue (on Voltmeter dial -> flies to formula -> fades out steadily 21s-21.6s, NO shake) ---
  if (timeSec >= T_UE_SHOW && timeSec < T_QMARKS_START) {
    let x = VOLTMETER_DIAL.x;
    let y = VOLTMETER_DIAL.y;
    let scale = 0.96; // Sized to match the voltmeter dial cleanly
    let rot = 0;
    let alpha = 1;

    if (timeSec < T_UE_SHOW + 0.36) {
      const p = clamp01((timeSec - T_UE_SHOW) / 0.36);
      scale = 0.4 + 0.56 * easeOutBack(p);
      alpha = clamp01(p * 2.5);
    } else if (timeSec >= T_FLY_START && timeSec < T_FLY_END) {
      const p = easeInOutCubic(clamp01((timeSec - T_FLY_START) / (T_FLY_END - T_FLY_START)));
      // Smooth curved arc swinging slightly left before landing in Pe = Ue · I
      const arcX = -70 * Math.sin(p * Math.PI);
      x = VOLTMETER_DIAL.x + (slots.ueX - VOLTMETER_DIAL.x) * p + arcX;
      y = VOLTMETER_DIAL.y + (slots.y - VOLTMETER_DIAL.y) * p;
      scale = 0.96 + 0.04 * p;
      rot = -0.14 * Math.sin(p * Math.PI);
    } else if (timeSec >= T_FLY_END) {
      x = slots.ueX;
      y = slots.y;
      scale = 1.0;

      // 21s -> 22s: clean steady fade-out without shaking
      if (timeSec >= T_UE_CROSS_START && timeSec < T_QMARKS_START) {
        const dt = timeSec - T_UE_CROSS_START; // 0..1s
        alpha = clamp01(1 - dt / 0.55);
      }
    }

    if (alpha > 0.001) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      drawRedSubscriptPair(ctx, 'U', 'e', 0, 0, slots.mainSize, slots.subSize);
      ctx.restore();
    }
  }

  // --- 2. Draw I (on Ammeter dial -> flies to formula -> fades out steadily 20s-20.55s, NO shake) ---
  if (timeSec >= T_I_SHOW && timeSec < T_I_CROSS_END) {
    let x = AMMETER_DIAL.x;
    let y = AMMETER_DIAL.y;
    let scale = 1.0;
    let rot = 0;
    let alpha = 1;

    if (timeSec < T_I_SHOW + 0.36) {
      const p = clamp01((timeSec - T_I_SHOW) / 0.36);
      scale = 0.4 + 0.6 * easeOutBack(p);
      alpha = clamp01(p * 2.5);
    } else if (timeSec >= T_FLY_START + 0.08 && timeSec < T_FLY_END) {
      const p = easeInOutCubic(
        clamp01((timeSec - (T_FLY_START + 0.08)) / (T_FLY_END - (T_FLY_START + 0.08))),
      );
      const arcX = 64 * Math.sin(p * Math.PI);
      x = AMMETER_DIAL.x + (slots.iX - AMMETER_DIAL.x) * p + arcX;
      y = AMMETER_DIAL.y + (slots.y - AMMETER_DIAL.y) * p;
      rot = 0.14 * Math.sin(p * Math.PI);
    } else if (timeSec >= T_FLY_END) {
      x = slots.iX;
      y = slots.y;

      // 20s -> 21s: clean steady fade-out without shaking
      if (timeSec >= T_I_CROSS_START && timeSec < T_I_CROSS_END) {
        const dt = timeSec - T_I_CROSS_START; // 0..1s
        alpha = clamp01(1 - dt / 0.55);
      }
    }

    if (alpha > 0.001) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      drawFormulaRedText(ctx, 'I', 0, 0, slots.mainSize + 4);
      ctx.restore();
    }
  }

  // --- 3. Draw static formula scaffold: "Pe =", "·" (appears smoothly as U & I land) ---
  if (timeSec >= T_FLY_START + 0.55) {
    const p = clamp01((timeSec - (T_FLY_START + 0.55)) / 0.55);
    const eased = easeOutBack(p);
    const alpha = clamp01(p * 1.8);

    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.save();
    ctx.translate(slots.peX, slots.y);
    ctx.scale(0.85 + 0.15 * eased, 0.85 + 0.15 * eased);
    drawRedSubscriptPair(ctx, 'P', 'e', 0, 0, slots.mainSize, slots.subSize);
    ctx.restore();

    drawFormulaRedText(ctx, '=', slots.eqX, slots.y + 4, slots.opSize);
    drawFormulaRedText(ctx, '·', slots.dotX, slots.y + 2, slots.opSize + 10);

    ctx.restore();
  }

  // --- 4. Steady unbolded Red Question Marks at former Ue & I slots from 22.0s to 26.0s ---
  if (timeSec >= T_QMARKS_START) {
    const dt = timeSec - T_QMARKS_START;
    const p = clamp01(dt / 0.28);
    const alpha = p;

    ctx.save();
    ctx.globalAlpha = alpha;
    drawRedQuestionMark(ctx, slots.ueX, slots.y, slots.mainSize);
    drawRedQuestionMark(ctx, slots.iX, slots.y, slots.mainSize);
    ctx.restore();
  }

  // --- 4b. Animated red horizontal underline beneath P after ? marks appear ---
  if (timeSec >= T_UNDERLINE_START) {
    const p = easeInOutCubic(clamp01((timeSec - T_UNDERLINE_START) / 0.42));
    // Locate exact X bounds of the 'P' glyph inside "Pe"
    const peLeft = slots.peX - slots.peTotalW / 2;
    const pStartX = peLeft + 2;
    const pEndX = peLeft + slots.peMainW + 6;
    const lineY = slots.y + slots.mainSize * 0.56;
    const curEndX = pStartX + (pEndX - pStartX) * p;

    ctx.save();
    ctx.lineCap = 'round';
    // Soft white halo for crisp separation over warm paper
    ctx.strokeStyle = 'rgba(255, 252, 252, 0.9)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(pStartX, lineY);
    ctx.lineTo(curEndX, lineY);
    ctx.stroke();

    // Vivid steady red underline matching formula & ? color
    ctx.strokeStyle = FORMULA_RED_TOP;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(pStartX, lineY);
    ctx.lineTo(curEndX, lineY);
    ctx.stroke();
    ctx.restore();
  }

  // --- 5. Red X on Ammeter (20.0s -> 21.0s, exact 1s duration) ---
  if (timeSec >= T_I_CROSS_START && timeSec < T_I_CROSS_END) {
    drawRedCross(
      ctx,
      AMMETER_BODY.x,
      AMMETER_BODY.y,
      AMMETER_BODY.size,
      timeSec - T_I_CROSS_START,
    );
  }

  // --- 6. Red X on Voltmeter (21.0s -> 25.0s, exact 4s duration) ---
  if (timeSec >= T_UE_CROSS_START && timeSec < T_UE_CROSS_END) {
    drawRedCross(
      ctx,
      VOLTMETER_BODY.x,
      VOLTMETER_BODY.y,
      VOLTMETER_BODY.size,
      timeSec - T_UE_CROSS_START,
    );
  }
}
