import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Repeat, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type BakedBoilFrames,
  type TitleConfig,
} from '../lib/hatchedBoilText';
import { getCachedMediaObjectUrl } from '../lib/mediaCache';
import {
  PART2_DING2_START_SEC,
  PART2_DING2_URL,
  PART2_DING_START_SEC,
  PART2_DING_URL,
  PART2_SWITCH_CLICK1_START_SEC,
  PART2_SWITCH_CLICK2_START_SEC,
  PART2_SWITCH_CLICK3_START_SEC,
  PART2_SWITCH_CLICK4_START_SEC,
  PART2_SWITCH_CLICK_URL,
  PART2_VOICEOVER2_START_SEC,
  PART2_VOICEOVER2_URL,
  PART2_VOICEOVER3_START_SEC,
  PART2_VOICEOVER3_URL,
  PART2_VOICEOVER4_START_SEC,
  PART2_VOICEOVER4_URL,
  PART2_VOICEOVER5_START_SEC,
  PART2_VOICEOVER5_URL,
  PART2_VOICEOVER6_START_SEC,
  PART2_VOICEOVER6_URL,
  PART2_VOICEOVER7_START_SEC,
  PART2_VOICEOVER7_URL,
  PART2_VOICEOVER8_START_SEC,
  PART2_VOICEOVER8_URL,
  PART2_VOICEOVER9_START_SEC,
  PART2_VOICEOVER9_URL,
  PART2_VOICEOVER_START_SEC,
  PART2_VOICEOVER_URL,
  drawPart2Frame,
  getPart2Cues,
  type Part2Assets,
  type Part2Config,
} from '../lib/part2Renderer';

interface Part2StageProps {
  bakedTitle: BakedBoilFrames;
  part1BakedTitle?: BakedBoilFrames;
  titleConfig: TitleConfig;
  part2Config: Part2Config;
  assets: Part2Assets;
  timeRef: React.MutableRefObject<number>;
  seekSignal: { time: number; nonce: number } | null;
  onTimelineTick: (t: number) => void;
}

const AUDIO_TRACKS = [
  { url: PART2_VOICEOVER_URL, startSec: PART2_VOICEOVER_START_SEC, fallbackDur: 13.35 },
  { url: PART2_VOICEOVER2_URL, startSec: PART2_VOICEOVER2_START_SEC, fallbackDur: 15.12 },
  { url: PART2_VOICEOVER3_URL, startSec: PART2_VOICEOVER3_START_SEC, fallbackDur: 24.15 },
  { url: PART2_DING_URL, startSec: PART2_DING_START_SEC, fallbackDur: 0.95 },
  { url: PART2_VOICEOVER4_URL, startSec: PART2_VOICEOVER4_START_SEC, fallbackDur: 16.82 },
  { url: PART2_VOICEOVER5_URL, startSec: PART2_VOICEOVER5_START_SEC, fallbackDur: 9.72 },
  { url: PART2_VOICEOVER6_URL, startSec: PART2_VOICEOVER6_START_SEC, fallbackDur: 12.22 },
  { url: PART2_VOICEOVER7_URL, startSec: PART2_VOICEOVER7_START_SEC, fallbackDur: 9.68 },
  { url: PART2_VOICEOVER8_URL, startSec: PART2_VOICEOVER8_START_SEC, fallbackDur: 16.36 },
  { url: PART2_VOICEOVER9_URL, startSec: PART2_VOICEOVER9_START_SEC, fallbackDur: 20.26 },
  { url: PART2_DING2_URL, startSec: PART2_DING2_START_SEC, fallbackDur: 0.85 },
  { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK1_START_SEC, fallbackDur: 0.22 },
  { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK2_START_SEC, fallbackDur: 0.22 },
  { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK3_START_SEC, fallbackDur: 0.22 },
  { url: PART2_SWITCH_CLICK_URL, startSec: PART2_SWITCH_CLICK4_START_SEC, fallbackDur: 0.22 },
] as const;

const TRACK_PREFETCH_LEAD_SEC = 4.0;

