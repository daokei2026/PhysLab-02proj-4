import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Repeat, RotateCcw, Ruler, Volume2, VolumeX } from 'lucide-react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type BakedBoilFrames,
  type TitleConfig,
  drawTitleOverlay,
} from '../lib/hatchedBoilText';
import {
  STORYBOARD_CUES,
  TOTAL_DURATION,
  VIDEO_SEGMENT_DURATION,
  drawFormulaStoryboard,
} from '../lib/formulaOverlay';
import { LAST_FRAME_URL, VOICEOVER_URL } from '../lib/videoExporter';
import { getCachedMediaObjectUrl } from '../lib/mediaCache';

export const MAIN_VIDEO_URL = '/assets/aistudio/circuit-animation-slowed-11s.mp4';
export const REF_VIDEO_URL = '/assets/aistudio/___01__Sequence_01__e8c4da88.mp4';

export type StageMode = 'preview' | 'compare' | 'closeup';

interface CompositeStageProps {
  mode: StageMode;
  baked: BakedBoilFrames;
  config: TitleConfig;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  timelineTimeRef: React.MutableRefObject<number>;
  seekSignal: { time: number; nonce: number } | null;
  onTimelineTick: (t: number) => void;
  onToggleGuide: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00.0';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export function CompositeStage({
  mode,
  baked,
  config,
  videoRef,
  timelineTimeRef,
  seekSignal,
  onTimelineTick,
  onToggleGuide,
}: CompositeStageProps) {
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const closeupCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const refVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const isLoopingRef = useRef(isLooping);
  const isMutedRef = useRef(isMuted);
  const autoplayBlockedRef = useRef(false);
  const audioBlobReadyRef = useRef(false);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);
  useEffect(() => {
    isMutedRef.current = isMuted;
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Fetch Part 1 voiceover ONCE into a local blob: URL so seeking/looping makes zero HTTP requests
  useEffect(() => {
    let cancelled = false;
    getCachedMediaObjectUrl(VOICEOVER_URL)
      .then((blobUrl) => {
        if (cancelled || !audioRef.current) return;
        audioRef.current.src = blobUrl;
        audioBlobReadyRef.current = true;
        audioRef.current.load();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Unlock unmuted audio cleanly on the first user gesture
  useEffect(() => {
    const unlock = () => {
      if (!autoplayBlockedRef.current) return;
      autoplayBlockedRef.current = false;
      const aud = audioRef.current;
      if (aud && audioBlobReadyRef.current && isPlayingRef.current && !isMutedRef.current) {
        try {
          aud.currentTime = timelineTimeRef.current;
        } catch {
          // ignore
        }
        aud.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [timelineTimeRef]);

  // Unified 0 -> 26.0s playback engine synced tightly with videoRef (0-11s) + held frame (11-26s)
  useEffect(() => {
    let rafId = 0;
    let lastPerf = performance.now();
    let lastUiReport = 0;
    let lastVidPlayAttempt = 0;
    let lastAudSync = 0;
    const startWall = performance.now();

    const tryPlayAud = (aud: HTMLAudioElement) => {
      if (isMutedRef.current || autoplayBlockedRef.current || !audioBlobReadyRef.current) return;
      aud.play().catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError') {
          autoplayBlockedRef.current = true;
        }
      });
    };

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;

      const vid = videoRef.current;
      let t = timelineTimeRef.current;

      const aud = audioRef.current;
      if (isPlayingRef.current) {
        if (t < VIDEO_SEGMENT_DURATION) {
          if (vid && vid.readyState >= 2) {
            if (vid.paused && now - lastVidPlayAttempt > 500) {
              lastVidPlayAttempt = now;
              vid.play().catch(() => {});
            }
            if (vid.ended || vid.currentTime >= VIDEO_SEGMENT_DURATION - 0.03) {
              t = VIDEO_SEGMENT_DURATION;
              vid.pause();
            } else {
              t = vid.currentTime;
            }
          } else {
            t = Math.min(VIDEO_SEGMENT_DURATION, t + dt);
          }
        } else {
          if (vid && !vid.paused) vid.pause();
          t += dt;
          if (t >= TOTAL_DURATION) {
            if (isLoopingRef.current) {
              t = 0;
              if (vid) {
                vid.currentTime = 0;
                vid.play().catch(() => {});
              }
              if (aud && audioBlobReadyRef.current) {
                aud.currentTime = 0;
                tryPlayAud(aud);
              }
            } else {
              t = TOTAL_DURATION;
              isPlayingRef.current = false;
              setIsPlaying(false);
              if (aud) aud.pause();
            }
          }
        }
        // Keep denoised voiceover gently locked in sync without hammering blocked autoplay
        if (
          aud &&
          audioBlobReadyRef.current &&
          !isMutedRef.current &&
          !autoplayBlockedRef.current &&
          aud.readyState >= 1 &&
          now - lastAudSync > 250
        ) {
          if (aud.paused && t < TOTAL_DURATION - 0.05) {
            lastAudSync = now;
            if (Math.abs(aud.currentTime - t) > 0.18) {
              aud.currentTime = t;
            }
            tryPlayAud(aud);
          } else if (!aud.paused && Math.abs(aud.currentTime - t) > 0.35) {
            lastAudSync = now;
            aud.currentTime = t;
          }
        }
        timelineTimeRef.current = t;
      }

      // Report UI timecode at ~18Hz to keep React renders light
      if (now - lastUiReport > 55) {
        lastUiReport = now;
        setCurrentTime(t);
        onTimelineTick(t);
      }

      // Draw crisp 1080x1920 overlay (top wobbling title + 11s-26s formula storyboard)
      const overlay = overlayCanvasRef.current;
      const boilClock = isPlayingRef.current ? t : (now - startWall) / 1000;

      if (overlay) {
        const ctx = overlay.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          drawTitleOverlay(ctx, baked, config, boilClock, {
            drawGuide: config.showReferenceGuide,
          });
          drawFormulaStoryboard(ctx, t);
        }
      }

      const closeup = closeupCanvasRef.current;
      if (closeup) {
        const cCtx = closeup.getContext('2d');
        if (cCtx) {
          cCtx.fillStyle = '#F9FBF5';
          cCtx.fillRect(0, 0, CANVAS_WIDTH, 320);
          drawTitleOverlay(cCtx, baked, { ...config, yCenterPct: 8.3 }, boilClock, {
            drawGuide: config.showReferenceGuide,
          });
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [baked, config, onTimelineTick, timelineTimeRef, videoRef]);

  // Keep reference video synchronized in compare/closeup modes
  useEffect(() => {
    const refVid = refVideoRef.current;
    if (refVid && (mode === 'compare' || mode === 'closeup')) {
      if (isPlaying) refVid.play().catch(() => {});
      else refVid.pause();
    }
  }, [isPlaying, mode]);

  const applySeek = (target: number) => {
    autoplayBlockedRef.current = false;
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, target));
    timelineTimeRef.current = clamped;
    setCurrentTime(clamped);
    onTimelineTick(clamped);

    const vid = videoRef.current;
    if (vid) {
      if (clamped < VIDEO_SEGMENT_DURATION) {
        vid.currentTime = clamped;
        if (isPlayingRef.current) vid.play().catch(() => {});
      } else {
        vid.pause();
        if (vid.readyState >= 1) {
          vid.currentTime = Math.max(0, VIDEO_SEGMENT_DURATION - 0.05);
        }
      }
    }

    const aud = audioRef.current;
    if (aud && audioBlobReadyRef.current) {
      aud.currentTime = Math.min(TOTAL_DURATION, clamped);
      if (isPlayingRef.current && !isMutedRef.current) {
        aud.play().catch(() => {});
      }
    }
  };

  // Handle external storyboard cue jumps
  useEffect(() => {
    if (!seekSignal) return;
    applySeek(seekSignal.time);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekSignal]);

  const handleTogglePlay = () => {
    autoplayBlockedRef.current = false;
    const vid = videoRef.current;
    const refVid = refVideoRef.current;
    const aud = audioRef.current;
    if (isPlaying) {
      if (vid) vid.pause();
      if (refVid) refVid.pause();
      if (aud) aud.pause();
      setIsPlaying(false);
    } else {
      if (timelineTimeRef.current >= TOTAL_DURATION - 0.05) {
        applySeek(0);
      } else if (vid && timelineTimeRef.current < VIDEO_SEGMENT_DURATION) {
        vid.play().catch(() => {});
      }
      if (aud && audioBlobReadyRef.current && !isMuted) {
        aud.currentTime = timelineTimeRef.current;
        aud.play().catch(() => {});
      }
      if (refVid && (mode === 'compare' || mode === 'closeup')) {
        refVid.play().catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  const handleReplay = () => {
    autoplayBlockedRef.current = false;
    applySeek(0);
    setIsPlaying(true);
    const vid = videoRef.current;
    const refVid = refVideoRef.current;
    const aud = audioRef.current;
    if (vid) vid.play().catch(() => {});
    if (aud && audioBlobReadyRef.current && !isMuted) {
      aud.currentTime = 0;
      aud.play().catch(() => {});
    }
    if (refVid) {
      refVid.currentTime = 0;
      refVid.play().catch(() => {});
    }
  };

  const handleToggleMute = () => {
    autoplayBlockedRef.current = false;
    setIsMuted((prev) => {
      const next = !prev;
      const aud = audioRef.current;
      if (aud) {
        aud.muted = next;
        if (!next && audioBlobReadyRef.current && isPlayingRef.current) {
          aud.currentTime = timelineTimeRef.current;
          aud.play().catch(() => {});
        }
      }
      return next;
    });
  };

  const inHoldSegment = currentTime >= VIDEO_SEGMENT_DURATION;

  const activeCueLabel = (() => {
    for (let i = STORYBOARD_CUES.length - 1; i >= 0; i--) {
      if (currentTime >= STORYBOARD_CUES[i].time) return STORYBOARD_CUES[i].label;
    }
    return STORYBOARD_CUES[0].label;
  })();

  const mainVideoElement = (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#F9FBF5] shadow-[0_8px_30px_rgba(15,23,42,0.09)] ring-1 ring-black/8">
      <video
        ref={videoRef}
        src={MAIN_VIDEO_URL}
        muted
        playsInline
        autoPlay
        preload="auto"
        onLoadedMetadata={() => setIsReady(true)}
        onEnded={() => {
          if (timelineTimeRef.current < VIDEO_SEGMENT_DURATION) {
            timelineTimeRef.current = VIDEO_SEGMENT_DURATION;
          }
        }}
        className="h-full w-full object-cover"
      />
      {/* Crisp static final frame shown seamlessly from 11.0s to 26.0s */}
      <img
        src={LAST_FRAME_URL}
        alt="电路实验定格画面"
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-75 ${
          inHoldSegment ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <canvas
        ref={overlayCanvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        aria-label={`动态标题与公式演示：${config.text}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F9FBF5] text-sm text-[#5A6270]">
          正在载入电路动画…
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-4">
      {mode === 'preview' && (
        <div className="w-full max-w-[380px] sm:max-w-[400px] lg:max-w-[410px]">
          {mainVideoElement}
          <div className="mt-2.5 flex items-center justify-between text-xs text-[#5E6573]">
            <span>{activeCueLabel}</span>
            <span className="font-mono tabular-nums">1080 × 1920 · 26.0s</span>
          </div>
        </div>
      )}

      {mode === 'compare' && (
        <div className="grid w-full max-w-[780px] grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col">
            {mainVideoElement}
            <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-[#1E408A]">
              <span>当前合成效果 · {activeCueLabel}</span>
              <span className="font-mono font-normal tabular-nums text-[#5E6573]">26.0s</span>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#183B82] shadow-[0_8px_30px_rgba(15,23,42,0.09)] ring-1 ring-black/8">
              <video
                ref={refVideoRef}
                src={REF_VIDEO_URL}
                muted
                playsInline
                autoPlay
                loop
                preload="auto"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-[#5E6573]">
              <span>参考原视频（序列01）</span>
              <span className="font-mono tabular-nums">y=7.0% · 1080 × 1920</span>
            </div>
          </div>
        </div>
      )}

      {mode === 'closeup' && (
        <div className="flex w-full max-w-[740px] flex-col gap-5">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-[#5E6573]">
              <span className="font-medium text-[#1E408A]">当前合成文字 · 顶部放大（已锁定）</span>
              <span className="font-mono tabular-nums">
                斜线 {config.stripeSpacing}px · 粗糙度 {config.roughness.toFixed(1)} · 斑点 {Math.round(config.speckleIntensity * 100)}%
              </span>
            </div>
            <div className="overflow-hidden rounded-xl bg-[#F9FBF5] ring-1 ring-[#DDE1E9]">
              <canvas
                ref={closeupCanvasRef}
                width={CANVAS_WIDTH}
                height={320}
                className="block h-auto w-full"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-[#5E6573]">
              <span className="font-medium text-[#2A303C]">参考原视频文字 · 顶部原画</span>
              <span className="font-mono tabular-nums">斜线 -38° · 手绘帧抖动 ~9 fps</span>
            </div>
            <div className="relative aspect-[1080/320] w-full overflow-hidden rounded-xl bg-[#183B82] ring-1 ring-[#DDE1E9]">
              <video
                ref={refVideoRef}
                src={REF_VIDEO_URL}
                muted
                playsInline
                autoPlay
                loop
                preload="auto"
                className="h-auto w-full object-cover object-top"
              />
            </div>
          </div>

          <video
            ref={videoRef}
            src={MAIN_VIDEO_URL}
            muted
            playsInline
            autoPlay
            preload="auto"
            onLoadedMetadata={() => setIsReady(true)}
            className="hidden"
          />
        </div>
      )}

      {/* Hidden synced denoised voiceover audio track (loaded once into a local blob: URL) */}
      <audio
        ref={audioRef}
        preload="none"
        muted={isMuted}
      />

      {/* Clean single-row transport bar for full 0 -> 26.0s timeline */}
      <div className="flex w-full max-w-[468px] flex-col gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? '暂停播放' : '开始播放'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E408A] text-white transition-colors hover:bg-[#17336F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/40"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="从头重播"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D7DCE5] bg-white text-[#2B3240] transition-colors hover:bg-[#F1F3F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/35"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="flex flex-1 flex-col gap-1">
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION}
              step={0.05}
              value={Math.min(currentTime, TOTAL_DURATION)}
              onChange={(e) => applySeek(Number(e.target.value))}
              aria-label="播放进度"
              className="studio-slider"
            />
            <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#5E6573]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(TOTAL_DURATION)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? '开启配音' : '静音配音'}
            aria-pressed={!isMuted}
            title={isMuted ? '开启配音' : '静音配音'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/35 ${
              !isMuted
                ? 'border-[#1E408A]/30 bg-[#1E408A]/8 text-[#1E408A]'
                : 'border-[#D7DCE5] bg-white text-[#5E6573] hover:bg-[#F1F3F7]'
            }`}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsLooping((prev) => !prev)}
            aria-label="循环播放"
            aria-pressed={isLooping}
            title="循环播放"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/35 ${
              isLooping
                ? 'border-[#1E408A]/30 bg-[#1E408A]/8 text-[#1E408A]'
                : 'border-[#D7DCE5] bg-white text-[#5E6573] hover:bg-[#F1F3F7]'
            }`}
          >
            <Repeat className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleGuide}
            aria-label="显示参考位置标尺"
            aria-pressed={config.showReferenceGuide}
            title="显示参考位置标尺"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E408A]/35 ${
              config.showReferenceGuide
                ? 'border-[#DC2626]/35 bg-[#DC2626]/8 text-[#B91C1C]'
                : 'border-[#D7DCE5] bg-white text-[#5E6573] hover:bg-[#F1F3F7]'
            }`}
          >
            <Ruler className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
