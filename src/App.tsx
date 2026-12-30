import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { CompositeStage, MAIN_VIDEO_URL, type StageMode } from './components/CompositeStage';
import { ControlDeck } from './components/ControlDeck';
import { Part2Stage } from './components/Part2Stage';
import { Part2Controls } from './components/Part2Controls';
import {
  DEFAULT_TITLE_CONFIG,
  bakeBoilFrames,
  type TitleConfig,
} from './lib/hatchedBoilText';
import {
  DEFAULT_PART2_CONFIG,
  PART2_AMMETER_CIRCUIT_URL,
  PART2_AMMETER_URL,
  PART2_DIAGRAM_URL,
  PART2_DUAL_VOLT_DIAGRAM_URL,
  PART2_LAST_FRAME_URL,
  PART2_PARALLEL_AMM_CIRCUIT_URL,
  PART2_POINTER_HAND_URL,
  PART2_RESISTOR_URL,
  PART2_SKETCH_CUTOUT_URL,
  PART2_SWITCH_URL,
  PART2_VOLTMETER_URL,
  exportPart2Snapshot,
  exportPart2Video,
  type Part2Assets,
  type Part2Config,
} from './lib/part2Renderer';
import {
  exportCompositeSnapshot,
  exportCompositeVideo,
  type ExportProgress,
} from './lib/videoExporter';

const STORAGE_KEY = 'sketch_title_config_v1';

type AppTab = 'part1' | 'part2' | 'compare' | 'closeup';

