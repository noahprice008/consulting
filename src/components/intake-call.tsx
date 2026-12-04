import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { intakeVideos, type IntakeVideoKey } from "@/lib/intake-videos";
import { currentClip, fadeOutGuide, getGuideVideo, loadClip, prefetchClips, startGuideClip, stopGuideClip } from "@/lib/guide-video";

/**
 * The intake as a guided, full-screen window.
 *
 * One full-screen window with the guide on one side (the top on a phone) and the
 * question on the other. The guide's clip starts by itself on every screen, so the
 * visitor never presses play. There is a single <video> element for the whole call:
 * after the visitor taps "Join" once, browsers allow that same element to keep
 * playing with sound as the clip changes.
 */

export function IntakeCall({
  videoKey,
  stepKey,
  stepLabel,
  onVideoEnd,
  onLeave,
  upcoming = [],
  children,
}: {
  /** Which clip to play. Changing it swaps the clip and starts it straight away. */
  videoKey: IntakeVideoKey;
  /** Changes whenever the screen changes, so the question scrolls back to the top. */
  stepKey: string;
  stepLabel: string;
  onVideoEnd?: () => void;
  onLeave: () => void;
  /** Clips the visitor may see next. Fetched in the background so they start at once. */
  upcoming?: IntakeVideoKey[];
  children: ReactNode;
}) {
  const clip = intakeVideos[videoKey];
  const stageRef = useRef<HTMLDivElement>(null);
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

  // Fetch the clips that may come next while this one plays.
  const upcomingKey = upcoming.join(",");
  useEffect(() => {
    prefetchClips(upcoming.map((key) => intakeVideos[key]?.src));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcomingKey]);

  // Adopt the shared video element (it may already be playing from the tap) and listen to it.
  useLayoutEffect(() => {
    const video = getGuideVideo();
    const stage = stageRef.current;
    if (!video || !stage) return;
    video.className = "size-full object-cover object-[50%_30%]";
    stage.prepend(video);
    const onTime = () => setProgress(video.duration ? video.currentTime / video.duration : 0);
    const onEnd = () => {
      // Rest on the last frame: without the poster, browsers cannot fall back to the first frame.
      video.removeAttribute("poster");
      setEnded(true);
      onEndRef.current?.();
    };
    const onPlay = () => {
      // Once it is playing the first-frame poster is not needed; dropping it keeps the last frame on screen at the end.
      video.removeAttribute("poster");
      setEnded(false);
      setNeedsTap(false);
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnd);
    video.addEventListener("playing", onPlay);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnd);
      video.removeEventListener("playing", onPlay);
      stopGuideClip();
      video.remove();
    };
  }, []);

  useEffect(() => {
    const video = getGuideVideo();
    if (!video) return;
    video.className = "size-full object-cover object-[50%_30%]";
  }, [typing]);

  // New screen: new clip, starting by itself.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const video = getGuideVideo();
    if (!video || !clip) return;
    setEnded(false);
    setProgress(0);
    const reduce = document.documentElement.classList.contains("a11y-reduce-motion");
    if (reduce) {
      video.pause();
      loadClip(video, clip.src, clip.poster);
      setNeedsTap(true);
      return;
    }
    // Already started by the tap on Get Started: leave it playing.
    const alreadyPlaying = currentClip(video) === clip.src && !video.paused && !video.ended;
    if (alreadyPlaying) {
      video.muted = mutedRef.current;
      setNeedsTap(false);
      return;
    }
    let cancelled = false;
    const begin = () => {
      if (cancelled) return;
      video.muted = mutedRef.current;
      loadClip(video, clip.src, clip.poster);
      if (video.currentTime !== 0) video.currentTime = 0;
      const started = video.play();
      if (started) {
        started
          .then(() => {
            if (!cancelled) setNeedsTap(false);
          })
          .catch(() => {
            if (cancelled) return;
            // No sound allowed: start silent so the guide still moves, and offer the sound.
            video.muted = true;
            video.play().catch(() => undefined);
            setNeedsTap(true);
          });
      }
    };
    // The previous clip is still talking: lower it quickly instead of cutting it mid-word.
    if (currentClip(video) && currentClip(video) !== clip.src && !video.paused) {
      void fadeOutGuide().then(begin);
    } else {
      begin();
    }
    return () => {
      cancelled = true;
    };
  }, [clip?.src, stepKey]);

  const toggleMute = () => {
    const video = getGuideVideo();
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (video) video.muted = mutedRef.current;
  };

  const tapToPlay = () => {
    const video = getGuideVideo();
    if (!video) return;
    mutedRef.current = false;
    setMuted(false);
    video.muted = false;
    if (ended) video.currentTime = 0;
    video.play().catch(() => undefined);
    setNeedsTap(false);
    setEnded(false);
  };

  const iconButton =
    "flex size-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ELEVEX Guided Discovery with Noah"
      className="fixed inset-0 z-50 flex bg-background md:items-center md:justify-center md:bg-black/70 md:p-6"
      onFocusCapture={(event) => {
        const tag = (event.target as HTMLElement).tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") setTyping(true);
      }}
      onBlurCapture={() => setTyping(false)}
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-background md:h-[min(92dvh,860px)] md:max-w-5xl md:flex-row xl:max-w-6xl md:rounded-3xl md:shadow-2xl">
        {/* The guide, on a phone: Noah walks you through it */}
        <div
          className={`relative flex shrink-0 items-center justify-center bg-gradient-to-b from-neutral-900 to-neutral-950 transition-[height] duration-300 md:h-full md:max-h-none md:w-[340px] lg:w-[380px] ${
            typing ? "h-24" : "h-[38dvh] max-h-[22rem]"
          }`}
        >
          {/* Call bar: who, which step, how long, sound, leave */}
          <div className="absolute inset-x-0 top-0 z-20 flex items-start gap-2 px-3 pt-3 text-white">
            <div className={`min-w-0 flex-1 leading-tight ${typing ? "hidden" : ""}`}>
              <p className="flex items-center gap-1.5 truncate text-sm font-extrabold">
                <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                Noah · Lead Developer
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-white/70">
                ELEVEX Guided Discovery · {stepLabel}
              </p>
            </div>
            {typing && <div className="flex-1" />}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Turn the sound on" : "Turn the sound off"}
              className={iconButton}
            >
              {muted ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={onLeave}
              aria-label="Leave and type your answers instead"
              className={iconButton}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          {/* The phone */}
          <div
            className={`relative aspect-[9/16] overflow-hidden rounded-[1.9rem] border-[6px] border-neutral-700 bg-black shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/15 transition-[height,margin] duration-300 md:h-auto md:w-[min(268px,calc((92dvh_-_150px)*0.5625))] ${
              typing ? "mt-0 h-[4.5rem] rounded-2xl border-4" : "mt-9 h-[calc(100%-3.25rem)] md:mt-8"
            }`}
          >
            <div ref={stageRef} className="size-full" />
            {!typing && (
              <span
                className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black"
                aria-hidden="true"
              />
            )}

            {/* Sound blocked: a clear pill at the bottom, so the guide's face stays visible. */}
            {needsTap && !ended && !typing && (
              <button
                type="button"
                onClick={tapToPlay}
                className="absolute inset-0 z-10 flex items-end justify-center pb-5 text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
                aria-label="Play the message with sound"
              >
                <span className="flex min-h-9 items-center gap-1.5 rounded-full bg-black/65 px-3 text-xs font-extrabold backdrop-blur">
                  <Play className="size-3.5" aria-hidden="true" />
                  Tap to hear your guide
                </span>
              </button>
            )}

            {/* Clip finished: it rests on the last frame, with a small replay icon in the corner. */}
            {ended && !typing && (
              <button
                type="button"
                onClick={tapToPlay}
                aria-label="Play this message again"
                className="group absolute bottom-1.5 right-1 z-10 flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-white/15 text-white/90 ring-1 ring-white/40 backdrop-blur-sm transition-colors group-hover:bg-white/30 group-hover:text-white">
                  <RotateCcw className="size-3 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]" strokeWidth={2.5} aria-hidden="true" />
                </span>
              </button>
            )}

            <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/20" aria-hidden="true">
              <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        </div>

        {/* The question, on a simple form card */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-muted/40 px-3 pb-44 pt-3 md:px-6 md:pb-6 md:pt-6"
        >
          <div className="mx-auto w-full max-w-2xl overflow-clip rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b bg-secondary/60 px-4 py-2 text-xs font-bold text-muted-foreground">
              <span>Quick form</span>
              <span>About two minutes</span>
            </div>
            <div className="p-4 md:p-6">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** What the visitor sees on the page before they join: one big, obvious button. */
/** Start a step's clip with sound. Must run inside a tap. */
export function playGuideClip(key: IntakeVideoKey) {
  const clip = intakeVideos[key];
  if (clip) startGuideClip(clip.src, clip.poster);
}

export function IntakeLobby({ onJoin, onForm }: { onJoin: () => void; onForm: () => void }) {
  const welcome = intakeVideos.welcome;
  const lobbyRef = useRef<HTMLDivElement>(null);
  // As the invitation comes into view, fetch the greeting, so tapping Get Started starts the voice at once.
  useEffect(() => {
    const node = lobbyRef.current;
    if (!node) return;
    // Only the greeting: the first question's clip is fetched after the tap, while the greeting plays.
    const warm = () => prefetchClips([intakeVideos.welcome?.src]);
    if (typeof IntersectionObserver === "undefined") {
      warm();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          warm();
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const join = () => {
    playGuideClip("welcome");
    onJoin();
  };
  return (
    <div ref={lobbyRef} className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border bg-card shadow-[0_30px_80px_-50px_color-mix(in_oklab,var(--primary)_55%,transparent)] md:grid md:grid-cols-[300px_1fr] md:items-center">
      {/* The picture is the button: tap it and your guide starts talking. Full 9:16, no zoom or crop. */}
      <div className="flex justify-center bg-neutral-950 p-4 md:h-full md:items-center md:p-5">
        <button
          type="button"
          onClick={join}
          aria-label="Get Started: meet your guide and start the two-minute questions"
          className="group relative block aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-2xl bg-neutral-900 text-left shadow-xl ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:max-w-none"
        >
          {welcome?.poster && (
            <img
              src={welcome.poster}
              alt=""
              className="size-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.02]"
              loading="lazy"
            />
          )}
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" aria-hidden="true" />
          {/* Get Started at the bottom of the frame */}
          <span className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5">
            <span className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-lg font-extrabold text-primary-foreground shadow-[0_10px_30px_-8px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-transform group-hover:-translate-y-0.5 group-active:translate-y-0">
              <Play className="size-5 fill-current" aria-hidden="true" />
              Get Started
            </span>
            <span className="text-xs font-semibold text-white/85">Sound on for the best experience</span>
          </span>
        </button>
      </div>
      <div className="p-6 md:p-9">
        <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">We'll guide you through it. It takes about two minutes.</h3>
        <p className="mt-3 text-base leading-snug text-muted-foreground">
          Answer a few simple questions, and we will show you what we would build.
        </p>
        <ul className="mt-5 space-y-2 text-base font-semibold">
          {["Just tap your answers", "About two minutes", "Nothing to pay"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onForm}
          className="mt-4 min-h-11 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Prefer to type your answers?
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
