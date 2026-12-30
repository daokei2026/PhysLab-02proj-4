/**
 * Part 2 Blueprint Circuit + Minimal Orange-Yellow Tool Tray Renderer (1080 x 1920)
 * Storyboard (12.5s default, transitionDurationSec = 2.5s, centerHoldDurationSec = 1.5s):
 * - 0.0s – D (transitionDurationSec): Starts on exact Part 1 ending frame, then 3-step transition:
 *                (1) 0% – 40% of D: cream paper background & bottom formula ("Pe = ? · ?") fade out to blueprint blue grid (title cross-fades); sketch stays 100% visible
 *                (2) 40% – 74% of D: hand-drawn sketch circuit fades out cleanly on the blueprint blue grid
 *                (3) 68% – 100% of D: new flat Part 2 circuit diagram fades in at the exact same centered position
 * - D – D+H (centerHoldDurationSec): Centered new circuit diagram holds briefly on the blueprint grid before moving.
 * - D+H – D+H+0.75s: Circuit diagram shrinks and slides left to the old 0.5s position as the orange-yellow tray enters on the right.
 * - D+H+0.75s onward: Continues the original Part 2 animation from old t=0.5s onward (old 0.0s–0.5s deleted):
 *   - 1.75s – 2.45s (old 0.50s – 1.20s): Hold left circuit + right tray
 *   - 2.45s – 3.60s (old 1.20s – 2.35s): Ammeter (A) flies out of circuit into top of orange-yellow tray
 *   - 3.60s – 4.00s (old 2.35s – 2.75s): Brief hold with ammeter seated at top of tray
 *   - 4.00s – 4.90s (old 2.75s – 3.65s): Ammeter slides smoothly upward out of the tray and disappears
 *   - 4.90s – 5.55s (old 3.65s – 4.30s): Voltmeter (V) appears from bottom of tray and slides to the top
 *   - 5.10s – 5.75s (old 3.85s – 4.50s): Fixed resistor appears from bottom of tray and slides beneath voltmeter
 *   - 5.75s – 9.50s (old 4.50s – 8.25s): Hold final layout
 */

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type BakedBoilFrames,
  type TitleConfig,
  drawTitleOverlay,
} from './hatchedBoilText';
import { getCachedMediaArrayBuffer } from './mediaCache';

import part2DiagramDataUrl from '../assets/part2/circuit-diagram.png?inline';
import part2AmmeterDataUrl from '../assets/part2/ammeter-clean.png?inline';
import part2VoltmeterDataUrl from '../assets/part2/voltmeter-clean.png?inline';
import part2ResistorDataUrl from '../assets/part2/resistor-plane.png?inline';

export const PART2_DIAGRAM_URL = part2DiagramDataUrl;
export const PART2_AMMETER_URL = part2AmmeterDataUrl;
export const PART2_VOLTMETER_URL = part2VoltmeterDataUrl;
export const PART2_RESISTOR_URL = part2ResistorDataUrl;
export const PART2_LAST_FRAME_URL = '/assets/aistudio/circuit-last-frame.png';
export const PART2_SKETCH_CUTOUT_URL = '/assets/aistudio/sketch-circuit-cutout.png?v=2';
export const PART2_VOICEOVER_URL = '/assets/aistudio/part2-voiceover-v4.wav?v=2';
export const PART2_VOICEOVER_START_SEC = 2.0;
export const PART2_VOICEOVER2_URL = '/assets/aistudio/____5__cec3e556.wav?v=3';
export const PART2_VOICEOVER2_START_SEC = 16.0;
export const PART2_VOICEOVER3_URL = '/assets/aistudio/____3__7705f411.wav?v=3';
export const PART2_VOICEOVER3_START_SEC = 32.0;
export const PART2_VOICEOVER4_URL = '/assets/aistudio/____6__f62af013.wav?v=2';
export const PART2_VOICEOVER4_START_SEC = 59.0;
export const PART2_VOICEOVER5_URL = '/assets/aistudio/part2-voiceover-v5.wav?v=1';
export const PART2_VOICEOVER5_START_SEC = 79.0;
export const PART2_VOICEOVER6_URL = '/assets/aistudio/part2-voiceover-v6.wav?v=1';
export const PART2_VOICEOVER6_START_SEC = 90.0;
export const PART2_VOICEOVER7_URL = '/assets/aistudio/part2-voiceover-v7.wav?v=1';
export const PART2_VOICEOVER7_START_SEC = 104.0;
export const PART2_VOICEOVER8_URL = '/assets/aistudio/part2-voiceover-v8.wav?v=2';
export const PART2_VOICEOVER8_START_SEC = 114.0;
export const PART2_VOICEOVER9_URL = '/assets/aistudio/part2-voiceover-v9.wav?v=1';
export const PART2_VOICEOVER9_START_SEC = 131.0; // 2:11s
export const PART2_DUAL_VOLT_DIAGRAM_URL = '/assets/aistudio/__________.drawio-8_0f8f53e9.png';
export const PART2_AMMETER_CIRCUIT_URL = '/assets/aistudio/__________.drawio-5_959245d9.png?v=3';
export const PART2_PARALLEL_AMM_CIRCUIT_URL = '/assets/aistudio/__________.drawio-8_fe25ef6b.png';
export const PART2_POINTER_HAND_URL = '/assets/aistudio/image_204e9668.png';
export const PART2_SWITCH_URL = '/assets/aistudio/__-____adfcb5ea.png';
export const PART2_DING_URL = '/assets/aistudio/ding-chime.wav?v=2';
export const PART2_DING_START_SEC = 71.2;
export const PART2_DING2_URL = '/assets/aistudio/ding-chime-soft.wav?v=1';
export const PART2_DING2_START_SEC = 132.75; // soft warm "叮" right as subscript "e" appears on U inside capsule
export const PART2_SWITCH_CLICK_URL = '/assets/aistudio/switch-click.wav?v=1';
export const PART2_SWITCH_CLICK1_START_SEC = 20.72; // EXT_SWITCH_CLOSE_END = 4.6 (+16.2 - 0.08)
export const PART2_SWITCH_CLICK2_START_SEC = 52.42; // EXT_R6_SWITCH_CLOSE_END = 36.3 (+16.2 - 0.08)
export const PART2_SWITCH_CLICK3_START_SEC = 93.32; // EXT_P11_SWITCH_CLOSE_END = 77.2 (+16.2 - 0.08)
export const PART2_SWITCH_CLICK4_START_SEC = 124.27; // EXT_P11D_RECLOSE_END = 108.15 (+16.2 - 0.08)

// Transition timeline anchor ratios (multiplied by part2Config.transitionDurationSec)
export const PART2_DEFAULT_TRANSITION_SEC = 2.5;
export const PART2_DEFAULT_CENTER_HOLD_SEC = 1.5;
export const PART2_BG_FADE_RATIO = 0.4; // 0% -> 40%: paper + bottom formula + title palette vanish into blue grid
export const PART2_SKETCH_OUT_START_RATIO = 0.4; // 40% -> 74%: sketch circuit cutout fades out on blue grid
export const PART2_SKETCH_OUT_END_RATIO = 0.74;
export const PART2_DIAGRAM_IN_START_RATIO = 0.68; // 68% -> 100%: new circuit diagram fades in at same position
export const PART2_MOVE_DURATION = 0.75; // Centered diagram shrinks & moves left to old 0.5s spot
export const PART2_OLD_RESUME_TIME = 0.5; // Resume original animation from old t=0.5s (0..0.5s removed)

export interface Part2Assets {
  diagram: HTMLImageElement | null;
  ammeter: HTMLImageElement | null;
  voltmeter: HTMLImageElement | null;
  resistor: HTMLImageElement | null;
  lastFrame: HTMLImageElement | null;
  sketchCutout: HTMLImageElement | null;
  dualVoltDiagram: HTMLImageElement | null;
  ammeterCircuitDiagram?: HTMLImageElement | null;
  parallelAmmCircuitDiagram?: HTMLImageElement | null;
  pointerHand?: HTMLImageElement | null;
  switchImg?: HTMLImageElement | null;
}

export type DiagramBackingMode = 'paper-card' | 'transparent-glow';
export type Part2TitleColorMode = 'ice-white' | 'match-part1';
export type Part2LetterColorMode = 'yellow' | 'bright-yellow' | 'white';

export interface Part2Config {
  durationSec: number;
  transitionDurationSec: number; // duration of the 3-step intro transition (default 2.5s)
  centerHoldDurationSec: number; // hold centered new circuit diagram before shrinking left (default 1.5s)
  diagramScale: number; // default ~0.63 so left circuit + right tool tray fit harmoniously
  diagramYOffset: number;
  backingMode: DiagramBackingMode;
  titleColorMode: Part2TitleColorMode;
  letterColorMode: Part2LetterColorMode;
  animateEntrance: boolean;
}

export const DEFAULT_PART2_CONFIG: Part2Config = {
  durationSec: 152.0,
  transitionDurationSec: PART2_DEFAULT_TRANSITION_SEC,
  centerHoldDurationSec: PART2_DEFAULT_CENTER_HOLD_SEC,
  diagramScale: 0.63,
  diagramYOffset: 890,
  backingMode: 'transparent-glow',
  titleColorMode: 'ice-white',
  letterColorMode: 'yellow',
  animateEntrance: true,
};

