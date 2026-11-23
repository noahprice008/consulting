import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X, Video } from "lucide-react";
import type { IntakeVideo } from "@/lib/intake-videos";

const HIDE_KEY = "elevex-intake-guides-hidden";

function readHidden(): boolean {
  try {
    return window.localStorage.getItem(HIDE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeHidden(value: boolean) {
  try {
    if (value) window.localStorage.setItem(HIDE_KEY, "1");
    else window.localStorage.removeItem(HIDE_KEY);
  } catch {
    /* storage can be unavailable; the choice then lasts for this visit only */
  }
}

/**
 * Video guide for one intake step.
 * Phone: a slim "Watch the guide" bar that opens a vertical player, so the form stays above the fold.
 * Desktop (md+): a phone-shaped console floated beside the step heading.
 * The written step is always the full alternative; guides can be hidden and the choice is remembered.
 */
export function IntakeGuideVideo({ clip }: { clip: IntakeVideo }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false); // phone only: expanded player
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => setHidden(readHidden()), []);
  // New step, new clip: start collapsed and reset.
  useEffect(() => {
    setOpen(false);
    setPlaying(false);
    setEnded(false);
    setProgress(0);
  }, [clip.src]);

  const seconds = clip.seconds ? `${clip.seconds}s` : "";

  if (hidden) {
    return (
      <div className="mb-4 flex justify-end md:mb-5">
        <button
          type="button"
          onClick={() => {
            writeHidden(false);
            setHidden(false);
          }}
          className="flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Video className="size-4" aria-hidden="true" />
          Show video guides
        </button>
      </div>
    );
  }

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0;
      void video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }

  function openAndPlay() {
    setOpen(true);
    // Wait a tick so the player exists, then play inside the same tap gesture window.
    window.setTimeout(() => {
      const video = videoRef.current;
      if (video) void video.play().catch(() => setPlaying(false));
    }, 0);
  }

  const player = (
    <div className="relative mx-auto aspect-[9/16] w-full overflow-hidden rounded-[1.4rem] bg-black">
      <video
        ref={videoRef}
        key={clip.src}
        className="size-full object-cover"
        playsInline
        muted={muted}
        preload="metadata"
        poster={clip.poster}
        aria-label="Short video guide for this step"
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (video.duration) setProgress(video.currentTime / video.duration);
        }}
      >
        <source src={clip.src} type="video/mp4" />
        {clip.captions && <track kind="captions" src={clip.captions} srcLang="en" label="English" default />}
      </video>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : ended ? "Replay video" : "Play video"}
        className="absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
      >
        {!playing && (
          <span className="flex size-16 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm">
            {ended ? <RotateCcw className="size-7" /> : <Play className="size-7 translate-x-0.5" fill="currentColor" />}
          </span>
        )}
      </button>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8">
        <div className="mb-2 h-1 overflow-hidden rounded-full bg-white/30" aria-hidden="true">
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="flex items-center justify-between text-white">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="flex size-10 items-center justify-center rounded-full hover:bg-white/20"
          >
            {playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
          </button>
          <button
            type="button"
            onClick={() => setMuted((value) => !value)}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className="flex size-10 items-center justify-center rounded-full hover:bg-white/20"
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="mt-2 flex items-center justify-between gap-2 text-sm text-muted-foreground">
      <span>Prefer to read? Everything is written below.</span>
      <button
        type="button"
        onClick={() => {
          videoRef.current?.pause();
          writeHidden(true);
          setHidden(true);
        }}
        className="shrink-0 rounded-full px-2 py-1 font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        Hide guides
      </button>
    </div>
  );

  return (
    <>
      {/* Phone: slim bar, opens a vertical player on tap */}
      <div className="mb-4 md:hidden">
        {!open ? (
          <button
            type="button"
            onClick={openAndPlay}
            className="flex min-h-16 w-full items-center gap-3 rounded-2xl border bg-secondary/50 p-2 pr-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-black">
              {clip.poster && <img src={clip.poster} alt="" className="size-full object-cover" loading="lazy" />}
              <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                <Play className="size-5" fill="currentColor" />
              </span>
            </span>
            <span className="flex-1">
              <span className="block text-base font-bold leading-tight">Watch the quick guide</span>
              <span className="block text-sm text-muted-foreground">{seconds ? `${seconds}, ` : ""}with sound</span>
            </span>
          </button>
        ) : (
          <div className="relative rounded-3xl border bg-secondary/40 p-3">
            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setOpen(false);
              }}
              aria-label="Close video guide"
              className="absolute right-2 top-2 z-10 flex size-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
            <div className="mx-auto max-h-[52vh] max-w-[15rem]">{player}</div>
            {footer}
          </div>
        )}
      </div>

      {/* Desktop: phone-shaped console beside the heading */}
      <aside className="mb-6 hidden w-60 float-right ml-8 md:block" aria-label="Video guide">
        <div className="rounded-[2rem] border bg-secondary/40 p-2.5 shadow-sm">{player}</div>
        {footer}
      </aside>
    </>
  );
}
