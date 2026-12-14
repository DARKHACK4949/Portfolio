"""Put real product screens into the MacBook and iPhone frames.

Frames come from Sanyam's Affinity mockups (MacBook Pro 14, iPhone 18 Pro Max),
exported flat into scripts/frames. Run:  python3 scripts/devices.py
Writes transparent WebPs to public/media/dev/.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
CASE = ROOT / 'public/media/case'
OUT = ROOT / 'public/media/dev'
OUT.mkdir(exist_ok=True)

# Geometry measured on the full-size Affinity export, as fractions of the frame.
# box = the black glass, R = its corner radius, bz = bezel.
FRAMES = {
    'mac': dict(file='macbook-pro-14.png', W=2874, H=1774, box=(217, 5, 2656, 1654), R=80, bz=30, aspect=1.54),
    'iphone': dict(file='iphone-pro-max.png', W=1224, H=2534, box=(27, 20, 1197, 2514), R=205, bz=19, aspect=None),
}

def rrmask(w, h, r, square_bottom=False, ss=4):
    m = Image.new('L', (w * ss, h * ss), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), r * ss, fill=255)
    if square_bottom:
        d.rectangle((0, h * ss // 2, w * ss, h * ss), fill=255)
    return m.resize((w, h), Image.LANCZOS)

def screen_rect(kind):
    F = FRAMES[kind]
    x0, y0, x1, y1 = F['box']; b = F['bz']
    x0 += b; y0 += b; x1 -= b; y1 -= b
    if F['aspect']:
        y1 = y0 + round((x1 - x0) / F['aspect'])
    return x0, y0, x1, y1, F['R'] - b

def render(kind, shot, name, anchor='top'):
    F = FRAMES[kind]
    frame = Image.open(ROOT / 'scripts/frames' / F['file']).convert('RGBA')
    k = frame.width / F['W']
    x0, y0, x1, y1, r = [round(v * k) for v in screen_rect(kind)]
    w, h = x1 - x0, y1 - y0
    if isinstance(shot, (list, tuple)):  # a page taller than one screenshot: stack them at full width
        parts = [Image.open(CASE / f).convert('RGB') for f in shot]
        pw = parts[0].width
        parts = [q.resize((pw, round(q.height * pw / q.width)), Image.LANCZOS) for q in parts]
        s = Image.new('RGB', (pw, sum(q.height for q in parts)))
        y = 0
        for q in parts:
            s.paste(q, (0, y)); y += q.height
    else:
        s = Image.open(CASE / shot).convert('RGB')
    # Always fit the full width so nothing on the right (nav, avatars) is cut.
    # If the page is then a little short for the screen, extend it with its own
    # bottom background colour, like the page carrying on below the fold.
    # On the MacBook the page starts below the notch: the strip under the notch
    # is filled with the page's own top colour, so the notch never covers the nav.
    top = round(h * .036) if kind == 'mac' else 0
    sc = w / s.width
    s = s.resize((w, round(s.height * sc)), Image.LANCZOS)
    bg = s.getpixel((4, s.height - 2))
    pad = Image.new('RGB', (w, max(h, s.height + top)), bg)
    if top:  # the page's own top edge, stretched up under the notch, so it reads as extra top space
        pad.paste(s.crop((0, 0, w, 1)).resize((w, top)), (0, 0))
    pad.paste(s, (0, top)); s = pad
    s = s.crop((0, 0, w, h)).convert('RGBA')
    s.putalpha(rrmask(w, h, r, square_bottom=bool(F['aspect'])))
    frame.alpha_composite(s, (x0, y0))
    cx = (x0 + x1) // 2
    if kind == 'mac':
        nw, nh = int(w * .115), int(h * .032); bz = round(F['bz'] * k)
        blk = Image.new('RGBA', (nw, nh + bz), (0, 0, 0, 255)); blk.putalpha(rrmask(nw, nh + bz, nh // 2))
        frame.alpha_composite(blk, (cx - nw // 2, y0 - bz))
    else:
        iw, ih = int(w * .29), int(w * .085); t = y0 + int(w * .03)
        blk = Image.new('RGBA', (iw, ih), (0, 0, 0, 255)); blk.putalpha(rrmask(iw, ih, ih // 2))
        frame.alpha_composite(blk, (cx - iw // 2, t))
    frame.save(OUT / f'{name}.webp', quality=86, method=6)
    return OUT / f'{name}.webp'

def css_rect(kind):
    """Screen position as percentages, for laying a video over the screen."""
    F = FRAMES[kind]; x0, y0, x1, y1, r = screen_rect(kind)
    return dict(left=x0 / F['W'] * 100, top=y0 / F['H'] * 100, width=(x1 - x0) / F['W'] * 100,
                height=(y1 - y0) / F['H'] * 100, rx=r / (x1 - x0) * 100, ry=r / (y1 - y0) * 100)

JOBS = [
    ('mac', 'sline_sales_web_01.webp', 'sline-sales-mac'),
    ('iphone', 'sline_sales_mobile_01.webp', 'sline-sales-iphone'),
    ('mac', 'sline_service_web_01.webp', 'sline-services-mac'),
    ('iphone', 'sline_technician_app_01.webp', 'sline-services-iphone-tech'),
    ('iphone', 'sline_client_app_01.webp', 'sline-services-iphone-client'),
    ('mac', 'tathasthu_home.webp', 'tathasthu-mac'),
    ('mac', 'arcgrow_web_01.webp', 'arcgrow-mac'),
    ('iphone', 'arcgrow_mobile_08.webp', 'arcgrow-iphone-notes'),
    ('iphone', 'arcgrow_mobile_02.webp', 'arcgrow-iphone-tasks'),
    ('mac', 'slinetech_web_01_n.webp', 'slinetech-mac'),
    ('mac', ['psqweb-light-hero.webp', 'psqweb-light-cap.webp'], 'psquare-web-mac-light'),
    ('mac', ['psqweb-dark-hero.webp', 'psqweb-dark-cap.webp'], 'psquare-web-mac-dark'),
]

if __name__ == '__main__':
    for kind, shot, name in JOBS:
        p = render(kind, shot, name)
        print(p.name, round(p.stat().st_size / 1024), 'KB')
    for k in FRAMES:
        print(k, {a: round(v, 3) for a, v in css_rect(k).items()})
