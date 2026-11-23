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

const clip = (id: string, seconds: number): IntakeVideo => ({
  src: `/intake-videos/${id}.mp4`,
  poster: `/intake-videos/${id}.jpg`,
  seconds,
});

export const intakeVideos: Partial<Record<IntakeVideoKey, IntakeVideo>> = {
  // INT-01-welcome is the spare opener (use it on the intake landing, before step 1).
  need: clip("INT-02-need", 11),
  purpose: clip("INT-03-purpose", 9),
  signin: clip("INT-04-signin", 8),
  payments: clip("INT-05-payments", 8),
  platforms: clip("INT-06-platforms", 10),
  frequency: clip("INT-07-frequency", 9),
  website: clip("INT-08-website", 7),
  plans: clip("INT-09-plans", 9),
  details: clip("INT-10-details", 9),
  review: clip("INT-11-review", 8),
  done: clip("INT-12-done", 14),
};
