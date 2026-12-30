import { Download, ImageDown, X } from 'lucide-react';
import { getPart2Cues, type Part2Config } from '../lib/part2Renderer';
import type { ExportProgress } from '../lib/videoExporter';

interface Part2ControlsProps {
  config: Part2Config;
  currentTime: number;
  onSeek: (t: number) => void;
  onChange: (patch: Partial<Part2Config>) => void;
  onExportVideo: () => void;
  onCancelExport: () => void;
  onExportSnapshot: () => void;
  exportState: ExportProgress | null;
  exportError: string | null;
}

export function Part2Controls({
  config,
  currentTime,
  onSeek,
  onChange,
  onExportVideo,
  onCancelExport,
  onExportSnapshot,
  exportState,
  exportError,
}: Part2ControlsProps) {
  const isExporting = exportState !== null;
  const cues = getPart2Cues(config);
  const transitionPresets = [1.0, 2.0, 2.5, 3.0];
  const centerHoldPresets = [0, 1.0, 1.5, 2.0];

  return (
    <aside className="rounded-xl bg-white ring-1 ring-[#E2E6EE]">
      <div className="divide-y divide-[#EBEEF4]">
        <section className="p-5">
          <h2 className="mb-2.5 text-sm font-semibold text-[#181B22]">第2段分镜跳转（{config.durationSec.toFixed(1)} 秒）</h2>
          <div className="grid grid-cols-2 gap-1.5">
            {cues.map((cue, idx) => {
              const nextTime = cues[idx + 1]?.time ?? config.durationSec + 0.1;
              const isActive = currentTime >= cue.time && currentTime < nextTime;
              return (
                <button
                  key={`${idx}-${cue.time}`}
                  type="button"
                  onClick={() => onSeek(cue.time)}
                  className={`rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                    isActive
                      ? 'border-[#1E408A] bg-[#1E408A]/6 text-[#1E408A]'
                      : 'border-[#E2E6EE] bg-white text-[#3B4250] hover:border-[#C5CCD8]'
                  }`}
                >
                  {cue.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-[#181B22]">蓝色格纹与工具区设置</h2>

          <div className="space-y-4">
            <div>
              <span className="mb-1.5 block text-xs text-[#5E6573]">顶部标题配色（保留第1段完整抖动效果）</span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                <button
                  type="button"
                  onClick={() => onChange({ titleColorMode: 'ice-white' })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.titleColorMode === 'ice-white'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  蓝底冰白字
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ titleColorMode: 'match-part1' })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.titleColorMode === 'match-part1'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  同第一段原色
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-[#5E6573]">动画字母颜色</span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                <button
                  type="button"
                  onClick={() => onChange({ letterColorMode: 'yellow' })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.letterColorMode === 'yellow'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#FFD400] ring-1 ring-black/15"
                  />
                  黄色
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ letterColorMode: 'bright-yellow' })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.letterColorMode === 'bright-yellow'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#FFFF00] ring-1 ring-black/15"
                  />
                  亮黄色
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ letterColorMode: 'white' })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.letterColorMode === 'white'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-white ring-1 ring-black/20"
                  />
                  白色
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-[#5E6573]">电路图底衬样式</span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                <button
                  type="button"
                  onClick={() => onChange({ backingMode: 'transparent-glow' })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.backingMode === 'transparent-glow'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  透明样式
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ backingMode: 'paper-card' })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    config.backingMode === 'paper-card'
                      ? 'bg-white text-[#1E408A] shadow-xs'
                      : 'text-[#525A69]'
                  }`}
                >
                  柔白画板
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#5E6573]">电路图宽度（占画面比例）</span>
                <span className="font-mono tabular-nums text-[#2A303C]">
                  {Math.round(config.diagramScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.48}
                max={0.72}
                step={0.01}
                value={config.diagramScale}
                onChange={(e) => onChange({ diagramScale: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#5E6573]">电路图纵向位置</span>
                <span className="font-mono tabular-nums text-[#2A303C]">
                  y={config.diagramYOffset}px
                </span>
              </div>
              <input
                type="range"
                min={760}
                max={1020}
                step={10}
                value={config.diagramYOffset}
                onChange={(e) => onChange({ diagramYOffset: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#5E6573]">开场转场时长（纸面→草稿淡出→电路淡入）</span>
                <span className="font-mono tabular-nums text-[#2A303C]">
                  {config.transitionDurationSec.toFixed(2)}s
                </span>
              </div>
              <div className="mb-2 grid grid-cols-4 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                {transitionPresets.map((sec) => {
                  const active = Math.abs(config.transitionDurationSec - sec) < 0.01;
                  return (
                    <button
                      key={sec}
                      type="button"
                      disabled={!config.animateEntrance}
                      onClick={() => onChange({ transitionDurationSec: sec })}
                      className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-45 ${
                        active
                          ? 'bg-white text-[#1E408A] shadow-xs'
                          : 'text-[#525A69] hover:text-[#181B22]'
                      }`}
                    >
                      {Number.isInteger(sec) ? `${sec}s` : `${sec.toFixed(1)}s`}
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={1.0}
                max={4.0}
                step={0.25}
                disabled={!config.animateEntrance}
                value={config.transitionDurationSec}
                onChange={(e) => onChange({ transitionDurationSec: Number(e.target.value) })}
                className="studio-slider disabled:opacity-45"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#5E6573]">左移缩小前停留时长</span>
                <span className="font-mono tabular-nums text-[#2A303C]">
                  {config.centerHoldDurationSec.toFixed(2)}s
                </span>
              </div>
              <div className="mb-2 grid grid-cols-4 gap-1 rounded-lg bg-[#F1F3F7] p-1">
                {centerHoldPresets.map((sec) => {
                  const active = Math.abs(config.centerHoldDurationSec - sec) < 0.01;
                  return (
                    <button
                      key={sec}
                      type="button"
                      disabled={!config.animateEntrance}
                      onClick={() => onChange({ centerHoldDurationSec: sec })}
                      className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-45 ${
                        active
                          ? 'bg-white text-[#1E408A] shadow-xs'
                          : 'text-[#525A69] hover:text-[#181B22]'
                      }`}
                    >
                      {Number.isInteger(sec) ? `${sec}s` : `${sec.toFixed(1)}s`}
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={3.0}
                step={0.25}
                disabled={!config.animateEntrance}
                value={config.centerHoldDurationSec}
                onChange={(e) => onChange({ centerHoldDurationSec: Number(e.target.value) })}
                className="studio-slider disabled:opacity-45"
              />
            </div>

            <div className="grid grid-cols-2 items-center gap-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#5E6573]">视频时长</span>
                  <span className="font-mono tabular-nums text-[#2A303C]">
                    {config.durationSec.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={7.5}
                  max={160.0}
                  step={0.25}
                  value={config.durationSec}
                  onChange={(e) => onChange({ durationSec: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-[#434B59] whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={config.animateEntrance}
                  onChange={(e) => onChange({ animateEntrance: e.target.checked })}
                  className="h-4 w-4 rounded border-[#CBD2DE] accent-[#1E408A]"
                />
                衔接第1段转场
              </label>
            </div>
          </div>
        </section>

        <section className="p-5">
          <div className="flex flex-col gap-2.5">
            {isExporting ? (
              <div className="rounded-lg bg-[#F4F6FB] p-3 ring-1 ring-[#1E408A]/18">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E408A]">{exportState.statusText}</span>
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
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E408A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#17336F]"
              >
                <Download className="h-4 w-4" />
                导出第2段视频（{config.durationSec.toFixed(1)}s）
              </button>
            )}

            <button
              type="button"
              onClick={onExportSnapshot}
              disabled={isExporting}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D7DCE5] bg-white px-4 py-2 text-xs font-medium text-[#2A303C] transition-colors hover:bg-[#F5F7FA] disabled:opacity-50"
            >
              <ImageDown className="h-4 w-4" />
              保存第2段封面 (PNG)
            </button>

            {exportError && (
              <p className="text-xs text-[#B91C1C]" role="alert">
                {exportError}
              </p>
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}
