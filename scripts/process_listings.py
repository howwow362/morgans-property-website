
import io, os, glob
import cv2, numpy as np
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location("wm", "/workspace/morgans-property-web/scripts/watermark.py")
wm = importlib.util.module_from_spec(spec); spec.loader.exec_module(wm)

BADGE = wm.badge_with_backing(wm.build_badge(), opacity=0.92)
ROOT = "/workspace/morgans-property-web/public/images/listings"

def stamp(im: Image.Image, width_frac: float) -> Image.Image:
    im = im.convert("RGB")
    W, H = im.size
    tw = int(W * width_frac)
    th = int(BADGE.height * tw / BADGE.width)
    b = BADGE.resize((tw, th), Image.LANCZOS)
    margin = int(W * 0.022)
    base = im.convert("RGBA")
    # subtle shadow
    shadow = Image.new("RGBA", b.size, (0, 0, 0, 0))
    alpha = b.getchannel("A").point(lambda v: int(v * 0.28))
    shadow.putalpha(alpha)
    shadow = shadow.filter(__import__("PIL.ImageFilter", fromlist=["GaussianBlur"]).GaussianBlur(max(2, th // 14)))
    x = W - tw - margin
    y = H - th - margin
    base.alpha_composite(shadow, (x, y + max(1, th // 18)))
    base.alpha_composite(b, (x, y))
    return base.convert("RGB")

def save_jpg(im: Image.Image, path: str, max_w=1400):
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "JPEG", quality=82, optimize=True, progressive=True)

def save_plan(src: str, path: str, max_w=1600):
    im = Image.open(src).convert("RGB")
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "JPEG", quality=88, optimize=True, progressive=True)

# ---- 54 Victoria Road: LaMa-cleaned sources (Savidge & Brown watermark removed) ----
vic_pick = ["01","03","04","05","06","08","09","11","13","16","18","20"]
for i, n in enumerate(vic_pick, 1):
    im = Image.open(f"/tmp/lama_vic/{n}.jpg")
    save_jpg(stamp(im, 0.16), f"{ROOT}/54-victoria-road-selston/{i:02d}.jpg")
save_plan("/tmp/fp/vic54_floorplan.jpeg", f"{ROOT}/54-victoria-road-selston/floorplan.jpg")

# ---- 110 Breach Road: clean Rightmove originals ----
breach_pick = ["01","02","03","04","05","08","09","10","11","13","14","15"]
for i, n in enumerate(breach_pick, 1):
    im = Image.open(f"/workspace/breach110/photos/breach-road-110-{n}.jpg")
    save_jpg(stamp(im, 0.16), f"{ROOT}/110-breach-road-heanor/{i:02d}.jpg")
save_plan("/workspace/breach110/photos/breach-road-110-16.jpg", f"{ROOT}/110-breach-road-heanor/floorplan.jpg")

# ---- 27 Fitzwilliam Street: clean renamed originals ----
fitz_pick = ["01","02","03","04","05","09","10","14","17","18","23","24"]
for i, n in enumerate(fitz_pick, 1):
    im = Image.open(f"/workspace/fitzwilliam/renamed/morgans-properties-sold-27-fitzwilliam-street-{n}.jpg")
    save_jpg(stamp(im, 0.16), f"{ROOT}/27-fitzwilliam-street-mablethorpe/{i:02d}.jpg")
save_plan("/workspace/fitzwilliam/renamed/morgans-properties-sold-27-fitzwilliam-street-floorplan.png", f"{ROOT}/27-fitzwilliam-street-mablethorpe/floorplan.jpg")

# brand logo for header/favicon use
BADGE.save("/workspace/morgans-property-web/public/images/brand/morgans-property-logo.png")

for d in sorted(glob.glob(ROOT + "/*")):
    files = sorted(os.listdir(d))
    print(d, len(files), sum(os.path.getsize(os.path.join(d, f)) for f in files)//1024, "KB")
