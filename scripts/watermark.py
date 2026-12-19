
import io, os
import cairosvg
from PIL import Image, ImageDraw, ImageFont, ImageFilter

JAKARTA = "/usr/share/fonts/truetype/sand-box/google/Plus Jakarta Sans/PlusJakartaSans-VariableFont_wght.ttf"
WORK = "/usr/share/fonts/truetype/sand-box/google/Work Sans/WorkSans-VariableFont_wght.ttf"

def font(path, size, weight):
    f = ImageFont.truetype(path, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f

ICON_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 24 24" fill="none" stroke="#bef264" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/>
<path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>
<path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/>
<path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>
</svg>'''

def build_badge(scale=4):
    # Header lockup at 1x CSS px: badge 36x36 rounded 12, icon 20, gap 10
    S = scale
    badge = 36 * S
    gap = 10 * S
    f_main = font(JAKARTA, int(17 * S), "Bold")
    f_sub = font(JAKARTA, int(10 * S), "SemiBold")
    tmp = Image.new("RGBA", (10, 10))
    d = ImageDraw.Draw(tmp)
    w1 = d.textlength("Morgan's ", font=f_main)
    w2 = d.textlength("Property", font=f_main)
    sub = "SELSTON · NOTTINGHAMSHIRE"
    # tracking 0.14em
    track = 0.14 * 10 * S
    wsub = sum(d.textlength(ch, font=f_sub) + track for ch in sub) - track
    text_w = max(w1 + w2, wsub)
    W = int(badge + gap + text_w + 2 * S)
    H = int(badge)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    # emerald-900 rounded square
    dr.rounded_rectangle([0, 0, badge - 1, badge - 1], radius=12 * S, fill=(6, 78, 59, 255))
    icon_px = 20 * S
    png = cairosvg.svg2png(bytestring=ICON_SVG.encode(), output_width=icon_px, output_height=icon_px)
    icon = Image.open(io.BytesIO(png)).convert("RGBA")
    off = (badge - icon_px) // 2
    img.alpha_composite(icon, (off, off))
    tx = badge + gap
    # vertical layout: two lines, leading-tight
    main_h = 17 * S * 1.25
    sub_h = 10 * S * 1.25
    total = main_h + sub_h
    top = (H - total) / 2
    # main line
    asc, desc = f_main.getmetrics()
    y_main = top + (main_h - (asc + desc)) / 2
    dr.text((tx, y_main), "Morgan's ", font=f_main, fill=(2, 6, 23, 255))
    dr.text((tx + w1, y_main), "Property", font=f_main, fill=(6, 95, 70, 255))
    asc2, desc2 = f_sub.getmetrics()
    y_sub = top + main_h + (sub_h - (asc2 + desc2)) / 2
    x = tx
    for ch in sub:
        dr.text((x, y_sub), ch, font=f_sub, fill=(98, 116, 139, 255))
        x += dr.textlength(ch, font=f_sub) + track
    return img

def badge_with_backing(badge_img, opacity=0.92):
    # white rounded pill behind lockup for legibility, semi-transparent
    pad_x = int(badge_img.height * 0.20)
    pad_y = int(badge_img.height * 0.16)
    W = badge_img.width + pad_x * 2
    H = badge_img.height + pad_y * 2
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    back = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(back)
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=int(H * 0.26), fill=(255, 255, 255, int(255 * opacity)), outline=(226, 232, 240, int(255 * opacity)), width=max(1, H // 60))
    out.alpha_composite(back)
    out.alpha_composite(badge_img, (pad_x, pad_y))
    return out

if __name__ == "__main__":
    b = build_badge()
    full = badge_with_backing(b)
    full.save("/tmp/badge_preview.png")
    bg = Image.new("RGB", (full.width + 80, full.height + 80), (120, 140, 120))
    bg.paste(full, (40, 40), full)
    bg.save("/tmp/badge_preview_bg.jpg", quality=92)
    print(full.size)
