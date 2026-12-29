/**
 * Browser-side 1080x1920 full 26-second composite exporter with denoised voiceover audio.
 * - 0s – 11s: plays circuit-animation-slowed-11s.mp4 + locked wobbling title
 * - 11s – 26s: holds crisp circuit-last-frame.png + locked wobbling title + formula/fault storyboard
 * - Audio track: denoised voiceover_denoised.m4a muxed via AudioContext MediaStreamDestination
 */
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type BakedBoilFrames,
  type TitleConfig,
  drawTitleOverlay,
} from './hatchedBoilText';
import {
  TOTAL_DURATION,
  VIDEO_SEGMENT_DURATION,
  drawFormulaStoryboard,
} from './formulaOverlay';
import { getCachedMediaArrayBuffer } from './mediaCache';

export const LAST_FRAME_URL = '/assets/aistudio/circuit-last-frame.png';
export const VOICEOVER_URL = '/assets/aistudio/voiceover_denoised.m4a?v=3';

export interface ExportProgress {
  progress: number; // 0 to 1
  statusText: string;
}

function pickBestMimeType(withAudio: boolean): { mimeType: string; ext: string } {
  const candidates = withAudio
    ? [
        { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
        { mimeType: 'video/webm', ext: 'webm' },
        { mimeType: 'video/mp4', ext: 'mp4' },
      ]
    : [
        { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
        { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
        { mimeType: 'video/webm', ext: 'webm' },
        { mimeType: 'video/mp4', ext: 'mp4' },
      ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('定格底图加载失败'));
    img.src = url;
  });
}

export async function exportCompositeVideo(
  videoUrl: string,
  baked: BakedBoilFrames,
  config: TitleConfig,
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal,
): Promise<{ blob: Blob; filename: string; ext: string }> {
  const [lastFrameImg, video, audioBuffer] = await Promise.all([
    loadImage(LAST_FRAME_URL),
    new Promise<HTMLVideoElement>((resolve, reject) => {
      const v = document.createElement('video');
      v.src = videoUrl;
      v.crossOrigin = 'anonymous';
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';

      const onReady = () => {
        cleanup();
        resolve(v);
      };
      const onErr = () => {
        cleanup();
        reject(new Error('视频加载失败，无法导出'));
      };
      const cleanup = () => {
        v.removeEventListener('canplaythrough', onReady);
        v.removeEventListener('error', onErr);
      };
      v.addEventListener('canplaythrough', onReady);
      v.addEventListener('error', onErr);
      v.load();
    }),
    getCachedMediaArrayBuffer(VOICEOVER_URL, signal).catch(() => null),
  ]);

  if (signal?.aborted) throw new Error('已取消导出');

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持 Canvas2D 导出');

  // Set up combined video + denoised audio MediaStream
  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream();
  videoStream.getVideoTracks().forEach((track) => combinedStream.addTrack(track));

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let hasAudio = false;

  if (audioBuffer) {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      const decoded = await audioCtx.decodeAudioData(audioBuffer.slice(0));
      const dest = audioCtx.createMediaStreamDestination();
      audioSource = audioCtx.createBufferSource();
      audioSource.buffer = decoded;
      audioSource.connect(dest);
      dest.stream.getAudioTracks().forEach((track) => combinedStream.addTrack(track));
      hasAudio = true;
    } catch {
      // Proceed cleanly with video-only stream if browser denies Web Audio decode
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      audioSource = null;
    }
  }

  const { mimeType, ext } = pickBestMimeType(hasAudio);
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 2_000_000,
    ...(hasAudio ? { audioBitsPerSecond: 96_000 } : {}),
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  video.currentTime = 0;
  await new Promise<void>((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
  });

  ctx.fillStyle = '#F9FBF5';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.drawImage(video, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTitleOverlay(ctx, baked, config, 0, { drawGuide: false });

  onProgress({ progress: 0.01, statusText: '正在合成 26s 配音完整视频…' });

  return new Promise((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    let holdStartWall = 0;
    let inHoldPhase = false;

    const cleanup = () => {
      finished = true;
      cancelAnimationFrame(rafId);
      video.pause();
      if (audioSource) {
        try {
          audioSource.stop();
        } catch {
          // already stopped
        }
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      combinedStream.getTracks().forEach((t) => t.stop());
      videoStream.getTracks().forEach((t) => t.stop());
    };

    const onAbort = () => {
      if (finished) return;
      cleanup();
      if (recorder.state !== 'inactive') recorder.stop();
      reject(new Error('已取消导出'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    recorder.onerror = () => {
      cleanup();
      reject(new Error('视频编码过程中出现错误'));
    };

    recorder.onstop = () => {
      if (signal?.aborted) return;
      const blob = new Blob(chunks, { type: mimeType });
      resolve({
        blob,
        filename: `如何测量小灯泡额定功率_26s配音完整版.${ext}`,
        ext,
      });
    };

    const renderLoop = () => {
      if (finished) return;

      let t = 0;
      if (!inHoldPhase) {
        t = Math.min(VIDEO_SEGMENT_DURATION, video.currentTime);
        ctx.fillStyle = '#F9FBF5';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.drawImage(video, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        drawTitleOverlay(ctx, baked, config, t, { drawGuide: false });
        drawFormulaStoryboard(ctx, t);

        if (video.ended || video.currentTime >= VIDEO_SEGMENT_DURATION - 0.02) {
          inHoldPhase = true;
          video.pause();
          holdStartWall = performance.now();
        }
      } else {
        t = Math.min(
          TOTAL_DURATION,
          VIDEO_SEGMENT_DURATION + (performance.now() - holdStartWall) / 1000,
        );
        ctx.fillStyle = '#F9FBF5';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.drawImage(lastFrameImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        drawTitleOverlay(ctx, baked, config, t, { drawGuide: false });
        drawFormulaStoryboard(ctx, t);
      }

      const pct = Math.min(0.99, t / TOTAL_DURATION);
      onProgress({
        progress: pct,
        statusText: `正在合成 ${t.toFixed(1)}s / ${TOTAL_DURATION.toFixed(1)}s${hasAudio ? '（含去噪配音）' : ''}`,
      });

      if (t >= TOTAL_DURATION) {
        onProgress({ progress: 1, statusText: '正在打包 26s 配音完整视频…' });
        cleanup();
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 140);
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    recorder.start(100);
    if (audioCtx && audioSource) {
      audioCtx.resume().catch(() => {});
      audioSource.start(0);
    }

    video
      .play()
      .then(() => {
        rafId = requestAnimationFrame(renderLoop);
      })
      .catch((err) => {
        cleanup();
        reject(err);
      });
  });
}

export async function exportCompositeSnapshot(
  videoEl: HTMLVideoElement,
  baked: BakedBoilFrames,
  config: TitleConfig,
  timelineSec: number,
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F9FBF5';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (timelineSec >= VIDEO_SEGMENT_DURATION) {
    try {
      const img = await loadImage(LAST_FRAME_URL);
      ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } catch {
      if (videoEl.readyState >= 2) {
        ctx.drawImage(videoEl, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
    }
  } else if (videoEl.readyState >= 2) {
    ctx.drawImage(videoEl, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawTitleOverlay(ctx, baked, config, timelineSec, { drawGuide: false });
  drawFormulaStoryboard(ctx, timelineSec);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `如何测量小灯泡额定功率_${timelineSec.toFixed(1)}s.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