// Extended animation offsets relative to T_EXT_START (default 16.2s, cleanly after voiceover ends at 15.35s)
const EXT_RIPPLE_FADE_DUR = 0.5;
const EXT_RES_DOWN_START = 0.4; // 16.60s
const EXT_RES_DOWN_END = 1.05;
const EXT_VOLT_DOWN_START = 0.45; // 16.65s
const EXT_VOLT_DOWN_END = 1.15;
const EXT_AMM_IN_START = 0.95;
const EXT_AMM_IN_END = 1.75;
const EXT_AMM_FLY_START = 1.85;
const EXT_AMM_FLY_END = 2.95;
const EXT_TRAY_OUT_START = 2.75;
const EXT_TRAY_OUT_END = 3.55;
const EXT_SLIDE_LEFT_START = 3.3;
const EXT_SLIDE_LEFT_END = 4.1;
const EXT_SWITCH_CLOSE_START = 4.15;
const EXT_SWITCH_CLOSE_END = 4.6;
const EXT_SLIDE_MID_START = 4.9;
const EXT_SLIDE_MID_END = 5.95;
const EXT_LABELS_IN_START = 6.1; // Ue appears at 22.3s
const EXT_LABELS_IN_END = 6.65;
const EXT_I_IN_START = 8.8; // I appears at 25.0s
const EXT_I_IN_END = 9.35;
const EXT_LABELS_FLY_START = 10.8; // Ue & I fly down together at 27.0s
const EXT_LABELS_FLY_END = 11.85;
const EXT_FORMULA_REST_START = 11.75; // "·" and "=" appear first, then "Pe"
const EXT_FORMULA_REST_END = 12.65;
// Phase 5 (repeat sequence starting cleanly after Track 2 voiceover ends at 31.36s -> 32.0s)
const EXT_R2_START = 15.8; // 32.00s: current fades off, bulb dims out
const EXT_R2_CURRENT_OFF_END = 16.15; // 32.35s
const EXT_R2_BULB_OFF_END = 16.25; // 32.45s
const EXT_R2_SWITCH_OPEN_START = 15.85; // 32.05s: switch opens smoothly
const EXT_R2_SWITCH_OPEN_END = 16.35; // 32.55s
const EXT_R2_NEEDLES_LEFT_START = 15.85; // 32.05s: V & A needles swing back to zero (left)
const EXT_R2_NEEDLES_LEFT_END = 16.65; // 32.85s
const EXT_R2_SLIDER_LEFT_START = 16.0; // 32.20s: rheostat slider P returns to left
const EXT_R2_SLIDER_LEFT_END = 16.8; // 33.00s
const EXT_R2_AMM_FLY_START = 17.0; // 33.20s: ammeter flies to tray top (scales 1 -> 0.8)
const EXT_R2_AMM_FLY_END = 18.15; // 34.35s
const EXT_R2_WIRE_MERGE_START = 17.05; // 33.25s: both ammeter wire ends turn red & connect
const EXT_R2_WIRE_MERGE_END = 17.75; // 33.95s
const EXT_R2_TRAY_UP_START = 18.55; // 34.75s: A, V, R0 slide up until A exits tray
const EXT_R2_TRAY_UP_END = 19.55; // 35.75s
// Phase 6: fixed resistor flies from tray into original ammeter slot at 46.0s
const EXT_R3_RES_FLY_START = 29.8; // 46.00s
const EXT_R3_RES_FLY_END = 30.95; // 47.15s
const EXT_R3_WIRE_UNMERGE_START = 29.8; // 46.00s: red bridge opens back & left wire restores original color
const EXT_R3_WIRE_UNMERGE_END = 30.95; // 47.15s
const EXT_R3_RES_HL_FADE_DUR = 0.35; // 46.00s -> 46.35s: resistor emphasis frame fades out
// Phase 7: at 49.0s, bulb, rheostat & resistor shift down; tray voltmeter flies above resistor aligned with left V meter
const EXT_R4_START = 32.8; // 49.00s
const EXT_R4_SHIFT_END = 33.8; // 50.00s: bulb, rheostat & resistor finish moving down
const EXT_R4_VOLT_FLY_START = 32.95; // 49.15s: tray voltmeter flies to right V slot
const EXT_R4_VOLT_FLY_END = 34.1; // 50.30s
const EXT_R4_VOLT_HL_FADE_DUR = 0.35; // 49.15s -> 49.50s: tray voltmeter emphasis frame fades out
const EXT_R4_V2_WIRE_START = 33.75; // 49.95s: right voltmeter parallel wires grow down to resistor
const EXT_R4_V2_WIRE_END = 34.45; // 50.65s: exact uploaded dual-voltmeter PNG locks in
// Phase 9a (inserted at 51.0s): live dual-voltmeter operation (slider left -> switch closes -> main-loop current -> slider mid 0.7 bulb / 1/3 dial)
const EXT_R6_START = 34.8; // 51.00s: swap seamlessly to live dual-voltmeter circuit
const EXT_R6_SLIDE_LEFT_START = 35.0; // 51.20s: slider P returns to leftmost position
const EXT_R6_SLIDE_LEFT_END = 35.8; // 52.00s
const EXT_R6_SWITCH_CLOSE_START = 35.85; // 52.05s: switch closes & main-loop current flows
const EXT_R6_SWITCH_CLOSE_END = 36.3; // 52.50s
const EXT_R6_SLIDE_MID_START = 36.5; // 52.70s: slider moves to middle -> bulb 0.7, voltmeters 1/3 full scale
const EXT_R6_SLIDE_MID_END = 37.55; // 53.75s
// Phase 8 (UR0 shifted earlier to 52.00s; bar, white circle & C-curve arrow shifted -2.5s accordingly)
const EXT_R5_LABELS_START = 35.8; // 52.00s: UR0 above right V, R0 in gap above resistor
const EXT_R5_LABELS_IN_END = 36.35; // 52.55s
const EXT_R5_BAR_START = 36.45; // 52.65s: horizontal division bar draws between UR0 & R0
const EXT_R5_BAR_END = 36.85; // 53.05s
const EXT_R5_CIRCLE_START = 36.9; // 53.10s: white transparent circle wraps around UR0 / R0
const EXT_R5_CIRCLE_END = 37.45; // 53.65s
const EXT_R5_ARROW_I_START = 37.55; // 53.75s: white C-curve arrow sweeps from circle right down to I
const EXT_R5_ARROW_I_END = 38.3; // 54.50s
const EXT_R5_MORPH_I_START = 41.0; // 57.20s: bottom I transforms into fraction UR0/R0
const EXT_R5_MORPH_I_END = 41.75; // 57.95s
const EXT_R5_CLEANUP_START = 41.05; // 57.25s: arrow, circle, bar & circuit labels fade cleanly away
const EXT_R5_CLEANUP_END = 41.55; // 57.75s
// Whole bottom formula emphasis pulse at 59.00s
const EXT_FORMULA_EMPHASIS_START = 42.8; // 59.00s: whole bottom formula emphasis pulse + halo ring
const EXT_FORMULA_EMPHASIS_DUR = 0.72; // 59.72s
// Phase 9b (63.00s -> 72.20s): U + 2x-wide light-orange half bar -> gentle small vertical vibration -> slider right (1:09s, slowed 2.2s) 1.0 bulb / mid dial / full+3mm bright-orange bar -> circuit Ue confirmation pulse + soft "叮" -> bottom formula Ue emphasis pulse
const EXT_R6_U_BAR_IN_START = 46.8; // 63.00s (1:03): "U" + borderless light-orange half-height bar between left V and bulb
const EXT_R6_U_BAR_IN_END = 47.35; // 63.55s
const EXT_R6_BAR_WOBBLE_START = 47.35; // 63.55s: bar performs subtle steady small vertical vibration around its base height
const EXT_R6_BAR_WOBBLE_END = 52.8; // 69.00s (1:09): vibration settles seamlessly as slider begins moving right
const EXT_R6_SLIDE_RIGHT_START = 52.8; // 69.00s (1:09): slider continues right (slowed 2.2s) -> bulb 1.0, voltmeters mid, bar grows full+3mm & turns bright orange
const EXT_R6_SLIDE_RIGHT_END = 55.0; // 71.20s
const EXT_R6_UE_IN_START = 55.0; // 71.20s: subscript "e" pops onto "U" right as bar reaches max height + confirmation pulse + soft "叮"
const EXT_R6_UE_IN_END = 55.42; // 71.62s
const EXT_FORMULA_UE_EMPHASIS_START = 55.48; // 71.68s: bottom formula "Ue" emphasis pulse right after circuit "Ue" emphasis
const EXT_FORMULA_UE_EMPHASIS_DUR = 0.52; // 72.20s
const EXT_FORMULA_FRAC_EMPHASIS_START = 57.8; // 74.00s (1:14): bottom formula "UR0 / R0" emphasis pulse (matching formula "Ue")
const EXT_FORMULA_FRAC_EMPHASIS_DUR = 0.52; // 74.52s
// Phase 10 (77.00s -> 85.50s): fade out all elements except top title -> replay 2s–5s content -> voltmeter flies into upper-middle of tool tray (0.8x) as left/right wires disappear
const EXT_P10_START = 60.8; // 77.00s: begin fading out everything except top title
const EXT_P10_FADE_END = EXT_P10_START + 0.85; // 77.85s: only blueprint grid + top title remain
const EXT_P10_REPLAY_START = EXT_P10_START + 1.2; // 78.20s: replay Part 2 2.0s -> 5.0s content
const EXT_P10_REPLAY_END = EXT_P10_REPLAY_START + 3.0; // 81.20s: exact 3.0s replay span (2.0s -> 5.0s)
const EXT_P10_TRAY_SETTLE_END = EXT_P10_REPLAY_END + 0.7; // 81.90s: tool tray completes slide-in (4.75 + 0.95 = 5.70s)
const EXT_P10_VOLT_FLY_START = EXT_P10_TRAY_SETTLE_END + 0.35; // 82.25s: voltmeter lifts off & wires begin fading
const EXT_P10_VOLT_FLY_END = EXT_P10_VOLT_FLY_START + 1.15; // 83.40s: voltmeter lands in upper-middle of tray at 0.8x
const EXT_P10_WIRE_FADE_START = EXT_P10_VOLT_FLY_START; // 82.25s
const EXT_P10_WIRE_FADE_END = EXT_P10_VOLT_FLY_START + 0.6; // 82.85s: left & right voltmeter wires completely gone
const EXT_P10_SCROLL_START = EXT_P10_VOLT_FLY_END + 0.6; // 84.00s (1:24): voltmeter slides up out as ammeter (0.8x) + resistor rise together
const EXT_P10_SCROLL_END = EXT_P10_SCROLL_START + 1.8; // 85.80s: ammeter & fixed resistor lock into upper slots of tool tray
const EXT_P10_EMPHASIS_START = EXT_P10_SCROLL_END; // 85.80s: 36s-style viewfinder emphasis frames + ripples hold on ammeter & resistor
const EXT_P10_BADGE_START = 71.8; // 88.00s (1:28): "安阻法" badge pops in above tool tray (matching earlier "伏阻法")
// Phase 11 (90.00s -> 94.00s): tray emphasis frames fade out -> left circuit dissolves out and new ammeter circuit fades in at the same width
const EXT_P11_HL_FADE_START = 73.8; // 90.00s: both tray emphasis frames begin fading out
const EXT_P11_HL_FADE_END = EXT_P11_HL_FADE_START + 0.65; // 90.65s: emphasis frames completely gone
const EXT_P11_OLD_OUT_START = EXT_P11_HL_FADE_END; // 90.65s: old left circuit fades out cleanly
const EXT_P11_OLD_OUT_END = EXT_P11_OLD_OUT_START + 0.6; // 91.25s: left area cleared to blueprint grid
const EXT_P11_NEW_IN_START = EXT_P11_OLD_OUT_END; // 91.25s: new uploaded circuit fades in at exact same width
const EXT_P11_NEW_IN_END = EXT_P11_NEW_IN_START + 0.7; // 91.95s: new circuit fully opaque
const NEW_AMM_CIRCUIT_W = 464;
const NEW_AMM_CIRCUIT_H = 523;
const NEW_AMM_CIRCUIT_METER_SRC = { x: 204, y: 413, w: 115, h: 107 };
// Phase 11b (92.00s -> 98.00s): live operation of the new 安阻法 vertical-rheostat circuit
const EXT_P11_SLIDE_BOT_START = 75.8; // 92.00s: slider P moves down to bottom end (max resistance)
const EXT_P11_SLIDE_BOT_END = 76.65; // 92.85s
const EXT_P11_SWITCH_CLOSE_START = 76.75; // 92.95s: knife switch closes
const EXT_P11_SWITCH_CLOSE_END = 77.2; // 93.40s: current begins flowing, bulb dimly glows
const EXT_P11_SLIDE_MID_START = 77.4; // 93.60s: slider P moves up to middle -> brighter bulb, needle mid
const EXT_P11_SLIDE_MID_END = 78.55; // 94.75s
const P11_LABEL_FONT_SIZE = 69; // shrunk -1 size from 76px (shared across 1:33s+ letters: IL, R0, I0, and U = I0 · R0)
const EXT_P11_I_IN_START = 78.65; // 94.85s: "IL" label pops above circuit ammeter
const EXT_P11_I_IN_END = 79.2; // 95.40s
// Phase 11c (104.00s -> 114.50s): tool tray emphasis (1:44) -> R0 pops in (1:47) -> I0 pops in (1:48) -> merge into I0·R0 at midpoint -> U= appears
const EXT_P11C_HL_START = 87.8; // 104.00s (1:44): tool tray ammeter & fixed resistor emphasis boxes reappear
const EXT_P11C_R0_START = 90.8; // 107.00s (1:47): R0 pops in to the left of fixed resistor box
const EXT_P11C_R0_END = 91.35; // 107.55s
const EXT_P11C_I_START = 91.8; // 108.00s (1:48): I0 pops in to the left of ammeter box
const EXT_P11C_I_END = 92.35; // 108.55s
const EXT_P11C_MOVE_START = 92.8; // 109.00s (1:49): I0 & R0 converge smoothly to vertical midpoint right beside tool tray
const EXT_P11C_MOVE_END = 93.7; // 109.90s
const EXT_P11C_DOT_START = 93.5; // 109.70s: "·" pops in between I0 & R0 to form I0·R0
const EXT_P11C_DOT_END = 93.88; // 110.08s
const EXT_P11C_UEQ_START = 94.0; // 110.20s: "U=" pops in to the left of I0·R0
const EXT_P11C_UEQ_END = 94.6; // 110.80s
// Phase 11d (122.00s / 2:02): quick open/off/zero -> slide lower branch & fly resistor/ammeter -> settle pure live drawio-8 -> quick re-close/light/dual-needle deflect
const EXT_P11D_START = 105.8; // 122.00s (2:02): switch opens quickly, current off, bulb off, needle returns to 0
const EXT_P11D_OPEN_END = 106.15; // quick open/reset finished before resistor leaves tool tray
const EXT_P11D_HL_OUT_END = 106.2; // emphasis frames fade out
const EXT_P11D_SLIDE_START = 106.2; // lower bulb (+86/79) & lower ammeter (+64) slide downward
const EXT_P11D_SLIDE_END = 107.05;
const EXT_P11D_RES_FLY_START = 106.25; // fixed resistor lifts off first into middle gap
const EXT_P11D_RES_FLY_END = 107.1;
const EXT_P11D_AMM_FLY_START = 106.85; // upper ammeter lifts off right after resistor
const EXT_P11D_AMM_FLY_END = 107.7;
const EXT_P11D_WIRES_START = 107.2; // parallel branch wires + final pure live drawio-8_fe25ef6b fade in cleanly
const EXT_P11D_WIRES_END = 107.75;
const EXT_P11D_MORPH_START = EXT_P11D_WIRES_START;
const EXT_P11D_MORPH_END = EXT_P11D_WIRES_END;
const EXT_P11D_RECLOSE_START = 107.85; // final circuit settled: switch closes rapidly
const EXT_P11D_RECLOSE_END = 108.15; // current flows along both branches, bulb lights, both needles deflect to middle
const EXT_P11D_DEFLECT_END = 108.5;
const EXT_P11D_FORMULA_MOVE_START = 107.45; // U = I0 · R0 moves above resistor & upper ammeter (2mm clearance)
const EXT_P11D_FORMULA_MOVE_END = 108.5;
// Phase 11e (127.00s / 2:07): U=I0·R0 becomes borderless yellow capsule with red text + 2 white lead lines from end midpoints ending in dots at branch junctions
const EXT_P11E_OVAL_START = 110.8; // 127.00s (2:07)
const EXT_P11E_OVAL_END = 111.35; // yellow capsule & red text transition completes
const EXT_P11E_LEAD_START = 111.15; // white lead lines extend from capsule left/right midpoints to branch junctions
const EXT_P11E_LEAD_END = 111.85;
const EXT_P11E_DOT_START = 111.75; // white junction dots pop in at endpoints
const EXT_P11E_DOT_END = 112.05;
// Phase 11f (130.00s / 2:10): capsule stays stationary; only the wire junction endpoints slide down both side wires to bulb left & ammeter right
const EXT_P11F_DROP_START = 113.8; // 130.00s (2:10)
const EXT_P11F_DROP_END = 114.95; // 131.15s
// Phase 11g (131.50s -> 139.00s): pointer hand moves rheostat P up 2mm (28px canvas), bulb brightens strongly, needles deflect to 2/3 full scale, then U shifts left & subscript "e" pops in with soft "叮" and pulses until 2:19s
const EXT_P11G_SLIDE_UP_START = 115.3; // 131.50s
const EXT_P11G_SLIDE_UP_END = 116.5; // 132.70s
const EXT_P11G_UE_IN_START = 116.55; // 132.75s (synced with PART2_DING2_START_SEC = 16.2 + 116.55 = 132.75)
const EXT_P11G_UE_IN_END = 117.05; // 133.25s
const EXT_P11G_UE_PULSE_END = 122.8; // 139.00s (2:19): Ue stops pulsing inside capsule
// Phase 12 (140.40s -> 152.00s): white Pe=Ue·I (+3 sizes) at bottom center -> I0·R0 replaces Ue at 2:23s -> IL replaces I at 2:24s -> double scale emphasis pulse (no box)
const P12_FORMULA_FONT_SIZE = 94; // +3 sizes larger than P11_LABEL_FONT_SIZE (69px)
const EXT_P12_FORMULA_IN_START = 124.2; // 140.40s: Pe = Ue · I appears in bottom center blank area
const EXT_P12_FORMULA_IN_END = 124.85; // 141.05s
const EXT_P12_SUB_UE_START = 126.8; // 143.00s (2:23): I0 · R0 flies down to replace Ue; capsule, Ue= & lead lines vanish
const EXT_P12_CAPSULE_OUT_END = 127.25; // 143.45s: capsule box & lead lines completely gone
const EXT_P12_SUB_UE_END = 127.75; // 143.95s: I0 · R0 settled in place of Ue
const EXT_P12_SUB_I_START = 127.8; // 144.00s (2:24): IL flies from circuit down to replace I
const EXT_P12_SUB_I_END = 128.9; // 145.10s: IL settled in place of I -> Pe = I0 · R0 · IL
const EXT_P12_EMPHASIS_START = 129.35; // 145.55s: whole bottom formula zoom-in/zoom-out emphasis twice (no rounded box)
const EXT_P12_EMPHASIS_DUR = 1.65; // 147.20s (two pulses)
const NEW_PAR_RHEO_ORIG_Y = 226.0;
const NEW_PAR_RHEO_UP_Y = 206.9; // moved upward by 2mm (28px / 1.4664 ≈ 19.1 source px)
const NEW_PAR_RHEO_RECT = { x: 375, y: 207, w: 53, h: 38 };
const NEW_PAR_AMM_CIRCUIT_W = 464;
const NEW_PAR_AMM_CIRCUIT_H = 588;
const NEW_PAR_TOP_AMM_SRC = { x: 204, y: 290, w: 116, h: 108 };
const NEW_PAR_BOT_AMM_SRC = { x: 204, y: 477, w: 116, h: 108 };
const NEW_PAR_RES_SRC = { x: 70, y: 353, w: 90, h: 30 };
const NEW_PAR_BULB_SHIFT_Y = 79;
const NEW_PAR_BOT_AMM_SHIFT_Y = 64;
const NEW_PAR_BULB_CENTER = { x: 114.5, y: 469.5 };
const NEW_PAR_TOP_NEEDLE = {
  pivotX: 261.5,
  pivotY: 376,
  zeroAngle: (-126.1 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 62,
  clip: { x: 213, y: 301, w: 96, h: 52 },
};
const NEW_PAR_BOT_NEEDLE = {
  pivotX: 261.5,
  pivotY: 563,
  zeroAngle: (-126.1 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 62,
  clip: { x: 213, y: 488, w: 96, h: 52 },
};

const NEW_AMM_SW_PIVOT = { x: 287, y: 100 };
const NEW_AMM_BULB_CENTER = { x: 114.5, y: 385 };
const NEW_AMM_RHEO_ORIG_Y = 275.5;
const NEW_AMM_RHEO_BOT_Y = 293.0; // bottom end (current orientation equivalent of left end / max resistance)
const NEW_AMM_RHEO_MID_Y = 258.5; // middle of active copper coil
const NEW_AMM_RHEO_RECT = { x: 375, y: 256, w: 53, h: 40 };
const NEW_AMM_NEEDLE = {
  pivotX: 261.5,
  pivotY: 499,
  zeroAngle: (-126.1 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 62,
  clip: { x: 213, y: 424, w: 96, h: 52 },
};
const TRAY_VOLT_UPPER_MID_RATIO = 0.34; // upper-middle slot inside tool tray (~34% from top)

function getExtStartSec(config: Part2Config): number {
  if (!config.animateEntrance) return 11.45;
  const D = Math.max(0.5, config.transitionDurationSec || PART2_DEFAULT_TRANSITION_SEC);
  const H = Math.max(0, config.centerHoldDurationSec ?? PART2_DEFAULT_CENTER_HOLD_SEC);
  const moveEnd = D + H + PART2_MOVE_DURATION;
  return Math.max(16.2, moveEnd + 11.45);
}

export interface Part2Cue {
  time: number;
  label: string;
}

export function getPart2Cues(config: Part2Config): Part2Cue[] {
  const r = (v: number) => Math.round(v * 100) / 100;
  const ext0 = getExtStartSec(config);
  if (!config.animateEntrance) {
    return [
      { time: 0.0, label: '0s 工具区就位' },
      { time: 1.2, label: '1.2s 电流表飞入' },
      { time: 3.45, label: '3.5s 电压表滑入' },
      { time: 4.5, label: '4.5s 重点强调' },
      { time: r(ext0 + EXT_AMM_FLY_START + 0.5), label: `${(ext0 + EXT_AMM_FLY_START).toFixed(1)}s 倒放复原` },
      { time: r(ext0 + EXT_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_SWITCH_CLOSE_END).toFixed(1)}s 闭合通电` },
      { time: r(ext0 + EXT_I_IN_END), label: `${(ext0 + EXT_I_IN_START).toFixed(1)}s I出现` },
      { time: r(ext0 + EXT_FORMULA_REST_END + 0.2), label: `${(ext0 + EXT_FORMULA_REST_END).toFixed(1)}s Pe=Ue·I` },
      { time: r(ext0 + EXT_R2_START + 0.1), label: `${(ext0 + EXT_R2_START).toFixed(1)}s 复位归零` },
      { time: r(ext0 + EXT_R2_AMM_FLY_START + 0.5), label: `${(ext0 + EXT_R2_AMM_FLY_START).toFixed(1)}s 电流表飞回` },
      { time: r(ext0 + EXT_R2_TRAY_UP_END + 0.1), label: `${(ext0 + EXT_R2_TRAY_UP_START).toFixed(1)}s 上滑出框` },
      { time: r(ext0 + EXT_R3_RES_FLY_START + 0.5), label: `${(ext0 + EXT_R3_RES_FLY_START).toFixed(1)}s 电阻飞入` },
      { time: r(ext0 + EXT_R4_V2_WIRE_END + 0.1), label: `${(ext0 + EXT_R4_START).toFixed(1)}s 双电压表` },
      { time: r(ext0 + EXT_R6_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_R6_START).toFixed(1)}s 闭合通电2` },
      { time: r(ext0 + EXT_R5_CIRCLE_END + 0.05), label: `${(ext0 + EXT_R5_LABELS_START).toFixed(1)}s UR0/R0` },
      { time: r(ext0 + EXT_R5_MORPH_I_END + 0.1), label: `${(ext0 + EXT_R5_MORPH_I_START).toFixed(1)}s 替换I` },
      { time: r(ext0 + EXT_R6_U_BAR_IN_END + 0.1), label: `${(ext0 + EXT_R6_U_BAR_IN_START).toFixed(1)}s U与直方条` },
      { time: r(ext0 + EXT_R6_UE_IN_START + 0.1), label: `${(ext0 + EXT_R6_UE_IN_START).toFixed(1)}s 额定叮` },
      { time: r(ext0 + EXT_P10_START + 0.4), label: `${(ext0 + EXT_P10_START).toFixed(1)}s 消隐` },
      { time: r(ext0 + EXT_P10_REPLAY_START + 0.5), label: `${(ext0 + EXT_P10_REPLAY_START).toFixed(1)}s 重回2-5s` },
      { time: r(ext0 + EXT_P10_VOLT_FLY_START + 0.5), label: `${(ext0 + EXT_P10_VOLT_FLY_START).toFixed(1)}s V飞入/断线` },
      { time: r(ext0 + EXT_P10_SCROLL_START + 0.8), label: `${(ext0 + EXT_P10_SCROLL_START).toFixed(1)}s A与电阻上滑` },
      { time: r(ext0 + EXT_P10_EMPHASIS_START + 0.5), label: `${(ext0 + EXT_P10_EMPHASIS_START).toFixed(1)}s A与电阻强调` },
      { time: r(ext0 + EXT_P10_BADGE_START + 0.4), label: `${(ext0 + EXT_P10_BADGE_START).toFixed(1)}s 安阻法` },
      { time: r(ext0 + EXT_P11_HL_FADE_START + 0.3), label: `${(ext0 + EXT_P11_HL_FADE_START).toFixed(1)}s 强调框消失` },
      { time: r(ext0 + EXT_P11_NEW_IN_END + 0.2), label: `${(ext0 + EXT_P11_OLD_OUT_START).toFixed(1)}s 消隐换新电路` },
      { time: r(ext0 + EXT_P11_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_P11_SLIDE_BOT_START).toFixed(1)}s 闭合并上滑` },
      { time: r(ext0 + EXT_P11_I_IN_END + 0.1), label: `${(ext0 + EXT_P11_I_IN_START).toFixed(1)}s 电流表显示IL` },
      { time: r(ext0 + EXT_P11C_I_END + 0.1), label: `${(ext0 + EXT_P11C_HL_START).toFixed(1)}s 工具强调/R0与I0` },
      { time: r(ext0 + EXT_P11C_UEQ_END + 0.1), label: `${(ext0 + EXT_P11C_MOVE_START).toFixed(1)}s U=I0·R0` },
      { time: r(ext0 + EXT_P11D_MORPH_END + 0.1), label: `${(ext0 + EXT_P11D_START).toFixed(1)}s 并联支路飞入` },
      { time: r(ext0 + EXT_P11D_FORMULA_MOVE_END + 0.1), label: `${(ext0 + EXT_P11D_FORMULA_MOVE_START).toFixed(1)}s 公式移至上方` },
      { time: r(ext0 + EXT_P11E_DOT_END + 0.1), label: `${(ext0 + EXT_P11E_OVAL_START).toFixed(1)}s 胶囊框与引线` },
      { time: r(ext0 + EXT_P11F_DROP_END + 0.1), label: `${(ext0 + EXT_P11F_DROP_START).toFixed(1)}s 引线端点下移` },
      { time: r(ext0 + EXT_P11G_SLIDE_UP_END + 0.05), label: `${(ext0 + EXT_P11G_SLIDE_UP_START).toFixed(1)}s 滑片上移/2/3偏转` },
      { time: r(ext0 + EXT_P11G_UE_IN_START + 0.1), label: `${(ext0 + EXT_P11G_UE_IN_START).toFixed(1)}s Ue确认叮` },
      { time: r(ext0 + EXT_P12_FORMULA_IN_END + 0.1), label: `${(ext0 + EXT_P12_FORMULA_IN_START).toFixed(1)}s Pe=Ue·I出现` },
      { time: r(ext0 + EXT_P12_SUB_UE_END + 0.1), label: `${(ext0 + EXT_P12_SUB_UE_START).toFixed(1)}s I0·R0替换Ue` },
      { time: r(ext0 + EXT_P12_SUB_I_END + 0.1), label: `${(ext0 + EXT_P12_SUB_I_START).toFixed(1)}s IL替换I` },
      { time: r(ext0 + EXT_P12_EMPHASIS_START + 0.25), label: `${(ext0 + EXT_P12_EMPHASIS_START).toFixed(1)}s 结论强调` },
    ];
  }
  const D = Math.max(0.5, config.transitionDurationSec);
  const H = Math.max(0, config.centerHoldDurationSec ?? 0);
  const moveStart = D + H;
  const moveEnd = moveStart + PART2_MOVE_DURATION;
  const shift = moveEnd - PART2_OLD_RESUME_TIME;
  return [
    { time: 0.0, label: '0s 第1段结尾' },
    {
      time: r(H > 0 ? D + H * 0.5 : D * 0.88),
      label: H > 0 ? `${D.toFixed(1)}s 居中停留` : `${(D * 0.88).toFixed(1)}s 电路淡入`,
    },
    { time: r(moveEnd), label: `${moveEnd.toFixed(1)}s 工具区就位` },
    { time: r(shift + 1.7), label: `${(shift + 1.2).toFixed(1)}s 电流表飞入` },
    { time: r(shift + 4.95), label: `${(shift + 4.5).toFixed(1)}s 重点强调` },
    { time: 15.0, label: '15.0s 伏阻法' },
    { time: r(ext0 + EXT_AMM_FLY_START + 0.45), label: `${(ext0 + EXT_AMM_FLY_START).toFixed(1)}s 倒放复原` },
    { time: r(ext0 + EXT_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_SWITCH_CLOSE_END).toFixed(1)}s 闭合通电` },
    { time: r(ext0 + EXT_I_IN_END), label: `${(ext0 + EXT_I_IN_START).toFixed(1)}s I出现` },
    { time: r(ext0 + EXT_FORMULA_REST_END + 0.2), label: `${(ext0 + EXT_FORMULA_REST_END).toFixed(1)}s Pe=Ue·I` },
    { time: r(ext0 + EXT_R2_START + 0.1), label: `${(ext0 + EXT_R2_START).toFixed(1)}s 复位归零` },
    { time: r(ext0 + EXT_R2_AMM_FLY_START + 0.5), label: `${(ext0 + EXT_R2_AMM_FLY_START).toFixed(1)}s 电流表飞回` },
    { time: r(ext0 + EXT_R2_TRAY_UP_END + 0.1), label: `${(ext0 + EXT_R2_TRAY_UP_START).toFixed(1)}s 上滑出框` },
    { time: r(ext0 + EXT_R3_RES_FLY_START + 0.5), label: `${(ext0 + EXT_R3_RES_FLY_START).toFixed(1)}s 电阻飞入` },
    { time: r(ext0 + EXT_R4_V2_WIRE_END + 0.1), label: `${(ext0 + EXT_R4_START).toFixed(1)}s 双电压表/R0` },
    { time: r(ext0 + EXT_R6_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_R6_START).toFixed(1)}s 闭合通电2` },
    { time: r(ext0 + EXT_R5_CIRCLE_END + 0.05), label: `${(ext0 + EXT_R5_LABELS_START).toFixed(1)}s UR0/R0` },
    { time: r(ext0 + EXT_R5_MORPH_I_END + 0.1), label: `${(ext0 + EXT_R5_MORPH_I_START).toFixed(1)}s 替换I` },
    { time: r(ext0 + EXT_FORMULA_EMPHASIS_START + 0.15), label: `${(ext0 + EXT_FORMULA_EMPHASIS_START).toFixed(1)}s 公式强调` },
    { time: r(ext0 + EXT_R6_U_BAR_IN_END + 0.1), label: `${(ext0 + EXT_R6_U_BAR_IN_START).toFixed(1)}s U与直方条` },
    { time: r(ext0 + EXT_R6_UE_IN_START + 0.1), label: `${(ext0 + EXT_R6_UE_IN_START).toFixed(1)}s 额定叮` },
    { time: r(ext0 + EXT_P10_START + 0.4), label: `${(ext0 + EXT_P10_START).toFixed(1)}s 消隐` },
    { time: r(ext0 + EXT_P10_REPLAY_START + 0.5), label: `${(ext0 + EXT_P10_REPLAY_START).toFixed(1)}s 重回2-5s` },
    { time: r(ext0 + EXT_P10_VOLT_FLY_START + 0.5), label: `${(ext0 + EXT_P10_VOLT_FLY_START).toFixed(1)}s V飞入/断线` },
    { time: r(ext0 + EXT_P10_SCROLL_START + 0.8), label: `${(ext0 + EXT_P10_SCROLL_START).toFixed(1)}s A与电阻上滑` },
    { time: r(ext0 + EXT_P10_EMPHASIS_START + 0.5), label: `${(ext0 + EXT_P10_EMPHASIS_START).toFixed(1)}s A与电阻强调` },
    { time: r(ext0 + EXT_P10_BADGE_START + 0.4), label: `${(ext0 + EXT_P10_BADGE_START).toFixed(1)}s 安阻法` },
    { time: r(ext0 + EXT_P11_HL_FADE_START + 0.3), label: `${(ext0 + EXT_P11_HL_FADE_START).toFixed(1)}s 强调框消失` },
    { time: r(ext0 + EXT_P11_NEW_IN_END + 0.2), label: `${(ext0 + EXT_P11_OLD_OUT_START).toFixed(1)}s 消隐换新电路` },
    { time: r(ext0 + EXT_P11_SWITCH_CLOSE_END + 0.1), label: `${(ext0 + EXT_P11_SLIDE_BOT_START).toFixed(1)}s 闭合并上滑` },
    { time: r(ext0 + EXT_P11_I_IN_END + 0.1), label: `${(ext0 + EXT_P11_I_IN_START).toFixed(1)}s 电流表显示IL` },
    { time: r(ext0 + EXT_P11C_I_END + 0.1), label: `${(ext0 + EXT_P11C_HL_START).toFixed(1)}s 工具强调/R0与I0` },
    { time: r(ext0 + EXT_P11C_UEQ_END + 0.1), label: `${(ext0 + EXT_P11C_MOVE_START).toFixed(1)}s U=I0·R0` },
    { time: r(ext0 + EXT_P11D_MORPH_END + 0.1), label: `${(ext0 + EXT_P11D_START).toFixed(1)}s 并联支路飞入` },
    { time: r(ext0 + EXT_P11D_FORMULA_MOVE_END + 0.1), label: `${(ext0 + EXT_P11D_FORMULA_MOVE_START).toFixed(1)}s 公式移至上方` },
    { time: r(ext0 + EXT_P11E_DOT_END + 0.1), label: `${(ext0 + EXT_P11E_OVAL_START).toFixed(1)}s 胶囊框与引线` },
    { time: r(ext0 + EXT_P11F_DROP_END + 0.1), label: `${(ext0 + EXT_P11F_DROP_START).toFixed(1)}s 引线端点下移` },
    { time: r(ext0 + EXT_P11G_SLIDE_UP_END + 0.05), label: `${(ext0 + EXT_P11G_SLIDE_UP_START).toFixed(1)}s 滑片上移/2/3偏转` },
    { time: r(ext0 + EXT_P11G_UE_IN_START + 0.1), label: `${(ext0 + EXT_P11G_UE_IN_START).toFixed(1)}s Ue确认叮` },
    { time: r(ext0 + EXT_P12_FORMULA_IN_END + 0.1), label: `${(ext0 + EXT_P12_FORMULA_IN_START).toFixed(1)}s Pe=Ue·I出现` },
    { time: r(ext0 + EXT_P12_SUB_UE_END + 0.1), label: `${(ext0 + EXT_P12_SUB_UE_START).toFixed(1)}s I0·R0替换Ue` },
    { time: r(ext0 + EXT_P12_SUB_I_END + 0.1), label: `${(ext0 + EXT_P12_SUB_I_START).toFixed(1)}s IL替换I` },
    { time: r(ext0 + EXT_P12_EMPHASIS_START + 0.25), label: `${(ext0 + EXT_P12_EMPHASIS_START).toFixed(1)}s 结论强调` },
  ];
}

export const PART2_CUES: Part2Cue[] = getPart2Cues(DEFAULT_PART2_CONFIG);

// Measured exact pixel bounds of V & A meters inside 408 x 495 circuit PNG
const SRC_W = 408;
const SRC_H = 495;
const AMMETER_SRC = { x: 249, y: 197, w: 116, h: 109 };
const VOLTMETER_SRC = { x: 65, y: 195, w: 111, h: 110 };

// Right-side rounded box geometry (0.9x size, anchored to bottom=1218 and right=1044)
const TRAY = {
  left: 788,
  right: 1044,
  top: 509,
  bottom: 1218,
  radius: 23,
  padX: 14,
  padTop: 20,
  padBottom: 20,
};

const TRAY_ITEM_SCALE = 0.8;

// Reusable offscreen canvases for cleanly punching out the ammeter and merging the red wire
let maskedDiagramCanvas: HTMLCanvasElement | null = null;
let lastMaskedDiagramImg: HTMLImageElement | null = null;
let lastMaskedMergeKey = -1;

let maskedLiveBaseCanvas: HTMLCanvasElement | null = null;
let lastMaskedLiveBaseCanvas: HTMLCanvasElement | null = null;
let lastMaskedLiveMergeKey = -1;

// Exact measured wire geometry & colors (open: original red/dark; closed conducting path: #7492C6)
const RIGHT_RED_WIRE = { r: 204, g: 0, b: 0 }; // #CC0000
const CIRCUIT_WIRE_HEX = '#7492C6';
const LEFT_WIRE_START = { x: 246.5, y: 274.0 };
const RIGHT_WIRE_START = { x: 367.5, y: 275.36 };
const WIRE_STROKE_W = 7.5;
const WIRE_MID = {
  x: (LEFT_WIRE_START.x + RIGHT_WIRE_START.x) / 2,
  y: (LEFT_WIRE_START.y + RIGHT_WIRE_START.y) / 2,
};

const slateBlueWireCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

/**
 * Uniformly thickens original pure red and dark-maroon circuit wires by 1px (6px -> 8px)
 * while preserving their original red/black colors for open (unclosed) circuit states.
 * Leaves components (resistors, meters, bulbs, rheostat coils, switch handle) intact.
 */
function restyleCircuitWiresToSlateBlue(img: HTMLImageElement): HTMLCanvasElement {
  const cached = slateBlueWireCache.get(img);
  if (cached) return cached;

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w <= 0 || h <= 0) {
    return canvas;
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const src = imgData.data;
  const total = w * h;
  const core = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const a = src[p + 3];
    if (a < 25) continue;
    const r = src[p];
    const g = src[p + 1];
    const b = src[p + 2];
    const isRedWire = r >= 150 && g <= 22 && b <= 22;
    const isDarkWire = r >= 26 && r <= 82 && g <= 10 && b <= 10 && r >= g + 22;
    if (isRedWire || isDarkWire) {
      core[i] = 1;
    }
  }

  const cov = new Float32Array(total);
  const nearR = new Uint8Array(total);
  const nearG = new Uint8Array(total);
  const nearB = new Uint8Array(total);

  const spread = (nIdx: number, cVal: number, r: number, g: number, b: number) => {
    if (cov[nIdx] < cVal) {
      cov[nIdx] = cVal;
      nearR[nIdx] = r;
      nearG[nIdx] = g;
      nearB[nIdx] = b;
    }
  };

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      if (!core[idx]) continue;
      const p = idx * 4;
      const cr = src[p];
      const cg = src[p + 1];
      const cb = src[p + 2];
      spread(idx, 1.0, cr, cg, cb);
      if (x > 0) spread(idx - 1, 0.75, cr, cg, cb);
      if (x < w - 1) spread(idx + 1, 0.75, cr, cg, cb);
      if (y > 0) spread(idx - w, 0.75, cr, cg, cb);
      if (y < h - 1) spread(idx + w, 0.75, cr, cg, cb);
      if (x > 0 && y > 0) spread(idx - w - 1, 0.45, cr, cg, cb);
      if (x < w - 1 && y > 0) spread(idx - w + 1, 0.45, cr, cg, cb);
      if (x > 0 && y < h - 1) spread(idx + w - 1, 0.45, cr, cg, cb);
      if (x < w - 1 && y < h - 1) spread(idx + w + 1, 0.45, cr, cg, cb);
    }
  }

  for (let i = 0; i < total; i++) {
    const c = cov[i];
    if (c <= 0 || core[i]) continue;
    const p = i * 4;
    const r = src[p];
    const g = src[p + 1];
    const b = src[p + 2];
    const a = src[p + 3];
    const isOrigTransparent = a < 200;
    const isReddishFringe = r > g + 14 && r > b + 14;
    const isDarkMaroonFringe = r <= 96 && g <= 38 && b <= 38 && r >= g + 6;
    if (isOrigTransparent || isReddishFringe || isDarkMaroonFringe) {
      src[p] = nearR[i];
      src[p + 1] = nearG[i];
      src[p + 2] = nearB[i];
      src[p + 3] = Math.max(a, Math.round(255 * c));
    }
  }

  ctx.putImageData(imgData, 0, 0);
  slateBlueWireCache.set(img, canvas);
  return canvas;
}

function renderAmmeterCutoutAndWireMerge(
  target: HTMLCanvasElement,
  source: CanvasImageSource,
  clampedP: number,
): void {
  const mctx = target.getContext('2d', { willReadFrequently: true });
  if (!mctx) return;

  mctx.clearRect(0, 0, SRC_W, SRC_H);
  mctx.globalCompositeOperation = 'source-over';
  mctx.drawImage(source, 0, 0, SRC_W, SRC_H);

  // Cleanly erase only the ammeter body so the blueprint grid shows right through with zero dashed box or patch
  mctx.globalCompositeOperation = 'destination-out';
  mctx.beginPath();
  roundRectPath(
    mctx,
    AMMETER_SRC.x - 1,
    AMMETER_SRC.y - 1,
    AMMETER_SRC.w + 2,
    AMMETER_SRC.h + 2,
    8,
  );
  mctx.fill();
  mctx.globalCompositeOperation = 'source-over';

  if (clampedP > 0.001) {
    // 1. Recolor the exact original dark wire from ammeter (-) down to the rheostat (x:226..249, y:269..373)
    //    smoothly toward the exact right-side red wire color (#CC0000), keeping pixel-exact silhouette & AA.
    const rx = 226;
    const ry = 269;
    const rw = 24;
    const rh = 105;
    const imgData = mctx.getImageData(rx, ry, rw, rh);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a <= 20) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (r < 95 && g < 35 && b < 35) {
        data[i] = Math.round(r + (RIGHT_RED_WIRE.r - r) * clampedP);
        data[i + 1] = Math.round(g + (RIGHT_RED_WIRE.g - g) * clampedP);
        data[i + 2] = Math.round(b + (RIGHT_RED_WIRE.b - b) * clampedP);
      }
    }
    mctx.putImageData(imgData, rx, ry);

    // 2. Extend both ammeter wire ends smoothly inward to connect into ONE continuous red wire
    mctx.save();
    mctx.lineWidth = WIRE_STROKE_W;
    mctx.lineCap = 'butt';
    if (clampedP >= 0.995) {
      mctx.strokeStyle = `rgb(${RIGHT_RED_WIRE.r}, ${RIGHT_RED_WIRE.g}, ${RIGHT_RED_WIRE.b})`;
      mctx.beginPath();
      mctx.moveTo(LEFT_WIRE_START.x, LEFT_WIRE_START.y);
      mctx.lineTo(RIGHT_WIRE_START.x, RIGHT_WIRE_START.y);
      mctx.stroke();
    } else {
      const leftR = Math.round(51 + (RIGHT_RED_WIRE.r - 51) * clampedP);
      mctx.strokeStyle = `rgb(${leftR}, 0, 0)`;
      mctx.beginPath();
      mctx.moveTo(LEFT_WIRE_START.x, LEFT_WIRE_START.y);
      mctx.lineTo(
        LEFT_WIRE_START.x + (WIRE_MID.x - LEFT_WIRE_START.x) * clampedP,
        LEFT_WIRE_START.y + (WIRE_MID.y - LEFT_WIRE_START.y) * clampedP,
      );
      mctx.stroke();

      mctx.strokeStyle = `rgb(${RIGHT_RED_WIRE.r}, ${RIGHT_RED_WIRE.g}, ${RIGHT_RED_WIRE.b})`;
      mctx.beginPath();
      mctx.moveTo(RIGHT_WIRE_START.x, RIGHT_WIRE_START.y);
      mctx.lineTo(
        RIGHT_WIRE_START.x + (WIRE_MID.x - RIGHT_WIRE_START.x) * clampedP,
        RIGHT_WIRE_START.y + (WIRE_MID.y - RIGHT_WIRE_START.y) * clampedP,
      );
      mctx.stroke();
    }
    mctx.restore();
  }
}

function getMaskedDiagram(diagram: HTMLImageElement, wireMergeP = 0): HTMLCanvasElement {
  const clampedP = clamp01(wireMergeP);
  const mergeKey = Math.round(clampedP * 200);
  if (
    maskedDiagramCanvas &&
    lastMaskedDiagramImg === diagram &&
    lastMaskedMergeKey === mergeKey
  ) {
    return maskedDiagramCanvas;
  }

  if (!maskedDiagramCanvas) {
    maskedDiagramCanvas = document.createElement('canvas');
    maskedDiagramCanvas.width = SRC_W;
    maskedDiagramCanvas.height = SRC_H;
  }

  lastMaskedDiagramImg = diagram;
  lastMaskedMergeKey = mergeKey;
  renderAmmeterCutoutAndWireMerge(
    maskedDiagramCanvas,
    restyleCircuitWiresToSlateBlue(diagram),
    clampedP,
  );
  return maskedDiagramCanvas;
}

function getMaskedLiveBase(cleanBase: HTMLCanvasElement, wireMergeP = 0): HTMLCanvasElement {
  const clampedP = clamp01(wireMergeP);
  const mergeKey = Math.round(clampedP * 200);
  if (
    maskedLiveBaseCanvas &&
    lastMaskedLiveBaseCanvas === cleanBase &&
    lastMaskedLiveMergeKey === mergeKey
  ) {
    return maskedLiveBaseCanvas;
  }

  if (!maskedLiveBaseCanvas) {
    maskedLiveBaseCanvas = document.createElement('canvas');
    maskedLiveBaseCanvas.width = SRC_W;
    maskedLiveBaseCanvas.height = SRC_H;
  }

  lastMaskedLiveBaseCanvas = cleanBase;
  lastMaskedLiveMergeKey = mergeKey;
  renderAmmeterCutoutAndWireMerge(maskedLiveBaseCanvas, cleanBase, clampedP);
  return maskedLiveBaseCanvas;
}

// Reusable offscreen caches for cleanly punching out the voltmeter AND fading its left/right wires
let voltCutoutBaseCanvas: HTMLCanvasElement | null = null;
let voltWiresOverlayCanvas: HTMLCanvasElement | null = null;
let lastVoltCutoutImg: HTMLImageElement | null = null;

// Reusable offscreen snapshot canvas for smoothly fading out the end of Phase 9 (all except top title)
let outroSnapshotCanvas: HTMLCanvasElement | null = null;
let lastOutroSnapshotKey = '';

function isVoltmeterWirePixel(
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < 10) return false;
  // Left dark wire connected to voltmeter (top stub + vertical drop down to main black wire at y=427)
  if (x >= 38 && x <= 64 && y >= 268 && y <= 281) return true;
  if (x >= 37 && x <= 51 && y >= 278 && y <= 426) return true;
  if (x >= 47 && x <= 54 && y === 426) return true;
  // Right red wire connected to voltmeter (top stub + vertical drop + bottom horizontal return to bulb base at x=131)
  if (x >= 176 && x <= 203 && y >= 268 && y <= 281) return true;
  if (x >= 185 && x <= 203 && y >= 278 && y <= 426) return true;
  if (x >= 134 && x <= 203 && y >= 425 && y <= 434) return true;
  if (
    x >= 131 &&
    x < 134 &&
    y >= 425 &&
    y <= 434 &&
    ((r > g + 18 && r > b + 18) || (b > r + 40 && g > r + 15))
  ) {
    return true;
  }
  return false;
}

function getVoltmeterCutoutCaches(diagram: HTMLImageElement): {
  base: HTMLCanvasElement;
  wires: HTMLCanvasElement;
} {
  if (voltCutoutBaseCanvas && voltWiresOverlayCanvas && lastVoltCutoutImg === diagram) {
    return { base: voltCutoutBaseCanvas, wires: voltWiresOverlayCanvas };
  }

  const base = voltCutoutBaseCanvas ?? document.createElement('canvas');
  base.width = SRC_W;
  base.height = SRC_H;
  const wires = voltWiresOverlayCanvas ?? document.createElement('canvas');
  wires.width = SRC_W;
  wires.height = SRC_H;

  const bctx = base.getContext('2d', { willReadFrequently: true });
  const wctx = wires.getContext('2d', { willReadFrequently: true });

  if (bctx && wctx) {
    bctx.clearRect(0, 0, SRC_W, SRC_H);
    bctx.globalCompositeOperation = 'source-over';
    bctx.drawImage(restyleCircuitWiresToSlateBlue(diagram), 0, 0, SRC_W, SRC_H);

    const srcData = bctx.getImageData(0, 0, SRC_W, SRC_H);
    const sd = srcData.data;
    const wireData = wctx.createImageData(SRC_W, SRC_H);
    const wd = wireData.data;

    for (let y = 0; y < SRC_H; y++) {
      for (let x = 0; x < SRC_W; x++) {
        const i = (y * SRC_W + x) * 4;
        const r = sd[i];
        const g = sd[i + 1];
        const b = sd[i + 2];
        const a = sd[i + 3];
        if (isVoltmeterWirePixel(x, y, r, g, b, a)) {
          wd[i] = r;
          wd[i + 1] = g;
          wd[i + 2] = b;
          wd[i + 3] = a;
          sd[i + 3] = 0;
        }
      }
    }

    bctx.putImageData(srcData, 0, 0);
    wctx.putImageData(wireData, 0, 0);

    // Cleanly erase the voltmeter body itself so the blueprint grid shows right through
    bctx.globalCompositeOperation = 'destination-out';
    bctx.beginPath();
    roundRectPath(
      bctx,
      VOLTMETER_SRC.x - 1,
      VOLTMETER_SRC.y - 1,
      VOLTMETER_SRC.w + 2,
      VOLTMETER_SRC.h + 2,
      8,
    );
    bctx.fill();
    bctx.globalCompositeOperation = 'source-over';
  }

  voltCutoutBaseCanvas = base;
  voltWiresOverlayCanvas = wires;
  lastVoltCutoutImg = diagram;
  return { base, wires };
}

/** Draw the Part 2 circuit diagram with the voltmeter removed and its left/right wires faded by wireFadeP (0..1) */
function drawCircuitWithoutVoltmeter(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  wireFadeP: number,
): void {
  if (!isImageReady(diagram) || !(drawW > 0)) return;
  const drawH = drawW * (SRC_H / SRC_W);
  const scaleFactor = drawW / SRC_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - drawH / 2;

  const ammLeft = diagLeft + AMMETER_SRC.x * scaleFactor;
  const ammTop = diagTop + AMMETER_SRC.y * scaleFactor;
  const ammW = AMMETER_SRC.w * scaleFactor;
  const ammH = AMMETER_SRC.h * scaleFactor;

  const { base, wires } = getVoltmeterCutoutCaches(diagram);
  const wireAlpha = 1 - clamp01(wireFadeP);

  ctx.save();
  try {
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 12;
        roundRectPath(
          ctx,
          diagLeft - pad,
          diagTop - pad,
          drawW + pad * 2,
          drawH + pad * 2,
          24,
        );
        ctx.fillStyle = '#FBFDF9';
        ctx.fill();
      } finally {
        ctx.restore();
      }
      ctx.drawImage(base, diagLeft, diagTop, drawW, drawH);
      if (wireAlpha > 0.004) {
        ctx.save();
        ctx.globalAlpha = wireAlpha;
        ctx.drawImage(wires, diagLeft, diagTop, drawW, drawH);
        ctx.restore();
      }
    } else {
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
        ctx.shadowBlur = 12;
        ctx.drawImage(base, diagLeft, diagTop, drawW, drawH);
        if (wireAlpha > 0.004) {
          ctx.save();
          ctx.globalAlpha = wireAlpha;
          ctx.drawImage(wires, diagLeft, diagTop, drawW, drawH);
          ctx.restore();
        }
      } finally {
        ctx.restore();
      }
      ctx.drawImage(base, diagLeft, diagTop, drawW, drawH);
      if (wireAlpha > 0.004) {
        ctx.save();
        ctx.globalAlpha = wireAlpha;
        ctx.drawImage(wires, diagLeft, diagTop, drawW, drawH);
        ctx.restore();
      }
    }

    // Keep crisp enlarged bold Arial A inside the seated circuit ammeter
    drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');
  } finally {
    ctx.restore();
  }
}

/** Draw the newly uploaded 安阻法 circuit diagram (464x523) at exact target width and center, with matching bold Arial A */
function drawAmmeterCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  alpha: number,
): void {
  if (!isImageReady(diagram) || alpha <= 0.004 || !(drawW > 0)) return;
  const drawH = drawW * (NEW_AMM_CIRCUIT_H / NEW_AMM_CIRCUIT_W);
  const scaleFactor = drawW / NEW_AMM_CIRCUIT_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - drawH / 2;

  const ammLeft = diagLeft + NEW_AMM_CIRCUIT_METER_SRC.x * scaleFactor;
  const ammTop = diagTop + NEW_AMM_CIRCUIT_METER_SRC.y * scaleFactor;
  const ammW = NEW_AMM_CIRCUIT_METER_SRC.w * scaleFactor;
  const ammH = NEW_AMM_CIRCUIT_METER_SRC.h * scaleFactor;

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 12;
        roundRectPath(
          ctx,
          diagLeft - pad,
          diagTop - pad,
          drawW + pad * 2,
          drawH + pad * 2,
          24,
        );
        ctx.fillStyle = '#FBFDF9';
        ctx.fill();
      } finally {
        ctx.restore();
      }
    } else {
      const styled = restyleCircuitWiresToSlateBlue(diagram);
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
        ctx.shadowBlur = 12;
        ctx.drawImage(styled, diagLeft, diagTop, drawW, drawH);
      } finally {
        ctx.restore();
      }
    }
    ctx.drawImage(restyleCircuitWiresToSlateBlue(diagram), diagLeft, diagTop, drawW, drawH);
    drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');
  } finally {
    ctx.restore();
  }
}

interface NewParAmmLiveCache {
  img: HTMLImageElement;
  cleanBase: HTMLCanvasElement;
  rheostatSlider: HTMLCanvasElement;
}

let newParAmmLiveCache: NewParAmmLiveCache | null = null;

function eraseZeroNeedleAt(
  data: Uint8ClampedArray,
  imgW: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  protectY0: number,
  protectY1: number,
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy;
  for (let y = Math.floor(Math.min(y0, y1) - 3); y <= Math.ceil(Math.max(y0, y1) + 3); y++) {
    for (let x = 222; x <= 250; x++) {
      if (x <= 228 && y >= protectY0 && y <= protectY1) continue;
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / lenSq));
      const px = x0 + t * dx;
      const py = y0 + t * dy;
      if (Math.hypot(x - px, y - py) > 2.35) continue;
      const idx = (y * imgW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      if (maxC < 228 && maxC - minC < 32) {
        data[idx] = 244;
        data[idx + 1] = 244;
        data[idx + 2] = 253;
      }
    }
  }
}

function getNewParAmmLiveCache(diagram: HTMLImageElement): NewParAmmLiveCache {
  if (newParAmmLiveCache && newParAmmLiveCache.img === diagram) {
    return newParAmmLiveCache;
  }

  // 1. Extract crisp vertical rheostat P slider sprite (head + horizontal contact arm + rivet)
  const sliderCanvas = document.createElement('canvas');
  sliderCanvas.width = NEW_PAR_RHEO_RECT.w;
  sliderCanvas.height = NEW_PAR_RHEO_RECT.h;
  const sctx = sliderCanvas.getContext('2d', { willReadFrequently: true });
  if (sctx) {
    sctx.drawImage(
      diagram,
      NEW_PAR_RHEO_RECT.x,
      NEW_PAR_RHEO_RECT.y,
      NEW_PAR_RHEO_RECT.w,
      NEW_PAR_RHEO_RECT.h,
      0,
      0,
      NEW_PAR_RHEO_RECT.w,
      NEW_PAR_RHEO_RECT.h,
    );
    const sImg = sctx.getImageData(0, 0, NEW_PAR_RHEO_RECT.w, NEW_PAR_RHEO_RECT.h);
    const sd = sImg.data;
    for (let y = 0; y < NEW_PAR_RHEO_RECT.h; y++) {
      const sy = NEW_PAR_RHEO_RECT.y + y;
      for (let x = 0; x < NEW_PAR_RHEO_RECT.w; x++) {
        const sx = NEW_PAR_RHEO_RECT.x + x;
        const i = (y * NEW_PAR_RHEO_RECT.w + x) * 4;
        if (sd[i + 3] < 20) continue;
        const inHead = sy >= 209 && sy <= 243 && sx >= 376 && sx <= 400;
        const inArm = sy >= 219 && sy <= 232 && sx >= 400 && sx <= 426;
        const r = sd[i];
        const g = sd[i + 1];
        const b = sd[i + 2];
        const isCopper = sx >= 401 && r > g + 15 && r > b + 25;
        if ((!inHead && !inArm) || isCopper) {
          sd[i + 3] = 0;
        }
      }
    }
    sctx.putImageData(sImg, 0, 0);
  }

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = NEW_PAR_AMM_CIRCUIT_W;
  baseCanvas.height = NEW_PAR_AMM_CIRCUIT_H;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true });
  if (bctx) {
    const styled = restyleCircuitWiresToSlateBlue(diagram);
    bctx.drawImage(styled, 0, 0, NEW_PAR_AMM_CIRCUIT_W, NEW_PAR_AMM_CIRCUIT_H);
    // Erase raised open switch blade + red handle cleanly (same geometry as drawio-5)
    bctx.clearRect(284, 52, 72, 39);
    bctx.clearRect(286, 89, 18, 4);
    bctx.clearRect(291, 90, 15, 7);
    // Patch out original P slider (y=208..244) using clean uniform silver-rod + copper-coil rows (y=170..206)
    bctx.clearRect(375, 208, 53, 37);
    bctx.drawImage(styled, 375, 170, 53, 37, 375, 208, 53, 37);
    // Erase both static zero-pointing ammeter needles while protecting tiny '0' digits
    const imgData = bctx.getImageData(0, 0, NEW_PAR_AMM_CIRCUIT_W, NEW_PAR_AMM_CIRCUIT_H);
    eraseZeroNeedleAt(imgData.data, NEW_PAR_AMM_CIRCUIT_W, 225.5, 325.5, 246.0, 351.5, 327, 333);
    eraseZeroNeedleAt(imgData.data, NEW_PAR_AMM_CIRCUIT_W, 225.5, 512.5, 246.0, 538.5, 514, 520);
    bctx.putImageData(imgData, 0, 0);
  }
  newParAmmLiveCache = { img: diagram, cleanBase: baseCanvas, rheostatSlider: sliderCanvas };
  return newParAmmLiveCache;
}

/** Draw animated light-green dashed current flow hugging exact measured wire paths of drawio-8_fe25ef6b.png */
function drawNewParAmmCurrentFlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  flowPhase: number,
  brightness: number,
  parSliderY: number,
): void {
  const segments: ReadonlyArray<ReadonlyArray<RoundedWirePt>> = [
    // PS (+) -> closed switch -> vertical rheostat top-right terminal
    [
      { x: 180.5, y: 114.0 },
      { x: 180.5, y: 137.0, r: 10 },
      { x: 268.5, y: 137.0, r: 10 },
      { x: 268.5, y: 104.5, r: 3 },
      { x: 355.0, y: 104.5, r: 2 },
      { x: 447.0, y: 104.5, r: 10 },
      { x: 447.0, y: 160.0 },
    ],
    // Rheostat top-right -> copper coil -> P slider -> bottom-left -> split junction (388.5, 367.5)
    [
      { x: 447.0, y: 160.0 },
      { x: 420.0, y: 160.0, r: 4 },
      { x: 420.0, y: parSliderY, r: 3 },
      { x: 388.5, y: parSliderY, r: 3 },
      { x: 388.5, y: 367.5 },
    ],
    // Upper parallel branch: junction -> upper ammeter middle 0.6 post
    [
      { x: 388.5, y: 367.5 },
      { x: 266.0, y: 367.5 },
    ],
    // Upper parallel branch: upper ammeter (-) -> fixed resistor right cap
    [
      { x: 216.0, y: 367.5 },
      { x: 159.0, y: 367.5 },
    ],
    // Upper parallel branch: fixed resistor left cap -> left brown junction
    [
      { x: 70.0, y: 367.5 },
      { x: 2.5, y: 367.5 },
    ],
    // Lower parallel branch: junction -> bottom-right elbow -> lower ammeter middle 0.6 post
    [
      { x: 388.5, y: 367.5 },
      { x: 388.5, y: 553.5, r: 7 },
      { x: 266.0, y: 553.5 },
    ],
    // Lower parallel branch: lower ammeter (-) -> bulb bottom
    [
      { x: 216.0, y: 553.5 },
      { x: 114.5, y: 553.5, r: 10 },
      { x: 114.5, y: 530.0 },
    ],
    // Lower parallel branch: bulb left -> left brown vertical wire -> junction
    [
      { x: 88.0, y: 515.5 },
      { x: 2.5, y: 515.5, r: 9 },
      { x: 2.5, y: 367.5 },
    ],
    // Main return wire: left junction -> PS (-)
    [
      { x: 2.5, y: 367.5 },
      { x: 2.5, y: 136.0, r: 9 },
      { x: 146.5, y: 136.0, r: 10 },
      { x: 146.5, y: 114.0 },
    ],
  ];

  ctx.save();
  try {
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(116, 146, 198, ${clamp01(brightness / 0.35).toFixed(3)})`;
    ctx.lineWidth = WIRE_STROKE_W * scaleFactor + 0.5;
    for (const seg of segments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([14, 15]);
    ctx.lineDashOffset = -flowPhase;

    ctx.strokeStyle = `rgba(120, 255, 145, ${(0.36 * brightness).toFixed(3)})`;
    ctx.lineWidth = 10.5;
    for (const seg of segments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    ctx.strokeStyle = `rgba(148, 255, 162, ${(0.96 * brightness).toFixed(3)})`;
    ctx.lineWidth = 5.2;
    for (const seg of segments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

/** Draw pure, unclipped live parallel-branch circuit (drawio-8_fe25ef6b.png) with zero extra or broken wires */
function drawLiveParallelAmmCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  diagLeft: number,
  diagTop: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  alpha: number,
  switchAngleRad: number,
  bulbIntensity: number,
  meterDeflectP: number,
  flowPhase: number,
  flowActive: boolean,
  flowBrightness: number,
  timeSec: number,
  parSliderY: number,
): void {
  if (!isImageReady(diagram) || alpha <= 0.004 || !(drawW > 0)) return;
  const cache = getNewParAmmLiveCache(diagram);
  const drawH = drawW * (NEW_PAR_AMM_CIRCUIT_H / NEW_PAR_AMM_CIRCUIT_W);
  const sf = drawW / NEW_PAR_AMM_CIRCUIT_W;

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    if (backingMode === 'transparent-glow') {
      ctx.save();
      ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
      ctx.shadowBlur = 12;
      ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);
      ctx.restore();
    }
    // 1. Exact pure base image (open switch blade, static P slider & 2 static zero needles erased)
    ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);

    // 2. Animated light-green dashed current flow along main + both parallel branches
    if (flowActive && flowBrightness > 0.01) {
      drawNewParAmmCurrentFlow(ctx, diagLeft, diagTop, sf, flowPhase, flowBrightness, parSliderY);
    }

    // 3. Dynamic switch blade & sliding vertical rheostat P slider
    ctx.save();
    ctx.translate(diagLeft, diagTop);
    ctx.scale(sf, sf);
    drawSwitchBlade(ctx, switchAngleRad, NEW_AMM_SW_PIVOT);
    const psy = parSliderY - NEW_PAR_RHEO_ORIG_Y + NEW_PAR_RHEO_RECT.y;
    ctx.drawImage(
      cache.rheostatSlider,
      NEW_PAR_RHEO_RECT.x,
      psy,
      NEW_PAR_RHEO_RECT.w,
      NEW_PAR_RHEO_RECT.h,
    );
    ctx.restore();

    // 4. Dynamic glowing bulb
    if (bulbIntensity > 0.01) {
      drawBulbGlow(ctx, diagLeft, diagTop, sf, bulbIntensity, timeSec, NEW_PAR_BULB_CENTER);
    }

    // 5. Crisp bold Arial 'A' dial glyphs on both ammeters
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + NEW_PAR_TOP_AMM_SRC.x * sf,
      diagTop + NEW_PAR_TOP_AMM_SRC.y * sf,
      NEW_PAR_TOP_AMM_SRC.w * sf,
      NEW_PAR_TOP_AMM_SRC.h * sf,
      'A',
    );
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + NEW_PAR_BOT_AMM_SRC.x * sf,
      diagTop + NEW_PAR_BOT_AMM_SRC.y * sf,
      NEW_PAR_BOT_AMM_SRC.w * sf,
      NEW_PAR_BOT_AMM_SRC.h * sf,
      'A',
    );

    // 6. Both dynamic pivoting ammeter needles
    drawMeterNeedle(ctx, diagLeft, diagTop, sf, NEW_PAR_TOP_NEEDLE, meterDeflectP);
    drawMeterNeedle(ctx, diagLeft, diagTop, sf, NEW_PAR_BOT_NEEDLE, meterDeflectP);
  } finally {
    ctx.restore();
  }
}

/**
 * Transition from live drawio-5 circuit (already opened/unlit/zeroed) to parallel-branch drawio-8_fe25ef6b.png:
 * - Upper half (PS, open switch, vertical rheostat, top wires) stays 100% solid and never fades out.
 * - Lower bulb and lower ammeter slide smoothly downward with temporary stretching connecting wires that fade cleanly out once drawio-8 locks in.
 * - Once wiresAlpha === 1, ONLY the pure unclipped drawLiveParallelAmmCircuitDiagram is drawn (zero extra or broken wires).
 */
function drawParallelAmmTransitionDiagram(
  ctx: CanvasRenderingContext2D,
  oldDiagram: HTMLImageElement,
  newDiagram: HTMLImageElement | null | undefined,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  alpha: number,
  sliderY: number,
  switchAngleRad: number,
  timeSec: number,
  slideP: number,
  wiresAlpha: number,
  parSwitchAngleRad: number,
  parBulbIntensity: number,
  parDeflectP: number,
  parFlowPhase: number,
  parFlowActive: boolean,
  parFlowBrightness: number,
  parSliderY: number,
): void {
  if (!isImageReady(oldDiagram) || alpha <= 0.004 || !(drawW > 0)) return;
  const oldDrawH = drawW * (NEW_AMM_CIRCUIT_H / NEW_AMM_CIRCUIT_W);
  const sf = drawW / NEW_AMM_CIRCUIT_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - oldDrawH / 2;

  // Fully settled: render ONLY pure unclipped live drawio-8_fe25ef6b.png (zero double lines, zero cut wires)
  if (wiresAlpha >= 0.999 && isImageReady(newDiagram)) {
    drawLiveParallelAmmCircuitDiagram(
      ctx,
      newDiagram,
      diagLeft,
      diagTop,
      drawW,
      backingMode,
      alpha,
      parSwitchAngleRad,
      parBulbIntensity,
      parDeflectP,
      parFlowPhase,
      parFlowActive,
      parFlowBrightness,
      timeSec,
      parSliderY,
    );
    return;
  }

  const cache = getNewAmmLiveCache(oldDiagram);
  const bulbDy = NEW_PAR_BULB_SHIFT_Y * slideP;
  const ammDy = NEW_PAR_BOT_AMM_SHIFT_Y * slideP;
  const liveFadeOut = 1 - wiresAlpha;

  ctx.save();
  try {
    ctx.globalAlpha = alpha;

    // 1. Temporary stretching wires (fade smoothly out as exact drawio-8 wires fade in so zero extra lines remain)
    if (liveFadeOut > 0.004) {
      ctx.save();
      ctx.globalAlpha = alpha * liveFadeOut;
      ctx.translate(diagLeft, diagTop);
      ctx.scale(sf, sf);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Left dark-brown vertical wire down to sliding bulb left terminal (lands exactly at y=515.5)
      const bulbLeftY = 429.5 + 86.0 * slideP;
      ctx.strokeStyle = '#330000';
      ctx.lineWidth = WIRE_STROKE_W;
      ctx.beginPath();
      ctx.moveTo(2.5, 282);
      ctx.lineTo(2.5, bulbLeftY);
      ctx.lineTo(88, bulbLeftY);
      ctx.stroke();

      // Bottom dark-brown L-wire from sliding bulb bottom to sliding lower ammeter (-) post (lands at y=553.5)
      const bulbBotY = 456 + 79.0 * slideP;
      const ammWireY = 488.5 + 65.0 * slideP;
      ctx.beginPath();
      ctx.moveTo(114.5, bulbBotY);
      ctx.lineTo(114.5, Math.max(bulbBotY, ammWireY));
      ctx.lineTo(204, ammWireY);
      ctx.stroke();

      // Right red vertical wire down to sliding lower ammeter elbow (lands at y=553.5)
      const ammRedY = 490.0 + 63.5 * slideP;
      ctx.strokeStyle = '#CC0000';
      ctx.lineWidth = WIRE_STROKE_W;
      ctx.beginPath();
      ctx.moveTo(388.5, 344);
      ctx.lineTo(388.5, ammRedY);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Static TOP HALF (PS + open switch + vertical rheostat + top wires): NEVER fades out!
    ctx.save();
    ctx.globalAlpha = alpha * liveFadeOut;
    ctx.beginPath();
    ctx.rect(diagLeft - 16, diagTop - 16, drawW + 32, 286 * sf + 16);
    ctx.rect(diagLeft + 365 * sf, diagTop + 286 * sf, (NEW_AMM_CIRCUIT_W - 365) * sf + 16, 62 * sf);
    ctx.clip();
    drawLiveAmmeterCircuitDiagram(
      ctx,
      oldDiagram,
      centerX,
      centerY,
      drawW,
      backingMode,
      1,
      sliderY,
      switchAngleRad,
      0,
      0,
      0,
      false,
      0,
      timeSec,
    );
    ctx.restore();

    // 3. Sliding LOWER components (unlit bulb + zeroed lower ammeter)
    if (liveFadeOut > 0.004) {
      ctx.save();
      ctx.globalAlpha = alpha * liveFadeOut;
      if (backingMode === 'transparent-glow') {
        ctx.shadowColor = 'rgba(220, 236, 255, 0.36)';
        ctx.shadowBlur = 10;
      }
      // 3a. Sliding unlit bulb
      ctx.save();
      ctx.translate(diagLeft, diagTop + bulbDy * sf);
      ctx.scale(sf, sf);
      ctx.drawImage(cache.cleanBase, 56, 348, 120, 112, 56, 348, 120, 112);
      ctx.restore();

      // 3b. Sliding zeroed lower ammeter + right red elbow
      const ammLeft = diagLeft + NEW_AMM_CIRCUIT_METER_SRC.x * sf;
      const ammTop = diagTop + (NEW_AMM_CIRCUIT_METER_SRC.y + ammDy) * sf;
      const ammW = NEW_AMM_CIRCUIT_METER_SRC.w * sf;
      const ammH = NEW_AMM_CIRCUIT_METER_SRC.h * sf;
      ctx.save();
      ctx.translate(diagLeft, diagTop + ammDy * sf);
      ctx.scale(sf, sf);
      ctx.drawImage(cache.cleanBase, 198, 408, 196, 115, 198, 408, 196, 115);
      ctx.restore();
      drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');
      drawMeterNeedle(ctx, diagLeft, diagTop + ammDy * sf, sf, NEW_AMM_NEEDLE, 0);
      ctx.restore();
    }

    // 4. Full pure live drawio-8_fe25ef6b.png fades cleanly in over the transition (upper half stays solid because 1-a + a = 1)
    if (wiresAlpha > 0.004 && isImageReady(newDiagram)) {
      drawLiveParallelAmmCircuitDiagram(
        ctx,
        newDiagram,
        diagLeft,
        diagTop,
        drawW,
        backingMode,
        alpha * wiresAlpha,
        parSwitchAngleRad,
        parBulbIntensity,
        parDeflectP,
        parFlowPhase,
        parFlowActive,
        parFlowBrightness,
        timeSec,
        parSliderY,
      );
    }
  } finally {
    ctx.restore();
  }
}

interface NewAmmLiveCache {
  img: HTMLImageElement;
  cleanBase: HTMLCanvasElement;
  rheostatSlider: HTMLCanvasElement;
}

let newAmmLiveCache: NewAmmLiveCache | null = null;

function getNewAmmLiveCache(diagram: HTMLImageElement): NewAmmLiveCache {
  if (newAmmLiveCache && newAmmLiveCache.img === diagram) {
    return newAmmLiveCache;
  }

  // 1. Extract crisp vertical rheostat P slider sprite (head + horizontal contact arm + rivet)
  const sliderCanvas = document.createElement('canvas');
  sliderCanvas.width = NEW_AMM_RHEO_RECT.w;
  sliderCanvas.height = NEW_AMM_RHEO_RECT.h;
  const sctx = sliderCanvas.getContext('2d', { willReadFrequently: true });
  if (sctx) {
    sctx.drawImage(
      diagram,
      NEW_AMM_RHEO_RECT.x,
      NEW_AMM_RHEO_RECT.y,
      NEW_AMM_RHEO_RECT.w,
      NEW_AMM_RHEO_RECT.h,
      0,
      0,
      NEW_AMM_RHEO_RECT.w,
      NEW_AMM_RHEO_RECT.h,
    );
    const sImg = sctx.getImageData(0, 0, NEW_AMM_RHEO_RECT.w, NEW_AMM_RHEO_RECT.h);
    const sd = sImg.data;
    for (let y = 0; y < NEW_AMM_RHEO_RECT.h; y++) {
      const sy = NEW_AMM_RHEO_RECT.y + y;
      for (let x = 0; x < NEW_AMM_RHEO_RECT.w; x++) {
        const sx = NEW_AMM_RHEO_RECT.x + x;
        const i = (y * NEW_AMM_RHEO_RECT.w + x) * 4;
        if (sd[i + 3] < 20) continue;
        const inHead = sy >= 258 && sy <= 292 && sx >= 377 && sx <= 400;
        const inArm = sy >= 268 && sy <= 282 && sx >= 400 && sx <= 426;
        const r = sd[i];
        const g = sd[i + 1];
        const b = sd[i + 2];
        const isCopper = sx >= 401 && r > g + 15 && r > b + 25;
        if ((!inHead && !inArm) || isCopper) {
          sd[i + 3] = 0;
        }
      }
    }
    sctx.putImageData(sImg, 0, 0);
  }

  // 2. Build clean 464x523 base with open switch blade, original P slider, and static zero needle removed
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = NEW_AMM_CIRCUIT_W;
  baseCanvas.height = NEW_AMM_CIRCUIT_H;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true });
  if (bctx) {
    const styled = restyleCircuitWiresToSlateBlue(diagram);
    bctx.drawImage(styled, 0, 0, NEW_AMM_CIRCUIT_W, NEW_AMM_CIRCUIT_H);

    // (a) Erase raised open switch blade + red handle cleanly while keeping brass pivot post
    bctx.clearRect(284, 52, 72, 39);
    bctx.clearRect(286, 89, 18, 4);
    bctx.clearRect(291, 90, 15, 7);

    // (b) Patch out original P slider using clean uniform silver-rod + copper-coil rows (y=226..250)
    bctx.clearRect(375, 257, 52, 37);
    bctx.drawImage(styled, 375, 226, 52, 24, 375, 257, 52, 24);
    bctx.drawImage(styled, 375, 228, 52, 13, 375, 281, 52, 13);

    // (c) Erase static zero-pointing ammeter needle while protecting tiny '0' digit & dial rim
    const imgData = bctx.getImageData(0, 0, NEW_AMM_CIRCUIT_W, NEW_AMM_CIRCUIT_H);
    const d = imgData.data;
    const x0 = 225.5;
    const y0 = 448.5;
    const x1 = 246.0;
    const y1 = 474.5;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const lenSq = dx * dx + dy * dy;
    const bgR = 244;
    const bgG = 244;
    const bgB = 253;

    for (let y = 446; y <= 474; y++) {
      for (let x = 222; x <= 250; x++) {
        // Protect tiny '0' digit on left edge of scale
        if (x <= 228 && y >= 450 && y <= 456) continue;
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / lenSq));
        const px = x0 + t * dx;
        const py = y0 + t * dy;
        if (Math.hypot(x - px, y - py) > 2.35) continue;
        const idx = (y * NEW_AMM_CIRCUIT_W + x) * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        if (maxC < 228 && maxC - minC < 32) {
          d[idx] = bgR;
          d[idx + 1] = bgG;
          d[idx + 2] = bgB;
        }
      }
    }
    bctx.putImageData(imgData, 0, 0);
  }

  newAmmLiveCache = {
    img: diagram,
    cleanBase: baseCanvas,
    rheostatSlider: sliderCanvas,
  };
  return newAmmLiveCache;
}

