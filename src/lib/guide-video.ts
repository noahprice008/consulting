/**
 * One <video> element for the whole intake.
 *
 * Browsers only allow sound when playback starts inside a tap. So the tap on
 * "Get Started" starts this element right there, before the guide window has even
 * drawn, and the window then adopts the already-playing element. Every later clip
 * reuses the same element, which the browser keeps allowed to play with sound.
 *
 * Clips are fetched ahead of time (the next screen's clip while the visitor is still
 * answering), so a new screen starts talking at once instead of waiting on the network.
 */
let element: HTMLVideoElement | null = null;

/** Clip path -> local copy, once it has been fetched in advance. */
const ready = new Map<string, string>();
const loading = new Map<string, Promise<void>>();

export function getGuideVideo(): HTMLVideoElement | null {
  if (typeof document === "undefined") return null;
  if (!element) {
    element = document.createElement("video");
    element.playsInline = true;
    element.preload = "metadata";
    element.setAttribute("playsinline", "");
    element.setAttribute("webkit-playsinline", "");
  }
  return element;
}

/** Fetch clips in the background so they can start the moment they are needed. */
export function prefetchClips(srcs: (string | undefined)[]) {
  if (typeof window === "undefined" || typeof fetch === "undefined") return;
  // Respect "save data" on phones: then clips simply load when they are shown.
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  for (const src of srcs) {
    if (!src || ready.has(src) || loading.has(src)) continue;
    const job = fetch(src)
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
      .then((blob) => {
        ready.set(src, URL.createObjectURL(blob));
      })
      .catch(() => undefined)
      .finally(() => loading.delete(src));
    loading.set(src, job);
  }
}

/** Which clip the element holds, by its public path (the element itself may hold a local copy). */
export function currentClip(video: HTMLVideoElement): string {
  return video.dataset["clip"] ?? "";
}

/** Point the element at a clip, using the copy fetched in advance when there is one. */
export function loadClip(video: HTMLVideoElement, src: string, poster?: string) {
  if (currentClip(video) !== src) {
    video.dataset["clip"] = src;
    video.src = ready.get(src) ?? src;
  }
  if (poster) video.poster = poster;
  video.volume = 1;
}

/** Call this straight from a tap. Starts the clip with sound. */
export function startGuideClip(src: string, poster?: string): Promise<void> | undefined {
  const video = getGuideVideo();
  if (!video) return undefined;
  video.muted = false;
  loadClip(video, src, poster);
  video.currentTime = 0;
  const started = video.play();
  // If sound is refused, the guide window notices the paused element and offers "Tap to hear me".
  started?.catch(() => undefined);
  return started;
}

/**
 * Lower the voice quickly instead of cutting it mid-word. Where the browser does not
 * let pages set the volume (iPhone), this simply returns at once.
 */
let volumeWorks: boolean | null = null;
function canSetVolume() {
  if (volumeWorks === null) {
    const probe = document.createElement("video");
    probe.volume = 0.5;
    volumeWorks = probe.volume === 0.5;
  }
  return volumeWorks;
}

export function fadeOutGuide(ms = 120): Promise<void> {
  const video = element;
  if (!video || video.paused || video.muted || !canSetVolume()) return Promise.resolve();
  return new Promise((resolve) => {
    const start = performance.now();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      resolve();
    };
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      video.volume = Math.min(video.volume, 1 - t);
      if (t < 1) requestAnimationFrame(tick);
      else finish();
    };
    requestAnimationFrame(tick);
    // Browsers pause animation frames in background tabs; never let that hold up the next clip.
    window.setTimeout(finish, ms + 100);
  });
}

/** Stop the guide completely: no picture, no sound, nothing left to start by itself. */
export function stopGuideClip() {
  if (!element) return;
  element.pause();
  element.muted = true;
}
