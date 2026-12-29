import { Download, ImageDown, Lock, LockOpen, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_TITLE_CONFIG,
  REFERENCE_TEXT_METRICS,
  TITLE_PALETTES,
  type PaletteId,
  type TitleConfig,
} from '../lib/hatchedBoilText';
import { STORYBOARD_CUES } from '../lib/formulaOverlay';
import type { ExportProgress } from '../lib/videoExporter';

interface ControlDeckProps {
  config: TitleConfig;
  isLocked: boolean;
  onToggleLock: () => void;
  currentTime: number;
  onChange: (patch: Partial<TitleConfig>) => void;
  onResetAll: () => void;
  onSeek: (timeSec: number) => void;
  onExportVideo: () => void;
  onCancelExport: () => void;
  onExportSnapshot: () => void;
  exportState: ExportProgress | null;
  exportError: string | null;
}

const PALETTE_ORDER: PaletteId[] = [
  'blueprint-blue',
  'sketch-charcoal',
  'copper-amber',
  'blueprint-banner',
];

export function ControlDeck({
  config,
  isLocked,
  onToggleLock,
  currentTime,
  onChange,
  onResetAll,
  onSeek,
  onExportVideo,
  onCancelExport,
  onExportSnapshot,
  exportState,
  exportError,
}: ControlDeckProps) {
  const isExporting = exportState !== null;
  const palette = TITLE_PALETTES[config.paletteId];

  return (
    <aside className="rounded-xl bg-white ring-1 ring-[#E2E6EE]">
      <div className="divide-y divide-[#EBEEF4]">
        {/* Section 1: Storyboard quick jump cues (0 - 26s) */}
        <section className="p-5">
          <h2 className="mb-2.5 text-sm font-semibold text-[#181B22]">分镜预览跳转（26 秒含去噪配音）</h2>
          <div className="grid grid-cols-2 gap-1.5">
            {STORYBOARD_CUES.map((cue, idx) => {
              const nextTime = STORYBOARD_CUES[idx + 1]?.time ?? 26.1;
              const isActive = currentTime >= cue.time && currentTime < nextTime;
              return (
                <button
                  key={cue.time}
                  type="button"
                  onClick={() => onSeek(cue.time)}
                  className={`rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/35 ${
                    isActive
                      ? 'border-[#1E408A] bg-[#1E408A]/6 text-[#1E408A]'
                      : 'border-[#E2E6EE] bg-white text-[#3B4250] hover:border-[#C5CCD8] hover:bg-[#FAFBFD]'
                  }`}
                >
                  {cue.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Title parameters (locked by default preserving user's saved localStorage values) */}
        <section className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#181B22]">顶部标题参数</h2>
            <button
              type="button"
              onClick={onToggleLock}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isLocked
                  ? 'bg-[#1E408A]/8 text-[#1E408A] hover:bg-[#1E408A]/14'
                  : 'bg-[#F1F3F7] text-[#434B59] hover:bg-[#E5E9F0]'
              }`}
            >
              {isLocked ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  已锁定（点击解锁）
                </>
              ) : (
                <>
                  <LockOpen className="h-3.5 w-3.5" />
                  锁定参数
                </>
              )}
            </button>
          </div>

          {isLocked ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#5E6573]">
              <div className="flex justify-between">
                <dt>配色</dt>
                <dd className="font-medium text-[#2A303C]">{palette.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt>透明度</dt>
                <dd className="font-mono tabular-nums text-[#2A303C]">
                  {Math.round(config.textOpacity * 100)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>位置</dt>
                <dd className="font-mono tabular-nums text-[#2A303C]">
                  {config.yCenterPct.toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>晃动幅度</dt>
                <dd className="font-mono tabular-nums text-[#2A303C]">
                  {Math.round(config.wobbleAmount * 100)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>字号</dt>
                <dd className="font-mono tabular-nums text-[#2A303C]">
                  {config.fontSize}px
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>帧率</dt>
                <dd className="font-mono tabular-nums text-[#2A303C]">
                  {config.boilFps} fps
                </dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onResetAll}
                  className="inline-flex items-center gap-1 text-xs text-[#5E6573] transition-colors hover:text-[#1E408A]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  恢复默认
                </button>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs text-[#5E6573]">动态标题内容</span>
                <input
                  type="text"
                  value={config.text}
                  onChange={(e) => onChange({ text: e.target.value })}
                  maxLength={24}
                  className="w-full rounded-lg border border-[#D8DDE7] bg-[#FAFBFD] px-3 py-2 text-sm font-medium text-[#181B22] focus:border-[#1E408A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E408A]/18"
                />
              </label>

              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                <button
                  type="button"
                  onClick={() => onChange({ layoutMode: 'single', fontSize: 88, yCenterPct: 7.4 })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.layoutMode === 'single' ? 'bg-white text-[#1E408A] shadow-xs' : 'text-[#525A69]'
                  }`}
                >
                  单行（同参考）
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ layoutMode: 'double', fontSize: 100, yCenterPct: 10.6 })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.layoutMode === 'double' ? 'bg-white text-[#1E408A] shadow-xs' : 'text-[#525A69]'
                  }`}
                >
                  双行大字
                </button>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#5E6573]">顶部纵向位置</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onChange({ yCenterPct: REFERENCE_TEXT_METRICS.yCenterPct })}
                      className="text-[11px] text-[#1E408A] hover:underline"
                    >
                      对齐参考
                    </button>
                    <span className="font-mono tabular-nums text-[#2A303C]">
                      {config.yCenterPct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={4.5}
                  max={18}
                  step={0.1}
                  value={config.yCenterPct}
                  onChange={(e) => onChange({ yCenterPct: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">字号大小</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">{config.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={62}
                    max={124}
                    step={2}
                    value={config.fontSize}
                    onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">字间距</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">{config.letterSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={14}
                    step={1}
                    value={config.letterSpacing}
                    onChange={(e) => onChange({ letterSpacing: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PALETTE_ORDER.map((id) => {
                  const p = TITLE_PALETTES[id];
                  const active = config.paletteId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChange({ paletteId: id })}
                      className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs font-medium transition-all ${
                        active ? 'border-[#1E408A] bg-[#1E408A]/[0.04]' : 'border-[#E2E6EE] bg-white'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-md ring-1 ring-black/10"
                        style={{
                          backgroundImage: `repeating-linear-gradient(-40deg, ${p.swatchPrimary}, ${p.swatchPrimary} 4px, ${p.swatchStripe} 4px, ${p.swatchStripe} 8px)`,
                        }}
                      />
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#5E6573]">文字透明度</span>
                  <span className="font-mono tabular-nums text-[#2A303C]">
                    {Math.round(config.textOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={config.textOpacity}
                  onChange={(e) => onChange({ textOpacity: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">晃动幅度</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">
                      {Math.round(config.wobbleAmount * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={config.wobbleAmount}
                    onChange={(e) => onChange({ wobbleAmount: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">晃动帧率</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">{config.boilFps} fps</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    step={1}
                    value={config.boilFps}
                    onChange={(e) => onChange({ boilFps: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#5E6573]">手绘边缘粗糙度</span>
                  <span className="font-mono tabular-nums text-[#2A303C]">
                    {config.roughness.toFixed(1)} px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4.5}
                  step={0.1}
                  value={config.roughness}
                  onChange={(e) => onChange({ roughness: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">斜线间距</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">{config.stripeSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={9}
                    max={22}
                    step={1}
                    value={config.stripeSpacing}
                    onChange={(e) => onChange({ stripeSpacing: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E6573]">颗粒斑点</span>
                    <span className="font-mono tabular-nums text-[#2A303C]">
                      {Math.round(config.speckleIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={config.speckleIntensity}
                    onChange={(e) => onChange({ speckleIntensity: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="grid flex-1 grid-cols-2 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                  <button
                    type="button"
                    onClick={() => onChange({ entranceMode: 'immediate' })}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap ${
                      config.entranceMode === 'immediate' ? 'bg-white text-[#1E408A] shadow-xs' : 'text-[#525A69]'
                    }`}
                  >
                    持续抖动
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ entranceMode: 'pop' })}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap ${
                      config.entranceMode === 'pop' ? 'bg-white text-[#1E408A] shadow-xs' : 'text-[#525A69]'
                    }`}
                  >
                    微弹入场
                  </button>
                </div>
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-[#434B59]">
                  <input
                    type="checkbox"
                    checked={config.showShadow}
                    onChange={(e) => onChange({ showShadow: e.target.checked })}
                    className="h-4 w-4 rounded border-[#CBD2DE] accent-[#1E408A]"
                  />
                  阴影
                </label>
              </div>
            </div>
          )}
        </section>

        {/* Section 3: Audio info */}
        <section className="p-5">
          <h2 className="mb-2 text-sm font-semibold text-[#181B22]">配音音轨</h2>
          <p className="text-xs leading-relaxed text-[#5E6573]">
            已裁除 6.8s–7.4s 停顿（平滑过渡），仅做轻度底噪去除（低切 60 Hz、微弱降噪）与线性音量提升，保留原始自然人声（26.0s）。
          </p>
        </section>

        {/* Section 4: Export Actions */}
        <section className="p-5">
          <div className="flex flex-col gap-2.5">
            {isExporting ? (
              <div className="rounded-lg bg-[#F4F6FB] p-3 ring-1 ring-[#1E408A]/18">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E408A]">
                    {exportState.statusText}
                  </span>
                  <button
                    type="button"
                    onClick={onCancelExport}
                    className="inline-flex items-center gap-1 text-[#5E6573] hover:text-[#B91C1C]"
                  >
                    <X className="h-3.5 w-3.5" />
                    取消
                  </button>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE3F1]">
                  <div
                    className="h-full rounded-full bg-[#1E408A] transition-[width] duration-150"
                    style={{ width: `${Math.round(exportState.progress * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onExportVideo}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E408A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#17336F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/40"
              >
                <Download className="h-4 w-4" />
                导出 26s 配音完整视频
              </button>
            )}

            <button
              type="button"
              onClick={onExportSnapshot}
              disabled={isExporting}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D7DCE5] bg-white px-4 py-2 text-xs font-medium text-[#2A303C] transition-colors hover:bg-[#F5F7FA] disabled:opacity-50"
            >
              <ImageDown className="h-4 w-4" />
              保存当前帧静帧 (PNG)
            </button>

            {exportError && (
              <p className="text-xs text-[#B91C1C]" role="alert">
                {exportError}
              </p>
            )}

            <p className="pt-0.5 text-[11px] leading-relaxed text-[#717888]">
              已沿用你当前选定的本地参数（参考默认：{DEFAULT_TITLE_CONFIG.boilFps} fps、y = {REFERENCE_TEXT_METRICS.yCenterPct}%）。
            </p>
          </div>
        </section>
      </div>
    </aside>
  );
}
