"""Puts the price, reminder and confirmation emails (public/email/t and public/email/pay) into the ELEVEX email look of 30 Dec 2026:
evening-sky heading with the logo, a big headline, the picture, blue pill buttons. The words and prices stay in the files.
Safe to run again. Run: python3 scripts/email-look.py, then python3 scripts/make-options-pdf.py pay (and t)."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / "public/email"
PIC = {"options": "desk", "reminder": "garden", "confirm": "garden"}
HEAD = {"Better Systems. Smarter Work. More Time.": "See where your time goes. Take it back.", "Your options are still here": "Your options are still here, ZZNAMEZZ"}
for f in sorted(root.glob("*/*.html")):
    s = f.read_text()
    if "elevex.digital/email/" + PIC[f.name.split("-")[0]] + ".jpg" in s:
        continue
    kind = f.name.split("-")[0]
    s = s.replace("#0a1628", "#0b1736").replace("#2563eb", "#1a6dff").replace("#eef3fb", "#e9eef7").replace("#f7faff", "#ffffff").replace("#0f1b2d", "#14213d")
    # heading: logo left, division right, then the words
    a = s.index('<tr><td bgcolor="#0b1736"'); b = s.index('<h1', a); c = s.index("</tr>", b) + 5
    block = s[a:c]
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", block, re.S).group(1)
    for k, v in HEAD.items(): h1 = h1.replace(k, v)
    lead = re.search(r"</h1>\s*<p[^>]*>(.*?)</p>", block, re.S).group(1)
    F = "font-family:Manrope,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"
    new = f'''<tr><td bgcolor="#0b1736" style="background:#0b1736;border-radius:20px 20px 0 0;padding:26px 28px 30px 28px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td><img src="https://consult.elevex.digital/email/elevex-logo.png" width="140" alt="ELEVEX" style="display:block;border:0;width:140px;height:auto;color:#ffffff;font-weight:800;"></td><td align="right" style="{F}font-size:14px;font-weight:700;color:#a9bbd8;">Consulting</td></tr></table>
<h1 style="margin:30px 0 0 0;font-size:32px;line-height:1.14;letter-spacing:-0.5px;font-weight:800;color:#ffffff;{F}">{h1}</h1>
<p style="margin:14px 0 0 0;font-size:18px;line-height:1.5;color:#d5dff0;{F}">{lead}</p>
</td></tr>
<tr><td bgcolor="#0b1736" style="background:#0b1736;line-height:0;font-size:0;"><img src="https://elevex.digital/email/{PIC[kind]}.jpg" alt="" width="600" style="display:block;border:0;width:100%;height:auto;"></td></tr>'''
    s = s[:a] + new + s[c:]
    s = s.replace("border-radius:0 0 16px 16px", "border-radius:0 0 20px 20px").replace("border:2px solid #1a6dff;border-radius:10px", "border:2px solid #1a6dff;border-radius:99px")
    f.write_text(s)
    print(f.relative_to(root), "|", h1)
