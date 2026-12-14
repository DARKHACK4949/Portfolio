"""Share images (1200x630) for each case study, from the device renders. Run after scripts/devices.py.
Needs Instrument Sans as TTF: pass the folder with IS-400.ttf and IS-600.ttf (default /tmp)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = Path(__file__).resolve().parent.parent
FD = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp')
W, H = 1200, 630
SB = ImageFont.truetype(str(FD / 'IS-600.ttf'), 58); SR = ImageFont.truetype(str(FD / 'IS-400.ttf'), 24)
D = ROOT / 'public/media/dev'
ITEMS = {'sline-sales': ('Sline Sales', 'sline-sales-mac', 'sline-sales-iphone'),
         'sline-services': ('Sline Services', 'sline-services-mac', 'sline-services-iphone-client'),
         'tathasthu': ('Tathasthu', 'tathasthu-mac', None),
         'arcgrow': ('ArcGrow', 'arcgrow-mac', 'arcgrow-iphone-tasks'),
         'slinetech': ('Sline Tech', 'slinetech-mac', None),
         'psquare-web': ('Psquare Company website', 'psquare-web-mac-light', None)}
def put(base, im, x, y):
    sh = Image.new('RGBA', im.size, (16, 20, 28, 0)); sh.putalpha(im.split()[3].point(lambda v: v * 45 // 255))
    L = Image.new('RGBA', base.size, (0, 0, 0, 0)); L.paste(sh, (x, y + 22), sh)
    base.alpha_composite(L.filter(ImageFilter.GaussianBlur(22))); base.alpha_composite(im, (x, y))
def wrap(d, t, f, mw):
    out, line = [], ''
    for w in t.split():
        c = (line + ' ' + w).strip()
        if d.textlength(c, font=f) > mw and line: out.append(line); line = w
        else: line = c
    return out + [line]
for slug, (name, mac, ph) in ITEMS.items():
    im = Image.new('RGBA', (W, H), (234, 235, 232, 255)); d = ImageDraw.Draw(im)
    mw = 680 if ph else 700
    m = Image.open(D / f'{mac}.webp'); m = m.resize((mw, round(m.height * mw / m.width)), Image.LANCZOS)
    mx = W - mw - 48; my = (H - m.height) // 2 + 10; put(im, m, mx, my)
    if ph:
        p = Image.open(D / f'{ph}.webp'); p = p.resize((136, round(p.height * 136 / p.width)), Image.LANCZOS)
        put(im, p, mx - 56, my + m.height - p.height + 6)
    lines = wrap(d, name, SB, 330); y = (H - (len(lines) * 64 + 52)) // 2
    for l in lines: d.text((64, y), l, font=SB, fill=(21, 24, 27)); y += 64
    d.text((64, y + 16), 'Case study by Sanyam Sharma', font=SR, fill=(84, 91, 98))
    im.convert('RGB').save(ROOT / f'public/media/og/{slug}.jpg', quality=86)
