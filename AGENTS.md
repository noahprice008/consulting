<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep product prices, display tier names and discount arithmetic in src/lib/pricing.ts; consumers use explicit Money values so fixed GBP prices remain consistent without changing intake identifiers.
- Run pricing tests with the standalone vitest.config.ts to isolate pure price arithmetic from the application SSR plugins.
- Render the logo only through `LogoLockup` in src/components/elevex-logo.tsx; the slogan text lives there once, drawn on the wordmark's own grid so both always share edges.
- Keep the landing page plus booking-management and payment routes; off-page links use absolute `https://elevex.digital` URLs while section jumps stay local so removed routes are never referenced.
- The page reads both review prices from `CONSULTATION_TIERS`; full plans are emailed. Prices live in two places that must change together: `src/lib/pricing.ts` and the pre-rendered emails/PDFs in `public/email/` (regenerate the HTML templates in `public/email/t/` and the PDFs (`ELEVEX-Time-Saver-Review-Options-*`) when a price or plan name changes). The n8n workflow "ELEVEX Consultation: intake form" (id yLaFGgo4Ww78wJ7E) only picks a template by URL, it holds no prices.
- The intake payload must keep `tier` as the intake name (Snapshot / Routine Map / Deep Audit); n8n validates it. The `/choose` page posts `{id, plan}` to the `consult-accept` webhook.
- PayPal checkout: `src/lib/checkout.ts` holds the switch `PAYPAL_LIVE`. While false the invoice flow stays, and `/choose?...&test=<code>` opens the pay page in PayPal test mode. The n8n workflow "ELEVEX Checkout: PayPal (shared)" (id a6spLAPLA7bCEFly) sets the price, takes the payment and records it in the `payments` data table. Its prices must equal `CONSULTATION_TIERS`.
- The look of the price emails (30 Dec 2026) comes from `scripts/email-look.py`; pictures live on elevex.digital/email. No picture of Noah and no founder quote in any email. After changing one, run `python3 scripts/make-options-pdf.py pay` and `t`.
- Price emails and PDFs come in two sets: `public/email/t/` (invoice wording) and `public/email/pay/` (PayPal wording). Run `python3 scripts/make-options-pdf.py pay` after changing the second set.
- Go-live, in this order: (1) in the checkout workflow set `MODE` to `live` and `TEST_CODE` to an empty string, change the three PayPal web addresses from `api-m.sandbox.paypal.com` to `api-m.paypal.com` and pick the live credential; (2) set `PAYPAL_LIVE = true` and deploy; (3) in "ELEVEX Consultation: intake form" point `options_url`, `reminder_url` and `pdf_url` at `email/pay/`. To go back, undo 3, 2, 1.

- Keep the video-call n8n URLs in src/lib/call-booking.ts; client-side booking uses the existing Query provider and never creates app-owned storage.
- The interactive phone uses the shared three.js engine and the `3d-game` skill; read that skill before rendering or performance changes. Load it lazily behind ClientOnly so the landing page remains server-rendered.
- Primary buttons and selected choices use the `cta` colour token, not `primary`: `primary` turns light blue in the dark theme, and buttons must stay royal blue with white text.
- Funnel events go through `trackFunnel` in src/lib/tracking.ts, which checks consent and accepts only a placement or a reason code, so nothing a visitor types can reach analytics.
- Call hours live in the n8n workflow "ELEVEX Consult: video call booking" (id 23RrzEnJxejEWdjb, "Decide" node): 08:00 to 24:00 Israel time, away 14:00 to 19:00 on Sunday, Tuesday and Thursday, 10 days ahead. The page then shows only 08:00 to 20:00 in the visitor's own zone (`LOCAL_HOURS` in src/lib/call-booking.ts). `BOOKING_WINDOW_DAYS` must match the workflow.
- The header links, menu and footer match elevex.digital and the apps site (lists in src/lib/site-links.ts): change all three together. The header button stays the call booking.
- Page copy says "we" and "us". "I" and "me" appear only inside a quote from Noah.

## The look (29 Dec 2026)

- The page shares its measures with elevex.digital and myoffice.elevex.digital: width `max-w-7xl`, the `H2` size, pill buttons, navy cards with a 1.75rem radius. The `.hero` rules in `styles.css` are the same in all three repos: change them together.
- Neighbouring sections never share a colour: plain, `.band` (tinted) or `.deep` (navy).
- The story is one light still on. `Night` in `routes/index.tsx` shows the office in the evening with one room lit; at the end of the page that light goes out. `day-scene.tsx` is the same desk: evening turns to day while the jobs under the picture are ticked off (time-based, plays when seen; the picture is never covered; Noah, 29 Dec 2026). Pictures are in `public/night`, rendered from the My Office 3D scene with `scripts/night` (it needs the myoffice dev server on port 4210).
- One picture of Noah per page: `/founder-blue.webp`, beside his quote, same size and crop as on My Office (`h-52 w-40`, `md:h-80 md:w-60`, `object-[50%_35%]`). Never crop it closer.
- The sample review is always visible, so `sample_opened` now counts people who saw it, not clicks.
- Keep these ids, adverts, emails and menus link to them: hero, hero-cta, how, pricing, build-credit, book, about, faq, consultation, start, existing-client.
- Phones (29 Dec 2026): keep the page near 11 screens (about 9,300 px at 375 wide). What each review includes and the email form are folded on phones; any link to `#consultation` opens the form.
- Noah's quote (30 Dec 2026, rewritten at his request with "we" and the same tone as on elevex.digital and My Office). Never edit it without his say: "We're making work simpler, finding the jobs you shouldn't have to do by hand and taking them off your desk. Our mission is to give you control, peace of mind and your time back."
