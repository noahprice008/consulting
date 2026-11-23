import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { intakeVideos, type IntakeVideoKey } from "@/lib/intake-videos";

/**
 * The intake as a video call.
 *
 * One full-screen window with the guide on one side (the top on a phone) and the
 * question on the other. The guide's clip starts by itself on every screen, so the
 * visitor never presses play. There is a single <video> element for the whole call:
 * after the visitor taps "Join" once, browsers allow that same element to keep
 * playing with sound as the clip changes.
 */

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function IntakeCall({
  videoKey,
  stepKey,
  stepLabel,
  onVideoEnd,
  onLeave,
  children,
}: {
  /** Which clip to play. Changing it swaps the clip and starts it straight away. */
  videoKey: IntakeVideoKey;
  /** Changes whenever the screen changes, so the question scrolls back to the top. */
  stepKey: string;
  stepLabel: string;
  onVideoEnd?: () => void;
  onLeave: () => void;
  children: ReactNode;
}) {
  const clip = intakeVideos[videoKey];
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const onEndRef = useRef(onVideoEnd);
  onEndRef.current = onVideoEnd;
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  /** The browser refused to start with sound, or the visitor asked for reduced motion. */
  const [needsTap, setNeedsTap] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [typing, setTyping] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Hold the page still behind the call.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onLeave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLeave]);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // New screen: new clip, starting by itself.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const video = videoRef.current;
    if (!video || !clip) return;
    setEnded(false);
    setProgress(0);
    const reduce = document.documentElement.classList.contains("a11y-reduce-motion");
    video.muted = mutedRef.current;
    video.src = clip.src;
    if (clip.poster) video.poster = clip.poster;
    if (reduce) {
      setNeedsTap(true);
      return;
    }
    const started = video.play();
    if (started) {
      started
        .then(() => setNeedsTap(false))
        .catch(() => {
          // No sound allowed yet: start silent so the call still moves, and offer the sound.
          video.muted = true;
          video.play().catch(() => undefined);
          setNeedsTap(true);
        });
    }
  }, [clip?.src, stepKey]);

  const toggleMute = () => {
    const video = videoRef.current;
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (video) video.muted = mutedRef.current;
  };

  const tapToPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    mutedRef.current = false;
    setMuted(false);
    video.muted = false;
    if (ended) video.currentTime = 0;
    video.play().catch(() => undefined);
    setNeedsTap(false);
    setEnded(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Video call with your ELEVEX guide"
      className="fixed inset-0 z-50 flex bg-background md:items-center md:justify-center md:bg-black/70 md:p-6"
      onFocusCapture={(event) => {
        const tag = (event.target as HTMLElement).tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") setTyping(true);
      }}
      onBlurCapture={() => setTyping(false)}
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-background md:h-[min(92dvh,880px)] md:max-w-5xl md:flex-row md:rounded-3xl md:shadow-2xl">
        {/* The guide */}
        <div
          className={`relative shrink-0 overflow-hidden bg-neutral-950 transition-[height] duration-300 md:h-full md:w-[380px] ${
            typing ? "h-24" : "h-[44dvh] max-h-[26rem]"
          }`}
        >
          <video
            ref={videoRef}
            playsInline
            preload="auto"
            className={`size-full ${typing ? "object-cover object-[50%_30%]" : "object-contain md:object-cover md:object-[50%_22%]"}`}
            onTimeUpdate={(event) => {
              const v = event.currentTarget;
              setProgress(v.duration ? v.currentTime / v.duration : 0);
            }}
            onEnded={() => {
              setEnded(true);
              onEndRef.current?.();
            }}
            onPlay={() => setEnded(false)}
          />

          {/* Call bar */}
          <div className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/70 to-transparent px-3 pb-6 pt-3 text-white">
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-extrabold">ELEVEX · Your guide</p>
              <p className="text-xs font-semibold text-white/75">
                {stepLabel} · {formatTime(elapsed)}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Turn the sound on" : "Turn the sound off"}
              className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {muted ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={onLeave}
              aria-label="Leave the call and fill in the form instead"
              className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          {(needsTap || ended) && !typing && (
            <button
              type="button"
              onClick={tapToPlay}
              className="absolute inset-0 flex items-center justify-center bg-black/35 text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
              aria-label={ended ? "Play this message again" : "Play the message with sound"}
            >
              <span className="flex items-center gap-2 rounded-full bg-black/65 px-5 py-3 text-base font-extrabold backdrop-blur">
                {ended ? <RotateCcw className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
                {ended ? "Play again" : "Tap to hear me"}
              </span>
            </button>
          )}

          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20" aria-hidden="true">
            <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>

        {/* The question */}
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-44 pt-5 md:px-8 md:pb-8 md:pt-8">
          {children}
        </div>
      </div>
    </div>
  );
}

/** What the visitor sees on the page before they join: one big, obvious button. */
export function IntakeLobby({ onJoin, onForm }: { onJoin: () => void; onForm: () => void }) {
  const welcome = intakeVideos.welcome;
  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border bg-card shadow-[0_30px_80px_-50px_color-mix(in_oklab,var(--primary)_55%,transparent)] md:grid md:grid-cols-[260px_1fr]">
      <div className="relative aspect-[16/10] bg-neutral-950 md:aspect-auto">
        {welcome?.poster && (
          <img src={welcome.poster} alt="" className="size-full object-cover object-[50%_22%]" loading="lazy" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" aria-hidden="true" />
      </div>
      <div className="p-6 md:p-9">
        <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">Tell us what you need on a quick video call.</h3>
        <p className="mt-3 text-base leading-snug text-muted-foreground">
          Your guide asks a few simple questions. Just tap your answers. It takes about two minutes, and there is nothing to pay.
        </p>
        <Button type="button" size="lg" className="mt-6 h-16 w-full px-8 text-xl font-extrabold" onClick={onJoin}>
          Join the video call
        </Button>
        <p className="mt-2 text-sm text-muted-foreground">Sound on for the best experience.</p>
        <button
          type="button"
          onClick={onForm}
          className="mt-4 min-h-11 text-base font-bold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          I would rather type my answers
        </button>
      </div>
    </div>
  );
}

export function IntakeWelcome({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="animate-step-in">
      <h3 className="text-2xl font-extrabold leading-tight md:text-4xl">Welcome to ELEVEX.</h3>
      <p className="mt-3 text-base leading-snug text-muted-foreground md:text-lg">
        Listen to your guide for a moment. The first question appears by itself.
      </p>
      <Button type="button" variant="outline" size="lg" className="mt-6 h-14 px-6 text-lg font-bold" onClick={onSkip}>
        Skip to the questions
      </Button>
    </div>
  );
}
