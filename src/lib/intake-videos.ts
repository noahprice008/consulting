/**
 * Guide clips for the intake. One short clip per step.
 * A step shows its clip only when an entry exists here, so the intake works
 * unchanged until the files are added to /public/intake-videos/.
 *
 * To add a clip: drop `name.mp4` (and optionally `name.jpg` poster, `name.vtt` captions)
 * into /public/intake-videos/ and add a line below. Keys match the intake step ids.
 */
export type IntakeVideoKey =
  | "need" | "purpose" | "signin" | "payments" | "platforms" | "frequency"
  | "website" | "plans" | "details" | "review" | "done";

export type IntakeVideo = { src: string; poster?: string; captions?: string; seconds?: number };

export const intakeVideos: Partial<Record<IntakeVideoKey, IntakeVideo>> = {
  // need: { src: "/intake-videos/int-01-need.mp4", poster: "/intake-videos/int-01-need.jpg", captions: "/intake-videos/int-01-need.vtt", seconds: 15 },
};
