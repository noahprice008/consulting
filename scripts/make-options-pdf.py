"""Build the two attached options PDFs from the options email template.
Run from the repo root:  python3 scripts/make-options-pdf.py [t|pay]
  t   = invoice wording, output public/email/ (default)
  pay = PayPal wording, output public/email/pay/
Needs playwright + chromium. Output: public/email/ELEVEX-Time-Saver-Review-Options-{USD,GBP}.pdf (plus copies under the old Consultation name)
"""
import re, sys, pathlib, asyncio
from playwright.async_api import async_playwright

SET = sys.argv[1] if len(sys.argv) > 1 else "t"
assert SET in ("t", "pay")
root = pathlib.Path(__file__).resolve().parent.parent
font = (root / "public/fonts/manrope-latin.woff2").as_uri()

def build(cur: str) -> str:
    h = (root / f"public/email/{SET}/options-{cur}-week.html").read_text()
    h = h.replace("ZZNAMEZZ", "there").replace("ZZIDZZ", "")
    # no live buttons in a PDF, and no "recommended" badge
    h = re.sub(r'<table[^>]*><tr><td align="center"[^>]*>\s*<a href="https://consult\.elevex\.digital/choose[^>]*>.*?</a></td></tr></table>', "", h, flags=re.S)
    h = h.replace("https://consult.elevex.digital/email/elevex-logo.png", (root / "public/email/elevex-logo.png").as_uri())
    h = re.sub(r'<tr><td[^>]*><img src="https://elevex\.digital/email/[a-z-]+\.jpg"[^>]*></td></tr>', "", h)  # the picture is for the email; the PDF is for printing
    h = h.replace("border:2px solid #1a6dff", "border:1px solid #dbe3ef")
    h = re.sub(r'<p style="margin:0 0 10px 0;"><span[^>]*>Recommended for you</span></p>', "", h)
    h = h.replace("Hi there, here are your options. Each one shows you where your time goes and which jobs to take off your plate first. Choose the one that suits you. It takes one click.",
                  "Each option shows you where your time goes and which jobs to take off your plate first. Choose yours from the email we sent you.")
    h = h.replace("Click your option above. Nothing is charged yet.", "Pick your option in the email. Nothing is charged yet.")
    h = h.replace("Click your option above. You see", "Pick your option in the email. You see")
    h = h.replace("<style", "<style", 1)
    h = h.replace("Press the button and we will get in touch", "Use the button in your email and we will get in touch")
    face = "<style>@font-face{font-family:Manrope;src:url(%s);font-weight:200 800}</style>" % font
    return h.replace("</head>", face + "</head>", 1)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": "/usr/bin/google-chrome"} if pathlib.Path("/usr/bin/google-chrome").exists() else {}))
        for cur in ("USD", "GBP"):
            pg = await b.new_page(viewport={"width": 680, "height": 900})
            tmp = root / f"scripts/_tmp-{cur}.html"
            tmp.write_text(build(cur))
            await pg.goto(tmp.as_uri(), wait_until="load")
            tmp.unlink()
            height = await pg.evaluate("document.documentElement.scrollHeight")
            await pg.pdf(path=str(root / f"public/email/{'pay/' if SET == 'pay' else ''}ELEVEX-Consultation-Options-{cur}.pdf"), width="680px", height=f"{height + 4}px", print_background=True, page_ranges="1")
            out = root / f"public/email/{'pay/' if SET == 'pay' else ''}ELEVEX-Consultation-Options-{cur}.pdf"
            out.with_name(f"ELEVEX-Time-Saver-Review-Options-{cur}.pdf").write_bytes(out.read_bytes())
        await b.close()

asyncio.run(main())
