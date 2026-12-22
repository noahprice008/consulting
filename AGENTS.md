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
- Keep this as a single-page Automation Consulting site; off-page links use absolute `https://elevex.digital` URLs while section jumps stay local so removed routes are never referenced.
- The page shows only the starting price ("Consultations from …", read from `CONSULTATION_TIERS`); full plans and prices are emailed. Prices live in two places that must change together: `src/lib/pricing.ts` and the pre-rendered emails/PDFs in `public/email/` (regenerate the HTML templates in `public/email/t/` and the two PDFs when a price or plan name changes). The n8n workflow "ELEVEX Consultation: intake form" (id yLaFGgo4Ww78wJ7E) only picks a template by URL, it holds no prices.
- The intake payload must keep `tier` as the intake name (Snapshot / Routine Map / Deep Audit); n8n validates it. The `/choose` page posts `{id, plan}` to the `consult-accept` webhook.