function loadSavedConfig(): TitleConfig {
  if (typeof window === 'undefined') return DEFAULT_TITLE_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TITLE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<TitleConfig>;
    return {
      ...DEFAULT_TITLE_CONFIG,
      ...parsed,
      textOpacity:
        typeof parsed.textOpacity === 'number' && Number.isFinite(parsed.textOpacity)
          ? parsed.textOpacity
          : DEFAULT_TITLE_CONFIG.textOpacity,
      boilFps:
        typeof parsed.boilFps === 'number' && Number.isFinite(parsed.boilFps)
          ? parsed.boilFps
          : DEFAULT_TITLE_CONFIG.boilFps,
      wobbleAmount:
        typeof parsed.wobbleAmount === 'number' && Number.isFinite(parsed.wobbleAmount)
          ? parsed.wobbleAmount
          : DEFAULT_TITLE_CONFIG.wobbleAmount,
    };
  } catch {
    return DEFAULT_TITLE_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<TitleConfig>(loadSavedConfig);
  const [part2Config, setPart2Config] = useState<Part2Config>(DEFAULT_PART2_CONFIG);
  const [isLocked, setIsLocked] = useState(true);
  // Open on the newly built Part 2 blueprint animation while preserving Part 1 untouched
  const [tab, setTab] = useState<AppTab>('part2');
  const [fontRevision, setFontRevision] = useState(0);
  const [diagramImg, setDiagramImg] = useState<HTMLImageElement | null>(null);
  const [part2Assets, setPart2Assets] = useState<Part2Assets>({
    diagram: null,
    ammeter: null,
    voltmeter: null,
    resistor: null,
    lastFrame: null,
    sketchCutout: null,
    dualVoltDiagram: null,
    ammeterCircuitDiagram: null,
    parallelAmmCircuitDiagram: null,
    pointerHand: null,
    switchImg: null,
  });
  const [currentTime, setCurrentTime] = useState(0);
  const [part2CurrentTime, setPart2CurrentTime] = useState(0);
  const [seekSignal, setSeekSignal] = useState<{ time: number; nonce: number } | null>(null);
  const [part2SeekSignal, setPart2SeekSignal] = useState<{ time: number; nonce: number } | null>(null);
  const [exportState, setExportState] = useState<ExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timelineTimeRef = useRef<number>(0);
  const part2TimeRef = useRef<number>(0);
  const exportAbortRef = useRef<AbortController | null>(null);

  // Persist user title settings automatically so custom adjustments are never lost
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage quota errors
    }
  }, [config]);

  // Preload Part 2 assets in parallel and commit once to avoid cascading re-mounts
  useEffect(() => {
    let cancelled = false;
    const entries: [keyof Part2Assets, string][] = [
      ['diagram', PART2_DIAGRAM_URL],
      ['ammeter', PART2_AMMETER_URL],
      ['voltmeter', PART2_VOLTMETER_URL],
      ['resistor', PART2_RESISTOR_URL],
      ['lastFrame', PART2_LAST_FRAME_URL],
      ['sketchCutout', PART2_SKETCH_CUTOUT_URL],
      ['dualVoltDiagram', PART2_DUAL_VOLT_DIAGRAM_URL],
      ['ammeterCircuitDiagram', PART2_AMMETER_CIRCUIT_URL],
      ['parallelAmmCircuitDiagram', PART2_PARALLEL_AMM_CIRCUIT_URL],
      ['pointerHand', PART2_POINTER_HAND_URL],
      ['switchImg', PART2_SWITCH_URL],
    ];
    const loadOne = ([key, url]: [keyof Part2Assets, string]) =>
      new Promise<[keyof Part2Assets, HTMLImageElement | null]>((resolve) => {
        const img = new Image();
        img.onload = () => resolve([key, img.naturalWidth > 0 ? img : null]);
        img.onerror = () => {
          console.error(`Failed to load Part 2 asset: ${key}`);
          resolve([key, null]);
        };
        img.src = url;
      });

    Promise.all(entries.map(loadOne)).then((results) => {
      if (cancelled) return;
      const next: Part2Assets = {
        diagram: null,
        ammeter: null,
        voltmeter: null,
        resistor: null,
        lastFrame: null,
        sketchCutout: null,
        dualVoltDiagram: null,
        ammeterCircuitDiagram: null,
        parallelAmmCircuitDiagram: null,
        pointerHand: null,
        switchImg: null,
      };
      for (const [key, img] of results) {
        next[key] = img;
      }
      if (next.diagram) setDiagramImg(next.diagram);
      setPart2Assets(next);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Ensure Noto Sans SC Black & Comic Neue regular fallback fonts load cleanly
  useEffect(() => {
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.allSettled([
        document.fonts.load('900 92px "Noto Sans SC"', '如何测量小灯泡额定功率？'),
        document.fonts.load('400 120px "Comic Neue"', 'PeUeIUR0=·?'),
        document.fonts.load('700 120px "Comic Neue"', 'PeUeIUR0=·?'),
        document.fonts.load('400 64px "ZCOOL KuaiLe"', '伏阻法安阻法'),
      ]).then(() => {
        if (!cancelled) setFontRevision((r) => r + 1);
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  // Part 1 locked baked title frames
  const baked = useMemo(() => {
    void fontRevision;
    return bakeBoilFrames(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    config.text,
    config.paletteId,
    config.layoutMode,
    config.fontSize,
    config.letterSpacing,
    config.wobbleAmount,
    config.roughness,
    config.stripeSpacing,
    config.speckleIntensity,
    config.showShadow,
    fontRevision,
  ]);

  // Part 2 reuses every single Part 1 parameter; optionally swaps fill to ice-white for crisp contrast on blue grid
  const bakedPart2 = useMemo(() => {
    if (part2Config.titleColorMode === 'match-part1') return baked;
    return bakeBoilFrames({ ...config, paletteId: 'blueprint-banner' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    part2Config.titleColorMode,
    baked,
    config.text,
    config.layoutMode,
    config.fontSize,
    config.letterSpacing,
    config.wobbleAmount,
    config.roughness,
    config.stripeSpacing,
    config.speckleIntensity,
    config.showShadow,
    fontRevision,
  ]);

  const handleChangeConfig = useCallback((patch: Partial<TitleConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetAll = useCallback(() => {
    setConfig(DEFAULT_TITLE_CONFIG);
  }, []);

  const handleChangePart2 = useCallback((patch: Partial<Part2Config>) => {
    setPart2Config((prev) => {
      const next = { ...prev, ...patch };
      if (patch.durationSec === undefined && prev.animateEntrance) {
        let delta = 0;
        if (typeof patch.transitionDurationSec === 'number') {
          delta += patch.transitionDurationSec - prev.transitionDurationSec;
        }
        if (typeof patch.centerHoldDurationSec === 'number') {
          delta += patch.centerHoldDurationSec - prev.centerHoldDurationSec;
        }
        if (delta !== 0) {
          const adjusted = Math.round((prev.durationSec + delta) * 4) / 4;
          next.durationSec = Math.max(7.5, Math.min(160.0, adjusted));
        }
      }
      return next;
    });
  }, []);

  const handleSeekCue = useCallback((timeSec: number) => {
    setSeekSignal({ time: timeSec, nonce: Date.now() });
  }, []);

  const handleSeekPart2Cue = useCallback((timeSec: number) => {
    setPart2SeekSignal({ time: timeSec, nonce: Date.now() });
  }, []);

  const handleExportCurrent = async () => {
    if (exportState) return;
    setExportError(null);
    const controller = new AbortController();
    exportAbortRef.current = controller;

    if (tab === 'part2') {
      setExportState({ progress: 0.01, statusText: '正在准备第2段视频…' });
      try {
        const result = await exportPart2Video(
          bakedPart2,
          config,
          part2Assets,
          part2Config,
          (p) => setExportState(p),
          controller.signal,
          baked,
        );
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2500);
        setExportState(null);
      } catch (err) {
        setExportState(null);
        const msg = err instanceof Error ? err.message : '导出失败，请重试';
        if (msg !== '已取消导出') setExportError(msg);
      } finally {
        exportAbortRef.current = null;
      }
      return;
    }

    setExportState({ progress: 0.01, statusText: '正在准备 26s 视频轨道…' });
    try {
      const result = await exportCompositeVideo(
        MAIN_VIDEO_URL,
        baked,
        config,
        (p) => setExportState(p),
        controller.signal,
      );
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
      setExportState(null);
    } catch (err) {
      setExportState(null);
      const msg = err instanceof Error ? err.message : '导出失败，请重试';
      if (msg !== '已取消导出') setExportError(msg);
    } finally {
      exportAbortRef.current = null;
    }
  };

  const handleCancelExport = () => {
    exportAbortRef.current?.abort();
  };

  const handleExportPart1Snapshot = () => {
    const vid = videoRef.current;
    if (!vid) return;
    exportCompositeSnapshot(vid, baked, config, timelineTimeRef.current);
  };

  const handleExportPart2Snapshot = () => {
    exportPart2Snapshot(bakedPart2, config, part2Assets, part2Config, part2TimeRef.current, baked);
  };
  void diagramImg;

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'part1', label: '第1段（26s）' },
    { id: 'part2', label: '第2段（蓝图）' },
    { id: 'compare', label: '同屏对比' },
    { id: 'closeup', label: '细节放大' },
  ];

  const stageMode: StageMode =
    tab === 'compare' ? 'compare' : tab === 'closeup' ? 'closeup' : 'preview';

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#181B22]">
      {/* Clean 3-zone top navigation bar */}
      <header className="sticky top-0 z-20 border-b border-[#E2E6EE] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <span className="text-[15px] font-bold tracking-tight text-[#181B22] whitespace-nowrap shrink-0">
            手绘标题合成台
          </span>

          <nav
            aria-label="视图切换"
            className="flex items-center gap-5 text-sm"
          >
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExportError(null);
                    setTab(item.id);
                  }}
                  className={`relative py-4 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#1E408A]'
                      : 'text-[#5E6573] hover:text-[#181B22]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E408A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleExportCurrent}
            disabled={exportState !== null}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#1E408A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#17336F] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {exportState !== null
              ? `导出 ${Math.round(exportState.progress * 100)}%`
              : tab === 'part2'
                ? '导出第2段'
                : '导出配音视频'}
          </button>
        </div>
      </header>

      {/* Main two-zone workspace */}
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="text-lg font-semibold tracking-tight text-[#181B22] [text-wrap:balance]">
            如何测量小灯泡额定功率？
          </h1>
          <p className="text-xs text-[#646B7A]">
            {tab === 'part2'
              ? `第2段 · 第1段结尾 → ${part2Config.transitionDurationSec.toFixed(1)}s分步转场 → 左移缩小 + 工具区动画`
              : '第1段 · 0–11s 电路动画 · 11–26s 公式推导与配音'}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_368px]">
          <div className="flex min-w-0 flex-col justify-center">
            {tab === 'part2' ? (
              <Part2Stage
                bakedTitle={bakedPart2}
                part1BakedTitle={baked}
                titleConfig={config}
                part2Config={part2Config}
                assets={part2Assets}
                timeRef={part2TimeRef}
                seekSignal={part2SeekSignal}
                onTimelineTick={setPart2CurrentTime}
              />
            ) : (
              <CompositeStage
                mode={stageMode}
                baked={baked}
                config={config}
                videoRef={videoRef}
                timelineTimeRef={timelineTimeRef}
                seekSignal={seekSignal}
                onTimelineTick={setCurrentTime}
                onToggleGuide={() =>
                  setConfig((prev) => ({
                    ...prev,
                    showReferenceGuide: !prev.showReferenceGuide,
                  }))
                }
              />
            )}
          </div>

          {tab === 'part2' ? (
            <Part2Controls
              config={part2Config}
              currentTime={part2CurrentTime}
              onSeek={handleSeekPart2Cue}
              onChange={handleChangePart2}
              onExportVideo={handleExportCurrent}
              onCancelExport={handleCancelExport}
              onExportSnapshot={handleExportPart2Snapshot}
              exportState={exportState}
              exportError={exportError}
            />
          ) : (
            <ControlDeck
              config={config}
              isLocked={isLocked}
              onToggleLock={() => setIsLocked((prev) => !prev)}
              currentTime={currentTime}
              onChange={handleChangeConfig}
              onResetAll={handleResetAll}
              onSeek={handleSeekCue}
              onExportVideo={handleExportCurrent}
              onCancelExport={handleCancelExport}
              onExportSnapshot={handleExportPart1Snapshot}
              exportState={exportState}
              exportError={exportError}
            />
          )}
        </div>
      </main>
    </div>
  );
}
