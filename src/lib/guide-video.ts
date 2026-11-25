/**
 * One <video> element for the whole intake call.
 *
 * Browsers only allow sound when playback starts inside a tap. So the tap on
 * "Get Started" starts this element right there, before the call window has even
 * drawn, and the window then adopts the already-playing element. Every later clip
 * reuses the same element, which the browser keeps allowed to play with sound.
 */
let element: HTMLVideoElement | null = null;

export function getGuideVideo(): HTMLVideoElement | null {
  if (typeof document === "undefined") return null;
  if (!element) {
    element = document.createElement("video");
    element.playsInline = true;
    element.preload = "auto";
    element.setAttribute("playsinline", "");
    element.setAttribute("webkit-playsinline", "");
  }
  return element;
}

/** Call this straight from a tap. Starts the clip with sound. */
export function startGuideClip(src: string, poster?: string): Promise<void> | undefined {
  const video = getGuideVideo();
  if (!video) return undefined;
  video.muted = false;
  if (!video.src.endsWith(src)) video.src = src;
  if (poster) video.poster = poster;
  video.currentTime = 0;
  const started = video.play();
  // If sound is refused, the call window notices the paused element and offers "Tap to hear me".
  started?.catch(() => undefined);
  return started;
}

/** Stop the guide completely: no picture, no sound, nothing left to start by itself. */
export function stopGuideClip() {
  if (!element) return;
  element.pause();
  element.muted = true;
}
