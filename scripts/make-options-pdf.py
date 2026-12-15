"""Build the two attached options PDFs from the options email template.
Run from the repo root:  python3 scripts/make-options-pdf.py
Needs playwright + chromium. Output: public/email/ELEVEX-Consultation-Options-{USD,GBP}.pdf
"""
import re, pathlib, asyncio
from playwright.async_api import async_playwright

root = pathlib.Path(__file__).resolve().parent.parent
font = (root / "public/fonts/manrope-latin.woff2").as_uri()

def build(cur: str) -> str:
    h = (root / f"public/email/t/options-{cur}-week.html").read_text()
    h = h.replace("ZZNAMEZZ", "there").replace("ZZIDZZ", "")
    # no live buttons in a PDF, and no "recommended" badge
    h = re.sub(r'<table[^>]*><tr><td align="center"[^>]*>\s*<a href="https://consult\.elevex\.digital/choose[^>]*>.*?</a></td></tr></table>', "", h, flags=re.S)
    h = h.replace("https://consult.elevex.digital/email/elevex-logo.png", (root / "public/email/elevex-logo.png").as_uri())
    h = h.replace("border:2px solid #2563eb", "border:1px solid #dbe3ef")
    h = re.sub(r'<p style="margin:0 0 10px 0;"><span[^>]*>Recommended for you</span></p>', "", h)
    h = h.replace("Hi there, thank you for telling us about your business. Choose the option that suits you. Each one is tailored to your business: we design your own automation toolkit around what you tell us. It takes one click.",
                  "Two ways to find out where your time goes. Each one is tailored to your business: we design your own automation toolkit around what you tell us. Choose by clicking your option in the email we sent you, or at consult.elevex.digital.")
    h = h.replace("Click your option above. Nothing is charged yet.", "Pick your option in the email. Nothing is charged yet.")
    h = h.replace("<style", "<style", 1)
    face = "<style>@font-face{font-family:Manrope;src:url(%s);font-weight:200 800}</style>" % font
    return h.replace("</head>", face + "</head>", 1)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for cur in ("USD", "GBP"):
            pg = await b.new_page(viewport={"width": 680, "height": 900})
            tmp = root / f"scripts/_tmp-{cur}.html"
            tmp.write_text(build(cur))
            await pg.goto(tmp.as_uri(), wait_until="load")
            tmp.unlink()
            height = await pg.evaluate("document.documentElement.scrollHeight")
            await pg.pdf(path=str(root / f"public/email/ELEVEX-Consultation-Options-{cur}.pdf"), width="680px", height=f"{height + 4}px", print_background=True, page_ranges="1")
        await b.close()

asyncio.run(main())
