import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old URL — the page is now /how-it-works. */
export const Route = createFileRoute("/roadmap")({
  beforeLoad: () => {
    throw redirect({ to: "/how-it-works", statusCode: 301 });
  },
});
