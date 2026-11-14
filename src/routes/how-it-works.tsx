import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { PageHero, Eyebrow, FinalCta } from "@/components/page-blocks";
import { NodeFlow } from "@/components/node-flow";

const title = "How It Works — From First Call to Launch | ELEVEX";
const description = "Every step from your first call to launch: a free preview, one build fee that includes your first month, a 30-day settle-in and a launch guarantee. No surprises.";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { property: "og:url", content: "https://elevex.digital/how-it-works" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://elevex.digital/how-it-works" }] }),
  component: HowItWorksPage,
});

const stages: { label: string; detail: string }[] = [
  { label: "01 — A few simple questions", detail: "Tell us what you need, in plain words. Takes about a minute, and there are no technical questions." },
  { label: "02 — Your price, on the page", detail: "You see what it costs straight away. Change your choices and the price changes with them. Nothing to pay." },
  { label: "03 — Free preview", detail: "We build a real, working version of what you asked for. Still no payment and no payment details." },
  { label: "04 — We show you, on a call", detail: "A short video call. We put your preview on the screen and walk through it together, you tell us what to change, and we confirm your price." },
  { label: "05 — You pay and we build", detail: "Your one-off build fee includes your first month. Once it arrives, we build the whole thing." },
  { label: "06 — Launch + 30-day settle-in", detail: "Unlimited small changes and full support while you and your team get used to it. After that it is one monthly payment, with no contract — stop whenever you like." },
];

function HowItWorksPage() {
  return (
    <AudienceLayout>
      <PageHero
        eyebrow="HOW IT WORKS"
        title="No Mystery. Here Is Every Step From First Click to Launch."
        subtitle="You know what happens, when it happens and what it costs before you commit. You see your price on the page, and we show you a free preview on a call before any money changes hands — and if what we launch doesn't do what we agreed, you get your build fee back."
        primary={{ label: "Get My Price →", note: "Takes about a minute. No payment details." }}
        badge="Your price up front • Free preview before you pay • No contract • Money back if it doesn't do what we agreed"
      />

      <section className="bg-navy py-24 text-cloud md:py-32">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow dark>THE JOURNEY</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
            Six steps. Clear prices. No guesswork.
          </h2>
          <div className="mt-14 rounded-2xl border border-cloud/10 bg-cloud/[0.03] p-8 md:p-12">
            <NodeFlow dark steps={stages} />
          </div>
        </div>
      </section>

      <section className="bg-secondary py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <Eyebrow>AFTER LAUNCH</Eyebrow>
              <h2 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
                Your team gets clear, written instructions tailored to your exact setup.
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                A system nobody uses is a system that failed. During your settle-in period we prepare simple, step-by-step written guides for
                <em> your </em>
                platform — not generic help documentation — so any member of staff can read them, follow them, and get on with the job.
              </p>
              <p className="mt-4 text-muted-foreground">
                New hire in month four? Send them the same set. Changed a workflow? We update the guide. Adoption is part of the delivery, not an afterthought.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-8">
              <NodeFlow
                steps={[
                  { label: "We write your workflows down", detail: "Plain-English instructions covering the exact screens your staff use." },
                  { label: "Your team reads and applies", detail: "Short steps instead of a manual nobody opens." },
                  { label: "We update as you change", detail: "Change a process and the guide is refreshed to match." },
                ]}
              />
              <p className="mt-8 border-t pt-6 text-sm font-extrabold text-primary">
                Makes sure the system actually gets used, not just delivered.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow>OUR PROMISE</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Fair to you, whatever happens.</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-2">
            <div className="bg-card p-8">
              <h3 className="text-xl font-extrabold">The launch guarantee</h3>
              <p className="mt-3 text-muted-foreground">
                If what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your build fee. Simple as that.
              </p>
            </div>
            <div className="bg-card p-8">
              <h3 className="text-xl font-extrabold">You're never trapped</h3>
              <p className="mt-3 text-muted-foreground">
                There is no contract. Once your first month is paid you can stop whenever you like, and you will not be charged again. Your domain, content and customer data are always yours, and we hand you a copy of everything.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FinalCta
        title="Ready to see your free preview?"
        button="Book My Free Demo Call →"
        subtext="Your price in about a minute, a free preview shown on a call, and a clear price in writing."
        email="sales@elevex.digital"
      />
    </AudienceLayout>
  );
}