function formatTime(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export function Part2Stage({
  bakedTitle,
  part1BakedTitle,
  titleConfig,
  part2Config,
  assets,
  timeRef,
  seekSignal,
  onTimelineTick,
}: Part2StageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRefs = useRef<(HTMLAudioElement | null)[]>(Array(AUDIO_TRACKS.length).fill(null));
  const trackLoadStartedRef = useRef<boolean[]>(Array(AUDIO_TRACKS.length).fill(false));
  const trackReadyRef = useRef<boolean[]>(Array(AUDIO_TRACKS.length).fill(false));
  const mountedRef = useRef(true);
  const autoplayBlockedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const isPlayingRef = useRef(isPlaying);
  const isLoopingRef = useRef(isLooping);
  const isMutedRef = useRef(isMuted);

  // Keep latest render props in refs so the RAF loop mounts once and never tears down on asset/slider updates
  const bakedTitleRef = useRef(bakedTitle);
  const part1BakedTitleRef = useRef(part1BakedTitle);
  const titleConfigRef = useRef(titleConfig);
  const part2ConfigRef = useRef(part2Config);
  const assetsRef = useRef(assets);
  const onTimelineTickRef = useRef(onTimelineTick);

  bakedTitleRef.current = bakedTitle;
  part1BakedTitleRef.current = part1BakedTitle;
  titleConfigRef.current = titleConfig;
  part2ConfigRef.current = part2Config;
  assetsRef.current = assets;
  onTimelineTickRef.current = onTimelineTick;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    for (const audio of audioRefs.current) {
      if (audio) audio.muted = isMuted;
    }
  }, [isMuted]);

  const tryPlayAudio = useCallback((audio: HTMLAudioElement) => {
    if (isMutedRef.current || autoplayBlockedRef.current) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError') {
          autoplayBlockedRef.current = true;
        }
      });
    }
  }, []);

  const syncSingleAudio = useCallback(
    (
      idx: number,
      t: number,
      shouldPlay: boolean,
    ) => {
      const audio = audioRefs.current[idx];
      if (!audio || !trackReadyRef.current[idx]) return;
      const track = AUDIO_TRACKS[idx];
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.fallbackDur;
      const audioTime = t - track.startSec;
      audio.muted = isMutedRef.current;

      if (audioTime < 0) {
        if (!audio.paused) audio.pause();
        if (audio.readyState >= 1 && !audio.seeking && Math.abs(audio.currentTime) > 0.05) {
          try {
            audio.currentTime = 0;
          } catch {
            // ignore before metadata loaded
          }
        }
        return;
      }
      if (audioTime >= dur) {
        if (!audio.paused) audio.pause();
        if (audio.readyState >= 1 && !audio.seeking && Math.abs(audio.currentTime - dur) > 0.08) {
          try {
            audio.currentTime = dur;
          } catch {
            // ignore
          }
        }
        return;
      }
      if (autoplayBlockedRef.current && shouldPlay) {
        return;
      }
      if (audio.readyState >= 1 && !audio.seeking && Math.abs(audio.currentTime - audioTime) > 0.18) {
        try {
          audio.currentTime = Math.max(0, audioTime);
        } catch {
          // ignore before metadata loaded
        }
      }
      if (shouldPlay) {
        if (audio.paused) {
          tryPlayAudio(audio);
        }
      } else if (!audio.paused) {
        audio.pause();
      }
    },
    [tryPlayAudio],
  );

  // Lazily fetch each WAV file ONCE into a local blob: URL right before its cue window.
  // Once attached as a blob: URL, seeking/looping/scrubbing makes ZERO HTTP requests.
  const ensureTrackLoaded = useCallback(
    (idx: number) => {
      if (trackLoadStartedRef.current[idx]) return;
      const audio = audioRefs.current[idx];
      if (!audio) return;
      trackLoadStartedRef.current[idx] = true;
      const track = AUDIO_TRACKS[idx];

      getCachedMediaObjectUrl(track.url)
        .then((blobUrl) => {
          if (!mountedRef.current) return;
          const el = audioRefs.current[idx];
          if (!el) return;
          el.muted = isMutedRef.current;
          el.src = blobUrl;
          trackReadyRef.current[idx] = true;
          const onReady = () => {
            if (!mountedRef.current) return;
            syncSingleAudio(idx, timeRef.current, isPlayingRef.current);
          };
          el.addEventListener('loadedmetadata', onReady, { once: true });
          el.load();
        })
        .catch(() => {
          trackLoadStartedRef.current[idx] = false;
        });
    },
    [syncSingleAudio, timeRef],
  );

  const ensureTracksForTime = useCallback(
    (t: number) => {
      for (let i = 0; i < AUDIO_TRACKS.length; i++) {
        if (trackLoadStartedRef.current[i]) continue;
        const track = AUDIO_TRACKS[i];
        if (
          t >= track.startSec - TRACK_PREFETCH_LEAD_SEC &&
          t < track.startSec + track.fallbackDur + 1.0
        ) {
          ensureTrackLoaded(i);
        }
      }
    },
    [ensureTrackLoaded],
  );

  const syncAudioToTime = useCallback(
    (t: number, shouldPlay: boolean) => {
      ensureTracksForTime(t);
      for (let i = 0; i < AUDIO_TRACKS.length; i++) {
        syncSingleAudio(i, t, shouldPlay);
      }
    },
    [ensureTracksForTime, syncSingleAudio],
  );

  // Unlock browser autoplay cleanly on the first user gesture anywhere in the window
  useEffect(() => {
    const unlock = () => {
      if (!autoplayBlockedRef.current) return;
      autoplayBlockedRef.current = false;
      if (isPlayingRef.current && !isMutedRef.current) {
        syncAudioToTime(timeRef.current, true);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [syncAudioToTime, timeRef]);

  useEffect(() => {
    if (!seekSignal) return;
    autoplayBlockedRef.current = false;
    const clamped = Math.max(0, Math.min(part2ConfigRef.current.durationSec, seekSignal.time));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    onTimelineTickRef.current(clamped);
    syncAudioToTime(clamped, isPlayingRef.current);
  }, [seekSignal, syncAudioToTime, timeRef]);

  // Mount-once playback + render loop (no teardown/re-sync cascades when assets finish loading)
  useEffect(() => {
    const initCanvas = canvasRef.current;
    if (initCanvas) {
      initCanvas.width = CANVAS_WIDTH;
      initCanvas.height = CANVAS_HEIGHT;
      const initCtx = initCanvas.getContext('2d');
      if (initCtx) {
        try {
          drawPart2Frame(
            initCtx,
            bakedTitleRef.current,
            titleConfigRef.current,
            assetsRef.current,
            part2ConfigRef.current,
            timeRef.current,
            part1BakedTitleRef.current,
          );
        } catch (err) {
          console.error('Part2 initial render error:', err);
        }
      }
    }

    let rafId = 0;
    let lastPerf = performance.now();
    let lastUi = 0;
    const lastAudioSync = Array<number>(AUDIO_TRACKS.length).fill(0);

    syncAudioToTime(timeRef.current, isPlayingRef.current);

    const resetAllAudio = () => {
      for (let i = 0; i < audioRefs.current.length; i++) {
        const audio = audioRefs.current[i];
        if (!audio || !trackReadyRef.current[i]) continue;
        if (!audio.paused) audio.pause();
        if (audio.readyState >= 1 && !audio.seeking && Math.abs(audio.currentTime) > 0.05) {
          try {
            audio.currentTime = 0;
          } catch {
            // ignore
          }
        }
      }
    };

    const tickAudioTrack = (idx: number, videoTime: number, now: number) => {
      const audio = audioRefs.current[idx];
      if (!audio || !trackReadyRef.current[idx] || !isPlayingRef.current) return;
      const track = AUDIO_TRACKS[idx];
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.fallbackDur;
      const audioTime = videoTime - track.startSec;
      if (audioTime < 0 || audioTime >= dur) {
        if (!audio.paused) audio.pause();
        return;
      }
      if (autoplayBlockedRef.current || isMutedRef.current) {
        return;
      }
      if (audio.paused) {
        if (audio.readyState >= 1 && !audio.seeking && Math.abs(audio.currentTime - audioTime) > 0.18) {
          try {
            audio.currentTime = audioTime;
          } catch {
            // ignore
          }
        }
        tryPlayAudio(audio);
        return;
      }
      if (
        !audio.seeking &&
        audio.readyState >= 3 &&
        now - lastAudioSync[idx] > 2000 &&
        Math.abs(audio.currentTime - audioTime) > 0.6
      ) {
        try {
          audio.currentTime = audioTime;
        } catch {
          // ignore
        }
        lastAudioSync[idx] = now;
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;

      const durationSec = part2ConfigRef.current.durationSec;
      let t = timeRef.current;
      if (isPlayingRef.current) {
        t += dt;
        if (t >= durationSec) {
          if (isLoopingRef.current) {
            t = 0;
            resetAllAudio();
          } else {
            t = durationSec;
            isPlayingRef.current = false;
            setIsPlaying(false);
            for (const audio of audioRefs.current) {
              audio?.pause();
            }
          }
        }
        timeRef.current = t;
      }

      if (now - lastUi > 55) {
        lastUi = now;
        setCurrentTime(t);
        onTimelineTickRef.current(t);
        ensureTracksForTime(t);
        for (let i = 0; i < AUDIO_TRACKS.length; i++) {
          tickAudioTrack(i, t, now);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          try {
            drawPart2Frame(
              ctx,
              bakedTitleRef.current,
              titleConfigRef.current,
              assetsRef.current,
              part2ConfigRef.current,
              t,
              part1BakedTitleRef.current,
            );
          } catch (err) {
            console.error('Part2 render error:', err);
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      for (const audio of audioRefs.current) {
        audio?.pause();
      }
    };
  }, [ensureTracksForTime, syncAudioToTime, timeRef, tryPlayAudio]);

  const handleTogglePlay = () => {
    autoplayBlockedRef.current = false;
    const nextPlaying = !isPlaying;
    let t = timeRef.current;
    if (nextPlaying && t >= part2Config.durationSec - 0.05) {
      t = 0;
      timeRef.current = 0;
      setCurrentTime(0);
      onTimelineTick(0);
    }
    setIsPlaying(nextPlaying);
    isPlayingRef.current = nextPlaying;
    syncAudioToTime(t, nextPlaying);
  };

  const handleReplay = () => {
    autoplayBlockedRef.current = false;
    timeRef.current = 0;
    setCurrentTime(0);
    onTimelineTick(0);
    setIsPlaying(true);
    isPlayingRef.current = true;
    syncAudioToTime(0, true);
  };

  const handleScrub = (val: number) => {
    autoplayBlockedRef.current = false;
    timeRef.current = val;
    setCurrentTime(val);
    onTimelineTick(val);
    syncAudioToTime(val, isPlayingRef.current);
  };

  const handleToggleMute = () => {
    autoplayBlockedRef.current = false;
    const next = !isMuted;
    setIsMuted(next);
    isMutedRef.current = next;
    for (const audio of audioRefs.current) {
      if (audio) audio.muted = next;
    }
    if (!next && isPlayingRef.current) {
      syncAudioToTime(timeRef.current, true);
    }
  };

  const cues = getPart2Cues(part2Config);
  const activeCueLabel = (() => {
    for (let i = cues.length - 1; i >= 0; i--) {
      if (currentTime >= cues[i].time) return cues[i].label;
    }
    return cues[0].label;
  })();

  return (
    <div className="flex flex-col items-center gap-4">
      {AUDIO_TRACKS.map((track, idx) => (
        <audio
          key={`${track.url}-${track.startSec}`}
          ref={(el) => {
            audioRefs.current[idx] = el;
          }}
          preload="none"
          muted={isMuted}
          className="hidden"
        />
      ))}
      <div className="w-full max-w-[380px] sm:max-w-[400px] lg:max-w-[410px]">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#163A84] shadow-[0_8px_30px_rgba(15,23,42,0.14)] ring-1 ring-black/10">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            aria-label="第2段蓝图电路与工具区动画预览"
            className="block h-full w-full"
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-[#5E6573]">
          <span>{activeCueLabel}</span>
          <span className="font-mono tabular-nums">
            1080 × 1920 · {part2Config.durationSec.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Transport controls */}
      <div className="flex w-full max-w-[440px] items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? '暂停' : '播放'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E408A] text-white transition-colors hover:bg-[#17336F]"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
        </button>

        <button
          type="button"
          onClick={handleReplay}
          aria-label="从头重播"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D7DCE5] bg-white text-[#2B3240] transition-colors hover:bg-[#F1F3F7]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <div className="flex flex-1 flex-col gap-1">
          <input
            type="range"
            min={0}
            max={part2Config.durationSec}
            step={0.05}
            value={Math.min(currentTime, part2Config.durationSec)}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label="第2段进度"
            className="studio-slider"
          />
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#5E6573]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(part2Config.durationSec)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? '开启配音' : '静音'}
          aria-pressed={!isMuted}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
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
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            isLooping
              ? 'border-[#1E408A]/30 bg-[#1E408A]/8 text-[#1E408A]'
              : 'border-[#D7DCE5] bg-white text-[#5E6573] hover:bg-[#F1F3F7]'
          }`}
        >
          <Repeat className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
