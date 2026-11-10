import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { terms as T } from "@/lib/pricing";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — ELEVEX" },
      { name: "description", content: "ELEVEX Terms of Service: the agreement that governs your use of our site and platforms." },
      { property: "og:title", content: "Terms of Service — ELEVEX" },
      { property: "og:description", content: "ELEVEX Terms of Service: the agreement that governs your use of our site and platforms." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <AudienceLayout>
      <section className="bg-background px-5 pb-24 pt-32 text-foreground lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-tight text-navy dark:text-cloud">Terms of Service</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: September 1, 2026</p>

          <div className="mt-10 space-y-10 leading-relaxed text-foreground/90">
            <p>
              These Terms of Service ("Terms") govern your use of elevex.digital and any platform, website, or system built and delivered by ELEVEX ("ELEVEX," "we," "us," or "our"). By submitting our intake form, participating in a discovery call, or using a platform we build for you, you agree to these Terms.
            </p>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">1. Our Service</h2>
              <p className="mt-4">
                ELEVEX designs, builds and looks after websites, automation systems and AI tools for businesses. Our standard process is:
              </p>
              <ol className="mt-4 list-decimal space-y-2 pl-6">
                <li>You complete our short form describing your business and what you need, and see an estimated price.</li>
                <li>We build a free, clickable preview and send it to you.</li>
                <li>We hold a video call to walk through the preview and confirm the scope and final price in writing.</li>
                <li>If you go ahead, you pay the one-off build fee, which includes your first month, and we begin building.</li>
                <li>We build and launch your platform. Your monthly fee begins the month after the month included in your build fee.</li>
              </ol>
              <p className="mt-4">No payment details are required for the form, the preview or the call. You are under no obligation to proceed after seeing your preview. Founding clients pay no build fee and instead pay their first three months in advance, as described on our pricing page.</p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">2. Fees and Payment</h2>
              <p className="mt-4">
                Each plan has a one-off build fee, which includes your first month, and a monthly fee thereafter, as shown on our pricing page or quoted to you in writing. {T.payment} {T.term} {T.tax} Prices are shown and billed in GBP for clients in the United Kingdom and in USD for everyone else.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">3. Launch Guarantee and Settle-In Period</h2>
              <p className="mt-4">
                {T.guarantee} The written scope agreed before the build is what the guarantee is measured against. For 30 days after launch we make unlimited small changes (such as wording, images, form fields and reminder timings) at no extra cost.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">4. Term, Cancellation and Data Export</h2>
              <p className="mt-4">{T.term}</p>
              <ul className="mt-4 list-disc space-y-2 pl-6">
                <li>When you cancel, we export your content, files and data in standard formats and transfer control of your domain to you.</li>
                <li>Your platform stays live until the end of your notice period, after which it is taken offline.</li>
                <li>You retain ownership of your domain, your customer data and your content at all times. We never hold your data, domain or platform hostage as a condition of cancellation.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">5. Ownership</h2>
              <p className="mt-4">
                You own your domain name, your content, your customer database and your business data from day one. After 12 months on a monthly plan (or earlier, by agreed buyout), the code of your finished platform is transferred to you as well. ELEVEX retains ownership of its own underlying tools, templates and internal processes.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">6. What's Included in Your Monthly Plan</h2>
              <p className="mt-4">
                Your monthly plan covers hosting, security monitoring, backups, domain health, monitoring of your automations and AI, support, and the number of hours of changes included in your package.
              </p>
              <p className="mt-4">
                Requests that go beyond routine maintenance — such as new pages, new automation workflows, or new third-party integrations — are treated as new project scope and quoted separately. We'll always let you know before any additional cost is incurred.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">7. Your Responsibilities</h2>
              <p className="mt-4">
                You agree to provide accurate information about your business when using our discovery form and during your discovery call, and to use any platform we build for you in compliance with applicable laws (including with respect to any customer data you collect through it).
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">8. Third-Party Tools and Integrations</h2>
              <p className="mt-4">
                Where your platform connects to third-party tools (such as your CRM, calendar, email, or payment processor), your use of those tools remains subject to that provider's own terms. ELEVEX is not responsible for the availability, performance, or policies of third-party services we integrate with on your behalf.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">9. Limitation of Liability</h2>
              <p className="mt-4">
                Our platforms are built to a high standard, but as with any software, we cannot guarantee uninterrupted or error-free operation at all times. To the fullest extent permitted by law, ELEVEX's liability for any claim arising from our services is limited to the amount you paid us in the three months preceding the claim.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">10. Changes to These Terms</h2>
              <p className="mt-4">
                We may update these Terms from time to time. If we make material changes, we will update the "Last updated" date above and, where appropriate, notify active clients directly.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-navy dark:text-cloud">11. Contact Us</h2>
              <p className="mt-4">Questions about these Terms can be sent to:</p>
              <p className="mt-4">
                <strong>Email:</strong> <a href="mailto:info@elevex.digital" className="text-primary hover:underline">info@elevex.digital</a><br />
                <strong>Website:</strong> elevex.digital
              </p>
            </div>
          </div>
        </div>
      </section>
    </AudienceLayout>
  );
}
