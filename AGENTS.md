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