/** Smoothly integrate current flow dash phase for Phase 11b vertical-rheostat circuit */
function computeNewAmmFlowPhase(ext: number): number {
  const start = EXT_P11_SWITCH_CLOSE_END;
  if (ext <= start) return 0;
  const elapsed = ext - start;
  const steps = Math.max(8, Math.min(60, Math.ceil(elapsed * 20)));
  const dt = elapsed / steps;
  let phase = 0;
  for (let i = 0; i < steps; i++) {
    const tMid = start + (i + 0.5) * dt;
    const midP = easeInOutCubic(
      clamp01((tMid - EXT_P11_SLIDE_MID_START) / (EXT_P11_SLIDE_MID_END - EXT_P11_SLIDE_MID_START)),
    );
    const speedPxPerSec = 78 + 115 * midP;
    phase += speedPxPerSec * dt;
  }
  return phase;
}

/** Draw animated light-green dashed current flow hugging exact measured wire paths of the 安阻法 circuit */
function drawNewAmmCurrentFlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  sliderY: number,
  flowPhase: number,
  brightness: number,
): void {
  const mainSegments: ReadonlyArray<ReadonlyArray<RoundedWirePt>> = [
    // PS (+) -> closed switch -> vertical rheostat top-right terminal
    [
      { x: 180.0, y: 114.0 },
      { x: 180.0, y: 137.5, r: 10 },
      { x: 268.5, y: 137.5, r: 10 },
      { x: 268.5, y: 105.0, r: 3 },
      { x: 355.0, y: 105.0, r: 2 },
      { x: 446.5, y: 105.0, r: 10 },
      { x: 446.5, y: 209.0 },
    ],
    // Rheostat top-right -> active upper copper coil -> P slider -> metal rod -> bottom-left -> ammeter (0.6)
    [
      { x: 446.5, y: 209.0 },
      { x: 420.0, y: 209.0, r: 4 },
      { x: 420.0, y: sliderY, r: 3 },
      { x: 388.5, y: sliderY, r: 3 },
      { x: 388.5, y: 346.0 },
      { x: 388.5, y: 490.0, r: 7 },
      { x: 266.0, y: 490.0 },
    ],
    // Ammeter (-) -> bulb bottom terminal
    [
      { x: 222.0, y: 488.5 },
      { x: 114.5, y: 488.5, r: 10 },
      { x: 114.5, y: 456.0 },
    ],
    // Bulb left terminal -> PS (-)
    [
      { x: 88.0, y: 429.5 },
      { x: 2.5, y: 429.5, r: 9 },
      { x: 2.5, y: 135.5, r: 9 },
      { x: 144.5, y: 135.5, r: 10 },
      { x: 144.5, y: 114.0 },
    ],
  ];

  ctx.save();
  try {
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(116, 146, 198, ${clamp01(brightness / 0.35).toFixed(3)})`;
    ctx.lineWidth = WIRE_STROKE_W * scaleFactor + 0.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([14, 15]);
    ctx.lineDashOffset = -flowPhase;

    // 1. Soft light-green glowing halo underneath dashes
    ctx.strokeStyle = `rgba(120, 255, 145, ${(0.36 * brightness).toFixed(3)})`;
    ctx.lineWidth = 10.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    // 2. Crisp vivid light-green dashed current core
    ctx.strokeStyle = `rgba(148, 255, 162, ${(0.96 * brightness).toFixed(3)})`;
    ctx.lineWidth = 5.2;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

/** Draw live-operated 安阻法 vertical-rheostat circuit diagram */
function drawLiveAmmeterCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  alpha: number,
  sliderY: number,
  switchAngleRad: number,
  bulbIntensity: number,
  meterDeflectP: number,
  flowPhase: number,
  flowActive: boolean,
  flowBrightness: number,
  timeSec: number,
): void {
  if (!isImageReady(diagram) || alpha <= 0.004 || !(drawW > 0)) return;
  const cache = getNewAmmLiveCache(diagram);
  const drawH = drawW * (NEW_AMM_CIRCUIT_H / NEW_AMM_CIRCUIT_W);
  const scaleFactor = drawW / NEW_AMM_CIRCUIT_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - drawH / 2;

  const ammLeft = diagLeft + NEW_AMM_CIRCUIT_METER_SRC.x * scaleFactor;
  const ammTop = diagTop + NEW_AMM_CIRCUIT_METER_SRC.y * scaleFactor;
  const ammW = NEW_AMM_CIRCUIT_METER_SRC.w * scaleFactor;
  const ammH = NEW_AMM_CIRCUIT_METER_SRC.h * scaleFactor;

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      roundRectPath(ctx, diagLeft - pad, diagTop - pad, drawW + pad * 2, drawH + pad * 2, 24);
      ctx.fillStyle = '#FBFDF9';
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
      ctx.shadowBlur = 12;
      ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);
      ctx.restore();
    }

    // 1. Clean base diagram
    ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);

    // 2. Animated light-green dashed current flow along active circuit wires
    if (flowActive) {
      drawNewAmmCurrentFlow(ctx, diagLeft, diagTop, scaleFactor, sliderY, flowPhase, flowBrightness);
    }

    // 3. Dynamic switch blade + vertical rheostat slider P in source coordinates
    ctx.save();
    ctx.translate(diagLeft, diagTop);
    ctx.scale(scaleFactor, scaleFactor);
    drawSwitchBlade(ctx, switchAngleRad, NEW_AMM_SW_PIVOT);

    const sy = sliderY - NEW_AMM_RHEO_ORIG_Y + NEW_AMM_RHEO_RECT.y;
    ctx.drawImage(
      cache.rheostatSlider,
      NEW_AMM_RHEO_RECT.x,
      sy,
      NEW_AMM_RHEO_RECT.w,
      NEW_AMM_RHEO_RECT.h,
    );
    ctx.restore();

    // 4. Incandescent golden glow on bulb
    drawBulbGlow(ctx, diagLeft, diagTop, scaleFactor, bulbIntensity, timeSec, NEW_AMM_BULB_CENTER);

    // 5. Enlarged bold Arial A dial glyph
    drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');

    // 6. Dynamic pivoting ammeter needle
    drawMeterNeedle(ctx, diagLeft, diagTop, scaleFactor, NEW_AMM_NEEDLE, meterDeflectP);
  } finally {
    ctx.restore();
  }
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/** Draws the exact measured blueprint grid paper background from the reference video */
export function drawFullBlueprintBackground(ctx: CanvasRenderingContext2D): void {
  const grad = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.4,
    80,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.46,
    CANVAS_HEIGHT * 0.68,
  );
  grad.addColorStop(0, '#1E49A6');
  grad.addColorStop(0.55, '#194093');
  grad.addColorStop(0.85, '#122F73');
  grad.addColorStop(1, '#0F2761');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  ctx.strokeStyle = 'rgba(176, 208, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= CANVAS_WIDTH; x += 48) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CANVAS_HEIGHT);
  }
  for (let y = 0; y <= CANVAS_HEIGHT; y += 48) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CANVAS_WIDTH, y + 0.5);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(176, 208, 255, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 192; x < CANVAS_WIDTH; x += 192) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CANVAS_HEIGHT);
  }
  for (let y = 192; y < CANVAS_HEIGHT; y += 192) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CANVAS_WIDTH, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Flat golden-yellow rounded box fill (supports translucent HUD glass mode when fillAlpha < 1) */
function drawYellowCardFill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fillAlpha = 1,
): void {
  ctx.save();
  if (fillAlpha >= 0.99) {
    ctx.shadowColor = 'rgba(4, 16, 48, 0.48)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = '#F9C108';
    ctx.fill();
  } else {
    // Avoid casting the drop shadow behind a translucent fill (which muddies the glass tint)
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = `rgba(249, 193, 8, ${fillAlpha.toFixed(3)})`;
    ctx.fill();
  }
  ctx.restore();
}

/** Bright pale cream-yellow rim border with crisp outer highlight edge */
function drawYellowCardBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  ctx.save();
  ctx.shadowColor = 'rgba(246, 223, 129, 0.45)';
  ctx.shadowBlur = 6;
  roundRectPath(ctx, x + 2.5, y + 2.5, w - 5, h - 5, radius - 2);
  ctx.strokeStyle = '#F6DF81';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.strokeStyle = 'rgba(255, 245, 190, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** Outer-only drop shadow using evenodd clip so translucent fills never muddy */
function drawRoundedOuterShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  shadowColor: string,
  blur: number,
  offsetX = 0,
  offsetY = 10,
): void {
  const pad = blur * 2 + 20;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - pad, y - pad, w + pad * 2, h + pad * 2);
  const r = Math.min(radius, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.clip('evenodd');

  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = offsetX;
  ctx.shadowOffsetY = offsetY;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

/** Draw Scheme A deep sea frosted-glass blueprint tool tray fill */
function drawSimpleTrayFill(ctx: CanvasRenderingContext2D): {
  innerX: number;
  innerY: number;
  innerW: number;
  innerH: number;
  centerX: number;
} {
  const tw = TRAY.right - TRAY.left;
  const th = TRAY.bottom - TRAY.top;
  const innerX = TRAY.left + TRAY.padX;
  const innerY = TRAY.top + 8;
  const innerW = tw - TRAY.padX * 2;
  const innerH = th - 16;
  const centerX = TRAY.left + tw / 2;

  drawRoundedOuterShadow(ctx, TRAY.left, TRAY.top, tw, th, TRAY.radius, 'rgba(2, 8, 28, 0.6)', 24, -3, 10);

  ctx.save();
  roundRectPath(ctx, TRAY.left, TRAY.top, tw, th, TRAY.radius);
  const fillGrad = ctx.createLinearGradient(TRAY.left, TRAY.top, TRAY.left, TRAY.top + th);
  fillGrad.addColorStop(0, 'rgba(8, 24, 62, 0.72)');
  fillGrad.addColorStop(1, 'rgba(13, 35, 84, 0.78)');
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Subtle top light sheen inside the frosted blueprint glass
  ctx.clip();
  const sheen = ctx.createLinearGradient(TRAY.left, TRAY.top, TRAY.left, TRAY.top + 110);
  sheen.addColorStop(0, 'rgba(180, 215, 255, 0.16)');
  sheen.addColorStop(1, 'rgba(180, 215, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(TRAY.left, TRAY.top, tw, 110);
  ctx.restore();

  return { innerX, innerY, innerW, innerH, centerX };
}

/** Crisp outer ice-blue rim border for Scheme A glass-navy tray, drawn over clipped items */
function drawSimpleTrayBorder(ctx: CanvasRenderingContext2D): void {
  const tw = TRAY.right - TRAY.left;
  const th = TRAY.bottom - TRAY.top;

  ctx.save();
  roundRectPath(ctx, TRAY.left + 1, TRAY.top + 1, tw - 2, th - 2, TRAY.radius - 1);
  ctx.strokeStyle = 'rgba(155, 200, 255, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, TRAY.left + 3.5, TRAY.top + 3.5, tw - 7, th - 7, TRAY.radius - 3);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

/**
 * Yellow rounded label box above the tool tray, matching its exact width (256px)
 * and sharing the same golden-yellow fill, cream-yellow rim border, and navy shadow.
 * Displays black "伏阻法" in ZCOOL KuaiLe font.
 * Enters at t=15.0s with a single crisp zoom-up / zoom-down emphasis pulse, then settles.
 */
function drawMethodBadge(ctx: CanvasRenderingContext2D, elapsedSec: number, label = '伏阻法'): void {
  if (elapsedSec <= 0) return;

  const w = TRAY.right - TRAY.left; // exact same width as tool tray (256px)
  const h = 80; // matches reference badge aspect ratio (~3.2:1)
  const x = TRAY.left;
  const gapAboveTray = 24;
  const y = TRAY.top - gapAboveTray - h; // top = 405, bottom = 485
  const cx = x + w / 2;
  const cy = y + h / 2;
  const radius = 22;

  // Fade-in quickly over 0.18s
  const alpha = clamp01(elapsedSec / 0.18);
  const offsetY = (1 - easeOutCubic(clamp01(elapsedSec / 0.25))) * 16;

  // Single scale-up then scale-down emphasis pulse:
  // 0.00 -> 0.32s: 0.78 -> 1.24 (pop up & enlarge clearly)
  // 0.32 -> 0.82s: 1.24 -> 1.00 (smooth settle back to normal size)
  let scale = 1;
  if (elapsedSec < 0.32) {
    scale = 0.78 + 0.46 * easeOutCubic(elapsedSec / 0.32);
  } else if (elapsedSec < 0.82) {
    scale = 1.24 - 0.24 * easeInOutCubic((elapsedSec - 0.32) / 0.5);
  }

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy + offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    drawYellowCardFill(ctx, x, y, w, h, radius);
    drawYellowCardBorder(ctx, x, y, w, h, radius);

    // Crisp black method label centered in ZCOOL KuaiLe font
    ctx.font = '400 56px "ZCOOL KuaiLe", "Noto Sans SC", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.fillText(label, cx, cy + 2);
  } finally {
    ctx.restore();
  }
}

/**
 * High-contrast emphasis callout combining:
 * 1) Expanding shockwave ring on entry (draws attention immediately)
 * 2) Soft warm-crimson spotlight tint around the component
 * 3) Crisp rounded dashed guide outline
 * 4) Bold white-backed crimson L-shaped viewfinder corner brackets with gentle breathing glow
 * Reads unmistakably on BOTH the dark blueprint blue grid and the golden-yellow tool tray.
 */
function drawFocusEmphasis(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  elapsedSec: number,
): void {
  if (elapsedSec <= 0) return;

  const enterDur = 0.42;
  const p = clamp01(elapsedSec / enterDur);
  const alpha = clamp01(p * 2.2);
  const scale = 1.14 - 0.14 * easeOutCubic(p); // snaps inward onto target component
  const cx = x + w / 2;
  const cy = y + h / 2;
  const breathe = elapsedSec > enterDur ? 0.5 + 0.5 * Math.sin((elapsedSec - enterDur) * 3.0) : 1;

  // Continuous repeating white expanding ripple waves held until the end of the video
  const wavePeriod = 1.25;
  const drawRipple = (phaseOffset: number, alphaScale: number) => {
    const t = elapsedSec - phaseOffset;
    if (t < 0) return;
    const rp = (t % wavePeriod) / wavePeriod;
    const grow = rp * 34;
    ctx.save();
    ctx.globalAlpha = (1 - rp) * alphaScale;
    roundRectPath(ctx, x - grow, y - grow, w + grow * 2, h + grow * 2, radius + grow * 0.45);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6.5 * (1 - rp * 0.52);
    ctx.stroke();
    ctx.restore();
  };
  drawRipple(0, 0.8);
  drawRipple(wavePeriod * 0.5, 0.52);

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    // Bright-yellow (#FFFF00) translucent fill wash
    ctx.save();
    roundRectPath(ctx, x - 3, y - 3, w + 6, h + 6, radius + 3);
    ctx.fillStyle = `rgba(255, 255, 0, ${(0.18 + 0.06 * breathe).toFixed(3)})`;
    ctx.fill();
    ctx.restore();

    // Bright-yellow (#FFFF00) dashed perimeter frame connecting the corner brackets
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // Bold bright-yellow (#FFFF00) L-shaped viewfinder corner brackets
    const armLen = Math.min(34, Math.min(w, h) * 0.34);
    const cr = Math.min(radius, armLen * 0.65);

    const traceCorners = () => {
      ctx.beginPath();
      // Top-left
      ctx.moveTo(x, y + armLen);
      ctx.lineTo(x, y + cr);
      ctx.quadraticCurveTo(x, y, x + cr, y);
      ctx.lineTo(x + armLen, y);
      // Top-right
      ctx.moveTo(x + w - armLen, y);
      ctx.lineTo(x + w - cr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + cr);
      ctx.lineTo(x + w, y + armLen);
      // Bottom-right
      ctx.moveTo(x + w, y + h - armLen);
      ctx.lineTo(x + w, y + h - cr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
      ctx.lineTo(x + w - armLen, y + h);
      // Bottom-left
      ctx.moveTo(x + armLen, y + h);
      ctx.lineTo(x + cr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - cr);
      ctx.lineTo(x, y + h - armLen);
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.save();
    ctx.shadowColor = `rgba(255, 255, 0, ${(0.55 + 0.3 * breathe).toFixed(3)})`;
    ctx.shadowBlur = 14 + 9 * breathe;
    traceCorners();
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 8.5;
    ctx.stroke();
    ctx.restore();
  } finally {
    ctx.restore();
  }
}

/**
 * Masks out the tiny underlined serif A / V inside the white meter dial and draws
 * a crisp bold Arial letter at ~2x height for clear legibility.
 */
function drawBoldArialMeterGlyph(
  ctx: CanvasRenderingContext2D,
  meterX: number,
  meterY: number,
  meterW: number,
  meterH: number,
  kind: 'A' | 'V',
): void {
  const sx = meterW / (kind === 'A' ? AMMETER_SRC.w : VOLTMETER_SRC.w);
  const sy = meterH / (kind === 'A' ? AMMETER_SRC.h : VOLTMETER_SRC.h);

  ctx.save();
  if (kind === 'A') {
    // Original A + underline sits inside x=[51..64], y=[43..57] of 116x109; dial bg = #F5F5FD
    ctx.fillStyle = '#F5F5FD';
    ctx.fillRect(meterX + 47 * sx, meterY + 40 * sy, 23 * sx, 20 * sy);

    ctx.fillStyle = '#111111';
    ctx.font = `700 ${Math.round(32 * sy)}px Arial, "Helvetica Neue", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', meterX + 58 * sx, meterY + 51 * sy);
  } else {
    // Original V + underline sits inside x=[50..60], y=[48..59] of 111x110; dial bg = #F1F4FB
    ctx.fillStyle = '#F1F4FB';
    ctx.fillRect(meterX + 46 * sx, meterY + 45 * sy, 20 * sx, 17 * sy);

    ctx.fillStyle = '#111111';
    ctx.font = `700 ${Math.round(31 * sy)}px Arial, "Helvetica Neue", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', meterX + 55.5 * sx, meterY + 53 * sy);
  }
  ctx.restore();
}

function isImageReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

/** Draws a crisp meter sprite with enlarged bold Arial V/A dial letter */
function drawMeterSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  w: number,
  h: number,
  kind: 'A' | 'V',
): void {
  if (!isImageReady(img) || !(w > 0) || !(h > 0)) return;
  ctx.save();
  try {
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(12, 16, 28, 0.25)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 14);
    ctx.clip();
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    drawBoldArialMeterGlyph(ctx, -w / 2, -h / 2, w, h, kind);
  } finally {
    ctx.restore();
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Draw the crisp Part 2 circuit diagram + bold Arial V/A dial glyphs at a given center and width */
function drawCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  alpha: number,
  ammeterGone: boolean,
  wireMergeP = 0,
): void {
  if (!isImageReady(diagram) || alpha <= 0.001 || !(drawW > 0)) return;
  const drawH = drawW * (SRC_H / SRC_W);
  const scaleFactor = drawW / SRC_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - drawH / 2;

  const ammLeft = diagLeft + AMMETER_SRC.x * scaleFactor;
  const ammTop = diagTop + AMMETER_SRC.y * scaleFactor;
  const ammW = AMMETER_SRC.w * scaleFactor;
  const ammH = AMMETER_SRC.h * scaleFactor;

  const voltLeft = diagLeft + VOLTMETER_SRC.x * scaleFactor;
  const voltTop = diagTop + VOLTMETER_SRC.y * scaleFactor;
  const voltW = VOLTMETER_SRC.w * scaleFactor;
  const voltH = VOLTMETER_SRC.h * scaleFactor;

  const diagramSource: CanvasImageSource = ammeterGone
    ? getMaskedDiagram(diagram, wireMergeP)
    : restyleCircuitWiresToSlateBlue(diagram);

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 12;
        roundRectPath(
          ctx,
          diagLeft - pad,
          diagTop - pad,
          drawW + pad * 2,
          drawH + pad * 2,
          24,
        );
        ctx.fillStyle = '#FBFDF9';
        ctx.fill();
      } finally {
        ctx.restore();
      }
    } else {
      ctx.save();
      try {
        ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
        ctx.shadowBlur = 12;
        ctx.drawImage(diagramSource, diagLeft, diagTop, drawW, drawH);
      } finally {
        ctx.restore();
      }
    }
    ctx.drawImage(diagramSource, diagLeft, diagTop, drawW, drawH);

    // Crisp enlarged bold Arial V inside circuit diagram voltmeter
    drawBoldArialMeterGlyph(ctx, voltLeft, voltTop, voltW, voltH, 'V');

    // Crisp enlarged bold Arial A inside circuit diagram ammeter while it is still seated
    if (!ammeterGone) {
      drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');
    }
  } finally {
    ctx.restore();
  }
}

/** Draw the title strip with Part 1 -> Part 2 palette cross-fade and no redundant banner box */
function drawCrossfadedTitle(
  ctx: CanvasRenderingContext2D,
  part1Baked: BakedBoilFrames,
  part2Baked: BakedBoilFrames,
  titleConfig: TitleConfig,
  timeSec: number,
  morphP: number, // 0 = pure Part 1 title, 1 = pure Part 2 title
): void {
  const seamlessConfig: TitleConfig = {
    ...titleConfig,
    entranceMode: 'immediate',
  };
  const effectivePart1: BakedBoilFrames = {
    ...part1Baked,
    palette: { ...part1Baked.palette, bannerBg: undefined },
  };
  const effectivePart2: BakedBoilFrames = {
    ...part2Baked,
    palette: { ...part2Baked.palette, bannerBg: undefined },
  };

  const samePalette = part1Baked.palette.id === part2Baked.palette.id;
  if (samePalette || morphP >= 0.999) {
    drawTitleOverlay(ctx, effectivePart2, seamlessConfig, timeSec, {
      drawGuide: titleConfig.showReferenceGuide,
    });
    return;
  }
  if (morphP <= 0.001) {
    drawTitleOverlay(ctx, effectivePart1, seamlessConfig, timeSec, {
      drawGuide: titleConfig.showReferenceGuide,
    });
    return;
  }

  // Overlapping smoothstep cross-fade prevents any mid-transition opacity dip
  const alpha1 = 1 - smoothstep(0.35, 1.0, morphP);
  const alpha2 = smoothstep(0.0, 0.65, morphP);

  drawTitleOverlay(
    ctx,
    effectivePart1,
    { ...seamlessConfig, textOpacity: titleConfig.textOpacity * alpha1 },
    timeSec,
    { drawGuide: false },
  );
  drawTitleOverlay(
    ctx,
    effectivePart2,
    { ...seamlessConfig, textOpacity: titleConfig.textOpacity * alpha2 },
    timeSec,
    { drawGuide: titleConfig.showReferenceGuide },
  );
}

// =========================================================================
// Live circuit overlay caches & animation helpers (408 x 495 source space)
// =========================================================================
const SWITCH_PIVOT = { x: 286, y: 96.5 };
const RHEO_ORIG_X = 289.5;
const RHEO_LEFT_X = 268;
const RHEO_MID_X = 306;
const RHEO_SPRITE_RECT = { x: 271, y: 363, w: 38, h: 52 };
const BULB_CENTER = { x: 114.5, y: 382 };
const VOLT_NEEDLE = {
  pivotX: 120.5,
  pivotY: 283,
  zeroAngle: (-124 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 56,
  clip: { x: 74, y: 207, w: 92, h: 54 },
};
const AMM_NEEDLE = {
  pivotX: 307,
  pivotY: 281,
  zeroAngle: (-129 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 55,
  clip: { x: 256, y: 207, w: 102, h: 54 },
};
let activeFormulaColor = '#FFD400';
let activeFormulaShadowAlpha = 0.38;
const COMIC_FONT_FAMILY = '"Comic Sans MS", "Comic Neue", cursive, sans-serif';

interface LiveCircuitCache {
  img: HTMLImageElement;
  cleanBase: HTMLCanvasElement;
  rheostatSlider: HTMLCanvasElement;
}

let liveCircuitCache: LiveCircuitCache | null = null;

function distPointToSeg(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 1e-6) return Math.hypot(px - x1, py - y1);
  const t = clamp01(((px - x1) * vx + (py - y1) * vy) / lenSq);
  return Math.hypot(px - (x1 + vx * t), py - (y1 + vy * t));
}

function getLiveCircuitCache(diagram: HTMLImageElement): LiveCircuitCache {
  if (liveCircuitCache && liveCircuitCache.img === diagram) {
    return liveCircuitCache;
  }

  // 1. Extract clean P slider sprite with exact head + vertical contact leg silhouette
  const sliderCanvas = document.createElement('canvas');
  sliderCanvas.width = RHEO_SPRITE_RECT.w;
  sliderCanvas.height = RHEO_SPRITE_RECT.h;
  const sctx = sliderCanvas.getContext('2d', { willReadFrequently: true });
  if (sctx) {
    sctx.drawImage(
      diagram,
      RHEO_SPRITE_RECT.x,
      RHEO_SPRITE_RECT.y,
      RHEO_SPRITE_RECT.w,
      RHEO_SPRITE_RECT.h,
      0,
      0,
      RHEO_SPRITE_RECT.w,
      RHEO_SPRITE_RECT.h,
    );
    const sImg = sctx.getImageData(0, 0, RHEO_SPRITE_RECT.w, RHEO_SPRITE_RECT.h);
    const sd = sImg.data;
    for (let y = 0; y < RHEO_SPRITE_RECT.h; y++) {
      const sy = RHEO_SPRITE_RECT.y + y;
      for (let x = 0; x < RHEO_SPRITE_RECT.w; x++) {
        const sx = RHEO_SPRITE_RECT.x + x;
        const i = (y * RHEO_SPRITE_RECT.w + x) * 4;
        const a = sd[i + 3];
        if (a < 25) continue;
        // Keep top blue-grey head block & narrow lower leg; strip surrounding silver rod / brown coil pixels
        const inHead = sy >= 363 && sy <= 385 && sx >= 273 && sx <= 306;
        const inLeg = sy >= 384 && sy <= 412 && sx >= 283 && sx <= 297;
        const r = sd[i];
        const g = sd[i + 1];
        const b = sd[i + 2];
        const isSliderTint = (b > r - 6 && b >= g - 4) || (sy >= 398 && sy <= 406 && sx >= 286 && sx <= 294);
        if ((!inHead && !inLeg) || (sy >= 373 && sy <= 380 && (sx < 274 || sx > 305)) || (!isSliderTint && (r > 125 && g > 95 && b < 110))) {
          sd[i + 3] = 0;
        }
      }
    }
    sctx.putImageData(sImg, 0, 0);
  }

  // 2. Build clean base circuit with static open switch arm, static P slider, and static zero needles removed
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = SRC_W;
  baseCanvas.height = SRC_H;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true });
  if (bctx) {
    const styled = restyleCircuitWiresToSlateBlue(diagram);
    bctx.drawImage(styled, 0, 0, SRC_W, SRC_H);

    // (a) Erase raised open switch blade + red handle cleanly without touching right brass clip (x=337..340, y>=90)
    bctx.clearRect(284, 52, 66, 38); // everything above y=90
    bctx.clearRect(284, 89, 17, 6); // slanted base of silver arm near pivot

    // (b) Patch out original P slider using clean adjacent uniform coil/rod slice (x=316..340)
    bctx.clearRect(272, 363, 36, 51);
    bctx.drawImage(styled, 316, 363, 22, 51, 272, 363, 22, 51);
    bctx.drawImage(styled, 316, 363, 18, 51, 292, 363, 18, 51);

    // (c) Erase static zero-pointing dark needles inside voltmeter & ammeter white dials
    const imgData = bctx.getImageData(0, 0, SRC_W, SRC_H);
    const d = imgData.data;

    const eraseNeedle = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      minX: number,
      maxX: number,
      minY: number,
      maxY: number,
      bg: [number, number, number],
      keepZeroNumeral?: { xMax: number; yMax: number },
    ) => {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (keepZeroNumeral && x <= keepZeroNumeral.xMax && y <= keepZeroNumeral.yMax) continue;
          const dist = distPointToSeg(x, y, x0, y0, x1, y1);
          if (dist > 2.35) continue;
          const idx = (y * SRC_W + x) * 4;
          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];
          // Erase only neutral grey/black needle strokes, preserving white dial & red max tick
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC < 228 && maxC - minC < 32) {
            d[idx] = bg[0];
            d[idx + 1] = bg[1];
            d[idx + 2] = bg[2];
          }
        }
      }
    };

    eraseNeedle(89, 236, 105.5, 260, 86, 110, 234, 260, [240, 243, 250], { xMax: 91, yMax: 242 });
    eraseNeedle(271, 236, 290.5, 260, 268, 295, 234, 260, [245, 245, 254], { xMax: 274, yMax: 242 });

    bctx.putImageData(imgData, 0, 0);
  }

  liveCircuitCache = {
    img: diagram,
    cleanBase: baseCanvas,
    rheostatSlider: sliderCanvas,
  };
  return liveCircuitCache;
}

/** Draw rotating silver knife switch blade + red insulating handle pivoted at brass post */
function drawSwitchBlade(
  ctx: CanvasRenderingContext2D,
  angleRad: number,
  pivot: { x: number; y: number } = SWITCH_PIVOT,
): void {
  ctx.save();
  try {
    ctx.translate(pivot.x, pivot.y);
    ctx.rotate(angleRad);

    // Metallic silver blade extending rightward along +X axis
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    const bladeGrad = ctx.createLinearGradient(0, -4, 0, 4);
    bladeGrad.addColorStop(0, '#F1F4F8');
    bladeGrad.addColorStop(0.5, '#C7CFD9');
    bladeGrad.addColorStop(1, '#98A2B0');
    ctx.fillStyle = bladeGrad;
    roundRectPath(ctx, -3, -3.5, 58, 7, 2.2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 74, 88, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    // Red insulating handle at right tip
    ctx.save();
    const hGrad = ctx.createLinearGradient(0, -6.5, 0, 6.5);
    hGrad.addColorStop(0, '#E33C3C');
    hGrad.addColorStop(0.45, '#C42323');
    hGrad.addColorStop(1, '#8D1616');
    ctx.fillStyle = hGrad;
    roundRectPath(ctx, 49, -6, 22, 12, 5.2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70, 8, 8, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // Tiny specular highlight along top edge of handle
    roundRectPath(ctx, 52, -4, 15, 2.6, 1.3);
    ctx.fillStyle = 'rgba(255, 200, 200, 0.35)';
    ctx.fill();
    ctx.restore();

    // Brass pivot cap
    const pGrad = ctx.createRadialGradient(-1, -1, 0.5, 0, 0, 4.5);
    pGrad.addColorStop(0, '#F7E19C');
    pGrad.addColorStop(1, '#A98A3A');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

/** Draw pivoting analog meter needle cleanly clipped to the white dial window */
function drawMeterNeedle(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  spec: typeof VOLT_NEEDLE,
  progress: number, // 0 = zero mark, 1 = straight-up middle
): void {
  const angle = spec.zeroAngle + (spec.midAngle - spec.zeroAngle) * progress;
  const px = diagLeft + spec.pivotX * scaleFactor;
  const py = diagTop + spec.pivotY * scaleFactor;
  const tipX = px + Math.cos(angle) * spec.len * scaleFactor;
  const tipY = py + Math.sin(angle) * spec.len * scaleFactor;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(
      diagLeft + spec.clip.x * scaleFactor,
      diagTop + spec.clip.y * scaleFactor,
      spec.clip.w * scaleFactor,
      spec.clip.h * scaleFactor,
    );
    ctx.clip();

    // Tiny subtle shadow behind needle so it separates crisply from V / A letter
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = Math.max(2.5, 2.6 * scaleFactor);
    ctx.beginPath();
    ctx.moveTo(px + 1.5, py + 1.5);
    ctx.lineTo(tipX + 1.5, tipY + 1.5);
    ctx.stroke();

    // Tapered dark crimson-charcoal needle body
    const perpX = -Math.sin(angle) * 1.9 * scaleFactor;
    const perpY = Math.cos(angle) * 1.9 * scaleFactor;
    ctx.fillStyle = '#222630';
    ctx.beginPath();
    ctx.moveTo(px - perpX, py - perpY);
    ctx.lineTo(px + perpX, py + perpY);
    ctx.lineTo(tipX, tipY);
    ctx.closePath();
    ctx.fill();

    // Bright crimson pointer tip accent for instant readability
    const midX = px + (tipX - px) * 0.72;
    const midY = py + (tipY - py) * 0.72;
    ctx.strokeStyle = '#D91C2A';
    ctx.lineWidth = Math.max(1.8, 1.7 * scaleFactor);
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/** Draw luminous expanded soft golden incandescent glow on the bulb (no harsh ray lines) */
function drawBulbGlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  intensity: number, // 0..1
  timeSec: number,
  center: { x: number; y: number } = BULB_CENTER,
): void {
  if (intensity <= 0.005) return;
  const cx = diagLeft + center.x * scaleFactor;
  const cy = diagTop + center.y * scaleFactor;
  const shimmer = 1 + 0.03 * Math.sin(timeSec * 12);
  const p = clamp01(intensity) * shimmer;

  ctx.save();
  try {
    ctx.globalCompositeOperation = 'screen';

    // Wide expanded soft ambient golden halo
    const outerR = 178 * scaleFactor * (0.78 + 0.24 * intensity);
    const outerGrad = ctx.createRadialGradient(cx, cy, 4 * scaleFactor, cx, cy, outerR);
    outerGrad.addColorStop(0, `rgba(255, 248, 195, ${(0.95 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.2, `rgba(255, 224, 90, ${(0.76 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.45, `rgba(255, 196, 40, ${(0.42 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.72, `rgba(255, 178, 20, ${(0.16 * p).toFixed(3)})`);
    outerGrad.addColorStop(1, 'rgba(255, 168, 0, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Rich mid-range incandescent bloom
    const midR = 88 * scaleFactor * (0.82 + 0.2 * intensity);
    const midGrad = ctx.createRadialGradient(cx, cy, 2 * scaleFactor, cx, cy, midR);
    midGrad.addColorStop(0, `rgba(255, 255, 232, ${(0.92 * Math.min(1, p)).toFixed(3)})`);
    midGrad.addColorStop(0.42, `rgba(255, 235, 118, ${(0.68 * p).toFixed(3)})`);
    midGrad.addColorStop(1, 'rgba(255, 200, 42, 0)');
    ctx.fillStyle = midGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, midR, 0, Math.PI * 2);
    ctx.fill();

    // Bright glowing bulb glass core
    const innerR = 40 * scaleFactor;
    const innerGrad = ctx.createRadialGradient(cx, cy, 1 * scaleFactor, cx, cy, innerR);
    innerGrad.addColorStop(0, `rgba(255, 255, 250, ${(1.0 * Math.min(1, p)).toFixed(3)})`);
    innerGrad.addColorStop(0.55, `rgba(255, 242, 145, ${(0.88 * p).toFixed(3)})`);
    innerGrad.addColorStop(1, 'rgba(255, 210, 60, 0)');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

interface RoundedWirePt {
  x: number;
  y: number;
  r?: number;
}

/** Trace a smooth wire path with circular rounded corners matching the PNG artwork (408x495 space) */
function traceRoundedSourcePath(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  pts: ReadonlyArray<RoundedWirePt>,
): void {
  if (pts.length === 0) return;
  const mx = (x: number) => diagLeft + x * scaleFactor;
  const my = (y: number) => diagTop + y * scaleFactor;
  ctx.beginPath();
  ctx.moveTo(mx(pts[0].x), my(pts[0].y));
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const maxR =
      Math.min(
        Math.hypot(curr.x - prev.x, curr.y - prev.y),
        Math.hypot(next.x - curr.x, next.y - curr.y),
      ) * 0.48;
    const rad = Math.min(curr.r ?? 0, maxR);
    if (rad > 0.25) {
      ctx.arcTo(mx(curr.x), my(curr.y), mx(next.x), my(next.y), rad * scaleFactor);
    } else {
      ctx.lineTo(mx(curr.x), my(curr.y));
    }
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(mx(last.x), my(last.y));
}

/** Draw animated light-green dashed conventional current flow hugging exact measured wire centerlines & rounded bends */
function drawCurrentFlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  sliderX: number,
  flowPhase: number,
  brightness: number, // 0.55..1.0
): void {
  const mainSegments: ReadonlyArray<ReadonlyArray<RoundedWirePt>> = [
    // PS (+) -> switch left -> across closed switch -> switch right -> ammeter (0.6)
    [
      { x: 180.0, y: 110 },
      { x: 180.0, y: 137.5, r: 10 },
      { x: 268.5, y: 137.5, r: 10 },
      { x: 268.5, y: 104.5, r: 3 },
      { x: 355.0, y: 104.5, r: 2 },
      { x: 402.5, y: 104.5, r: 10 },
      { x: 402.5, y: 275.5, r: 10 },
      { x: 367.5, y: 275.5 },
    ],
    // Ammeter (-) -> rheostat upper-left -> slider P -> active right coil -> rheostat lower-right
    [
      { x: 246.5, y: 274.5 },
      { x: 230.5, y: 274.5, r: 10 },
      { x: 230.5, y: 376.0, r: 4 },
      { x: sliderX, y: 376.0, r: 3 },
      { x: sliderX, y: 405.0, r: 3 },
      { x: 356.0, y: 405.0, r: 4 },
      { x: 356.0, y: 430.0 },
    ],
    // Rheostat lower-right -> bulb bottom
    [
      { x: 356.0, y: 430.0 },
      { x: 356.0, y: 489.5, r: 10 },
      { x: 116.5, y: 489.5, r: 10 },
      { x: 116.5, y: 452.0 },
    ],
    // Bulb left -> PS (-)
    [
      { x: 86.0, y: 429.5 },
      { x: 2.5, y: 429.5, r: 9 },
      { x: 2.5, y: 135.5, r: 9 },
      { x: 146.5, y: 135.5, r: 10 },
      { x: 146.5, y: 110.0 },
    ],
  ];

  ctx.save();
  try {
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(116, 146, 198, ${clamp01(brightness / 0.35).toFixed(3)})`;
    ctx.lineWidth = WIRE_STROKE_W * scaleFactor + 0.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([14, 15]);
    ctx.lineDashOffset = -flowPhase;

    // 1. Soft light-green glowing halo underneath dashes (main series loop only)
    ctx.strokeStyle = `rgba(120, 255, 145, ${(0.36 * brightness).toFixed(3)})`;
    ctx.lineWidth = 10.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    // 2. Crisp vivid light-green dashed current core
    ctx.strokeStyle = `rgba(148, 255, 162, ${(0.96 * brightness).toFixed(3)})`;
    ctx.lineWidth = 5.2;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

/** Measure exact width of a letter + slightly smaller subscript "e" (e.g., "Ue" or "Pe") */
function measureSubscriptWidth(
  ctx: CanvasRenderingContext2D,
  base: string,
  fontSize: number,
): number {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const bw = ctx.measureText(base).width;
  ctx.font = `700 ${Math.round(fontSize * 0.64)}px ${COMIC_FONT_FAMILY}`;
  const ew = ctx.measureText('e').width;
  return bw + ew * 0.92;
}

/** Draw crisp borderless white Comic Sans MS text with soft ambient shadow (no dark outline) */
function drawOrangeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  align: CanvasTextAlign = 'center',
): void {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  ctx.save();
  if (activeFormulaShadowAlpha > 0.01) {
    ctx.shadowColor = `rgba(4, 14, 42, ${activeFormulaShadowAlpha.toFixed(3)})`;
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
  }
  ctx.fillStyle = activeFormulaColor;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Draw crisp orange base letter + subscript "e" (e.g., "Ue" or "Pe") centered at (cx, cy) */
function drawOrangeSubscriptE(
  ctx: CanvasRenderingContext2D,
  base: string,
  cx: number,
  cy: number,
  fontSize: number,
): void {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const bw = ctx.measureText(base).width;
  const subSize = fontSize * 0.64;
  ctx.font = `700 ${Math.round(subSize)}px ${COMIC_FONT_FAMILY}`;
  const ew = ctx.measureText('e').width;
  const totalW = bw + ew * 0.92;
  const startX = cx - totalW / 2;

  drawOrangeText(ctx, base, startX + bw / 2, cy, fontSize, 'center');
  drawOrangeText(ctx, 'e', startX + bw + ew * 0.42, cy + fontSize * 0.2, subSize, 'center');
}

/** Measure & draw orange base letter + subscript (e.g., "R0", "I0", "IL") centered at (cx, cy) */
function measureBaseSubWidth(
  ctx: CanvasRenderingContext2D,
  base: string,
  sub: string,
  fontSize: number,
): number {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const bw = ctx.measureText(base).width;
  const subSize = fontSize * 0.62;
  ctx.font = `700 ${Math.round(subSize)}px ${COMIC_FONT_FAMILY}`;
  const sw = ctx.measureText(sub).width;
  return bw + sw * 0.9;
}

function drawOrangeSubscript(
  ctx: CanvasRenderingContext2D,
  base: string,
  sub: string,
  cx: number,
  cy: number,
  fontSize: number,
): void {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const bw = ctx.measureText(base).width;
  const subSize = fontSize * 0.62;
  ctx.font = `700 ${Math.round(subSize)}px ${COMIC_FONT_FAMILY}`;
  const sw = ctx.measureText(sub).width;
  const totalW = bw + sw * 0.9;
  const startX = cx - totalW / 2;

  drawOrangeText(ctx, base, startX + bw / 2, cy, fontSize, 'center');
  drawOrangeText(ctx, sub, startX + bw + sw * 0.4, cy + fontSize * 0.22, subSize, 'center');
}

function measureR0Width(ctx: CanvasRenderingContext2D, fontSize: number): number {
  return measureBaseSubWidth(ctx, 'R', '0', fontSize);
}

function drawOrangeR0(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number,
): void {
  drawOrangeSubscript(ctx, 'R', '0', cx, cy, fontSize);
}

/** Measure & draw orange "U_{R₀}" (R0 subscript, with 0 slightly lower) centered at (cx, cy) */
function measureUR0Width(ctx: CanvasRenderingContext2D, fontSize: number): number {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const uw = ctx.measureText('U').width;
  const rSize = fontSize * 0.62;
  ctx.font = `700 ${Math.round(rSize)}px ${COMIC_FONT_FAMILY}`;
  const rw = ctx.measureText('R').width;
  const zSize = fontSize * 0.45;
  ctx.font = `700 ${Math.round(zSize)}px ${COMIC_FONT_FAMILY}`;
  const zw = ctx.measureText('0').width;
  return uw + rw * 0.92 + zw * 0.9;
}

function drawOrangeUR0(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number,
): void {
  ctx.font = `700 ${Math.round(fontSize)}px ${COMIC_FONT_FAMILY}`;
  const uw = ctx.measureText('U').width;
  const rSize = fontSize * 0.62;
  ctx.font = `700 ${Math.round(rSize)}px ${COMIC_FONT_FAMILY}`;
  const rw = ctx.measureText('R').width;
  const zSize = fontSize * 0.45;
  ctx.font = `700 ${Math.round(zSize)}px ${COMIC_FONT_FAMILY}`;
  const zw = ctx.measureText('0').width;
  const totalW = uw + rw * 0.92 + zw * 0.9;
  const startX = cx - totalW / 2;

  drawOrangeText(ctx, 'U', startX + uw / 2, cy, fontSize, 'center');
  drawOrangeText(ctx, 'R', startX + uw + rw * 0.42, cy + fontSize * 0.22, rSize, 'center');
  drawOrangeText(
    ctx,
    '0',
    startX + uw + rw * 0.92 + zw * 0.4,
    cy + fontSize * 0.34,
    zSize,
    'center',
  );
}

/** Measure horizontal width of the stacked fraction UR0 / R0 */
function measureUR0FractionWidth(ctx: CanvasRenderingContext2D, numFontSize: number): number {
  const numW = measureUR0Width(ctx, numFontSize);
  const denW = measureR0Width(ctx, numFontSize * 0.94);
  return Math.max(numW, denW) + 22;
}

/** Draw stacked orange Comic Sans MS fraction "UR0 / R0" centered vertically on the fraction bar at (cx, cy) */
function drawOrangeUR0Fraction(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  numFontSize: number,
): void {
  const barW = measureUR0FractionWidth(ctx, numFontSize);
  const barH = Math.max(6, numFontSize * 0.1);
  const numY = cy - numFontSize * 0.64;
  const denY = cy + numFontSize * 0.64;

  // Numerator UR0
  drawOrangeUR0(ctx, cx, numY, numFontSize);

  // Borderless horizontal fraction bar with soft shadow
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(4, 14, 42, 0.38)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.strokeStyle = activeFormulaColor;
  ctx.lineWidth = barH;
  ctx.beginPath();
  ctx.moveTo(cx - barW / 2, cy);
  ctx.lineTo(cx + barW / 2, cy);
  ctx.stroke();
  ctx.restore();

  // Denominator R0
  drawOrangeR0(ctx, cx, denY, numFontSize * 0.94);
}

/** Draw a progressive white cubic Bézier C-curve leader arrow matching the uploaded reference style */
function drawWhiteCurvedArrow(
  ctx: CanvasRenderingContext2D,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  progress: number,
  alpha = 1,
): void {
  const t = clamp01(progress);
  if (t <= 0.01 || alpha <= 0.005) return;

  // de Casteljau subdivision gives exact partial cubic curve 0..t
  const lerpPt = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const q0 = lerpPt(p0, p1);
  const q1 = lerpPt(p1, p2);
  const q2 = lerpPt(p2, p3);
  const r0 = lerpPt(q0, q1);
  const r1 = lerpPt(q1, q2);
  const end = lerpPt(r0, r1);

  // Exact forward tangent direction of subdivided cubic Bézier (p0, q0, r0, end) at t
  const tx = end.x - r0.x;
  const ty = end.y - r0.y;
  const angle = Math.hypot(tx, ty) > 0.001 ? Math.atan2(ty, tx) : Math.atan2(p1.y - p0.y, p1.x - p0.x);

  ctx.save();
  try {
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(4, 14, 42, 0.56)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 2;

    // Slender pure white sweeping curve body
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(q0.x, q0.y, r0.x, r0.y, end.x, end.y);
    ctx.stroke();

    // Crisp open-chevron V-shaped arrowhead pointing smoothly into the target
    const headLen = 28;
    const headSpread = 0.56;
    ctx.beginPath();
    ctx.moveTo(
      end.x - Math.cos(angle - headSpread) * headLen,
      end.y - Math.sin(angle - headSpread) * headLen,
    );
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(
      end.x - Math.cos(angle + headSpread) * headLen,
      end.y - Math.sin(angle + headSpread) * headLen,
    );
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/** Draw live-operated circuit diagram (clean base + moving P slider + rotating switch + glowing bulb + needles) */
function drawLiveCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: HTMLImageElement,
  centerX: number,
  centerY: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  sliderX: number,
  switchAngleRad: number,
  bulbIntensity: number,
  meterDeflectP: number,
  flowPhase: number,
  flowActive: boolean,
  flowBrightness: number,
  timeSec: number,
  ammeterGone = false,
  wireMergeP = 0,
): void {
  if (!isImageReady(diagram) || !(drawW > 0)) return;
  const cache = getLiveCircuitCache(diagram);
  const baseSource: CanvasImageSource = ammeterGone
    ? getMaskedLiveBase(cache.cleanBase, wireMergeP)
    : cache.cleanBase;
  const drawH = drawW * (SRC_H / SRC_W);
  const scaleFactor = drawW / SRC_W;
  const diagLeft = centerX - drawW / 2;
  const diagTop = centerY - drawH / 2;

  const ammLeft = diagLeft + AMMETER_SRC.x * scaleFactor;
  const ammTop = diagTop + AMMETER_SRC.y * scaleFactor;
  const ammW = AMMETER_SRC.w * scaleFactor;
  const ammH = AMMETER_SRC.h * scaleFactor;
  const voltLeft = diagLeft + VOLTMETER_SRC.x * scaleFactor;
  const voltTop = diagTop + VOLTMETER_SRC.y * scaleFactor;
  const voltW = VOLTMETER_SRC.w * scaleFactor;
  const voltH = VOLTMETER_SRC.h * scaleFactor;

  ctx.save();
  try {
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      roundRectPath(ctx, diagLeft - pad, diagTop - pad, drawW + pad * 2, drawH + pad * 2, 24);
      ctx.fillStyle = '#FBFDF9';
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
      ctx.shadowBlur = 12;
      ctx.drawImage(baseSource, diagLeft, diagTop, drawW, drawH);
      ctx.restore();
    }

    // 1. Base circuit diagram (static switch arm, static P slider, static zero needles removed; optional ammeter cutout + red wire merge)
    ctx.drawImage(baseSource, diagLeft, diagTop, drawW, drawH);

    // 2. Light-green dashed current flow along active wires (drawn neatly over dark/red wires)
    if (flowActive) {
      drawCurrentFlow(ctx, diagLeft, diagTop, scaleFactor, sliderX, flowPhase, flowBrightness);
    }

    // 3. Dynamic switch blade + red insulating handle (in source coords)
    ctx.save();
    ctx.translate(diagLeft, diagTop);
    ctx.scale(scaleFactor, scaleFactor);
    drawSwitchBlade(ctx, switchAngleRad);

    // 4. Dynamic rheostat slider P
    const sx = sliderX - RHEO_ORIG_X + RHEO_SPRITE_RECT.x;
    ctx.drawImage(
      cache.rheostatSlider,
      sx,
      RHEO_SPRITE_RECT.y,
      RHEO_SPRITE_RECT.w,
      RHEO_SPRITE_RECT.h,
    );
    ctx.restore();

    // 5. Glowing bulb effect (bright normal glowing state)
    drawBulbGlow(ctx, diagLeft, diagTop, scaleFactor, bulbIntensity, timeSec);

    // 6. Enlarged bold Arial V and (while seated) A dial letters
    drawBoldArialMeterGlyph(ctx, voltLeft, voltTop, voltW, voltH, 'V');
    if (!ammeterGone) {
      drawBoldArialMeterGlyph(ctx, ammLeft, ammTop, ammW, ammH, 'A');
    }

    // 7. Dynamic pivoting meter needles drawn on top of the dial face & V/A glyphs
    drawMeterNeedle(ctx, diagLeft, diagTop, scaleFactor, VOLT_NEEDLE, meterDeflectP);
    if (!ammeterGone) {
      drawMeterNeedle(ctx, diagLeft, diagTop, scaleFactor, AMM_NEEDLE, meterDeflectP);
    }
  } finally {
    ctx.restore();
  }
}

/** Smoothly integrate current flow dash phase so speed accelerates cleanly with zero backward jumps */
function computeFlowPhase(ext: number): number {
  const start = EXT_SWITCH_CLOSE_END;
  if (ext <= start) return 0;
  const elapsed = ext - start;
  const steps = Math.max(8, Math.min(60, Math.ceil(elapsed * 20)));
  const dt = elapsed / steps;
  let phase = 0;
  for (let i = 0; i < steps; i++) {
    const tMid = start + (i + 0.5) * dt;
    const midP = easeInOutCubic(
      clamp01((tMid - EXT_SLIDE_MID_START) / (EXT_SLIDE_MID_END - EXT_SLIDE_MID_START)),
    );
    const speedPxPerSec = 78 + 115 * midP;
    phase += speedPxPerSec * dt;
  }
  return phase;
}

const NEW_SRC_W = 408;
const NEW_SRC_H = 549;
const NEW_RIGHT_VOLT_SRC = { x: 251, y: 194, w: 111, h: 110 };
const DARK_WIRE_COLOR = '#2A0202';
const RED_WIRE_COLOR = '#CC0000';

// Phase 9 live dual-voltmeter geometry (exact measured coordinates in 408 x 549 uploaded PNG)
const DUAL_RHEO_ORIG_X = 289.5;
const DUAL_RHEO_LEFT_X = 266;
const DUAL_RHEO_MID_X = 304;
const DUAL_RHEO_RIGHT_X = 322; // 3/4 position along rheostat coil (262..342)
const DUAL_RHEO_SPRITE_RECT = { x: 271, y: 418, w: 38, h: 52 };
const DUAL_BULB_CENTER = { x: 114.5, y: 444.5 };
const DUAL_RIGHT_VOLT_NEEDLE: typeof VOLT_NEEDLE = {
  pivotX: 306.5,
  pivotY: 282,
  zeroAngle: (-124 * Math.PI) / 180,
  midAngle: (-90 * Math.PI) / 180,
  len: 56,
  clip: { x: 260, y: 206, w: 92, h: 54 },
};

let dualLiveCircuitCache: LiveCircuitCache | null = null;

function getDualLiveCircuitCache(dualDiagram: HTMLImageElement): LiveCircuitCache {
  if (dualLiveCircuitCache && dualLiveCircuitCache.img === dualDiagram) {
    return dualLiveCircuitCache;
  }

  // 1. Extract clean P slider sprite from 408 x 549 dual-voltmeter PNG
  const sliderCanvas = document.createElement('canvas');
  sliderCanvas.width = DUAL_RHEO_SPRITE_RECT.w;
  sliderCanvas.height = DUAL_RHEO_SPRITE_RECT.h;
  const sctx = sliderCanvas.getContext('2d', { willReadFrequently: true });
  if (sctx) {
    sctx.drawImage(
      dualDiagram,
      DUAL_RHEO_SPRITE_RECT.x,
      DUAL_RHEO_SPRITE_RECT.y,
      DUAL_RHEO_SPRITE_RECT.w,
      DUAL_RHEO_SPRITE_RECT.h,
      0,
      0,
      DUAL_RHEO_SPRITE_RECT.w,
      DUAL_RHEO_SPRITE_RECT.h,
    );
    const sImg = sctx.getImageData(0, 0, DUAL_RHEO_SPRITE_RECT.w, DUAL_RHEO_SPRITE_RECT.h);
    const sd = sImg.data;
    for (let y = 0; y < DUAL_RHEO_SPRITE_RECT.h; y++) {
      const sy = DUAL_RHEO_SPRITE_RECT.y + y;
      for (let x = 0; x < DUAL_RHEO_SPRITE_RECT.w; x++) {
        const sx = DUAL_RHEO_SPRITE_RECT.x + x;
        const i = (y * DUAL_RHEO_SPRITE_RECT.w + x) * 4;
        const a = sd[i + 3];
        if (a < 25) continue;
        // Exact measured head (y:419..441, x:273..307) & leg (y:442..467, x:283..297)
        const inHead = sy >= 419 && sy <= 441 && sx >= 273 && sx <= 307;
        const inLeg = sy >= 442 && sy <= 467 && sx >= 283 && sx <= 297;
        const r = sd[i];
        const g = sd[i + 1];
        const b = sd[i + 2];
        const isSliderTint = (b > r - 6 && b >= g - 4) || (sy >= 453 && sy <= 461 && sx >= 286 && sx <= 294);
        if (
          (!inHead && !inLeg) ||
          (sy >= 428 && sy <= 435 && (sx < 274 || sx > 306)) ||
          (!isSliderTint && r > 125 && g > 95 && b < 110)
        ) {
          sd[i + 3] = 0;
        }
      }
    }
    sctx.putImageData(sImg, 0, 0);
  }

  // 2. Build clean 408 x 549 base with open switch blade, P slider, and both zero needles removed
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = NEW_SRC_W;
  baseCanvas.height = NEW_SRC_H;
  const bctx = baseCanvas.getContext('2d', { willReadFrequently: true });
  if (bctx) {
    const styled = restyleCircuitWiresToSlateBlue(dualDiagram);
    bctx.drawImage(styled, 0, 0, NEW_SRC_W, NEW_SRC_H);

    // (a) Erase raised open switch blade + red handle cleanly
    bctx.clearRect(284, 52, 66, 38);
    bctx.clearRect(284, 89, 17, 6);

    // (b) Patch out original P slider using clean adjacent uniform coil/rod slice (x=316..340)
    bctx.clearRect(272, 418, 36, 52);
    bctx.drawImage(styled, 316, 418, 22, 52, 272, 418, 22, 52);
    bctx.drawImage(styled, 316, 418, 18, 52, 292, 418, 18, 52);

    // (c) Erase static zero-pointing needles on both left & right voltmeters
    const imgData = bctx.getImageData(0, 0, NEW_SRC_W, NEW_SRC_H);
    const d = imgData.data;

    const eraseNeedle = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      minX: number,
      maxX: number,
      minY: number,
      maxY: number,
      bg: [number, number, number],
      keepZeroNumeral?: { xMax: number; yMax: number },
    ) => {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (keepZeroNumeral && x <= keepZeroNumeral.xMax && y <= keepZeroNumeral.yMax) continue;
          const dist = distPointToSeg(x, y, x0, y0, x1, y1);
          if (dist > 2.35) continue;
          const idx = (y * NEW_SRC_W + x) * 4;
          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC < 228 && maxC - minC < 32) {
            d[idx] = bg[0];
            d[idx + 1] = bg[1];
            d[idx + 2] = bg[2];
          }
        }
      }
    };

    eraseNeedle(89, 236, 105.5, 260, 86, 110, 234, 261, [241, 244, 251], { xMax: 91, yMax: 242 });
    eraseNeedle(275, 235, 291.5, 259, 272, 296, 233, 260, [241, 244, 251], { xMax: 277, yMax: 241 });

    bctx.putImageData(imgData, 0, 0);
  }

  dualLiveCircuitCache = {
    img: dualDiagram,
    cleanBase: baseCanvas,
    rheostatSlider: sliderCanvas,
  };
  return dualLiveCircuitCache;
}

/** Draw luminous expanded soft golden incandescent glow on the bulb in the dual-voltmeter layout */
function drawDualBulbGlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  intensity: number,
  timeSec: number,
): void {
  if (intensity <= 0.005) return;
  const cx = diagLeft + DUAL_BULB_CENTER.x * scaleFactor;
  const cy = diagTop + DUAL_BULB_CENTER.y * scaleFactor;
  const shimmer = 1 + 0.03 * Math.sin(timeSec * 12);
  const p = clamp01(intensity) * shimmer;

  ctx.save();
  try {
    ctx.globalCompositeOperation = 'screen';

    const outerR = 178 * scaleFactor * (0.78 + 0.24 * intensity);
    const outerGrad = ctx.createRadialGradient(cx, cy, 4 * scaleFactor, cx, cy, outerR);
    outerGrad.addColorStop(0, `rgba(255, 248, 195, ${(0.95 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.2, `rgba(255, 224, 90, ${(0.76 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.45, `rgba(255, 196, 40, ${(0.42 * p).toFixed(3)})`);
    outerGrad.addColorStop(0.72, `rgba(255, 178, 20, ${(0.16 * p).toFixed(3)})`);
    outerGrad.addColorStop(1, 'rgba(255, 168, 0, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    const midR = 88 * scaleFactor * (0.82 + 0.2 * intensity);
    const midGrad = ctx.createRadialGradient(cx, cy, 2 * scaleFactor, cx, cy, midR);
    midGrad.addColorStop(0, `rgba(255, 255, 232, ${(0.92 * Math.min(1, p)).toFixed(3)})`);
    midGrad.addColorStop(0.42, `rgba(255, 235, 118, ${(0.68 * p).toFixed(3)})`);
    midGrad.addColorStop(1, 'rgba(255, 200, 42, 0)');
    ctx.fillStyle = midGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, midR, 0, Math.PI * 2);
    ctx.fill();

    const innerR = 40 * scaleFactor;
    const innerGrad = ctx.createRadialGradient(cx, cy, 1 * scaleFactor, cx, cy, innerR);
    innerGrad.addColorStop(0, `rgba(255, 255, 250, ${(1.0 * Math.min(1, p)).toFixed(3)})`);
    innerGrad.addColorStop(0.55, `rgba(255, 242, 145, ${(0.88 * p).toFixed(3)})`);
    innerGrad.addColorStop(1, 'rgba(255, 210, 60, 0)');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

/**
 * Draw animated light-green dashed conventional current flow on the MAIN SERIES LOOP ONLY
 * of the 408 x 549 dual-voltmeter circuit (strictly NO current on either voltmeter's parallel wires).
 */
function drawDualCurrentFlow(
  ctx: CanvasRenderingContext2D,
  diagLeft: number,
  diagTop: number,
  scaleFactor: number,
  sliderX: number,
  flowPhase: number,
  brightness: number,
): void {
  const mainSegments: ReadonlyArray<ReadonlyArray<RoundedWirePt>> = [
    // PS (+) -> switch -> far right -> fixed resistor right
    [
      { x: 180.0, y: 110 },
      { x: 180.0, y: 137.5, r: 10 },
      { x: 268.5, y: 137.5, r: 10 },
      { x: 268.5, y: 104.5, r: 3 },
      { x: 355.0, y: 104.5, r: 2 },
      { x: 402.5, y: 104.5, r: 10 },
      { x: 402.5, y: 356.5, r: 10 },
      { x: 356.0, y: 356.5 },
    ],
    // Fixed resistor left -> rheostat upper-left -> slider P -> right coil -> rheostat lower-right
    [
      { x: 258.0, y: 357.0 },
      { x: 230.5, y: 357.0, r: 10 },
      { x: 230.5, y: 430.5, r: 4 },
      { x: sliderX, y: 430.5, r: 3 },
      { x: sliderX, y: 460.0, r: 3 },
      { x: 353.5, y: 460.0, r: 4 },
      { x: 353.5, y: 488.0 },
    ],
    // Rheostat lower-right -> bulb bottom
    [
      { x: 353.5, y: 488.0 },
      { x: 353.5, y: 543.5, r: 10 },
      { x: 113.5, y: 543.5, r: 10 },
      { x: 113.5, y: 514.0 },
    ],
    // Bulb left -> far left -> PS (-) (NO voltmeter parallel branch!)
    [
      { x: 82.0, y: 488.0 },
      { x: 2.5, y: 488.0, r: 9 },
      { x: 2.5, y: 135.5, r: 9 },
      { x: 146.5, y: 135.5, r: 10 },
      { x: 146.5, y: 110.0 },
    ],
  ];

  ctx.save();
  try {
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(116, 146, 198, ${clamp01(brightness / 0.35).toFixed(3)})`;
    ctx.lineWidth = WIRE_STROKE_W * scaleFactor + 0.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([14, 15]);
    ctx.lineDashOffset = -flowPhase;

    // Soft light-green glowing halo underneath dashes (main series loop only)
    ctx.strokeStyle = `rgba(120, 255, 145, ${(0.36 * brightness).toFixed(3)})`;
    ctx.lineWidth = 10.5;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }

    // Crisp vivid light-green dashed current core
    ctx.strokeStyle = `rgba(148, 255, 162, ${(0.96 * brightness).toFixed(3)})`;
    ctx.lineWidth = 5.2;
    for (const seg of mainSegments) {
      traceRoundedSourcePath(ctx, diagLeft, diagTop, scaleFactor, seg);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

/** Smoothly integrate Phase 9 current flow dash phase so speed accelerates smoothly with zero jumps */
function computeDualFlowPhase(ext: number): number {
  const start = EXT_R6_SWITCH_CLOSE_END;
  if (ext <= start) return 0;
  const elapsed = ext - start;
  const steps = Math.max(8, Math.min(80, Math.ceil(elapsed * 20)));
  const dt = elapsed / steps;
  let phase = 0;
  for (let i = 0; i < steps; i++) {
    const tMid = start + (i + 0.5) * dt;
    const midP = easeInOutCubic(
      clamp01((tMid - EXT_R6_SLIDE_MID_START) / (EXT_R6_SLIDE_MID_END - EXT_R6_SLIDE_MID_START)),
    );
    const rightP = easeInOutCubic(
      clamp01((tMid - EXT_R6_SLIDE_RIGHT_START) / (EXT_R6_SLIDE_RIGHT_END - EXT_R6_SLIDE_RIGHT_START)),
    );
    const speedPxPerSec = 78 + 80 * midP + 55 * rightP;
    phase += speedPxPerSec * dt;
  }
  return phase;
}

interface PointerHandCache {
  img: HTMLImageElement;
  canvas: HTMLCanvasElement;
  tipU: number;
  tipV: number;
}

let pointerHandCache: PointerHandCache | null = null;

/**
 * Extract a clean transparent upward-pointing bright-yellow hand sprite from the uploaded
 * 512x512 downward-pointing hand PNG (removes baked checkerboard background + shifts color to vivid bright yellow).
 */
function getPointerHandSprite(handImg: HTMLImageElement): PointerHandCache | null {
  if (pointerHandCache && pointerHandCache.img === handImg) {
    return pointerHandCache;
  }
  const srcX = 76;
  const srcY = 22;
  const srcW = 360;
  const srcH = 468;
  const canvas = document.createElement('canvas');
  canvas.width = srcW;
  canvas.height = srcH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  // Rotate 180° so the hand points straight UP with the index finger pointing upward at the rheostat slider
  ctx.save();
  ctx.translate(srcW / 2, srcH / 2);
  ctx.rotate(Math.PI);
  ctx.drawImage(handImg, srcX, srcY, srcW, srcH, -srcW / 2, -srcH / 2, srcW, srcH);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, srcW, srcH);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const chroma = Math.max(r - b, g - b);
    if (chroma < 45) {
      d[i + 3] = 0;
      continue;
    }
    if (chroma < 145) {
      // Smooth anti-aliased edge with de-fringed warm golden outline
      const a = clamp01((chroma - 45) / 100);
      d[i] = 255;
      d[i + 1] = 185;
      d[i + 2] = 0;
      d[i + 3] = Math.round(a * 255);
      continue;
    }
    // Remap original amber-orange hand shading -> vivid bright yellow (亮黄色)
    const t = clamp01((g - 95) / 130);
    d[i] = 255;
    d[i + 1] = Math.round(178 + t * 72); // #FFB200 outline -> #FFFA20 bright yellow fill
    d[i + 2] = Math.round(Math.max(0, (t - 0.52) / 0.48) * 34);
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Original fingertip (302, 487) in 512x512 rotated 180° inside crop (76, 22, 360, 468)
  pointerHandCache = {
    img: handImg,
    canvas,
    tipU: (srcW - (302 - srcX)) / srcW,
    tipV: (srcH - (487 - srcY)) / srcH,
  };
  return pointerHandCache;
}

/** Draw the bright-yellow upward-pointing hand cue with its index fingertip at (tipX, tipY) in canvas coords */
function drawBrightYellowPointerHand(
  ctx: CanvasRenderingContext2D,
  handImg: HTMLImageElement | null | undefined,
  tipX: number,
  tipY: number,
  targetHeightPx: number,
  alpha: number,
): void {
  if (alpha <= 0.005 || !isImageReady(handImg)) return;
  const sprite = getPointerHandSprite(handImg);
  if (!sprite) return;

  const drawH = targetHeightPx;
  const drawW = drawH * (sprite.canvas.width / sprite.canvas.height);
  const drawX = tipX - drawW * sprite.tipU;
  const drawY = tipY - drawH * sprite.tipV;

  ctx.save();
  try {
    ctx.globalAlpha = clamp01(alpha);
    ctx.shadowColor = 'rgba(4, 14, 42, 0.48)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;
    ctx.drawImage(sprite.canvas, drawX, drawY, drawW, drawH);
  } finally {
    ctx.restore();
  }
}

/** Draw live-operated dual-voltmeter circuit diagram (clean base + switch + slider P + main-loop-only current + bulb glow + both needles) */
function drawDualLiveCircuitDiagram(
  ctx: CanvasRenderingContext2D,
  dualDiagram: HTMLImageElement,
  diagLeft: number,
  diagTop: number,
  drawW: number,
  backingMode: DiagramBackingMode,
  sliderX: number,
  switchAngleRad: number,
  bulbIntensity: number,
  meterDeflectP: number,
  flowPhase: number,
  flowActive: boolean,
  flowBrightness: number,
  timeSec: number,
): void {
  if (!isImageReady(dualDiagram) || !(drawW > 0)) return;
  const cache = getDualLiveCircuitCache(dualDiagram);
  const scaleFactor = drawW / NEW_SRC_W;
  const drawH = NEW_SRC_H * scaleFactor;

  ctx.save();
  try {
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      roundRectPath(ctx, diagLeft - pad, diagTop - pad, drawW + pad * 2, drawH + pad * 2, 24);
      ctx.fillStyle = '#FBFDF9';
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
      ctx.shadowBlur = 12;
      ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);
      ctx.restore();
    }

    // 1. Clean base diagram
    ctx.drawImage(cache.cleanBase, diagLeft, diagTop, drawW, drawH);

    // 2. Main-series-loop-only light-green dashed current flow (NO voltmeter parallel branches)
    if (flowActive) {
      drawDualCurrentFlow(ctx, diagLeft, diagTop, scaleFactor, sliderX, flowPhase, flowBrightness);
    }

    // 3. Dynamic switch blade & sliding rheostat P
    ctx.save();
    ctx.translate(diagLeft, diagTop);
    ctx.scale(scaleFactor, scaleFactor);
    drawSwitchBlade(ctx, switchAngleRad);

    const sx = sliderX - DUAL_RHEO_ORIG_X + DUAL_RHEO_SPRITE_RECT.x;
    ctx.drawImage(
      cache.rheostatSlider,
      sx,
      DUAL_RHEO_SPRITE_RECT.y,
      DUAL_RHEO_SPRITE_RECT.w,
      DUAL_RHEO_SPRITE_RECT.h,
    );
    ctx.restore();

    // 4. Expanded soft ray-free golden incandescent bulb glow
    drawDualBulbGlow(ctx, diagLeft, diagTop, scaleFactor, bulbIntensity, timeSec);

    // 5. Enlarged bold Arial V glyphs inside both voltmeters
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + VOLTMETER_SRC.x * scaleFactor,
      diagTop + VOLTMETER_SRC.y * scaleFactor,
      VOLTMETER_SRC.w * scaleFactor,
      VOLTMETER_SRC.h * scaleFactor,
      'V',
    );
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + NEW_RIGHT_VOLT_SRC.x * scaleFactor,
      diagTop + NEW_RIGHT_VOLT_SRC.y * scaleFactor,
      NEW_RIGHT_VOLT_SRC.w * scaleFactor,
      NEW_RIGHT_VOLT_SRC.h * scaleFactor,
      'V',
    );

    // 6. Dynamic pivoting needles on both voltmeters
    drawMeterNeedle(ctx, diagLeft, diagTop, scaleFactor, VOLT_NEEDLE, meterDeflectP);
    drawMeterNeedle(ctx, diagLeft, diagTop, scaleFactor, DUAL_RIGHT_VOLT_NEEDLE, meterDeflectP);
  } finally {
    ctx.restore();
  }
}

/** Draws the final uploaded dual-voltmeter 伏阻法 circuit diagram with crisp bold Arial V letters on both meters */
function drawDualVoltFinalDiagram(
  ctx: CanvasRenderingContext2D,
  dualDiagram: HTMLImageElement,
  diagLeft: number,
  diagTop: number,
  drawW: number,
  backingMode: DiagramBackingMode,
): void {
  if (!isImageReady(dualDiagram) || !(drawW > 0)) return;
  const scaleFactor = drawW / NEW_SRC_W;
  const drawH = NEW_SRC_H * scaleFactor;

  ctx.save();
  try {
    if (backingMode === 'paper-card') {
      const pad = 28 * (drawW / 680);
      ctx.save();
      ctx.shadowColor = 'rgba(5, 16, 48, 0.36)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      roundRectPath(ctx, diagLeft - pad, diagTop - pad, drawW + pad * 2, drawH + pad * 2, 24);
      ctx.fillStyle = '#FBFDF9';
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = 'rgba(220, 236, 255, 0.44)';
      ctx.shadowBlur = 12;
      ctx.drawImage(restyleCircuitWiresToSlateBlue(dualDiagram), diagLeft, diagTop, drawW, drawH);
      ctx.restore();
    }
    ctx.drawImage(restyleCircuitWiresToSlateBlue(dualDiagram), diagLeft, diagTop, drawW, drawH);

    // Crisp bold Arial V inside both voltmeters
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + VOLTMETER_SRC.x * scaleFactor,
      diagTop + VOLTMETER_SRC.y * scaleFactor,
      VOLTMETER_SRC.w * scaleFactor,
      VOLTMETER_SRC.h * scaleFactor,
      'V',
    );
    drawBoldArialMeterGlyph(
      ctx,
      diagLeft + NEW_RIGHT_VOLT_SRC.x * scaleFactor,
      diagTop + NEW_RIGHT_VOLT_SRC.y * scaleFactor,
      NEW_RIGHT_VOLT_SRC.w * scaleFactor,
      NEW_RIGHT_VOLT_SRC.h * scaleFactor,
      'V',
    );
  } finally {
    ctx.restore();
  }
}

/** Smoothly shifts bulb, rheostat, and resistor wires downward from the 408x495 layout into the 408x549 dual-voltmeter layout */
function drawDualVoltMorphDiagram(
  ctx: CanvasRenderingContext2D,
  dualDiagram: HTMLImageElement,
  diagLeft: number,
  diagTop: number,
  drawW: number,
  shiftP: number, // 0 = old positions, 1 = new uploaded PNG positions
  v2WireP: number, // 0 = no right-voltmeter wires, 1 = fully connected to resistor
): void {
  if (!isImageReady(dualDiagram) || !(drawW > 0)) return;
  const sf = drawW / NEW_SRC_W;

  const bulbWireY = 429.5 + (488.5 - 429.5) * shiftP;
  const bulbBotX = 116.5 + (113.5 - 116.5) * shiftP;
  const bulbRightVertX = 196.5 + (193.5 - 196.5) * shiftP;
  const resY = 274.68 + (356.5 - 274.68) * shiftP;
  const rheoTopY = 376.0 + (432.5 - 376.0) * shiftP;
  const rheoRightX = 356.0 + (353.5 - 356.0) * shiftP;
  const botWireY = 489.5 + (543.5 - 489.5) * shiftP;
  const bulbDy = -59.0 * (1 - shiftP);
  const rheoDy = -56.5 * (1 - shiftP);

  ctx.save();
  try {
    ctx.translate(diagLeft, diagTop);
    ctx.scale(sf, sf);

    // 1. Dynamic rounded wires underneath components
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = WIRE_STROKE_W;

    const strokePts = (pts: ReadonlyArray<RoundedWirePt>, color: string) => {
      ctx.strokeStyle = color;
      traceRoundedSourcePath(ctx, 0, 0, 1, pts);
      ctx.stroke();
    };

    // Far-left dark wire from PS (-) down to bulb left
    strokePts(
      [
        { x: 2.5, y: 188 },
        { x: 2.5, y: bulbWireY, r: 9 },
        { x: 92, y: bulbWireY },
      ],
      DARK_WIRE_COLOR,
    );
    // Left voltmeter (-) dark wire down to bulb left wire
    strokePts(
      [
        { x: 65, y: 274 },
        { x: 42.5, y: 274, r: 9 },
        { x: 42.5, y: bulbWireY },
      ],
      DARK_WIRE_COLOR,
    );
    // Left voltmeter (15) red wire down to bulb right
    strokePts(
      [
        { x: 175, y: 274 },
        { x: bulbRightVertX, y: 274, r: 9 },
        { x: bulbRightVertX, y: bulbWireY, r: 9 },
        { x: 128, y: bulbWireY },
      ],
      RED_WIRE_COLOR,
    );
    // Far-right red wire down to moving resistor right
    strokePts(
      [
        { x: 402.5, y: 188 },
        { x: 402.5, y: resY, r: 9 },
        { x: 350, y: resY },
      ],
      RED_WIRE_COLOR,
    );
    // Resistor left dark wire down to moving rheostat upper-left terminal
    strokePts(
      [
        { x: 262, y: resY },
        { x: 230.5, y: resY, r: 9 },
        { x: 230.5, y: rheoTopY + 12 },
      ],
      DARK_WIRE_COLOR,
    );
    // Bottom dark wire connecting bulb bottom & rheostat lower-right
    strokePts(
      [
        { x: bulbBotX, y: bulbWireY + 26 },
        { x: bulbBotX, y: botWireY, r: 9 },
        { x: rheoRightX, y: botWireY, r: 9 },
        { x: rheoRightX, y: rheoTopY + 86 },
      ],
      DARK_WIRE_COLOR,
    );

    // Growing parallel wires from newly landed right voltmeter down to fixed resistor
    if (v2WireP > 0.01) {
      const endY = 274 + (356.5 - 274) * v2WireP;
      const leftPts: RoundedWirePt[] = [
        { x: 252, y: 274 },
        { x: 232.5, y: 274, r: 9 },
        { x: 232.5, y: endY, r: v2WireP > 0.85 ? 9 : 0 },
      ];
      if (v2WireP > 0.85) {
        const reach = (v2WireP - 0.85) / 0.15;
        leftPts.push({ x: 232.5 + (258 - 232.5) * reach, y: 356.5 });
      }
      strokePts(leftPts, DARK_WIRE_COLOR);

      const rightPts: RoundedWirePt[] = [
        { x: 360, y: 274 },
        { x: 372.5, y: 274, r: 9 },
        { x: 372.5, y: endY, r: v2WireP > 0.85 ? 9 : 0 },
      ];
      if (v2WireP > 0.85) {
        const reach = (v2WireP - 0.85) / 0.15;
        rightPts.push({ x: 372.5 + (356 - 372.5) * reach, y: 356.5 });
      }
      strokePts(rightPts, RED_WIRE_COLOR);
    }
    ctx.restore();

    const styledDual = restyleCircuitWiresToSlateBlue(dualDiagram);
    // 2. Stationary top slice (power supply, switch, upper wires) + left voltmeter
    ctx.drawImage(styledDual, 0, 0, NEW_SRC_W, 192, 0, 0, NEW_SRC_W, 192);
    ctx.drawImage(styledDual, 58, 192, 126, 116, 58, 192, 126, 116);
    drawBoldArialMeterGlyph(
      ctx,
      VOLTMETER_SRC.x,
      VOLTMETER_SRC.y,
      VOLTMETER_SRC.w,
      VOLTMETER_SRC.h,
      'V',
    );

    // 3. Sliding bulb sprite (cropped cleanly from uploaded PNG, zero stray wires)
    ctx.drawImage(styledDual, 75, 408, 84, 113, 75, 408 + bulbDy, 84, 113);

    // 4. Sliding rheostat sprite (cropped cleanly from uploaded PNG)
    ctx.drawImage(styledDual, 216, 420, 182, 115, 216, 420 + rheoDy, 182, 115);
  } finally {
    ctx.restore();
  }
}

/** Draws a full 1080x1920 frame for Part 2 */
export function drawPart2Frame(
  ctx: CanvasRenderingContext2D,
  bakedTitle: BakedBoilFrames,
  titleConfig: TitleConfig,
  assets: Part2Assets,
  part2Config: Part2Config,
  timeSec: number,
  part1BakedTitle?: BakedBoilFrames,
): void {
  drawPart2FrameInternal(ctx, bakedTitle, titleConfig, assets, part2Config, timeSec, part1BakedTitle, false);
}

function drawPart2FrameInternal(
  ctx: CanvasRenderingContext2D,
  bakedTitle: BakedBoilFrames,
  titleConfig: TitleConfig,
  assets: Part2Assets,
  part2Config: Part2Config,
  timeSec: number,
  part1BakedTitle: BakedBoilFrames | undefined,
  omitTitle: boolean,
): void {
  // Always normalize core canvas state before painting a frame
  activeFormulaColor =
    part2Config.letterColorMode === 'white'
      ? '#FFFFFF'
      : part2Config.letterColorMode === 'bright-yellow'
        ? '#FFFF00'
        : '#FFD400';
  activeFormulaShadowAlpha = 0.38;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.setLineDash([]);

  const part1Baked = part1BakedTitle ?? bakedTitle;

  // 1. Exact blueprint grid background (always rendered as base layer)
  drawFullBlueprintBackground(ctx);

  // Target left-side layout matching original t=0.5s position
  const targetDrawW = CANVAS_WIDTH * part2Config.diagramScale;
  const targetDrawH = targetDrawW * (SRC_H / SRC_W);
  const targetScaleFactor = targetDrawW / SRC_W;
  const targetDiagCenterX = Math.min(392, (TRAY.left - 34) / 2);
  const targetDiagCenterY = part2Config.diagramYOffset;
  const targetDiagLeft = targetDiagCenterX - targetDrawW / 2;
  const targetDiagTop = targetDiagCenterY - targetDrawH / 2;

  // Centered hero circuit position matching measured core bbox of circuit-last-frame.png
  // (core x=[148..935] w=787, y=[459..1491] h=1032, center=(541.5, 975))
  const centeredCx = 540;
  const centeredCy = 975;
  const centeredDrawW = 816; // height = 816 * (495/408) = 990px, matches sketch mass

  // Original storyboard beats (after resuming at old t=0.5s)
  const T_FLY_START = 1.2;
  const T_FLY_END = 2.35;
  const T_AMM_EXIT_START = 2.75;
  const T_AMM_EXIT_END = 3.65;
  const T_VOLT_START = 3.65;
  const T_VOLT_DUR = 0.65;
  const T_RES_START = 3.85;
  const T_RES_DUR = 0.65;

  const useTransition = part2Config.animateEntrance;
  const morphDuration = Math.max(0.5, part2Config.transitionDurationSec || PART2_DEFAULT_TRANSITION_SEC);
  const centerHoldDuration = Math.max(0, part2Config.centerHoldDurationSec ?? PART2_DEFAULT_CENTER_HOLD_SEC);
  const bgFadeEnd = morphDuration * PART2_BG_FADE_RATIO;
  const sketchOutStart = morphDuration * PART2_SKETCH_OUT_START_RATIO;
  const sketchOutEnd = morphDuration * PART2_SKETCH_OUT_END_RATIO;
  const diagramInStart = morphDuration * PART2_DIAGRAM_IN_START_RATIO;
  const moveStart = morphDuration + centerHoldDuration;
  const moveEnd = moveStart + PART2_MOVE_DURATION;

  const inMorph = useTransition && timeSec < morphDuration;
  const inCenterHold =
    useTransition &&
    timeSec >= morphDuration &&
    timeSec < moveStart;
  const inMove =
    useTransition &&
    timeSec >= moveStart &&
    timeSec < moveEnd;

  // Map current time to original Part 2 timeline (old 0.0s–0.5s removed)
  const oldTime = useTransition
    ? PART2_OLD_RESUME_TIME + Math.max(0, timeSec - moveEnd)
    : PART2_OLD_RESUME_TIME + Math.max(0, timeSec);

  // --- Phase 1: 0.0s – morphDuration sequential transition from Part 1 ending frame ---
  if (inMorph) {
    // Sub-step 1 (0% -> 40%): Cream paper & bottom formula disappear first -> blue grid revealed
    const bgFadeEased = easeInOutCubic(clamp01(timeSec / bgFadeEnd));
    const paperAlpha = 1 - bgFadeEased;

    // (a) Fade pure cream paper (#F9FBF5) out to reveal blueprint blue grid first
    if (paperAlpha > 0.001) {
      ctx.save();
      ctx.globalAlpha = paperAlpha;
      ctx.fillStyle = '#F9FBF5';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.restore();
    }

    // (b) Transparent sketch cutout stays 100% solid opaque while paper vanishes,
    //     so there is zero blue bleed-through on the circuit; then fades OUT cleanly over 40%..74%.
    if (timeSec < sketchOutEnd) {
      const sketchImg = isImageReady(assets.sketchCutout) ? assets.sketchCutout : assets.lastFrame;
      if (isImageReady(sketchImg)) {
        const sketchAlpha =
          timeSec < sketchOutStart
            ? 1
            : 1 -
              easeInOutCubic(
                clamp01((timeSec - sketchOutStart) / (sketchOutEnd - sketchOutStart)),
              );
        if (sketchAlpha > 0.001) {
          ctx.save();
          ctx.globalAlpha = sketchAlpha;
          ctx.drawImage(sketchImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          ctx.restore();
        }
      }
    }

    // (d) New Part 2 circuit diagram fades IN over 68%..100% at the EXACT same centered position
    if (isImageReady(assets.diagram) && timeSec >= diagramInStart) {
      const inRaw = clamp01((timeSec - diagramInStart) / (morphDuration - diagramInStart));
      const inEased = easeOutCubic(inRaw);
      drawCircuitDiagram(
        ctx,
        assets.diagram,
        centeredCx,
        centeredCy,
        centeredDrawW,
        part2Config.backingMode,
        inEased,
        false,
      );
    }

    // Title seamlessly transitions from Part 1 palette to Part 2 palette along with background turning blue
    drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, bgFadeEased);
    return;
  }

  // --- Phase 1.5: morphDuration – moveStart hold centered circuit diagram before shrinking left ---
  if (inCenterHold) {
    if (isImageReady(assets.diagram)) {
      drawCircuitDiagram(
        ctx,
        assets.diagram,
        centeredCx,
        centeredCy,
        centeredDrawW,
        part2Config.backingMode,
        1,
        false,
      );
    }
    drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
    return;
  }

  // --- Phase 2: moveStart – moveEnd shrink & slide left to exact old t=0.5s position ---
  if (inMove) {
    const moveRaw = clamp01((timeSec - moveStart) / PART2_MOVE_DURATION);
    const moveEased = easeInOutCubic(moveRaw);

    const curCx = centeredCx + (targetDiagCenterX - centeredCx) * moveEased;
    const curCy = centeredCy + (targetDiagCenterY - centeredCy) * moveEased;
    const curDrawW = centeredDrawW + (targetDrawW - centeredDrawW) * moveEased;

    if (isImageReady(assets.diagram)) {
      drawCircuitDiagram(
        ctx,
        assets.diagram,
        curCx,
        curCy,
        curDrawW,
        part2Config.backingMode,
        1,
        false,
      );
    }

    drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
    return;
  }

  // --- Phase 3 & 4: Original Part 2 sequence + extended reverse & live-circuit sequence ---
  const ext0 = getExtStartSec(part2Config);
  const ext = timeSec - ext0;
  const inExtended = ext >= 0;

  // --- Phase 10 (77.00s+): Fade out all except top title -> replay 2s-5s -> voltmeter flies to tray upper-middle (0.8x) & left/right wires disappear ---
  if (!omitTitle && ext >= EXT_P10_START) {
    // Step 1: Smoothly fade out the entire Phase 9 scene (leaving blueprint grid + live wobbling top title intact)
    if (ext < EXT_P10_REPLAY_START) {
      const fadeAnchorTime = ext0 + EXT_P10_START;
      const fadeOutP = easeInOutCubic(
        clamp01((ext - EXT_P10_START) / (EXT_P10_FADE_END - EXT_P10_START)),
      );
      const sceneAlpha = 1 - fadeOutP;
      if (sceneAlpha > 0.004) {
        const snapshotKey = [
          fadeAnchorTime.toFixed(3),
          part2Config.diagramScale.toFixed(3),
          part2Config.diagramYOffset,
          part2Config.backingMode,
          part2Config.letterColorMode,
          part2Config.transitionDurationSec.toFixed(2),
          part2Config.centerHoldDurationSec.toFixed(2),
          part2Config.animateEntrance ? '1' : '0',
          isImageReady(assets.dualVoltDiagram) ? assets.dualVoltDiagram.naturalWidth : 0,
          isImageReady(assets.pointerHand) ? assets.pointerHand.naturalWidth : 0,
        ].join('|');

        if (!outroSnapshotCanvas) {
          outroSnapshotCanvas = document.createElement('canvas');
          outroSnapshotCanvas.width = CANVAS_WIDTH;
          outroSnapshotCanvas.height = CANVAS_HEIGHT;
        }
        if (lastOutroSnapshotKey !== snapshotKey) {
          const sctx = outroSnapshotCanvas.getContext('2d');
          if (sctx) {
            drawPart2FrameInternal(
              sctx,
              bakedTitle,
              titleConfig,
              assets,
              part2Config,
              fadeAnchorTime,
              part1BakedTitle,
              true,
            );
            lastOutroSnapshotKey = snapshotKey;
          }
        }

        ctx.save();
        ctx.globalAlpha = sceneAlpha;
        ctx.drawImage(outroSnapshotCanvas, 0, 0);
        ctx.restore();
      }

      drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
      return;
    }

    // Step 2 & 3: Replay 2.0s -> 5.0s content (centered diagram -> hold -> shrink/slide left -> tray slide in),
    // then voltmeter flies into upper-middle of tool tray (0.8x) while left & right wires disappear.
    const replayElapsed = ext - EXT_P10_REPLAY_START;
    const replayT = 2.0 + replayElapsed;
    const replayMorphDur = PART2_DEFAULT_TRANSITION_SEC;
    const replayHoldDur = PART2_DEFAULT_CENTER_HOLD_SEC;
    const replayMoveStart = replayMorphDur + replayHoldDur;
    const replayMoveEnd = replayMoveStart + PART2_MOVE_DURATION;

    if (replayT < replayMorphDur) {
      if (isImageReady(assets.diagram)) {
        const inAlpha = easeOutCubic(
          clamp01((replayT - 2.0) / Math.max(0.15, replayMorphDur - 2.0)),
        );
        drawCircuitDiagram(
          ctx,
          assets.diagram,
          centeredCx,
          centeredCy,
          centeredDrawW,
          part2Config.backingMode,
          inAlpha,
          false,
        );
      }
      drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
      return;
    }

    if (replayT < replayMoveStart) {
      if (isImageReady(assets.diagram)) {
        drawCircuitDiagram(
          ctx,
          assets.diagram,
          centeredCx,
          centeredCy,
          centeredDrawW,
          part2Config.backingMode,
          1,
          false,
        );
      }
      drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
      return;
    }

    if (replayT < replayMoveEnd) {
      const moveRaw = clamp01((replayT - replayMoveStart) / PART2_MOVE_DURATION);
      const moveEased = easeInOutCubic(moveRaw);
      const curCx = centeredCx + (targetDiagCenterX - centeredCx) * moveEased;
      const curCy = centeredCy + (targetDiagCenterY - centeredCy) * moveEased;
      const curDrawW = centeredDrawW + (targetDrawW - centeredDrawW) * moveEased;
      if (isImageReady(assets.diagram)) {
        drawCircuitDiagram(
          ctx,
          assets.diagram,
          curCx,
          curCy,
          curDrawW,
          part2Config.backingMode,
          1,
          false,
        );
      }
      drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
      return;
    }

    // Circuit settled on left; tool tray slides in smoothly (matches old 0.5s -> 1.45s / 4.75s -> 5.70s)
    const p10VoltW = VOLTMETER_SRC.w * targetScaleFactor;
    const p10VoltH = VOLTMETER_SRC.h * targetScaleFactor;
    const p10TrayVoltW = p10VoltW * TRAY_ITEM_SCALE;
    const p10TrayVoltH = p10VoltH * TRAY_ITEM_SCALE;
    const p10VoltStartCx = targetDiagLeft + (VOLTMETER_SRC.x + VOLTMETER_SRC.w / 2) * targetScaleFactor;
    const p10VoltStartCy = targetDiagTop + (VOLTMETER_SRC.y + VOLTMETER_SRC.h / 2) * targetScaleFactor;
    const p10TrayUpperMidY = TRAY.top + (TRAY.bottom - TRAY.top) * TRAY_VOLT_UPPER_MID_RATIO;

    const p10VoltStarted = ext >= EXT_P10_VOLT_FLY_START;
    const p10VoltLanded = ext >= EXT_P10_VOLT_FLY_END;
    const p10WireFadeP = p10VoltStarted
      ? easeInOutCubic(
          clamp01((ext - EXT_P10_WIRE_FADE_START) / (EXT_P10_WIRE_FADE_END - EXT_P10_WIRE_FADE_START)),
        )
      : 0;

    const p11OldAlpha =
      ext >= EXT_P11_OLD_OUT_START
        ? 1 -
          easeInOutCubic(
            clamp01((ext - EXT_P11_OLD_OUT_START) / (EXT_P11_OLD_OUT_END - EXT_P11_OLD_OUT_START)),
          )
        : 1;
    let p11ILStartCx = 0;
    let p11ILStartCy = 0;
    let p11ILReady = false;
    const p11NewAlpha =
      ext >= EXT_P11_NEW_IN_START
        ? easeOutCubic(
            clamp01((ext - EXT_P11_NEW_IN_START) / (EXT_P11_NEW_IN_END - EXT_P11_NEW_IN_START)),
          )
        : 0;

    if (p11OldAlpha > 0.004 && isImageReady(assets.diagram)) {
      ctx.save();
      ctx.globalAlpha = p11OldAlpha;
      if (!p10VoltStarted) {
        drawCircuitDiagram(
          ctx,
          assets.diagram,
          targetDiagCenterX,
          targetDiagCenterY,
          targetDrawW,
          part2Config.backingMode,
          1,
          false,
        );
      } else {
        drawCircuitWithoutVoltmeter(
          ctx,
          assets.diagram,
          targetDiagCenterX,
          targetDiagCenterY,
          targetDrawW,
          part2Config.backingMode,
          p10WireFadeP,
        );
      }
      ctx.restore();
    }

    if (p11NewAlpha > 0.004 && isImageReady(assets.ammeterCircuitDiagram)) {
      if (ext < EXT_P11_SLIDE_BOT_START) {
        drawAmmeterCircuitDiagram(
          ctx,
          assets.ammeterCircuitDiagram,
          targetDiagCenterX,
          targetDiagCenterY,
          targetDrawW,
          part2Config.backingMode,
          p11NewAlpha,
        );
      } else {
        // Phase 11b live operation: slider P moves down to bottom (max R) -> switch closes -> slider P moves up to middle
        const botP = easeInOutCubic(
          clamp01((ext - EXT_P11_SLIDE_BOT_START) / (EXT_P11_SLIDE_BOT_END - EXT_P11_SLIDE_BOT_START)),
        );
        const midP = easeInOutCubic(
          clamp01((ext - EXT_P11_SLIDE_MID_START) / (EXT_P11_SLIDE_MID_END - EXT_P11_SLIDE_MID_START)),
        );
        const sliderY =
          ext < EXT_P11_SLIDE_MID_START
            ? NEW_AMM_RHEO_ORIG_Y + (NEW_AMM_RHEO_BOT_Y - NEW_AMM_RHEO_ORIG_Y) * botP
            : NEW_AMM_RHEO_BOT_Y + (NEW_AMM_RHEO_MID_Y - NEW_AMM_RHEO_BOT_Y) * midP;

        const closeP = easeInOutCubic(
          clamp01((ext - EXT_P11_SWITCH_CLOSE_START) / (EXT_P11_SWITCH_CLOSE_END - EXT_P11_SWITCH_CLOSE_START)),
        );
        // Phase 11d step (1): quickly open switch, kill current, turn off bulb, return needle to zero before resistor leaves tray
        const p11dOpenP =
          ext >= EXT_P11D_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11D_START) / (EXT_P11D_OPEN_END - EXT_P11D_START)),
              )
            : 0;
        const switchAngleRad = ((-35.7 * Math.PI) / 180) * (1 - closeP * (1 - p11dOpenP));

        const flowActive = ext >= EXT_P11_SWITCH_CLOSE_END && ext < EXT_P11D_START + 0.06;
        const flowPhase = computeNewAmmFlowPhase(ext);
        const flowBrightness = (0.58 + 0.42 * midP) * (1 - clamp01((ext - EXT_P11D_START) / 0.1));

        const initGlow =
          ext >= EXT_P11_SWITCH_CLOSE_END
            ? 0.14 * clamp01((ext - EXT_P11_SWITCH_CLOSE_END) / 0.25)
            : 0;
        const bulbIntensity = Math.min(1, initGlow + 0.86 * midP) * (1 - p11dOpenP);

        const initDeflect =
          ext >= EXT_P11_SWITCH_CLOSE_END
            ? 0.16 * easeOutCubic(clamp01((ext - EXT_P11_SWITCH_CLOSE_END) / 0.28))
            : 0;
        const meterDeflectP = Math.min(1, initDeflect + 0.84 * midP) * (1 - p11dOpenP);

        const p11dSlideP =
          ext >= EXT_P11D_SLIDE_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11D_SLIDE_START) / (EXT_P11D_SLIDE_END - EXT_P11D_SLIDE_START)),
              )
            : 0;
        const p11dWiresAlpha =
          ext >= EXT_P11D_WIRES_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11D_WIRES_START) / (EXT_P11D_WIRES_END - EXT_P11D_WIRES_START)),
              )
            : 0;

        // Phase 11d step (2): after final parallel circuit settles, quickly close switch, light bulb, flow current, deflect both needles to mid
        const p11dRecloseP =
          ext >= EXT_P11D_RECLOSE_START
            ? easeInOutCubic(
                clamp01(
                  (ext - EXT_P11D_RECLOSE_START) / (EXT_P11D_RECLOSE_END - EXT_P11D_RECLOSE_START),
                ),
              )
            : 0;
        const parSwitchAngleRad = ((-35.7 * Math.PI) / 180) * (1 - p11dRecloseP);
        const parFlowActive = ext >= EXT_P11D_RECLOSE_END;
        const p11gSlideP =
          ext >= EXT_P11G_SLIDE_UP_START
            ? easeInOutCubic(
                clamp01(
                  (ext - EXT_P11G_SLIDE_UP_START) /
                    (EXT_P11G_SLIDE_UP_END - EXT_P11G_SLIDE_UP_START),
                ),
              )
            : 0;
        const parSliderY = NEW_PAR_RHEO_ORIG_Y + (NEW_PAR_RHEO_UP_Y - NEW_PAR_RHEO_ORIG_Y) * p11gSlideP;
        const parFlowPhase = parFlowActive
          ? (ext - EXT_P11D_RECLOSE_END) * 145 +
            Math.max(0, ext - EXT_P11G_SLIDE_UP_START) * 55 * p11gSlideP
          : 0;
        const parFlowBrightness = parFlowActive
          ? Math.min(1, easeOutCubic(clamp01((ext - EXT_P11D_RECLOSE_END) / 0.22)) * (0.85 + 0.15 * p11gSlideP))
          : 0;
        // Bulb starts at half brightness (0.5) after switch closes, then rises strongly to full (1.0) as slider P moves up 2mm
        const parBulbBase = parFlowActive
          ? 0.5 * easeOutCubic(clamp01((ext - EXT_P11D_RECLOSE_END) / 0.3))
          : 0;
        const parBulbIntensity = Math.min(1, parBulbBase + 0.5 * p11gSlideP);
        // Needles deflect to middle (progress = 1.0 -> -90°), then rightward to 2/3 of total dial scale (progress = 4/3 -> -77.97°)
        const parDeflectBase = parFlowActive
          ? easeOutCubic(
              clamp01((ext - EXT_P11D_RECLOSE_END) / (EXT_P11D_DEFLECT_END - EXT_P11D_RECLOSE_END)),
            )
          : 0;
        const parDeflectP = parDeflectBase + (1 / 3) * p11gSlideP;

        const drawH = targetDrawW * (NEW_AMM_CIRCUIT_H / NEW_AMM_CIRCUIT_W);
        const sf = targetDrawW / NEW_AMM_CIRCUIT_W;
        const diagLeft = targetDiagCenterX - targetDrawW / 2;
        const diagTop = targetDiagCenterY - drawH / 2;

        if (ext < EXT_P11D_SLIDE_START) {
          drawLiveAmmeterCircuitDiagram(
            ctx,
            assets.ammeterCircuitDiagram,
            targetDiagCenterX,
            targetDiagCenterY,
            targetDrawW,
            part2Config.backingMode,
            p11NewAlpha,
            sliderY,
            switchAngleRad,
            bulbIntensity,
            meterDeflectP,
            flowPhase,
            flowActive,
            flowBrightness,
            timeSec,
          );
        } else {
          drawParallelAmmTransitionDiagram(
            ctx,
            assets.ammeterCircuitDiagram,
            assets.parallelAmmCircuitDiagram,
            targetDiagCenterX,
            targetDiagCenterY,
            targetDrawW,
            part2Config.backingMode,
            p11NewAlpha,
            sliderY,
            (-35.7 * Math.PI) / 180,
            timeSec,
            p11dSlideP,
            p11dWiresAlpha,
            parSwitchAngleRad,
            parBulbIntensity,
            parDeflectP,
            parFlowPhase,
            parFlowActive,
            parFlowBrightness,
            parSliderY,
          );
        }

        // Bright-yellow upward-pointing hand cue (0.9x size, same style as 1:10s) moving straight up with vertical rheostat slider P
        const p11gHandEnterStart = EXT_P11G_SLIDE_UP_START - 0.28;
        const p11gHandFadeStart = EXT_P11G_SLIDE_UP_END + 0.22;
        const p11gHandFadeDur = 0.35;
        let p11gHandAlpha = 0;
        let p11gHandOffsetY = 0;
        if (ext >= p11gHandEnterStart && ext <= p11gHandFadeStart + p11gHandFadeDur) {
          if (ext < EXT_P11G_SLIDE_UP_START) {
            const enterP = easeOutCubic(clamp01((ext - p11gHandEnterStart) / 0.28));
            p11gHandAlpha = enterP;
            p11gHandOffsetY = (1 - enterP) * 18;
          } else if (ext <= p11gHandFadeStart) {
            p11gHandAlpha = 1;
            p11gHandOffsetY = 0;
          } else {
            const exitP = easeInOutCubic(
              clamp01((ext - p11gHandFadeStart) / p11gHandFadeDur),
            );
            p11gHandAlpha = 1 - exitP;
            p11gHandOffsetY = exitP * 14;
          }
        }
        if (p11gHandAlpha > 0.005) {
          const tipX = diagLeft + 387.5 * sf;
          const tipY = diagTop + (parSliderY + 17) * sf + 4 + p11gHandOffsetY;
          drawBrightYellowPointerHand(
            ctx,
            assets.pointerHand,
            tipX,
            tipY,
            165 * 0.9,
            p11gHandAlpha,
          );
        }

        // Orange/yellow "IL" (L uppercase subscript) pops above lower circuit ammeter and follows it down smoothly;
        // once Phase 12 Step 3 begins (EXT_P12_SUB_I_START), it lifts off and flies down to replace "I" in the bottom formula
        if (ext >= EXT_P11_I_IN_START) {
          const ammCx = diagLeft + (NEW_AMM_CIRCUIT_METER_SRC.x + NEW_AMM_CIRCUIT_METER_SRC.w / 2) * sf;
          const ammTopY = diagTop + (NEW_AMM_CIRCUIT_METER_SRC.y + NEW_PAR_BOT_AMM_SHIFT_Y * p11dSlideP) * sf;

          ctx.save();
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${P11_LABEL_FONT_SIZE}px ${COMIC_FONT_FAMILY}`;
          const iMetrics = ctx.measureText('I');
          const iDescent =
            iMetrics.actualBoundingBoxDescent && iMetrics.actualBoundingBoxDescent > 0
              ? iMetrics.actualBoundingBoxDescent
              : P11_LABEL_FONT_SIZE * 0.36;
          const subSize = P11_LABEL_FONT_SIZE * 0.62;
          ctx.font = `700 ${Math.round(subSize)}px ${COMIC_FONT_FAMILY}`;
          const lMetrics = ctx.measureText('L');
          const lDescent =
            lMetrics.actualBoundingBoxDescent && lMetrics.actualBoundingBoxDescent > 0
              ? lMetrics.actualBoundingBoxDescent
              : subSize * 0.36;
          ctx.restore();
          const ilBottomDescent = Math.max(iDescent, P11_LABEL_FONT_SIZE * 0.22 + lDescent);
          const ammLabelCy = ammTopY - ilBottomDescent - 8 - 14; // up 1mm (-14px)

          p11ILStartCx = ammCx;
          p11ILStartCy = ammLabelCy;
          p11ILReady = true;

          if (ext < EXT_P12_SUB_I_START) {
            const iP = clamp01((ext - EXT_P11_I_IN_START) / (EXT_P11_I_IN_END - EXT_P11_I_IN_START));
            const iScale = Math.max(0.01, easeOutBack(iP));
            const iAlpha = clamp01(iP * 1.8);

            ctx.save();
            ctx.globalAlpha = iAlpha;
            ctx.translate(ammCx, ammLabelCy);
            ctx.scale(iScale, iScale);
            drawOrangeSubscript(ctx, 'I', 'L', 0, 0, P11_LABEL_FONT_SIZE);
            ctx.restore();
          }
        }
      }
    }

    const p10TrayEnterP = easeOutCubic(clamp01((replayT - replayMoveEnd) / 0.95));
    const p10TrayOffsetX = (1 - p10TrayEnterP) * (CANVAS_WIDTH - TRAY.left + 24);
    let p10TrayCenterX = TRAY.left + (TRAY.right - TRAY.left) / 2;

    // Conveyor upward scroll geometry: at 1:24 (84.0s), voltmeter exits top while ammeter (0.8x circuit size) & fixed resistor rise into the upper part of the tray
    const p10AmmW = AMMETER_SRC.w * targetScaleFactor * TRAY_ITEM_SCALE;
    const p10AmmH = AMMETER_SRC.h * targetScaleFactor * TRAY_ITEM_SCALE;
    const p10ResW = 216 * TRAY_ITEM_SCALE; // matches 36s tray resistor exact size (172.8px)
    const p10ResH = isImageReady(assets.resistor)
      ? p10ResW * (assets.resistor.naturalHeight / assets.resistor.naturalWidth)
      : 45;

    const p10TrayInnerY = TRAY.top + 8;
    const p10AmmSlotY = p10TrayInnerY + 38 + p10AmmH / 2; // exact same upper top slot as earlier tray ammeter
    const p10ResSlotY = p10AmmSlotY + p10AmmH / 2 + 86 + p10ResH / 2; // sits cleanly beneath ammeter in the upper half of the tray

    const p10TotalScrollDist = 665;
    const p10ScrollP =
      ext >= EXT_P10_SCROLL_START
        ? easeInOutCubic(
            clamp01((ext - EXT_P10_SCROLL_START) / (EXT_P10_SCROLL_END - EXT_P10_SCROLL_START)),
          )
        : 0;
    const p10ScrollShift = p10TotalScrollDist * p10ScrollP;
    const p10IncomingOffset = p10TotalScrollDist - p10ScrollShift;

    ctx.save();
    ctx.translate(p10TrayOffsetX, 0);
    const p10Tray = drawSimpleTrayFill(ctx);
    p10TrayCenterX = p10Tray.centerX;
    ctx.restore();

    // Clipped interior of tool tray: voltmeter sliding up out + ammeter (0.8x) & fixed resistor rising together into upper slots
    if (p10VoltLanded) {
      ctx.save();
      try {
        ctx.translate(p10TrayOffsetX, 0);
        roundRectPath(
          ctx,
          TRAY.left + 2,
          TRAY.top + 2,
          TRAY.right - TRAY.left - 4,
          TRAY.bottom - TRAY.top - 4,
          TRAY.radius - 2,
        );
        ctx.clip();

        // Voltmeter slides upward out of the tray until it clears the top border
        const p10VoltCurY = p10TrayUpperMidY - p10ScrollShift;
        if (isImageReady(assets.voltmeter) && p10VoltCurY + p10TrayVoltH / 2 > TRAY.top - 24) {
          drawMeterSprite(
            ctx,
            assets.voltmeter,
            p10TrayCenterX,
            p10VoltCurY,
            p10TrayVoltW,
            p10TrayVoltH,
            'V',
          );
        }

        // Ammeter (0.8x circuit diagram ammeter size) slides up from bottom into top slot; leaves slot at 2:02s+ (Phase 11d)
        if (ext >= EXT_P10_SCROLL_START && ext < EXT_P11D_AMM_FLY_START && isImageReady(assets.ammeter)) {
          const curAmmY = p10AmmSlotY + p10IncomingOffset;
          if (curAmmY - p10AmmH / 2 < TRAY.bottom + 24) {
            drawMeterSprite(
              ctx,
              assets.ammeter,
              p10TrayCenterX,
              curAmmY,
              p10AmmW,
              p10AmmH,
              'A',
            );
          }
        }

        // Fixed resistor (same image & size as 36s tray) slides up beneath ammeter into upper slot; leaves slot at 2:02s (Phase 11d)
        if (ext >= EXT_P10_SCROLL_START && ext < EXT_P11D_RES_FLY_START && isImageReady(assets.resistor)) {
          const curResY = p10ResSlotY + p10IncomingOffset;
          if (curResY - p10ResH / 2 < TRAY.bottom + 24) {
            ctx.save();
            try {
              ctx.translate(p10TrayCenterX, curResY);
              ctx.shadowColor = 'rgba(12, 16, 28, 0.22)';
              ctx.shadowBlur = 8;
              ctx.shadowOffsetY = 4;
              ctx.drawImage(assets.resistor, -p10ResW / 2, -p10ResH / 2, p10ResW, p10ResH);
            } finally {
              ctx.restore();
            }
          }
        }
      } finally {
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(p10TrayOffsetX, 0);
    drawSimpleTrayBorder(ctx);
    ctx.restore();

    // Yellow rounded "安阻法" label box appears above the tool tray at 1:28 (88.0s), matching the earlier "伏阻法" badge
    if (ext >= EXT_P10_BADGE_START) {
      drawMethodBadge(ctx, ext - EXT_P10_BADGE_START, '安阻法');
    }

    // Persistent 36s-style viewfinder emphasis frames + white expanding ripples on ammeter & fixed resistor;
    // smoothly fade out at 90.00s -> 90.65s (Phase 11 Step 1)
    if (ext >= EXT_P10_EMPHASIS_START && ext < EXT_P11_HL_FADE_END) {
      const p10HlElapsed = ext - EXT_P10_EMPHASIS_START;
      const p11HlAlpha =
        ext >= EXT_P11_HL_FADE_START
          ? 1 -
            easeInOutCubic(
              clamp01((ext - EXT_P11_HL_FADE_START) / (EXT_P11_HL_FADE_END - EXT_P11_HL_FADE_START)),
            )
          : 1;
      if (p11HlAlpha > 0.004) {
        const diagAmmLeft = targetDiagLeft + AMMETER_SRC.x * targetScaleFactor;
        const diagAmmTop = targetDiagTop + AMMETER_SRC.y * targetScaleFactor;
        ctx.save();
        ctx.globalAlpha = p11HlAlpha;
        // 0. Circuit diagram ammeter emphasis box (synced with tool tray emphasis frames)
        drawFocusEmphasis(
          ctx,
          diagAmmLeft - 12,
          diagAmmTop - 12,
          AMMETER_SRC.w * targetScaleFactor + 24,
          AMMETER_SRC.h * targetScaleFactor + 24,
          20,
          p10HlElapsed,
        );
        // 1. Ammeter emphasis box (exact same padding & radius as 36s meter emphasis)
        drawFocusEmphasis(
          ctx,
          p10TrayCenterX - p10AmmW / 2 - 14,
          p10AmmSlotY - p10AmmH / 2 - 12,
          p10AmmW + 28,
          p10AmmH + 24,
          18,
          p10HlElapsed,
        );
        // 2. Fixed resistor emphasis box (exact same padding & radius as 36s resistor emphasis)
        drawFocusEmphasis(
          ctx,
          p10TrayCenterX - p10ResW / 2 - 14,
          p10ResSlotY - p10ResH / 2 - 20,
          p10ResW + 28,
          p10ResH + 40,
          16,
          p10HlElapsed,
        );
        ctx.restore();
      }
    }

    // Phase 11c (104.00s+): tool tray ammeter & fixed resistor emphasis boxes reappear ->
    // R0 (1:47s) & I0 (1:48s) pop in to their left -> converge at vertical midpoint to form U = I0 · R0 ->
    // Phase 11d (2:02s+): emphasis fades out, resistor & ammeter fly sequentially into parallel branch, U = I0 · R0 moves above upper branch
    if (ext >= EXT_P11C_HL_START) {
      const p11cHlElapsed = ext - EXT_P11C_HL_START;
      const p11dHlAlpha =
        ext >= EXT_P11D_START
          ? 1 -
            easeInOutCubic(
              clamp01((ext - EXT_P11D_START) / (EXT_P11D_HL_OUT_END - EXT_P11D_START)),
            )
          : 1;
      // (1) Tool tray ammeter & fixed resistor emphasis frames
      if (p11dHlAlpha > 0.004) {
        ctx.save();
        ctx.globalAlpha = p11dHlAlpha;
        drawFocusEmphasis(
          ctx,
          p10TrayCenterX - p10AmmW / 2 - 14,
          p10AmmSlotY - p10AmmH / 2 - 12,
          p10AmmW + 28,
          p10AmmH + 24,
          18,
          p11cHlElapsed,
        );
        drawFocusEmphasis(
          ctx,
          p10TrayCenterX - p10ResW / 2 - 14,
          p10ResSlotY - p10ResH / 2 - 20,
          p10ResW + 28,
          p10ResH + 40,
          16,
          p11cHlElapsed,
        );
        ctx.restore();
      }

      // Phase 11d sequential fly-ins: (a) fixed resistor flies first, (b) ammeter flies second
      const p11dDrawH = targetDrawW * (NEW_AMM_CIRCUIT_H / NEW_AMM_CIRCUIT_W);
      const p11dSf = targetDrawW / NEW_AMM_CIRCUIT_W;
      const p11dDiagLeft = targetDiagCenterX - targetDrawW / 2;
      const p11dDiagTop = targetDiagCenterY - p11dDrawH / 2;
      const p11dMorphFadeOut =
        ext >= EXT_P11D_MORPH_START
          ? 1 -
            easeInOutCubic(
              clamp01(
                (ext - (EXT_P11D_MORPH_START + (EXT_P11D_MORPH_END - EXT_P11D_MORPH_START) * 0.55)) /
                  ((EXT_P11D_MORPH_END - EXT_P11D_MORPH_START) * 0.45),
              ),
            )
          : 1;

      if (ext >= EXT_P11D_RES_FLY_START && p11dMorphFadeOut > 0.004 && isImageReady(assets.resistor)) {
        const resFlyP = easeInOutCubic(
          clamp01((ext - EXT_P11D_RES_FLY_START) / (EXT_P11D_RES_FLY_END - EXT_P11D_RES_FLY_START)),
        );
        const resTargetCx = p11dDiagLeft + (NEW_PAR_RES_SRC.x + NEW_PAR_RES_SRC.w / 2) * p11dSf;
        const resTargetCy = p11dDiagTop + (NEW_PAR_RES_SRC.y + NEW_PAR_RES_SRC.h / 2) * p11dSf;
        const resTargetW = NEW_PAR_RES_SRC.w * p11dSf;
        const resScale = 1 + (resTargetW / p10ResW - 1) * resFlyP;
        const arcY = -105 * Math.sin(resFlyP * Math.PI);
        const rx = p10TrayCenterX + (resTargetCx - p10TrayCenterX) * resFlyP;
        const ry = p10ResSlotY + (resTargetCy - p10ResSlotY) * resFlyP + arcY;

        ctx.save();
        try {
          ctx.globalAlpha = resFlyP < 1 ? 1 : p11dMorphFadeOut;
          ctx.translate(rx, ry);
          ctx.scale(resScale, resScale);
          ctx.shadowColor = 'rgba(12, 16, 28, 0.24)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 5;
          ctx.drawImage(assets.resistor, -p10ResW / 2, -p10ResH / 2, p10ResW, p10ResH);
        } finally {
          ctx.restore();
        }
      }

      if (ext >= EXT_P11D_AMM_FLY_START && p11dMorphFadeOut > 0.004 && isImageReady(assets.ammeter)) {
        const ammFlyP = easeInOutCubic(
          clamp01((ext - EXT_P11D_AMM_FLY_START) / (EXT_P11D_AMM_FLY_END - EXT_P11D_AMM_FLY_START)),
        );
        const ammTargetCx = p11dDiagLeft + (NEW_PAR_TOP_AMM_SRC.x + NEW_PAR_TOP_AMM_SRC.w / 2) * p11dSf;
        const ammTargetCy = p11dDiagTop + (NEW_PAR_TOP_AMM_SRC.y + NEW_PAR_TOP_AMM_SRC.h / 2) * p11dSf;
        const ammTargetW = NEW_PAR_TOP_AMM_SRC.w * p11dSf;
        const ammScale = 1 + (ammTargetW / p10AmmW - 1) * ammFlyP;
        const arcY = -120 * Math.sin(ammFlyP * Math.PI);
        const ax = p10TrayCenterX + (ammTargetCx - p10TrayCenterX) * ammFlyP;
        const ay = p10AmmSlotY + (ammTargetCy - p10AmmSlotY) * ammFlyP + arcY;

        ctx.save();
        try {
          ctx.globalAlpha = ammFlyP < 1 ? 1 : p11dMorphFadeOut;
          ctx.translate(ax, ay);
          ctx.scale(ammScale, ammScale);
          drawMeterSprite(ctx, assets.ammeter, 0, 0, p10AmmW, p10AmmH, 'A');
        } finally {
          ctx.restore();
        }
      }

      // (2) R0 pops in at 1:47s (left of resistor box), I0 pops in at 1:48s (left of ammeter box) ->
      // (3) animate at their vertical midpoint beside the tool tray to form U = I0 · R0 ->
      // (4) at 2:02s+ (Phase 11d), move U = I0 · R0 smoothly above the parallel resistor & upper ammeter (1mm = 14px clearance)
      if (ext >= EXT_P11C_R0_START) {
        const fs = P11_LABEL_FONT_SIZE;
        ctx.save();
        ctx.font = `700 ${fs}px ${COMIC_FONT_FAMILY}`;
        const uW = ctx.measureText('U').width;
        const ueW = measureSubscriptWidth(ctx, 'U', fs);
        const eqW = ctx.measureText('=').width;
        const dotW = ctx.measureText('·').width;
        const i0W = measureBaseSubWidth(ctx, 'I', '0', fs);
        const r0W = measureR0Width(ctx, fs);
        const subSize = Math.round(fs * 0.62);
        ctx.font = `700 ${subSize}px ${COMIC_FONT_FAMILY}`;
        const sub0Metrics = ctx.measureText('0');
        const sub0Descent =
          sub0Metrics.actualBoundingBoxDescent && sub0Metrics.actualBoundingBoxDescent > 0
            ? sub0Metrics.actualBoundingBoxDescent
            : subSize * 0.36;
        ctx.restore();
        const formulaBottomDescent = fs * 0.22 + sub0Descent;

        const gapUEq = 14;
        const gapEqI = 18;
        const gapDot = 14;
        const totalFormulaW = uW + gapUEq + eqW + gapEqI + i0W + gapDot + dotW + gapDot + r0W;
        const ueExtraW = Math.max(0, ueW - uW);
        // Phase 11g Step 2: U shifts left smoothly as subscript "e" pops in beside it inside the stationary capsule
        const ueInRaw =
          ext >= EXT_P11G_UE_IN_START
            ? clamp01((ext - EXT_P11G_UE_IN_START) / (EXT_P11G_UE_IN_END - EXT_P11G_UE_IN_START))
            : 0;
        const ueShiftP = easeOutCubic(ueInRaw);
        const totalCapsuleFormulaW = totalFormulaW + ueExtraW * ueShiftP;

        // (1) I0 starts 2mm (-28px) higher above its ammeter row; (2) U = I0 · R0 aligns level with I0
        const rightEdgeX = TRAY.left - 8;
        const startColCx = rightEdgeX - Math.max(r0W, i0W) / 2;
        const i0StartY = p10AmmSlotY - 28;
        const restFormulaCy = i0StartY;
        const restStartX = rightEdgeX - totalFormulaW;
        const restFormulaCx = restStartX + totalFormulaW / 2;

        // Target position above parallel-branch fixed resistor + upper ammeter (shifted up an extra 1mm = -14px)
        const upperSpanLeft = p11dDiagLeft + NEW_PAR_RES_SRC.x * p11dSf;
        const upperSpanRight = p11dDiagLeft + (NEW_PAR_TOP_AMM_SRC.x + NEW_PAR_TOP_AMM_SRC.w) * p11dSf;
        const upperContourTopY = p11dDiagTop + NEW_PAR_TOP_AMM_SRC.y * p11dSf;
        const targetFormulaCx = (upperSpanLeft + upperSpanRight) / 2;
        const targetFormulaCy = upperContourTopY - 14 - 14 - formulaBottomDescent;

        const leftMainWireX = p11dDiagLeft + 2.5 * p11dSf;
        const rightMainWireX = p11dDiagLeft + 388.5 * p11dSf;
        const capsuleRx = Math.min(
          totalCapsuleFormulaW / 2 + 48,
          (rightMainWireX - leftMainWireX) / 2 - 26,
        );
        const capsuleRy = fs * 0.68; // balanced capsule (stadium/pill) height around 69px text
        const capsuleYOffset = fs * 0.06;

        const formulaMoveP =
          ext >= EXT_P11D_FORMULA_MOVE_START
            ? easeInOutCubic(
                clamp01(
                  (ext - EXT_P11D_FORMULA_MOVE_START) /
                    (EXT_P11D_FORMULA_MOVE_END - EXT_P11D_FORMULA_MOVE_START),
                ),
              )
            : 0;
        const ovalP =
          ext >= EXT_P11E_OVAL_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11E_OVAL_START) / (EXT_P11E_OVAL_END - EXT_P11E_OVAL_START)),
              )
            : 0;
        const leadP =
          ext >= EXT_P11E_LEAD_START
            ? easeOutCubic(
                clamp01((ext - EXT_P11E_LEAD_START) / (EXT_P11E_LEAD_END - EXT_P11E_LEAD_START)),
              )
            : 0;
        const dotEndP =
          ext >= EXT_P11E_DOT_START
            ? clamp01((ext - EXT_P11E_DOT_START) / (EXT_P11E_DOT_END - EXT_P11E_DOT_START))
            : 0;
        const dropP =
          ext >= EXT_P11F_DROP_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11F_DROP_START) / (EXT_P11F_DROP_END - EXT_P11F_DROP_START)),
              )
            : 0;
        // Phase 12 Step 2: yellow capsule, Ue=, and white lead lines fade out cleanly as I0 · R0 flies down to replace Ue
        const capsuleFadeOut =
          ext >= EXT_P12_SUB_UE_START
            ? 1 -
              easeInOutCubic(
                clamp01(
                  (ext - EXT_P12_SUB_UE_START) / (EXT_P12_CAPSULE_OUT_END - EXT_P12_SUB_UE_START),
                ),
              )
            : 1;

        const formulaDx = (targetFormulaCx - restFormulaCx) * formulaMoveP;
        // Capsule remains stationary at its upper position while only the wire-junction dots slide down the side wires
        const formulaCy = restFormulaCy + (targetFormulaCy - restFormulaCy) * formulaMoveP;
        const capsuleTextCy = formulaCy + 7 * ovalP; // text shifted 0.5mm (7px) downward relative to capsule border
        const formulaCx = restFormulaCx + formulaDx;
        const capsuleCy = formulaCy + capsuleYOffset;

        // Phase 11e & 11f: curved white lead lines from capsule end midpoints + moving terminal dots + golden-yellow capsule backdrop
        if (ovalP > 0.004 && capsuleFadeOut > 0.004) {
          const capsuleScale = (0.86 + 0.14 * easeOutBack(ovalP)) * (0.9 + 0.1 * capsuleFadeOut);
          const curRx = capsuleRx * capsuleScale;
          const curRy = capsuleRy * capsuleScale;

          if (leadP > 0.004) {
            // Attach lead lines directly to the left and right end midpoints of the capsule box
            const leftStartX = formulaCx - curRx;
            const leftStartY = capsuleCy;
            const rightStartX = formulaCx + curRx;
            const rightStartY = capsuleCy;

            // Both start (2:07s) and end (2:10s) wire junctions shifted 3mm (42px canvas) inward along horizontal branch wires,
            // gliding along the exact circuit wire polylines during dropP
            const inwardSrc = 42 / p11dSf;
            const sampleWirePath = (
              pts: ReadonlyArray<readonly [number, number]>,
              t: number,
            ): readonly [number, number] => {
              let total = 0;
              const lens: number[] = [];
              for (let i = 0; i < pts.length - 1; i++) {
                const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
                lens.push(l);
                total += l;
              }
              let rem = clamp01(t) * total;
              for (let i = 0; i < lens.length; i++) {
                if (rem <= lens[i] || i === lens.length - 1) {
                  const f = lens[i] > 1e-6 ? rem / lens[i] : 0;
                  return [
                    pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
                    pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
                  ];
                }
                rem -= lens[i];
              }
              return pts[pts.length - 1];
            };

            const [leftDotSrcX, leftDotSrcY] = sampleWirePath(
              [
                [2.5 + inwardSrc, 367.5],
                [2.5, 367.5],
                [2.5, 515.5],
                [2.5 + inwardSrc, 515.5],
              ],
              dropP,
            );
            const [rightDotSrcX, rightDotSrcY] = sampleWirePath(
              [
                [388.5 - inwardSrc, 367.5],
                [388.5, 367.5],
                [388.5, 553.5],
                [388.5 - inwardSrc, 553.5],
              ],
              dropP,
            );
            const leftEndX = p11dDiagLeft + leftDotSrcX * p11dSf;
            const leftEndY = p11dDiagTop + leftDotSrcY * p11dSf;
            const rightEndX = p11dDiagLeft + rightDotSrcX * p11dSf;
            const rightEndY = p11dDiagTop + rightDotSrcY * p11dSf;

            // Orthogonal rounded-corner white lead lines with vertical segments coinciding directly with circuit side wires
            const leftChanX = leftMainWireX;
            const rightChanX = rightMainWireX;
            const traceRoundedPolylineProgressive = (
              pts: ReadonlyArray<RoundedWirePt>,
              prog: number,
            ) => {
              const pClamped = clamp01(prog);
              if (pClamped <= 0.001 || pts.length < 2) return;
              const sampled: { x: number; y: number }[] = [{ x: pts[0].x, y: pts[0].y }];
              for (let i = 1; i < pts.length - 1; i++) {
                const p0 = pts[i - 1];
                const p1 = pts[i];
                const p2 = pts[i + 1];
                const len1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
                const len2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                const r = Math.min(p1.r ?? 0, len1 * 0.45, len2 * 0.45);
                if (r <= 0.5) {
                  sampled.push({ x: p1.x, y: p1.y });
                  continue;
                }
                const ax = p1.x - ((p1.x - p0.x) / len1) * r;
                const ay = p1.y - ((p1.y - p0.y) / len1) * r;
                const bx = p1.x + ((p2.x - p1.x) / len2) * r;
                const by = p1.y + ((p2.y - p1.y) / len2) * r;
                sampled.push({ x: ax, y: ay });
                const steps = 8;
                for (let s = 1; s <= steps; s++) {
                  const t = s / steps;
                  const inv = 1 - t;
                  sampled.push({
                    x: inv * inv * ax + 2 * inv * t * p1.x + t * t * bx,
                    y: inv * inv * ay + 2 * inv * t * p1.y + t * t * by,
                  });
                }
              }
              sampled.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });

              let total = 0;
              const segLens: number[] = [];
              for (let i = 0; i < sampled.length - 1; i++) {
                const l = Math.hypot(sampled[i + 1].x - sampled[i].x, sampled[i + 1].y - sampled[i].y);
                segLens.push(l);
                total += l;
              }
              if (total <= 0.1) return;
              let rem = total * pClamped;
              ctx.beginPath();
              ctx.moveTo(sampled[0].x, sampled[0].y);
              for (let i = 0; i < segLens.length; i++) {
                const l = segLens[i];
                if (rem >= l || i === segLens.length - 1) {
                  const frac = l > 1e-6 && rem < l ? rem / l : 1;
                  ctx.lineTo(
                    sampled[i].x + (sampled[i + 1].x - sampled[i].x) * frac,
                    sampled[i].y + (sampled[i + 1].y - sampled[i].y) * frac,
                  );
                  if (rem < l) break;
                  rem -= l;
                } else {
                  const frac = l > 1e-6 ? rem / l : 0;
                  ctx.lineTo(
                    sampled[i].x + (sampled[i + 1].x - sampled[i].x) * frac,
                    sampled[i].y + (sampled[i + 1].y - sampled[i].y) * frac,
                  );
                  break;
                }
              }
              ctx.stroke();
            };

            const leftLeadPts: RoundedWirePt[] = [
              { x: leftStartX, y: leftStartY },
              { x: leftChanX, y: leftStartY, r: 14 },
              { x: leftChanX, y: leftEndY, r: 14 },
              { x: leftEndX, y: leftEndY },
            ];
            const rightLeadPts: RoundedWirePt[] = [
              { x: rightStartX, y: rightStartY },
              { x: rightChanX, y: rightStartY, r: 14 },
              { x: rightChanX, y: rightEndY, r: 14 },
              { x: rightEndX, y: rightEndY },
            ];

            ctx.save();
            ctx.globalAlpha = capsuleFadeOut;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#FFFF00';
            ctx.lineWidth = 7.3;
            ctx.shadowColor = 'rgba(255, 255, 0, 0.28)';
            ctx.shadowBlur = 6;
            ctx.shadowOffsetY = 1.5;

            traceRoundedPolylineProgressive(leftLeadPts, leadP);
            traceRoundedPolylineProgressive(rightLeadPts, leadP);

            if (dotEndP > 0.004) {
              const dotR = 9.0 * Math.max(0.01, easeOutBack(dotEndP));
              ctx.fillStyle = '#FFFF00';
              ctx.beginPath();
              ctx.arc(leftEndX, leftEndY, dotR, 0, Math.PI * 2);
              ctx.fill();

              ctx.beginPath();
              ctx.arc(rightEndX, rightEndY, dotR, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          // Transparent capsule (stadium/pill) text box with bright yellow (#FFFF00) border (+0.5pt)
          ctx.save();
          ctx.globalAlpha = ovalP * capsuleFadeOut;
          ctx.shadowColor = 'rgba(255, 255, 0, 0.28)';
          ctx.shadowBlur = 8;
          ctx.strokeStyle = '#FFFF00';
          ctx.lineWidth = 6.7;
          const straightHalfW = Math.max(0, curRx - curRy);
          ctx.beginPath();
          ctx.arc(formulaCx + straightHalfW, capsuleCy, curRy, -Math.PI / 2, Math.PI / 2);
          ctx.arc(formulaCx - straightHalfW, capsuleCy, curRy, Math.PI / 2, (Math.PI * 3) / 2);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        // Keep entire U/Ue = I0 · R0 centered inside the capsule as subscript "e" pops in
        const startX = restStartX + formulaDx + (ueExtraW * ueShiftP) * -0.5;
        const uCx = startX + uW / 2;
        const eqCx = startX + uW + ueExtraW * ueShiftP + gapUEq + eqW / 2;
        const iTargetCx = startX + uW + ueExtraW * ueShiftP + gapUEq + eqW + gapEqI + i0W / 2;
        const dotCx = iTargetCx + i0W / 2 + gapDot + dotW / 2;
        const r0TargetCx = dotCx + dotW / 2 + gapDot + r0W / 2;

        const r0P = clamp01((ext - EXT_P11C_R0_START) / (EXT_P11C_R0_END - EXT_P11C_R0_START));
        const r0Scale = ext < EXT_P11C_MOVE_START ? Math.max(0.01, easeOutBack(r0P)) : 1;
        const r0Alpha = clamp01(r0P * 1.8);

        const moveP =
          ext >= EXT_P11C_MOVE_START
            ? easeInOutCubic(
                clamp01((ext - EXT_P11C_MOVE_START) / (EXT_P11C_MOVE_END - EXT_P11C_MOVE_START)),
              )
            : 0;

        const r0CurX =
          formulaMoveP > 0 ? r0TargetCx : startColCx + (r0TargetCx - startColCx) * moveP;
        const r0CurY =
          formulaMoveP > 0 ? capsuleTextCy : p10ResSlotY + (restFormulaCy - p10ResSlotY) * moveP;

        const savedFormulaColor = activeFormulaColor;
        const savedShadowAlpha = activeFormulaShadowAlpha;
        if (ovalP > 0.004) {
          const baseRgb =
            part2Config.letterColorMode === 'white'
              ? [255, 255, 255]
              : part2Config.letterColorMode === 'bright-yellow'
                ? [255, 255, 0]
                : [255, 212, 0];
          const brightYellowRgb = [255, 255, 0]; // legible #FFFF00 text inside transparent capsule
          const cr = Math.round(baseRgb[0] + (brightYellowRgb[0] - baseRgb[0]) * ovalP);
          const cg = Math.round(baseRgb[1] + (brightYellowRgb[1] - baseRgb[1]) * ovalP);
          const cb = Math.round(baseRgb[2] + (brightYellowRgb[2] - baseRgb[2]) * ovalP);
          activeFormulaColor = `rgb(${cr}, ${cg}, ${cb})`;
          activeFormulaShadowAlpha = savedShadowAlpha;
        }

        try {
          // I0 · R0 stays in capsule until EXT_P12_SUB_UE_START, then seamlessly hands off to Phase 12 flight
          if (ext < EXT_P12_SUB_UE_START) {
            // Draw R0 (0 as subscript)
            ctx.save();
            ctx.globalAlpha = r0Alpha;
            ctx.translate(r0CurX, r0CurY);
            ctx.scale(r0Scale, r0Scale);
            drawOrangeR0(ctx, 0, 0, fs);
            ctx.restore();

            // Draw I0 (0 as subscript, pops in at 1:48s)
            if (ext >= EXT_P11C_I_START) {
              const iP = clamp01((ext - EXT_P11C_I_START) / (EXT_P11C_I_END - EXT_P11C_I_START));
              const iScale = ext < EXT_P11C_MOVE_START ? Math.max(0.01, easeOutBack(iP)) : 1;
              const iAlpha = clamp01(iP * 1.8);
              const iCurX =
                formulaMoveP > 0 ? iTargetCx : startColCx + (iTargetCx - startColCx) * moveP;
              const iCurY =
                formulaMoveP > 0 ? capsuleTextCy : i0StartY + (restFormulaCy - i0StartY) * moveP;

              ctx.save();
              ctx.globalAlpha = iAlpha;
              ctx.translate(iCurX, iCurY);
              ctx.scale(iScale, iScale);
              drawOrangeSubscript(ctx, 'I', '0', 0, 0, fs);
              ctx.restore();
            }

            // Draw "·" between I0 and R0
            if (ext >= EXT_P11C_DOT_START) {
              const dotP = clamp01(
                (ext - EXT_P11C_DOT_START) / (EXT_P11C_DOT_END - EXT_P11C_DOT_START),
              );
              const dotScale = Math.max(0.01, easeOutBack(dotP));
              ctx.save();
              ctx.globalAlpha = clamp01(dotP * 1.8);
              ctx.translate(dotCx, capsuleTextCy);
              ctx.scale(dotScale, dotScale);
              drawOrangeText(ctx, '·', 0, 0, fs * 1.05, 'center');
              ctx.restore();
            }
          }

          // Draw "U =" (turning into "Ue =" in Phase 11g) to the left of I0 · R0 (fades out cleanly with capsule)
          if (ext >= EXT_P11C_UEQ_START && capsuleFadeOut > 0.004) {
            const ueqP = clamp01(
              (ext - EXT_P11C_UEQ_START) / (EXT_P11C_UEQ_END - EXT_P11C_UEQ_START),
            );
            const ueqScale = Math.max(0.01, easeOutBack(ueqP)) * (0.9 + 0.1 * capsuleFadeOut);
            const ueqSlide = (1 - easeOutCubic(ueqP)) * -20;
            const ueqAlpha = clamp01(ueqP * 1.7) * capsuleFadeOut;

            // Repeating scale-up/scale-down pulse on Ue (U + subscript e together) from pop-in settle until 2:19s
            let uePulseScale = 1;
            if (ext >= EXT_P11G_UE_IN_END && ext <= EXT_P11G_UE_PULSE_END) {
              const pulseElapsed = ext - EXT_P11G_UE_IN_END;
              const pulseDur = EXT_P11G_UE_PULSE_END - EXT_P11G_UE_IN_END;
              const fadeWindow = Math.min(0.4, pulseDur * 0.15);
              const env =
                pulseElapsed > pulseDur - fadeWindow
                  ? clamp01((pulseDur - pulseElapsed) / fadeWindow)
                  : 1;
              uePulseScale = 1 + 0.22 * (0.5 - 0.5 * Math.cos(pulseElapsed * Math.PI * 3.0)) * env;
            }
            const ueGroupScale = ueqScale * uePulseScale;
            const ueGroupCx = uCx + (uW + ueExtraW * ueShiftP) * 0.5 - uW * 0.5;
            const eBaseCx = uCx + uW / 2;

            ctx.save();
            ctx.globalAlpha = ueqAlpha;
            ctx.translate(ueGroupCx + ueqSlide, capsuleTextCy);
            ctx.scale(ueGroupScale, ueGroupScale);
            ctx.translate(-(ueGroupCx + ueqSlide), -capsuleTextCy);

            ctx.save();
            ctx.translate(uCx + ueqSlide, capsuleTextCy);
            drawOrangeText(ctx, 'U', 0, 0, fs, 'center');
            ctx.restore();

            if (ueInRaw > 0.004) {
              const subESize = fs * 0.64;
              ctx.save();
              ctx.font = `700 ${Math.round(subESize)}px ${COMIC_FONT_FAMILY}`;
              const ew = ctx.measureText('e').width;
              ctx.restore();
              const eScale = Math.max(0.01, easeOutBack(ueInRaw)) * (0.9 + 0.1 * capsuleFadeOut);
              const eAlpha = clamp01(ueInRaw * 1.8) * capsuleFadeOut;
              const eCx = eBaseCx + ew * 0.42 + ueqSlide;
              ctx.save();
              ctx.globalAlpha = eAlpha;
              ctx.translate(eCx, capsuleTextCy + fs * 0.2);
              ctx.scale(eScale / Math.max(0.01, ueqScale), eScale / Math.max(0.01, ueqScale));
              drawOrangeText(ctx, 'e', 0, 0, subESize, 'center');
              ctx.restore();
            }
            ctx.restore();

            ctx.save();
            ctx.globalAlpha = ueqAlpha;
            ctx.translate(eqCx + ueqSlide, capsuleTextCy);
            ctx.scale(ueqScale, ueqScale);
            drawOrangeText(ctx, '=', 0, 0, fs, 'center');
            ctx.restore();
          }
        } finally {
          activeFormulaColor = savedFormulaColor;
          activeFormulaShadowAlpha = savedShadowAlpha;
        }

        // Phase 12 (131.80s+):
        // (1) White Pe = Ue · I (+3 font sizes) pops in at center of bottom blank space
        // (2) I0 · R0 flies smoothly from capsule to replace Ue (capsule vanishes)
        // (3) IL flies smoothly from above lower ammeter to replace I
        // (4) Whole bottom formula Pe = I0 · R0 · IL performs scale-up/down emphasis pulse (no rounded box)
        if (ext >= EXT_P12_FORMULA_IN_START) {
          const p12Fs = P12_FORMULA_FONT_SIZE;
          const p12FormulaCx = CANVAS_WIDTH / 2;
          const p12FormulaY = 1635; // moved upward 5mm (-70px) from 1705

          ctx.save();
          ctx.font = `700 ${p12Fs}px ${COMIC_FONT_FAMILY}`;
          const p12PeW = measureSubscriptWidth(ctx, 'P', p12Fs);
          const p12EqW = ctx.measureText('=').width;
          const p12UeW = measureSubscriptWidth(ctx, 'U', p12Fs);
          const p12DotW = ctx.measureText('·').width;
          const p12IW = ctx.measureText('I').width;
          const p12I0W = measureBaseSubWidth(ctx, 'I', '0', p12Fs);
          const p12R0W = measureR0Width(ctx, p12Fs);
          const p12ILW = measureBaseSubWidth(ctx, 'I', 'L', p12Fs);
          ctx.restore();

          const p12GapPEq = 18;
          const p12GapEqRhs = 22;
          const p12GapDot = 16;
          const p12I0R0W = p12I0W + p12GapDot + p12DotW + p12GapDot + p12R0W;

          const p12InRaw = clamp01(
            (ext - EXT_P12_FORMULA_IN_START) / (EXT_P12_FORMULA_IN_END - EXT_P12_FORMULA_IN_START),
          );
          const p12InScale = Math.max(0.01, easeOutBack(p12InRaw));
          const p12InAlpha = clamp01(p12InRaw * 1.8);

          const flyUeP =
            ext >= EXT_P12_SUB_UE_START
              ? easeInOutCubic(
                  clamp01(
                    (ext - EXT_P12_SUB_UE_START) / (EXT_P12_SUB_UE_END - EXT_P12_SUB_UE_START),
                  ),
                )
              : 0;
          const morphUeP =
            ext >= EXT_P12_SUB_UE_START
              ? easeInOutCubic(
                  clamp01(
                    (ext - (EXT_P12_SUB_UE_START + 0.2)) /
                      (EXT_P12_SUB_UE_END - EXT_P12_SUB_UE_START - 0.25),
                  ),
                )
              : 0;
          const ueFadeOut =
            ext >= EXT_P12_SUB_UE_START
              ? 1 - easeInOutCubic(clamp01((ext - (EXT_P12_SUB_UE_START + 0.5)) / 0.45))
              : 1;

          const flyILP =
            ext >= EXT_P12_SUB_I_START
              ? easeInOutCubic(
                  clamp01((ext - EXT_P12_SUB_I_START) / (EXT_P12_SUB_I_END - EXT_P12_SUB_I_START)),
                )
              : 0;
          const morphILP =
            ext >= EXT_P12_SUB_I_START
              ? easeInOutCubic(
                  clamp01(
                    (ext - (EXT_P12_SUB_I_START + 0.2)) /
                      (EXT_P12_SUB_I_END - EXT_P12_SUB_I_START - 0.25),
                  ),
                )
              : 0;
          const iFadeOut =
            ext >= EXT_P12_SUB_I_START
              ? 1 - easeInOutCubic(clamp01((ext - (EXT_P12_SUB_I_START + 0.48)) / 0.42))
              : 1;

          const curSlot1W = p12UeW + (p12I0R0W - p12UeW) * morphUeP;
          const curSlot2W = p12IW + (p12ILW - p12IW) * morphILP;
          const p12TotalW =
            p12PeW +
            p12GapPEq +
            p12EqW +
            p12GapEqRhs +
            curSlot1W +
            p12GapDot +
            p12DotW +
            p12GapDot +
            curSlot2W;
          const p12LeftX = p12FormulaCx - p12TotalW / 2;

          const p12PeCx = p12LeftX + p12PeW / 2;
          const p12EqCx = p12LeftX + p12PeW + p12GapPEq + p12EqW / 2;
          const p12Slot1Cx = p12LeftX + p12PeW + p12GapPEq + p12EqW + p12GapEqRhs + curSlot1W / 2;
          const p12MidDotCx =
            p12LeftX +
            p12PeW +
            p12GapPEq +
            p12EqW +
            p12GapEqRhs +
            curSlot1W +
            p12GapDot +
            p12DotW / 2;
          const p12Slot2Cx =
            p12LeftX +
            p12PeW +
            p12GapPEq +
            p12EqW +
            p12GapEqRhs +
            curSlot1W +
            p12GapDot +
            p12DotW +
            p12GapDot +
            curSlot2W / 2;

          // Step 4: Whole-formula scale-up / scale-down emphasis pulse TWICE (pure scale, no rounded box)
          const p12EmphElapsed = ext - EXT_P12_EMPHASIS_START;
          let p12EmphScale = 1;
          if (p12EmphElapsed > 0 && p12EmphElapsed < EXT_P12_EMPHASIS_DUR) {
            const singleDur = 0.72;
            const gapDur = 0.21;
            const localT =
              p12EmphElapsed < singleDur
                ? p12EmphElapsed
                : p12EmphElapsed >= singleDur + gapDur
                  ? p12EmphElapsed - (singleDur + gapDur)
                  : -1;
            if (localT >= 0 && localT < singleDur) {
              if (localT < 0.24) {
                p12EmphScale = 1 + 0.2 * easeOutCubic(localT / 0.24);
              } else {
                p12EmphScale =
                  1.2 - 0.2 * easeInOutCubic((localT - 0.24) / (singleDur - 0.24));
              }
            }
          }

          const p12SavedColor = activeFormulaColor;
          const p12SavedShadow = activeFormulaShadowAlpha;
          ctx.save();
          try {
            if (p12EmphScale !== 1) {
              ctx.translate(p12FormulaCx, p12FormulaY);
              ctx.scale(p12EmphScale, p12EmphScale);
              ctx.translate(-p12FormulaCx, -p12FormulaY);
            }

            // Base formula tokens match the circuit diagram letter color mode
            const p12TargetRgb =
              part2Config.letterColorMode === 'white'
                ? [255, 255, 255]
                : part2Config.letterColorMode === 'bright-yellow'
                  ? [255, 255, 0]
                  : [255, 212, 0];
            activeFormulaColor = p12SavedColor;
            activeFormulaShadowAlpha = p12SavedShadow;

            ctx.save();
            ctx.globalAlpha = p12InAlpha;
            ctx.translate(p12FormulaCx, p12FormulaY);
            ctx.scale(p12InScale, p12InScale);
            ctx.translate(-p12FormulaCx, -p12FormulaY);

            drawOrangeSubscriptE(ctx, 'P', p12PeCx, p12FormulaY, p12Fs);
            drawOrangeText(ctx, '=', p12EqCx, p12FormulaY, p12Fs, 'center');
            drawOrangeText(ctx, '·', p12MidDotCx, p12FormulaY, p12Fs * 1.05, 'center');

            if (ueFadeOut > 0.004) {
              ctx.save();
              ctx.globalAlpha = p12InAlpha * ueFadeOut;
              ctx.translate(p12Slot1Cx, p12FormulaY);
              const sc = 0.65 + 0.35 * ueFadeOut;
              ctx.scale(sc, sc);
              drawOrangeSubscriptE(ctx, 'U', 0, 0, p12Fs);
              ctx.restore();
            }

            if (iFadeOut > 0.004) {
              ctx.save();
              ctx.globalAlpha = p12InAlpha * iFadeOut;
              ctx.translate(p12Slot2Cx, p12FormulaY);
              const sc = 0.65 + 0.35 * iFadeOut;
              ctx.scale(sc, sc);
              drawOrangeText(ctx, 'I', 0, 0, p12Fs, 'center');
              ctx.restore();
            }
            ctx.restore();

            // Step 2: Flying / landed I0 · R0 (red inside capsule -> crisp white in bottom formula)
            if (ext >= EXT_P12_SUB_UE_START) {
              const i0R0StartLeft = iTargetCx - i0W / 2;
              const i0R0StartW = i0W + gapDot + dotW + gapDot + r0W;
              const i0R0StartCx = i0R0StartLeft + i0R0StartW / 2;

              const curGrpCx =
                i0R0StartCx + (p12Slot1Cx - i0R0StartCx) * flyUeP + 40 * Math.sin(flyUeP * Math.PI);
              const curGrpCy = capsuleTextCy + (p12FormulaY - capsuleTextCy) * flyUeP;
              const curGrpFs = fs + (p12Fs - fs) * flyUeP;
              const curGrpGapDot = gapDot + (p12GapDot - gapDot) * flyUeP;

              ctx.save();
              ctx.font = `700 ${Math.round(curGrpFs)}px ${COMIC_FONT_FAMILY}`;
              const curI0W = measureBaseSubWidth(ctx, 'I', '0', curGrpFs);
              const curDotW = ctx.measureText('·').width;
              const curR0W = measureR0Width(ctx, curGrpFs);
              ctx.restore();

              const curGrpW = curI0W + curGrpGapDot + curDotW + curGrpGapDot + curR0W;
              const curGrpLeft = curGrpCx - curGrpW / 2;
              const curI0Cx = curGrpLeft + curI0W / 2;
              const curDotCx = curGrpLeft + curI0W + curGrpGapDot + curDotW / 2;
              const curR0Cx = curGrpLeft + curI0W + curGrpGapDot + curDotW + curGrpGapDot + curR0W / 2;

              const colorP = clamp01(flyUeP * 1.45);
              const cr = Math.round(255 + (p12TargetRgb[0] - 255) * colorP);
              const cg = Math.round(255 + (p12TargetRgb[1] - 255) * colorP);
              const cb = Math.round(0 + (p12TargetRgb[2] - 0) * colorP);
              activeFormulaColor = `rgb(${cr}, ${cg}, ${cb})`;
              activeFormulaShadowAlpha = p12SavedShadow;

              drawOrangeSubscript(ctx, 'I', '0', curI0Cx, curGrpCy, curGrpFs);
              drawOrangeText(ctx, '·', curDotCx, curGrpCy, curGrpFs * 1.05, 'center');
              drawOrangeR0(ctx, curR0Cx, curGrpCy, curGrpFs);
            }

            // Step 3: Flying / landed IL (matches circuit letter color seamlessly)
            if (ext >= EXT_P12_SUB_I_START && p11ILReady) {
              const curILX =
                p11ILStartCx + (p12Slot2Cx - p11ILStartCx) * flyILP + 46 * Math.sin(flyILP * Math.PI);
              const curILY = p11ILStartCy + (p12FormulaY - p11ILStartCy) * flyILP;
              const curILFs = P11_LABEL_FONT_SIZE + (p12Fs - P11_LABEL_FONT_SIZE) * flyILP;

              activeFormulaColor = p12SavedColor;
              activeFormulaShadowAlpha = p12SavedShadow;

              drawOrangeSubscript(ctx, 'I', 'L', curILX, curILY, curILFs);
            }
          } finally {
            activeFormulaColor = p12SavedColor;
            activeFormulaShadowAlpha = p12SavedShadow;
            ctx.restore();
          }
        }
      }
    }

    // Flying voltmeter arcing from circuit slot into upper-middle of tool tray while scaling 1.0x -> 0.8x
    if (p10VoltStarted && !p10VoltLanded && isImageReady(assets.voltmeter)) {
      const p = easeInOutCubic(
        clamp01((ext - EXT_P10_VOLT_FLY_START) / (EXT_P10_VOLT_FLY_END - EXT_P10_VOLT_FLY_START)),
      );
      const arcY = -110 * Math.sin(p * Math.PI);
      const x = p10VoltStartCx + (p10TrayCenterX - p10VoltStartCx) * p;
      const y = p10VoltStartCy + (p10TrayUpperMidY - p10VoltStartCy) * p + arcY;
      const sc = 1 + (TRAY_ITEM_SCALE - 1) * p;

      ctx.save();
      try {
        ctx.translate(x, y);
        ctx.scale(sc, sc);
        drawMeterSprite(ctx, assets.voltmeter, 0, 0, p10VoltW, p10VoltH, 'V');
      } finally {
        ctx.restore();
      }
    }

    drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
    return;
  }

  // Keep circuit diagram stationary in its left position throughout the extended sequence
  const liveDiagCenterX = targetDiagCenterX;
  const liveDiagLeft = targetDiagLeft;

  const ammLeft = liveDiagLeft + AMMETER_SRC.x * targetScaleFactor;
  const ammTopBase = targetDiagTop + AMMETER_SRC.y * targetScaleFactor;
  const ammW = AMMETER_SRC.w * targetScaleFactor;
  const ammH = AMMETER_SRC.h * targetScaleFactor;
  const ammStartCx = ammLeft + ammW / 2;
  const ammStartCy = ammTopBase + ammH / 2;

  const voltW = VOLTMETER_SRC.w * targetScaleFactor;
  const voltH = VOLTMETER_SRC.h * targetScaleFactor;

  const resW = 216;
  const resH = isImageReady(assets.resistor)
    ? resW * (assets.resistor.naturalHeight / assets.resistor.naturalWidth)
    : 56;

  // Ammeter presence & wire merge progress (forward -> reverse -> repeat removal in Phase 5)
  const T_WIRE_MERGE_START = 1.25;
  const T_WIRE_MERGE_DUR = 0.65;
  let ammeterGone: boolean;
  let wireMergeP: number;
  if (!inExtended) {
    ammeterGone = oldTime >= T_FLY_START;
    wireMergeP = ammeterGone
      ? easeInOutCubic(clamp01((oldTime - T_WIRE_MERGE_START) / T_WIRE_MERGE_DUR))
      : 0;
  } else if (ext < EXT_AMM_FLY_END) {
    ammeterGone = true;
    wireMergeP =
      ext < EXT_AMM_FLY_START
        ? 1
        : 1 - easeInOutCubic(clamp01((ext - EXT_AMM_FLY_START) / (EXT_AMM_FLY_END - EXT_AMM_FLY_START)));
  } else if (ext >= EXT_R3_WIRE_UNMERGE_START) {
    // Phase 6: restore exact original ammeter wire connections (left dark wire + right red wire) for the fixed resistor
    ammeterGone = true;
    wireMergeP =
      1 -
      easeInOutCubic(
        clamp01(
          (ext - EXT_R3_WIRE_UNMERGE_START) / (EXT_R3_WIRE_UNMERGE_END - EXT_R3_WIRE_UNMERGE_START),
        ),
      );
  } else if (ext >= EXT_R2_AMM_FLY_START) {
    ammeterGone = true;
    wireMergeP = easeInOutCubic(
      clamp01((ext - EXT_R2_WIRE_MERGE_START) / (EXT_R2_WIRE_MERGE_END - EXT_R2_WIRE_MERGE_START)),
    );
  } else {
    ammeterGone = false;
    wireMergeP = 0;
  }

  // Switch, rheostat slider, bulb glow, needles, and current flow (active once reverse finishes)
  const inLiveCircuit = inExtended && ext >= EXT_TRAY_OUT_END - 0.35;
  const inDualVoltMorph =
    inExtended && ext >= EXT_R4_START && ext < EXT_R4_V2_WIRE_END && isImageReady(assets.dualVoltDiagram);
  const inDualVoltFinal =
    inExtended &&
    ext >= EXT_R4_V2_WIRE_END &&
    ext < EXT_R6_START &&
    isImageReady(assets.dualVoltDiagram);
  const inDualLiveCircuit =
    inExtended && ext >= EXT_R6_START && isImageReady(assets.dualVoltDiagram);

  // 2. Draw Circuit Diagram (static/masked -> live animated -> Phase 7 downward morph -> dual-voltmeter PNG -> Phase 9 live dual-voltmeter)
  if (inDualLiveCircuit && isImageReady(assets.dualVoltDiagram)) {
    // Rheostat P: orig (289.5) -> left (266) -> mid (304) -> right (336)
    const r6LeftP = easeInOutCubic(
      clamp01((ext - EXT_R6_SLIDE_LEFT_START) / (EXT_R6_SLIDE_LEFT_END - EXT_R6_SLIDE_LEFT_START)),
    );
    const r6MidP = easeInOutCubic(
      clamp01((ext - EXT_R6_SLIDE_MID_START) / (EXT_R6_SLIDE_MID_END - EXT_R6_SLIDE_MID_START)),
    );
    const r6RightP = easeInOutCubic(
      clamp01((ext - EXT_R6_SLIDE_RIGHT_START) / (EXT_R6_SLIDE_RIGHT_END - EXT_R6_SLIDE_RIGHT_START)),
    );
    let dualSliderX: number;
    if (ext < EXT_R6_SLIDE_MID_START) {
      dualSliderX = DUAL_RHEO_ORIG_X + (DUAL_RHEO_LEFT_X - DUAL_RHEO_ORIG_X) * r6LeftP;
    } else if (ext < EXT_R6_SLIDE_RIGHT_START) {
      dualSliderX = DUAL_RHEO_LEFT_X + (DUAL_RHEO_MID_X - DUAL_RHEO_LEFT_X) * r6MidP;
    } else {
      dualSliderX = DUAL_RHEO_MID_X + (DUAL_RHEO_RIGHT_X - DUAL_RHEO_MID_X) * r6RightP;
    }

    // Switch blade closes smoothly (-35.7 deg -> 0 deg)
    const r6CloseP = easeInOutCubic(
      clamp01((ext - EXT_R6_SWITCH_CLOSE_START) / (EXT_R6_SWITCH_CLOSE_END - EXT_R6_SWITCH_CLOSE_START)),
    );
    const dualSwitchAngleRad = ((-35.7 * Math.PI) / 180) * (1 - r6CloseP);

    // Main-loop-only current flows once switch closes
    const dualFlowActive = ext >= EXT_R6_SWITCH_CLOSE_END;
    const dualFlowPhase = computeDualFlowPhase(ext);
    const dualFlowBrightness = 0.55 + 0.25 * r6MidP + 0.2 * r6RightP;

    // Bulb brightness: dim on initial close (0.12) -> 0.70 at middle -> 1.00 (same as ~29s max) when slider moves right
    const dualInitGlow =
      ext >= EXT_R6_SWITCH_CLOSE_END
        ? 0.12 * clamp01((ext - EXT_R6_SWITCH_CLOSE_END) / 0.25)
        : 0;
    const dualBulbIntensity = Math.min(1, dualInitGlow + 0.58 * r6MidP + 0.3 * r6RightP);

    // Both voltmeter needles: small nudge (0.16) -> 1/3 full scale (0.667) -> straight-up middle (1.0)
    const dualInitDeflect =
      ext >= EXT_R6_SWITCH_CLOSE_END
        ? 0.16 * easeOutCubic(clamp01((ext - EXT_R6_SWITCH_CLOSE_END) / 0.28))
        : 0;
    const dualMeterDeflectP = Math.min(
      1,
      dualInitDeflect + (0.667 - 0.16) * r6MidP + (1.0 - 0.667) * r6RightP,
    );

    drawDualLiveCircuitDiagram(
      ctx,
      assets.dualVoltDiagram,
      liveDiagLeft,
      targetDiagTop,
      targetDrawW,
      part2Config.backingMode,
      dualSliderX,
      dualSwitchAngleRad,
      dualBulbIntensity,
      dualMeterDeflectP,
      dualFlowPhase,
      dualFlowActive,
      dualFlowBrightness,
      timeSec,
    );

    // Bright-yellow upward-pointing hand cue (1.5x bottom formula letter height) with index finger pointing straight up at slider P
    const cursorEnterStart = EXT_R6_SLIDE_RIGHT_START - 0.28;
    const cursorFadeStart = EXT_R6_SLIDE_RIGHT_END + 0.22;
    const cursorFadeDur = 0.35;
    let handAlpha = 0;
    let handOffsetY = 0;
    if (ext >= cursorEnterStart && ext <= cursorFadeStart + cursorFadeDur) {
      if (ext < EXT_R6_SLIDE_RIGHT_START) {
        const enterP = easeOutCubic(clamp01((ext - cursorEnterStart) / 0.28));
        handAlpha = enterP;
        handOffsetY = (1 - enterP) * 18;
      } else if (ext <= cursorFadeStart) {
        handAlpha = 1;
        handOffsetY = 0;
      } else {
        const exitP = easeInOutCubic(clamp01((ext - cursorFadeStart) / cursorFadeDur));
        handAlpha = 1 - exitP;
        handOffsetY = exitP * 14;
      }
    }
    if (handAlpha > 0.005) {
      const tipCanvasX = liveDiagLeft + dualSliderX * targetScaleFactor;
      const tipCanvasY = targetDiagTop + 467 * targetScaleFactor + 2 + handOffsetY;
      drawBrightYellowPointerHand(ctx, assets.pointerHand, tipCanvasX, tipCanvasY, 165 * 0.9, handAlpha);
    }
  } else if (inDualVoltFinal && isImageReady(assets.dualVoltDiagram)) {
    drawDualVoltFinalDiagram(
      ctx,
      assets.dualVoltDiagram,
      liveDiagLeft,
      targetDiagTop,
      targetDrawW,
      part2Config.backingMode,
    );
  } else if (inDualVoltMorph && isImageReady(assets.dualVoltDiagram)) {
    const shiftP = easeInOutCubic(
      clamp01((ext - EXT_R4_START) / (EXT_R4_SHIFT_END - EXT_R4_START)),
    );
    const v2WireP = easeInOutCubic(
      clamp01((ext - EXT_R4_V2_WIRE_START) / (EXT_R4_V2_WIRE_END - EXT_R4_V2_WIRE_START)),
    );
    drawDualVoltMorphDiagram(
      ctx,
      assets.dualVoltDiagram,
      liveDiagLeft,
      targetDiagTop,
      targetDrawW,
      shiftP,
      v2WireP,
    );
  } else if (isImageReady(assets.diagram)) {
    if (!inLiveCircuit) {
      drawCircuitDiagram(
        ctx,
        assets.diagram,
        liveDiagCenterX,
        targetDiagCenterY,
        targetDrawW,
        part2Config.backingMode,
        1,
        ammeterGone,
        wireMergeP,
      );
    } else {
      // Rheostat P: orig (289.5) -> leftmost (268) -> middle (306) -> Phase 5 back to leftmost (268)
      const slideLeftP = easeInOutCubic(
        clamp01((ext - EXT_SLIDE_LEFT_START) / (EXT_SLIDE_LEFT_END - EXT_SLIDE_LEFT_START)),
      );
      const slideMidP = easeInOutCubic(
        clamp01((ext - EXT_SLIDE_MID_START) / (EXT_SLIDE_MID_END - EXT_SLIDE_MID_START)),
      );
      const r2SlideLeftP = easeInOutCubic(
        clamp01((ext - EXT_R2_SLIDER_LEFT_START) / (EXT_R2_SLIDER_LEFT_END - EXT_R2_SLIDER_LEFT_START)),
      );
      let sliderX: number;
      if (ext < EXT_SLIDE_MID_START) {
        sliderX = RHEO_ORIG_X + (RHEO_LEFT_X - RHEO_ORIG_X) * slideLeftP;
      } else if (ext < EXT_R2_SLIDER_LEFT_START) {
        sliderX = RHEO_LEFT_X + (RHEO_MID_X - RHEO_LEFT_X) * slideMidP;
      } else {
        sliderX = RHEO_MID_X + (RHEO_LEFT_X - RHEO_MID_X) * r2SlideLeftP;
      }

      // Switch blade closes (-35.7 deg -> 0 deg), then reopens in Phase 5 (0 deg -> -35.7 deg)
      const closeP = easeInOutCubic(
        clamp01((ext - EXT_SWITCH_CLOSE_START) / (EXT_SWITCH_CLOSE_END - EXT_SWITCH_CLOSE_START)),
      );
      const r2OpenP = easeInOutCubic(
        clamp01((ext - EXT_R2_SWITCH_OPEN_START) / (EXT_R2_SWITCH_OPEN_END - EXT_R2_SWITCH_OPEN_START)),
      );
      const closedFactor = closeP * (1 - r2OpenP);
      const switchAngleRad = ((-35.7 * Math.PI) / 180) * (1 - closedFactor);

      // Current flows once switch closes, then fades out smoothly in Phase 5
      const r2CurrentFade =
        ext >= EXT_R2_START
          ? 1 - easeOutCubic(clamp01((ext - EXT_R2_START) / (EXT_R2_CURRENT_OFF_END - EXT_R2_START)))
          : 1;
      const flowActive = ext >= EXT_SWITCH_CLOSE_END && ext < EXT_R2_CURRENT_OFF_END;
      const flowPhase = computeFlowPhase(Math.min(ext, EXT_R2_CURRENT_OFF_END));
      const flowBrightness = (0.58 + 0.42 * slideMidP) * r2CurrentFade;

      // Bulb brightens gently at max resistance, glows brightly at middle, then dims completely off in Phase 5
      const initGlow = ext >= EXT_SWITCH_CLOSE_END ? 0.14 * clamp01((ext - EXT_SWITCH_CLOSE_END) / 0.25) : 0;
      const r2BulbFade =
        ext >= EXT_R2_START
          ? 1 - easeInOutCubic(clamp01((ext - EXT_R2_START) / (EXT_R2_BULB_OFF_END - EXT_R2_START)))
          : 1;
      const bulbIntensity = Math.min(1, initGlow + 0.86 * slideMidP) * r2BulbFade;

      // Needles deflect slightly on initial close, sweep to middle, then return smoothly left to zero in Phase 5
      const initDeflect = ext >= EXT_SWITCH_CLOSE_END ? 0.16 * easeOutCubic(clamp01((ext - EXT_SWITCH_CLOSE_END) / 0.28)) : 0;
      const r2NeedleReturn = easeInOutCubic(
        clamp01((ext - EXT_R2_NEEDLES_LEFT_START) / (EXT_R2_NEEDLES_LEFT_END - EXT_R2_NEEDLES_LEFT_START)),
      );
      const meterDeflectP = Math.min(1, initDeflect + 0.84 * slideMidP) * (1 - r2NeedleReturn);

      drawLiveCircuitDiagram(
        ctx,
        assets.diagram,
        liveDiagCenterX,
        targetDiagCenterY,
        targetDrawW,
        part2Config.backingMode,
        sliderX,
        switchAngleRad,
        bulbIntensity,
        meterDeflectP,
        flowPhase,
        flowActive,
        flowBrightness,
        timeSec,
        ammeterGone,
        wireMergeP,
      );
    }
  }

  // Tool box item dimensions (0.8x of previous/circuit size)
  const trayAmmW = ammW * TRAY_ITEM_SCALE;
  const trayAmmH = ammH * TRAY_ITEM_SCALE;
  const trayVoltW = voltW * TRAY_ITEM_SCALE;
  const trayVoltH = voltH * TRAY_ITEM_SCALE;
  const trayResW = resW * TRAY_ITEM_SCALE;
  const trayResH = resH * TRAY_ITEM_SCALE;

  // Clean vertical positions inside the scaled box (resistor shifted down ~10mm / +140px)
  const trayInnerY = TRAY.top + 8;
  const ammSlotY = trayInnerY + 38 + trayAmmH / 2;
  const voltSlotY = trayInnerY + 38 + trayVoltH / 2;
  const resSlotY = voltSlotY + trayVoltH / 2 + 204 + trayResH / 2;

  // 3. Tool tray slides in from right after circuit shrinks left and stays in place through the end
  const T_TRAY_SLIDE_DUR = 0.95;
  const trayEnterP = easeOutCubic(
    useTransition ? clamp01((oldTime - PART2_OLD_RESUME_TIME) / T_TRAY_SLIDE_DUR) : 1,
  );
  const trayVisible = true;
  const trayOffsetX = (1 - trayEnterP) * (CANVAS_WIDTH - TRAY.left + 24);

  let trayCenterX = TRAY.left + (TRAY.right - TRAY.left) / 2;
  if (trayVisible) {
    ctx.save();
    ctx.translate(trayOffsetX, 0);
    const tray = drawSimpleTrayFill(ctx);
    trayCenterX = tray.centerX;
    ctx.restore();

    // 4. Inside Clipped Rounded Box
    ctx.save();
    try {
      ctx.translate(trayOffsetX, 0);
      roundRectPath(
        ctx,
        TRAY.left + 2,
        TRAY.top + 2,
        TRAY.right - TRAY.left - 4,
        TRAY.bottom - TRAY.top - 4,
        TRAY.radius - 2,
      );
      ctx.clip();

      const voltStartY = TRAY.bottom + 10;
      const resStartY = TRAY.bottom + 10;

      if (!inExtended) {
        // Forward: Ammeter slides up and disappears
        if (isImageReady(assets.ammeter) && oldTime >= T_FLY_END && oldTime < T_AMM_EXIT_END) {
          let y = ammSlotY;
          if (oldTime >= T_AMM_EXIT_START) {
            const p = easeInCubic(
              clamp01((oldTime - T_AMM_EXIT_START) / (T_AMM_EXIT_END - T_AMM_EXIT_START)),
            );
            const exitDist = ammSlotY + trayAmmH / 2 - TRAY.top + 18;
            y = ammSlotY - exitDist * p;
          }
          drawMeterSprite(ctx, assets.ammeter, trayCenterX, y, trayAmmW, trayAmmH, 'A');
        }

        // Forward: Voltmeter slides up from bottom
        if (isImageReady(assets.voltmeter) && oldTime >= T_VOLT_START) {
          const p = easeOutCubic(clamp01((oldTime - T_VOLT_START) / T_VOLT_DUR));
          const currVoltY = voltStartY - (voltStartY - voltSlotY) * p;
          const alpha = clamp01(p * 3.5);
          ctx.save();
          try {
            ctx.globalAlpha = alpha;
            drawMeterSprite(ctx, assets.voltmeter, trayCenterX, currVoltY, trayVoltW, trayVoltH, 'V');
          } finally {
            ctx.restore();
          }
        }

        // Forward: Fixed resistor slides up from bottom
        if (isImageReady(assets.resistor) && oldTime >= T_RES_START) {
          const p = easeOutCubic(clamp01((oldTime - T_RES_START) / T_RES_DUR));
          const currResY = resStartY - (resStartY - resSlotY) * p;
          const alpha = clamp01(p * 3.5);
          ctx.save();
          try {
            ctx.globalAlpha = alpha;
            ctx.translate(trayCenterX, currResY);
            ctx.shadowColor = 'rgba(12, 16, 28, 0.22)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 4;
            ctx.drawImage(assets.resistor, -trayResW / 2, -trayResH / 2, trayResW, trayResH);
          } finally {
            ctx.restore();
          }
        }
      } else {
        // After 16.6s: Slide voltmeter to middle slot & resistor to bottom slot, keeping BOTH inside the tray
        // Vertical stack from bottom to top: Fixed resistor (bottom) -> Voltmeter (middle) -> Ammeter (top)
        const voltDownSlotY = ammSlotY + trayAmmH / 2 + 86 + trayVoltH / 2;
        const resDownSlotY = voltDownSlotY + trayVoltH / 2 + 120 + trayResH / 2;
        const exitDist = ammSlotY + trayAmmH / 2 - TRAY.top + 18;
        // Phase 5: slide all 3 items upward together until the ammeter cleanly clears the top edge of the tray
        const trayUpP = easeInOutCubic(
          clamp01((ext - EXT_R2_TRAY_UP_START) / (EXT_R2_TRAY_UP_END - EXT_R2_TRAY_UP_START)),
        );
        const trayUpShift = exitDist * trayUpP;

        // Voltmeter slides down to middle slot, shifts upward in Phase 5, then flies into circuit at 49.15s
        if (isImageReady(assets.voltmeter) && ext < EXT_R4_VOLT_FLY_START) {
          const p = easeInOutCubic(
            clamp01((ext - EXT_VOLT_DOWN_START) / (EXT_VOLT_DOWN_END - EXT_VOLT_DOWN_START)),
          );
          const currVoltY = voltSlotY + (voltDownSlotY - voltSlotY) * p - trayUpShift;
          drawMeterSprite(ctx, assets.voltmeter, trayCenterX, currVoltY, trayVoltW, trayVoltH, 'V');
        }

        // Fixed resistor slides down to bottom slot, shifts upward in Phase 5, then leaves tray at 46.0s
        if (isImageReady(assets.resistor) && ext < EXT_R3_RES_FLY_START) {
          const p = easeInOutCubic(
            clamp01((ext - EXT_RES_DOWN_START) / (EXT_RES_DOWN_END - EXT_RES_DOWN_START)),
          );
          const currResY = resSlotY + (resDownSlotY - resSlotY) * p - trayUpShift;
          ctx.save();
          try {
            ctx.translate(trayCenterX, currResY);
            ctx.shadowColor = 'rgba(12, 16, 28, 0.22)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 4;
            ctx.drawImage(assets.resistor, -trayResW / 2, -trayResH / 2, trayResW, trayResH);
          } finally {
            ctx.restore();
          }
        }

        // Ammeter: (a) reverse slides down into top slot before flying into circuit;
        //          (b) Phase 5 sits at top slot after flying back, then slides up & out of the tray
        if (isImageReady(assets.ammeter)) {
          if (ext >= EXT_AMM_IN_START && ext < EXT_AMM_FLY_START) {
            const p = easeOutCubic(
              clamp01((ext - EXT_AMM_IN_START) / (EXT_AMM_IN_END - EXT_AMM_IN_START)),
            );
            const y = ammSlotY - exitDist * (1 - p);
            drawMeterSprite(ctx, assets.ammeter, trayCenterX, y, trayAmmW, trayAmmH, 'A');
          } else if (ext >= EXT_R2_AMM_FLY_END && ext < EXT_R2_TRAY_UP_END) {
            const y = ammSlotY - trayUpShift;
            drawMeterSprite(ctx, assets.ammeter, trayCenterX, y, trayAmmW, trayAmmH, 'A');
          }
        }
      }
    } finally {
      ctx.restore(); // guarantee box clip is ALWAYS popped even if anything throws
    }

    // Subtle outer border drawn on top (slides with tray during entrance/exit)
    ctx.save();
    ctx.translate(trayOffsetX, 0);
    drawSimpleTrayBorder(ctx);
    ctx.restore();
  }

  // Yellow rounded "伏阻法" label box appears at t=15.0s and stays visible through the end of the video
  const T_BADGE_TIME_SEC = 15.0;
  if (timeSec >= T_BADGE_TIME_SEC) {
    drawMethodBadge(ctx, timeSec - T_BADGE_TIME_SEC);
  }

  // High-contrast viewfinder corner brackets + white expanding ripples (fade out smoothly at ext 0..0.5s)
  const T_HIGHLIGHT_START = T_RES_START + T_RES_DUR; // 4.50s (oldTime)
  if (oldTime >= T_HIGHLIGHT_START) {
    const hlAlpha = inExtended ? 1 - easeInOutCubic(clamp01(ext / EXT_RIPPLE_FADE_DUR)) : 1;
    if (hlAlpha > 0.005) {
      const hlElapsed = oldTime - T_HIGHLIGHT_START;
      const diagVoltLeft = targetDiagLeft + VOLTMETER_SRC.x * targetScaleFactor;
      const diagVoltTop = targetDiagTop + VOLTMETER_SRC.y * targetScaleFactor;

      ctx.save();
      ctx.globalAlpha = hlAlpha;
      drawFocusEmphasis(
        ctx,
        diagVoltLeft - 12,
        diagVoltTop - 12,
        voltW + 24,
        voltH + 24,
        20,
        hlElapsed,
      );
      drawFocusEmphasis(
        ctx,
        trayCenterX - trayVoltW / 2 - 14,
        voltSlotY - trayVoltH / 2 - 12,
        trayVoltW + 28,
        trayVoltH + 24,
        18,
        hlElapsed,
      );
      drawFocusEmphasis(
        ctx,
        trayCenterX - trayResW / 2 - 14,
        resSlotY - trayResH / 2 - 20,
        trayResW + 28,
        trayResH + 40,
        16,
        hlElapsed,
      );
      ctx.restore();
    }
  }

  // Phase 5: After the ammeter slides out of the tray, re-emphasize the voltmeter & fixed resistor inside the tray
  if (inExtended && ext >= EXT_R2_TRAY_UP_END) {
    const r2HlElapsed = ext - EXT_R2_TRAY_UP_END;
    const voltDownSlotY = ammSlotY + trayAmmH / 2 + 86 + trayVoltH / 2;
    const resDownSlotY = voltDownSlotY + trayVoltH / 2 + 120 + trayResH / 2;
    const exitDist = ammSlotY + trayAmmH / 2 - TRAY.top + 18;
    const finalTrayVoltY = voltDownSlotY - exitDist;
    const finalTrayResY = resDownSlotY - exitDist;

    const r2VoltHlAlpha =
      ext >= EXT_R4_VOLT_FLY_START
        ? 1 - easeInOutCubic(clamp01((ext - EXT_R4_VOLT_FLY_START) / EXT_R4_VOLT_HL_FADE_DUR))
        : 1;
    if (r2VoltHlAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = r2VoltHlAlpha;
      drawFocusEmphasis(
        ctx,
        trayCenterX - trayVoltW / 2 - 14,
        finalTrayVoltY - trayVoltH / 2 - 12,
        trayVoltW + 28,
        trayVoltH + 24,
        18,
        r2HlElapsed,
      );
      ctx.restore();
    }
    const r2ResHlAlpha =
      ext >= EXT_R3_RES_FLY_START
        ? 1 - easeInOutCubic(clamp01((ext - EXT_R3_RES_FLY_START) / EXT_R3_RES_HL_FADE_DUR))
        : 1;
    if (r2ResHlAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = r2ResHlAlpha;
      drawFocusEmphasis(
        ctx,
        trayCenterX - trayResW / 2 - 14,
        finalTrayResY - trayResH / 2 - 20,
        trayResW + 28,
        trayResH + 40,
        16,
        r2HlElapsed,
      );
      ctx.restore();
    }
  }

  // 5. Flying Ammeter (forward: circuit -> tray; reverse: tray -> circuit; Phase 5 repeat: circuit -> tray)
  if (!inExtended && isImageReady(assets.ammeter) && oldTime >= T_FLY_START && oldTime < T_FLY_END) {
    const p = easeInOutCubic(clamp01((oldTime - T_FLY_START) / (T_FLY_END - T_FLY_START)));
    const arcY = -110 * Math.sin(p * Math.PI);
    const x = ammStartCx + (trayCenterX - ammStartCx) * p;
    const y = ammStartCy + (ammSlotY - ammStartCy) * p + arcY;
    const sc = 1 + (TRAY_ITEM_SCALE - 1) * p;

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawMeterSprite(ctx, assets.ammeter, 0, 0, ammW, ammH, 'A');
    } finally {
      ctx.restore();
    }
  } else if (
    inExtended &&
    isImageReady(assets.ammeter) &&
    ext >= EXT_AMM_FLY_START &&
    ext < EXT_AMM_FLY_END
  ) {
    const p = easeInOutCubic(
      clamp01((ext - EXT_AMM_FLY_START) / (EXT_AMM_FLY_END - EXT_AMM_FLY_START)),
    );
    const arcY = -110 * Math.sin(p * Math.PI);
    const x = trayCenterX + (ammStartCx - trayCenterX) * p;
    const y = ammSlotY + (ammStartCy - ammSlotY) * p + arcY;
    const sc = TRAY_ITEM_SCALE + (1 - TRAY_ITEM_SCALE) * p;

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawMeterSprite(ctx, assets.ammeter, 0, 0, ammW, ammH, 'A');
    } finally {
      ctx.restore();
    }
  } else if (
    inExtended &&
    isImageReady(assets.ammeter) &&
    ext >= EXT_R2_AMM_FLY_START &&
    ext < EXT_R2_AMM_FLY_END
  ) {
    const p = easeInOutCubic(
      clamp01((ext - EXT_R2_AMM_FLY_START) / (EXT_R2_AMM_FLY_END - EXT_R2_AMM_FLY_START)),
    );
    const arcY = -110 * Math.sin(p * Math.PI);
    const x = ammStartCx + (trayCenterX - ammStartCx) * p;
    const y = ammStartCy + (ammSlotY - ammStartCy) * p + arcY;
    const sc = 1 + (TRAY_ITEM_SCALE - 1) * p;

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawMeterSprite(ctx, assets.ammeter, 0, 0, ammW, ammH, 'A');
    } finally {
      ctx.restore();
    }
  }

  // 5.2 Phase 6 & 7: Fixed resistor flies into ammeter slot (46.0s), then shifts down with circuit (49.0s) until final PNG locks in
  if (
    inExtended &&
    isImageReady(assets.resistor) &&
    ext >= EXT_R3_RES_FLY_START &&
    !inDualVoltFinal &&
    !inDualLiveCircuit
  ) {
    const voltDownSlotY = ammSlotY + trayAmmH / 2 + 86 + trayVoltH / 2;
    const resDownSlotY = voltDownSlotY + trayVoltH / 2 + 120 + trayResH / 2;
    const exitDist = ammSlotY + trayAmmH / 2 - TRAY.top + 18;
    const resStartY = resDownSlotY - exitDist;

    // Exact center between LEFT_WIRE_START (246.5, 274.0) and RIGHT_WIRE_START (367.5, 275.36)
    const resTargetCx = liveDiagLeft + WIRE_MID.x * targetScaleFactor;
    const r4ShiftP =
      ext >= EXT_R4_START
        ? easeInOutCubic(clamp01((ext - EXT_R4_START) / (EXT_R4_SHIFT_END - EXT_R4_START)))
        : 0;
    const resTargetCy = targetDiagTop + (WIRE_MID.y + (356.5 - WIRE_MID.y) * r4ShiftP) * targetScaleFactor;

    const p = easeInOutCubic(
      clamp01((ext - EXT_R3_RES_FLY_START) / (EXT_R3_RES_FLY_END - EXT_R3_RES_FLY_START)),
    );
    const arcY = -110 * Math.sin(p * Math.PI);
    const x = trayCenterX + (resTargetCx - trayCenterX) * p;
    const y = resStartY + (resTargetCy - resStartY) * p + arcY;
    // Scale 0.8 -> 1.0 during flight into circuit, then tighten cleanly to exact uploaded PNG span (110 src px)
    const flightSc = TRAY_ITEM_SCALE + (1 - TRAY_ITEM_SCALE) * p;
    const newResScale = (110 * targetScaleFactor) / resW;
    const sc = flightSc + (newResScale - flightSc) * r4ShiftP;

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.shadowColor = 'rgba(12, 16, 28, 0.28)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(assets.resistor, -resW / 2, -resH / 2, resW, resH);
    } finally {
      ctx.restore();
    }
  }

  // 5.3 Phase 7: Tray voltmeter flies into circuit above resistor, horizontally aligned with left voltmeter
  if (
    inExtended &&
    isImageReady(assets.voltmeter) &&
    ext >= EXT_R4_VOLT_FLY_START &&
    !inDualVoltFinal &&
    !inDualLiveCircuit
  ) {
    const voltDownSlotY = ammSlotY + trayAmmH / 2 + 86 + trayVoltH / 2;
    const exitDist = ammSlotY + trayAmmH / 2 - TRAY.top + 18;
    const voltStartY = voltDownSlotY - exitDist;

    const newRightVoltCx =
      liveDiagLeft + (NEW_RIGHT_VOLT_SRC.x + NEW_RIGHT_VOLT_SRC.w / 2) * targetScaleFactor;
    const newRightVoltCy =
      targetDiagTop + (NEW_RIGHT_VOLT_SRC.y + NEW_RIGHT_VOLT_SRC.h / 2) * targetScaleFactor;

    const p = easeInOutCubic(
      clamp01((ext - EXT_R4_VOLT_FLY_START) / (EXT_R4_VOLT_FLY_END - EXT_R4_VOLT_FLY_START)),
    );
    const arcY = -110 * Math.sin(p * Math.PI);
    const x = trayCenterX + (newRightVoltCx - trayCenterX) * p;
    const y = voltStartY + (newRightVoltCy - voltStartY) * p + arcY;
    const sc = TRAY_ITEM_SCALE + (1 - TRAY_ITEM_SCALE) * p;

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      drawMeterSprite(ctx, assets.voltmeter, 0, 0, voltW, voltH, 'V');
    } finally {
      ctx.restore();
    }
  }

  // 5.5 Orange Comic Sans MS "Ue" above voltmeter, "I" above ammeter (bottom edges flush with voltmeter top edge) -> fly down -> "Pe = Ue · I"
  if (inExtended && ext >= EXT_LABELS_IN_START) {
    const labelFontStart = 104;
    const voltTopY = targetDiagTop + VOLTMETER_SRC.y * targetScaleFactor;
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(labelFontStart)}px ${COMIC_FONT_FAMILY}`;
    const uStartMetrics = ctx.measureText('U');
    const uStartDescent =
      uStartMetrics.actualBoundingBoxDescent && uStartMetrics.actualBoundingBoxDescent > 0
        ? uStartMetrics.actualBoundingBoxDescent
        : labelFontStart * 0.36;
    const iStartMetrics = ctx.measureText('I');
    const iStartDescent =
      iStartMetrics.actualBoundingBoxDescent && iStartMetrics.actualBoundingBoxDescent > 0
        ? iStartMetrics.actualBoundingBoxDescent
        : labelFontStart * 0.36;
    const eStartSize = labelFontStart * 0.64;
    ctx.font = `700 ${Math.round(eStartSize)}px ${COMIC_FONT_FAMILY}`;
    const eStartMetrics = ctx.measureText('e');
    const eStartDescent =
      eStartMetrics.actualBoundingBoxDescent && eStartMetrics.actualBoundingBoxDescent > 0
        ? eStartMetrics.actualBoundingBoxDescent
        : eStartSize * 0.28;
    ctx.restore();

    const ueBottomOffset = Math.max(uStartDescent, labelFontStart * 0.2 + eStartDescent);
    const voltCx = liveDiagLeft + (VOLTMETER_SRC.x + VOLTMETER_SRC.w / 2) * targetScaleFactor;
    const voltLabelStartY = voltTopY - ueBottomOffset;
    const ammCx = liveDiagLeft + (AMMETER_SRC.x + AMMETER_SRC.w / 2) * targetScaleFactor;
    const ammLabelStartY = voltTopY - iStartDescent;
    const formulaFontSize = 116;
    const formulaY = 1615; // shifted down 5mm (+70px) from 1545
    const formulaCenterX = 540;

    // Dynamically measure every term so spacing looks natural in both Comic Sans MS & Comic Neue
    ctx.save();
    ctx.font = `700 ${formulaFontSize}px ${COMIC_FONT_FAMILY}`;
    const peW = measureSubscriptWidth(ctx, 'P', formulaFontSize);
    const eqW = ctx.measureText('=').width;
    const peEqGap = 20;
    const pEqW = peW + peEqGap + eqW;
    const ueW = measureSubscriptWidth(ctx, 'U', formulaFontSize);
    const dotW = ctx.measureText('·').width;
    const iW = ctx.measureText('I').width;
    ctx.restore();

    const gapPEq = 26;
    const gapDot = 22;
    const baseTotalFormulaW = pEqW + gapPEq + ueW + gapDot + dotW + gapDot + iW;

    // Phase 8: smoothly replace bottom "I" with stacked fraction "UR0 / R0" while keeping the equation centered
    const bottomFracFontSize = 76;
    const fracW = measureUR0FractionWidth(ctx, bottomFracFontSize);
    const morphIP =
      ext >= EXT_R5_MORPH_I_START
        ? easeInOutCubic(
            clamp01((ext - EXT_R5_MORPH_I_START) / (EXT_R5_MORPH_I_END - EXT_R5_MORPH_I_START)),
          )
        : 0;
    const termW = iW + (fracW - iW) * morphIP;
    const totalFormulaW = pEqW + gapPEq + ueW + gapDot + dotW + gapDot + termW;
    const leftEdgeX = formulaCenterX - totalFormulaW / 2;

    const peCx = leftEdgeX + peW / 2;
    const eqCx = leftEdgeX + peW + peEqGap + eqW / 2;
    const ueTargetX = leftEdgeX + pEqW + gapPEq + ueW / 2;
    const dotTargetX = leftEdgeX + pEqW + gapPEq + ueW + gapDot + dotW / 2;
    const iTargetX = leftEdgeX + pEqW + gapPEq + ueW + gapDot + dotW + gapDot + iW / 2;
    const fracTargetCx = leftEdgeX + pEqW + gapPEq + ueW + gapDot + dotW + gapDot + fracW / 2;
    // Reference position of "I" before morphing (for incoming curved arrow)
    const iOriginalX =
      formulaCenterX - baseTotalFormulaW / 2 + pEqW + gapPEq + ueW + gapDot + dotW + gapDot + iW / 2;

    const uePopP = easeOutBack(
      clamp01((ext - EXT_LABELS_IN_START) / (EXT_LABELS_IN_END - EXT_LABELS_IN_START)),
    );
    const ueAlphaIn = clamp01((ext - EXT_LABELS_IN_START) / 0.2);

    const iPopP = easeOutBack(
      clamp01((ext - EXT_I_IN_START) / (EXT_I_IN_END - EXT_I_IN_START)),
    );
    const iAlphaIn = clamp01((ext - EXT_I_IN_START) / 0.2);

    const flyP = easeInOutCubic(
      clamp01((ext - EXT_LABELS_FLY_START) / (EXT_LABELS_FLY_END - EXT_LABELS_FLY_START)),
    );

    const curFontSize = labelFontStart + (formulaFontSize - labelFontStart) * flyP;
    const ueCurX = voltCx + (ueTargetX - voltCx) * flyP - 38 * Math.sin(flyP * Math.PI);
    const ueCurY = voltLabelStartY + (formulaY - voltLabelStartY) * flyP;
    const iCurX = ammCx + (iTargetX - ammCx) * flyP + 38 * Math.sin(flyP * Math.PI);
    const iCurY = ammLabelStartY + (formulaY - ammLabelStartY) * flyP;

    const ueScalePop = ext < EXT_LABELS_FLY_START ? Math.max(0.01, uePopP) : 1;
    const iScalePop = ext < EXT_LABELS_FLY_START ? Math.max(0.01, iPopP) : 1;

    // Whole-formula emphasis animation at 59.0s (single smooth scale pulse)
    const formulaEmphElapsed = ext - EXT_FORMULA_EMPHASIS_START;
    let formulaEmphScale = 1;
    if (formulaEmphElapsed > 0 && formulaEmphElapsed < EXT_FORMULA_EMPHASIS_DUR) {
      if (formulaEmphElapsed < 0.22) {
        formulaEmphScale = 1 + 0.18 * easeOutCubic(formulaEmphElapsed / 0.22);
      } else {
        formulaEmphScale = 1.18 - 0.18 * easeInOutCubic((formulaEmphElapsed - 0.22) / (EXT_FORMULA_EMPHASIS_DUR - 0.22));
      }
    }

    // Formula "Ue" emphasis animation right after circuit "Ue" emphasis finishes
    const formulaUeEmphElapsed = ext - EXT_FORMULA_UE_EMPHASIS_START;
    let formulaUeEmphScale = 1;
    if (formulaUeEmphElapsed > 0 && formulaUeEmphElapsed < EXT_FORMULA_UE_EMPHASIS_DUR) {
      if (formulaUeEmphElapsed < 0.16) {
        formulaUeEmphScale = 1 + 0.26 * easeOutCubic(formulaUeEmphElapsed / 0.16);
      } else {
        formulaUeEmphScale =
          1.26 - 0.26 * easeInOutCubic((formulaUeEmphElapsed - 0.16) / (EXT_FORMULA_UE_EMPHASIS_DUR - 0.16));
      }
    }

    // Formula "UR0 / R0" emphasis animation at 1:14 (74.00s), matching formula "Ue"
    const formulaFracEmphElapsed = ext - EXT_FORMULA_FRAC_EMPHASIS_START;
    let formulaFracEmphScale = 1;
    if (formulaFracEmphElapsed > 0 && formulaFracEmphElapsed < EXT_FORMULA_FRAC_EMPHASIS_DUR) {
      if (formulaFracEmphElapsed < 0.16) {
        formulaFracEmphScale = 1 + 0.24 * easeOutCubic(formulaFracEmphElapsed / 0.16);
      } else {
        formulaFracEmphScale =
          1.24 - 0.24 * easeInOutCubic((formulaFracEmphElapsed - 0.16) / (EXT_FORMULA_FRAC_EMPHASIS_DUR - 0.16));
      }
    }

    ctx.save();
    try {
      if (formulaEmphScale !== 1) {
        ctx.translate(formulaCenterX, formulaY);
        ctx.scale(formulaEmphScale, formulaEmphScale);
        ctx.translate(-formulaCenterX, -formulaY);
      }

      // Ue (appears at 22.3s, flies down at 27.0s, emphasizes again right after circuit Ue emphasis)
      ctx.save();
      ctx.globalAlpha = ueAlphaIn;
      ctx.translate(ueCurX, ueCurY);
      const ueFinalScale = ueScalePop * formulaUeEmphScale;
      ctx.scale(ueFinalScale, ueFinalScale);
      drawOrangeSubscriptE(ctx, 'U', 0, 0, curFontSize);
      ctx.restore();

      // I (appears at 25.0s, flies down at 27.0s, morphs into stacked fraction UR0/R0 at 54.9s)
      if (ext >= EXT_I_IN_START) {
        const iOutFade = 1 - clamp01(morphIP / 0.55);
        if (iOutFade > 0.005) {
          ctx.save();
          ctx.globalAlpha = iAlphaIn * iOutFade;
          ctx.translate(iCurX, iCurY);
          const shrinkSc = iScalePop * (1 - 0.35 * clamp01(morphIP / 0.55));
          ctx.scale(Math.max(0.01, shrinkSc), Math.max(0.01, shrinkSc));
          drawOrangeText(ctx, 'I', 0, 0, curFontSize, 'center');
          ctx.restore();
        }
        if (morphIP > 0.2) {
          const fracInP = clamp01((morphIP - 0.2) / 0.8);
          const fracScale = Math.max(0.01, easeOutBack(fracInP)) * formulaFracEmphScale;
          ctx.save();
          ctx.globalAlpha = clamp01(fracInP * 1.4);
          ctx.translate(fracTargetCx, formulaY);
          ctx.scale(fracScale, fracScale);
          drawOrangeUR0Fraction(ctx, 0, 0, bottomFracFontSize);
          ctx.restore();
        }
      }

      // Center dot "·" and "=" appear FIRST, then "Pe" appears to the left of "="
      if (ext >= EXT_FORMULA_REST_START) {
        const eqStart = EXT_FORMULA_REST_START;
        const eqDur = 0.4;
        const eqP = clamp01((ext - eqStart) / eqDur);
        const eqScale = Math.max(0.01, easeOutBack(eqP));

        ctx.save();
        ctx.globalAlpha = clamp01(eqP * 1.6);
        ctx.translate(dotTargetX, formulaY);
        ctx.scale(eqScale, eqScale);
        drawOrangeText(ctx, '·', 0, 0, formulaFontSize * 1.05, 'center');
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = clamp01(eqP * 1.5);
        ctx.translate(eqCx, formulaY);
        ctx.scale(eqScale, eqScale);
        drawOrangeText(ctx, '=', 0, 0, formulaFontSize, 'center');
        ctx.restore();

        const peStart = eqStart + 0.43;
        const peDur = 0.47;
        if (ext >= peStart) {
          const peP = clamp01((ext - peStart) / peDur);
          const peSlide = (1 - easeOutCubic(peP)) * -30;
          const peScale = Math.max(0.01, easeOutBack(peP));

          ctx.save();
          ctx.globalAlpha = clamp01(peP * 1.5);
          ctx.translate(peCx + peSlide, formulaY);
          ctx.scale(peScale, peScale);
          drawOrangeSubscriptE(ctx, 'P', 0, 0, formulaFontSize);
          ctx.restore();
        }
      }
    } finally {
      ctx.restore();
    }

    // 5.6a R0 appears above the fixed resistor at 49.0s and rides down seamlessly with it into the gap beneath the right voltmeter
    // 5.6b Phase 8 (54.5s+): UR0 above right voltmeter -> inline division bar -> white transparent circle -> open-chevron curved arrow to I -> cleanup
    if (ext >= EXT_R4_START) {
      const cleanupAlpha =
        ext >= EXT_R5_CLEANUP_START
          ? 1 -
            easeInOutCubic(
              clamp01((ext - EXT_R5_CLEANUP_START) / (EXT_R5_CLEANUP_END - EXT_R5_CLEANUP_START)),
            )
          : 1;

      if (cleanupAlpha > 0.005) {
        const rightVoltCx =
          liveDiagLeft + (NEW_RIGHT_VOLT_SRC.x + NEW_RIGHT_VOLT_SRC.w / 2) * targetScaleFactor;
        // Exact measured bounds in 408 x 549 dual-voltmeter PNG:
        // rightV top = 194, rightV bot = 305, resistor top = 342
        const rightVoltTopY = targetDiagTop + 194 * targetScaleFactor;
        const rightVoltBotY = targetDiagTop + 305 * targetScaleFactor;
        const resTopFinalY = targetDiagTop + 342 * targetScaleFactor;

        const ur0FontSize = 68;
        const r0FontSize = 62;
        // UR0 sits above the right voltmeter with its subscript bottom flush against the voltmeter top edge
        const ur0Cy = rightVoltTopY - ur0FontSize * 0.54;
        // Final R0 rests centered vertically in the gap between the right voltmeter bottom and the fixed resistor top
        const r0Cy = (rightVoltBotY + resTopFinalY) / 2 - r0FontSize * 0.04;

        // Track resistor downward motion exactly during Phase 7 (49.0s -> 50.0s)
        const r0ShiftP = easeInOutCubic(
          clamp01((ext - EXT_R4_START) / (EXT_R4_SHIFT_END - EXT_R4_START)),
        );
        const curResCenterSrcY = 274.68 + (356.5 - 274.68) * r0ShiftP;
        const curResTopY = targetDiagTop + (curResCenterSrcY - 14.5) * targetScaleFactor;
        const r0FollowCy = curResTopY + (r0Cy - resTopFinalY);

        const r0InP = clamp01((ext - EXT_R4_START) / 0.42);
        const r0InScale = Math.max(0.01, easeOutBack(r0InP));
        const r0Alpha = clamp01(r0InP * 1.8) * cleanupAlpha;

        ctx.save();
        ctx.globalAlpha = r0Alpha;
        ctx.translate(rightVoltCx, r0FollowCy);
        ctx.scale(r0InScale, r0InScale);
        drawOrangeR0(ctx, 0, 0, r0FontSize);
        ctx.restore();

        if (ext >= EXT_R5_LABELS_START) {
          const midX = rightVoltCx;
          const midY = (ur0Cy + r0Cy) / 2;
          const circleR = 168;

          // On-circuit Comic Sans MS "UR0" (above right voltmeter)
          const lblP = clamp01((ext - EXT_R5_LABELS_START) / (EXT_R5_LABELS_IN_END - EXT_R5_LABELS_START));
          const lblScale = Math.max(0.01, easeOutBack(lblP));
          const lblAlpha = clamp01(lblP * 1.8) * cleanupAlpha;

          ctx.save();
          ctx.globalAlpha = lblAlpha;
          ctx.translate(rightVoltCx, ur0Cy);
          ctx.scale(lblScale, lblScale);
          drawOrangeUR0(ctx, 0, 0, ur0FontSize);
          ctx.restore();

          // Horizontal division bar between UR0 and R0 (expands cleanly from center)
          if (ext >= EXT_R5_BAR_START) {
          const barP = easeOutCubic(
            clamp01((ext - EXT_R5_BAR_START) / (EXT_R5_BAR_END - EXT_R5_BAR_START)),
          );
          const halfBarW = 84 * barP;
          const barH = 8;

          ctx.save();
          ctx.globalAlpha = cleanupAlpha;
          ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(4, 14, 42, 0.38)';
          ctx.shadowBlur = 7;
          ctx.shadowOffsetY = 2;
          ctx.strokeStyle = activeFormulaColor;
          ctx.lineWidth = barH;
          ctx.beginPath();
          ctx.moveTo(midX - halfBarW, midY);
          ctx.lineTo(midX + halfBarW, midY);
          ctx.stroke();
          ctx.restore();
        }

        // White-outlined transparent circle wrapping cleanly around UR0 / R0
        if (ext >= EXT_R5_CIRCLE_START) {
          const circP = easeOutCubic(
            clamp01((ext - EXT_R5_CIRCLE_START) / (EXT_R5_CIRCLE_END - EXT_R5_CIRCLE_START)),
          );
          ctx.save();
          ctx.globalAlpha = cleanupAlpha;
          // Subtle transparent white wash once circle closes
          if (circP > 0.2) {
            ctx.beginPath();
            ctx.arc(midX, midY, circleR, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.07 * clamp01((circP - 0.2) / 0.8)).toFixed(3)})`;
            ctx.fill();
          }
          // Sweeping crisp white outline with soft dark shadow
          ctx.shadowColor = 'rgba(4, 14, 42, 0.55)';
          ctx.shadowBlur = 12;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.arc(midX, midY, circleR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * circP);
          ctx.stroke();
          ctx.restore();
        }

        // Graceful white C-curve leader arrow sweeping right, down, and bending horizontally left into "I"
        if (ext >= EXT_R5_ARROW_I_START) {
          const arrowIP = easeOutCubic(
            clamp01((ext - EXT_R5_ARROW_I_START) / (EXT_R5_ARROW_I_END - EXT_R5_ARROW_I_START)),
          );
          drawWhiteCurvedArrow(
            ctx,
            { x: midX + circleR * Math.cos(0.28) + 8, y: midY + circleR * Math.sin(0.28) },
            { x: 965, y: midY + 170 },
            { x: 1005, y: formulaY - 5 },
            { x: iOriginalX + 42, y: formulaY + 2 },
            arrowIP,
            cleanupAlpha,
          );
          }
        }
      }
    }

    // 5.7 Phase 9 (63.00s+): Between the left voltmeter and the bulb:
    //     Larger "U" + 2x-wide borderless vertical orange bar (0.5x height) -> unstable gentle height wobble -> rises to 1.0x red -> subscript "e" pops in with quick Ue confirmation pulse + soft "叮"
    if (ext >= EXT_R6_U_BAR_IN_START) {
      const leftVoltCx = liveDiagLeft + (VOLTMETER_SRC.x + VOLTMETER_SRC.w / 2) * targetScaleFactor;
      // Exact measured vertical gap in 408 x 549 dual-voltmeter PNG: leftV bottom = 305, bulb top = 410
      const gapCenterY = targetDiagTop + ((305 + 410) / 2) * targetScaleFactor;
      const uFontSize = 86;

      ctx.save();
      ctx.font = `700 ${uFontSize}px ${COMIC_FONT_FAMILY}`;
      const uMetrics = ctx.measureText('U');
      const uW = uMetrics.width;
      const uDescent =
        uMetrics.actualBoundingBoxDescent && uMetrics.actualBoundingBoxDescent > 0
          ? uMetrics.actualBoundingBoxDescent
          : uFontSize * 0.36;
      const measuredH =
        uMetrics.actualBoundingBoxAscent && uMetrics.actualBoundingBoxDescent
          ? uMetrics.actualBoundingBoxAscent + uMetrics.actualBoundingBoxDescent
          : uFontSize * 0.74;
      const uCapH = Math.max(uFontSize * 0.68, Math.min(uFontSize * 0.85, measuredH));
      const eSubSize = uFontSize * 0.64;
      ctx.font = `700 ${Math.round(eSubSize)}px ${COMIC_FONT_FAMILY}`;
      const eMetrics = ctx.measureText('e');
      const eW = eMetrics.width;
      const eDescent =
        eMetrics.actualBoundingBoxDescent && eMetrics.actualBoundingBoxDescent > 0
          ? eMetrics.actualBoundingBoxDescent
          : eSubSize * 0.28;
      ctx.restore();

      const barW = 32; // 2x previous width (16px -> 32px)
      const barGap = 14;
      const uCenterX = leftVoltCx + (barW + barGap) / 2;
      const uLeftX = uCenterX - uW / 2;
      const barX = uLeftX - barGap - barW;
      // Align bar bottom flush with visual bottom of U / Ue, shifted down by 1mm (+14px)
      const barBottomY = gapCenterY + Math.max(uDescent, uFontSize * 0.2 + eDescent) + 14;

      const uInP = clamp01((ext - EXT_R6_U_BAR_IN_START) / (EXT_R6_U_BAR_IN_END - EXT_R6_U_BAR_IN_START));
      const uInAlpha = clamp01(uInP * 1.9);
      const uInScale = Math.max(0.01, easeOutBack(uInP));

      // Subtle, steady small vertical vibration around its base height until 1:09s
      let barWobblePx = 0;
      if (ext > EXT_R6_BAR_WOBBLE_START && ext < EXT_R6_BAR_WOBBLE_END) {
        const wobbleT = ext - EXT_R6_BAR_WOBBLE_START;
        const wobbleDur = EXT_R6_BAR_WOBBLE_END - EXT_R6_BAR_WOBBLE_START;
        const fadeIn = easeOutCubic(clamp01(wobbleT / 0.3));
        const fadeOut = 1 - easeInOutCubic(clamp01((wobbleT - (wobbleDur - 0.4)) / 0.4));
        const wobbleEnv = fadeIn * fadeOut;
        const wobbleWave = Math.sin(wobbleT * Math.PI * 2 * 1.35);
        barWobblePx = wobbleWave * (uCapH * 0.06) * wobbleEnv;
      }

      const barGrowP = easeInOutCubic(
        clamp01((ext - EXT_R6_SLIDE_RIGHT_START) / (EXT_R6_SLIDE_RIGHT_END - EXT_R6_SLIDE_RIGHT_START)),
      );
      // Starts at 0.5x U height (light orange #FFC880), gently vibrates in place, then rises upward to full U height + 3mm (+42px, bright orange #FF7800)
      const barExtraHeightPx = 42;
      const barCurH = Math.max(
        uCapH * 0.25,
        uCapH * 0.5 + barWobblePx + (uCapH * 0.5 + barExtraHeightPx) * barGrowP,
      );
      const barR = 255;
      const barG = Math.round(200 + (120 - 200) * barGrowP);
      const barB = Math.round(128 + (0 - 128) * barGrowP);

      // 1. Borderless vertical bar (2x wider, light orange #FFC880 half height -> bright orange #FF7800 full height of U)
      ctx.save();
      ctx.globalAlpha = uInAlpha;
      const barScaleH = easeOutCubic(uInP);
      const drawBarH = barCurH * barScaleH;
      const barTopY = barBottomY - drawBarH;
      ctx.shadowColor = 'rgba(4, 14, 42, 0.42)';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = `rgb(${barR}, ${barG}, ${barB})`;
      roundRectPath(ctx, barX, barTopY, barW, Math.max(2, drawBarH), 4);
      ctx.fill();
      ctx.restore();

      // Quick "Ue" confirmation bounce once bar reaches full bright-orange height
      const confirmElapsed = ext - EXT_R6_UE_IN_START;
      let confirmScale = 1;
      if (confirmElapsed > 0) {
        if (confirmElapsed < 0.13) {
          confirmScale = 1 + 0.24 * easeOutCubic(confirmElapsed / 0.13);
        } else if (confirmElapsed < 0.36) {
          confirmScale = 1.24 - 0.24 * easeInOutCubic((confirmElapsed - 0.13) / 0.23);
        }
      }

      const ueTotalW = uW + eW * 0.92;
      const ueCenterX = uLeftX + ueTotalW / 2;

      // 2. "U" -> "Ue" with crisp confirmation pulse right at bar peak
      if (confirmElapsed < 0) {
        ctx.save();
        ctx.globalAlpha = uInAlpha;
        ctx.translate(uCenterX, gapCenterY);
        ctx.scale(uInScale, uInScale);
        drawOrangeText(ctx, 'U', 0, 0, uFontSize, 'center');
        ctx.restore();
      } else {
        const eInP = clamp01(confirmElapsed / 0.18);
        const eScale = Math.max(0.01, easeOutBack(eInP));

        ctx.save();
        ctx.translate(ueCenterX, gapCenterY);
        ctx.scale(confirmScale, confirmScale);
        ctx.translate(-ueCenterX, -gapCenterY);

        drawOrangeText(ctx, 'U', uLeftX + uW / 2, gapCenterY, uFontSize, 'center');

        ctx.save();
        ctx.globalAlpha = clamp01(eInP * 2.2);
        const eCx = uLeftX + uW + eW * 0.42;
        const eCy = gapCenterY + uFontSize * 0.2;
        ctx.translate(eCx, eCy);
        ctx.scale(eScale, eScale);
        drawOrangeText(ctx, 'e', 0, 0, eSubSize, 'center');
        ctx.restore();

        ctx.restore();
      }
    }
  }

  // 6. Exact Part 1 wobbling hatched title (bannerBg suppressed because full canvas is blue grid)
  if (!omitTitle) {
    drawCrossfadedTitle(ctx, part1Baked, bakedTitle, titleConfig, timeSec, 1);
  }
}

/** Export Part 2 blueprint animation (with denoised voiceover audio) as a 1080x1920 WebM video */
export async function exportPart2Video(
  bakedTitle: BakedBoilFrames,
  titleConfig: TitleConfig,
  assets: Part2Assets,
  part2Config: Part2Config,
  onProgress: (p: { progress: number; statusText: string }) => void,
  signal?: AbortSignal,
  part1BakedTitle?: BakedBoilFrames,
): Promise<{ blob: Blob; filename: string }> {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持 Canvas2D 导出');

  const duration = Math.max(4, part2Config.durationSec);
  drawPart2Frame(ctx, bakedTitle, titleConfig, assets, part2Config, 0, part1BakedTitle);

  const canvasStream = canvas.captureStream(30);
  let audioCtx: AudioContext | null = null;
  let audioSources: { node: AudioBufferSourceNode; startSec: number }[] = [];
  let hasAudioTrack = false;
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  // Attempt to load & mux all nine voiceover WAV tracks plus both confirmation chimes
  try {
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxCtor) {
      const specs = [
        { url: PART2_VOICEOVER_URL, startSec: PART2_VOICEOVER_START_SEC },
        { url: PART2_VOICEOVER2_URL, startSec: PART2_VOICEOVER2_START_SEC },
        { url: PART2_VOICEOVER3_URL, startSec: PART2_VOICEOVER3_START_SEC },
        { url: PART2_VOICEOVER4_URL, startSec: PART2_VOICEOVER4_START_SEC },
        { url: PART2_VOICEOVER5_URL, startSec: PART2_VOICEOVER5_START_SEC },
        { url: PART2_VOICEOVER6_URL, startSec: PART2_VOICEOVER6_START_SEC },
        { url: PART2_VOICEOVER7_URL, startSec: PART2_VOICEOVER7_START_SEC },
        { url: PART2_VOICEOVER8_URL, startSec: PART2_VOICEOVER8_START_SEC },
        { url: PART2_VOICEOVER9_URL, startSec: PART2_VOICEOVER9_START_SEC },
        { url: PART2_DING_URL, startSec: PART2_DING_START_SEC },
        { url: PART2_DING2_URL, startSec: PART2_DING2_START_SEC },
        { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK1_START_SEC },
        { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK2_START_SEC },
        { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK3_START_SEC },
        { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK4_START_SEC },
      ].filter((s) => s.startSec < duration);

      const loaded: { arrayBuf: ArrayBuffer; startSec: number }[] = [];
      for (const spec of specs) {
        try {
          const arrayBuf = await getCachedMediaArrayBuffer(spec.url, signal);
          loaded.push({ arrayBuf, startSec: spec.startSec });
        } catch (fetchErr) {
          if (signal?.aborted) throw fetchErr;
          console.warn('Part2 voiceover fetch skipped:', spec.url, fetchErr);
        }
      }

      if (loaded.length > 0) {
        audioCtx = new AudioCtxCtor();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }
        const dest = audioCtx.createMediaStreamDestination();
        for (const item of loaded) {
          try {
            const audioBuffer = await audioCtx.decodeAudioData(item.arrayBuf.slice(0));
            const srcNode = audioCtx.createBufferSource();
            srcNode.buffer = audioBuffer;
            srcNode.connect(dest);
            audioSources.push({ node: srcNode, startSec: item.startSec });
          } catch (decodeErr) {
            console.warn('Part2 voiceover decode skipped:', decodeErr);
          }
        }
        if (audioSources.length > 0) {
          const audioTracks = dest.stream.getAudioTracks();
          if (audioTracks.length > 0) {
            combinedTracks.push(...audioTracks);
            hasAudioTrack = true;
          }
        }
      }
    }
  } catch (err) {
    if (signal?.aborted) throw new Error('已取消导出');
    console.warn('Part2 voiceover mux skipped:', err);
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
      audioSources = [];
    }
  }

  const stream = new MediaStream(combinedTracks);
  const candidates = hasAudioTrack
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
    : [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  const mimeType =
    candidates.find(
      (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m),
    ) || 'video/webm';

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 2_000_000,
    ...(hasAudioTrack ? { audioBitsPerSecond: 128_000 } : {}),
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return new Promise((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    const startWall = performance.now();

    const cleanup = () => {
      finished = true;
      cancelAnimationFrame(rafId);
      for (const s of audioSources) {
        try {
          s.node.stop();
        } catch {
          // already stopped or not started
        }
      }
      audioSources = [];
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      canvasStream.getTracks().forEach((t) => t.stop());
      stream.getTracks().forEach((t) => t.stop());
    };

    signal?.addEventListener(
      'abort',
      () => {
        if (finished) return;
        cleanup();
        if (recorder.state !== 'inactive') recorder.stop();
        reject(new Error('已取消导出'));
      },
      { once: true },
    );

    recorder.onerror = () => {
      cleanup();
      reject(new Error('第2段视频编码失败'));
    };

    recorder.onstop = () => {
      if (signal?.aborted) return;
      resolve({
        blob: new Blob(chunks, { type: mimeType }),
        filename: `第2段_蓝图工具区动画_${duration.toFixed(1)}s.webm`,
      });
    };

    const tick = () => {
      if (finished) return;
      const t = Math.min(duration, (performance.now() - startWall) / 1000);
      drawPart2Frame(ctx, bakedTitle, titleConfig, assets, part2Config, t, part1BakedTitle);
      onProgress({
        progress: Math.min(0.99, t / duration),
        statusText: `正在合成第2段 ${t.toFixed(1)}s / ${duration.toFixed(1)}s`,
      });

      if (t >= duration) {
        onProgress({ progress: 1, statusText: '正在打包第2段视频…' });
        cleanup();
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 120);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    recorder.start(100);
    if (audioCtx && audioSources.length > 0) {
      const baseTime = audioCtx.currentTime;
      for (const s of audioSources) {
        try {
          s.node.start(baseTime + s.startSec);
        } catch {
          // ignore if unable to start
        }
      }
    }
    rafId = requestAnimationFrame(tick);
  });
}

export function exportPart2Snapshot(
  bakedTitle: BakedBoilFrames,
  titleConfig: TitleConfig,
  assets: Part2Assets,
  part2Config: Part2Config,
  timeSec: number,
  part1BakedTitle?: BakedBoilFrames,
): void {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawPart2Frame(ctx, bakedTitle, titleConfig, assets, part2Config, timeSec, part1BakedTitle);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `第2段_蓝图工具区_${timeSec.toFixed(1)}s.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
