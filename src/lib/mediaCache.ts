/**
 * In-memory media cache that downloads each audio asset at most once via a single
 * HTTP GET and serves <audio> elements from local blob: URLs.
 *
 * This completely eliminates Chrome's repeated HTTP 206 Range requests on seek,
 * scrub, loop, and autoplay-blocked retries (which otherwise flood the dev proxy
 * and trigger HTTP 429 / "rate exceeded").
 */

const blobPromiseCache = new Map<string, Promise<Blob>>();
const objectUrlPromiseCache = new Map<string, Promise<string>>();

export function getCachedMediaBlob(url: string, signal?: AbortSignal): Promise<Blob> {
  let pending = blobPromiseCache.get(url);
  if (!pending) {
    pending = fetch(url, { cache: 'force-cache' })
      .then((resp) => {
        if (!resp.ok) {
          throw new Error(`Media fetch failed (${resp.status}): ${url}`);
        }
        return resp.blob();
      })
      .catch((err) => {
        blobPromiseCache.delete(url);
        throw err;
      });
    blobPromiseCache.set(url, pending);
  }

  if (!signal) return pending;
  if (signal.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }

  return new Promise<Blob>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    pending!.then(
      (blob) => {
        signal.removeEventListener('abort', onAbort);
        resolve(blob);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

export function getCachedMediaObjectUrl(url: string): Promise<string> {
  let pending = objectUrlPromiseCache.get(url);
  if (!pending) {
    pending = getCachedMediaBlob(url)
      .then((blob) => URL.createObjectURL(blob))
      .catch((err) => {
        objectUrlPromiseCache.delete(url);
        throw err;
      });
    objectUrlPromiseCache.set(url, pending);
  }
  return pending;
}

export async function getCachedMediaArrayBuffer(
  url: string,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const blob = await getCachedMediaBlob(url, signal);
  return blob.arrayBuffer();
}
