#!/usr/bin/env python3
"""Build room-layers/*.webp from the ComfyUI exports (v2.3 room art, 2688 x 1512).

Usage:  python tools/build_room_layers.py <folder with the 6 PNGs + 1 JPG> [--out room-layers]

What it does
  * mid.webp          the clean background (the JPG; no objects, monitor included)
  * <name>.webp       each cut-out PNG, CROPPED to its visible pixels (alpha > 16), lossy RGBA
  * depth.webp        grey depth map (white = near), resized to 1344 x 756. Pass your own with --depth map.png
                      (any size, same picture; made with a depth model in ComfyUI). Without --depth a rough
                      hand-traced fallback is drawn (flat boxes + a desk ramp) so the page still works.
  * welcome-bg.webp   pre-blurred picture of the finished room for the welcome card
  * prints the CFG.rect line to paste into room.html (x, y of each crop on the 2688 x 1512 canvas)

The ComfyUI file names end in a short id. If you re-export, edit NAMES below.
Needs: pip install pillow numpy opencv-python-headless
"""
import sys, os, glob, argparse
import numpy as np
from PIL import Image, ImageFilter
import cv2

W, H = 2688, 1512
NAMES = {            # id at the end of the ComfyUI file name -> layer name
    '4917f615': 'keyboard',
    '49f8a478': 'radio',
    '4a06829f': 'lumie',
    'ac303d7b': 'lamp',
    'e0a326f1': 'plant',
    'f6b57dbb': 'mug',
}
BG_ID = 'f67ad739'   # the JPG
ALPHA_MIN = 16       # pixels fainter than this are treated as empty (the exports carry faint alpha noise)
PAD = 2

# depth polygons were traced on a 2576 px wide preview of the artwork
K = W / 2576.0
def P(*pts): return np.array([[x * K, y * K] for x, y in pts], np.int32)

def build_depth():
    d = np.full((H, W), .12, np.float32)                       # back wall
    def fill(poly, v): cv2.fillPoly(d, [poly], float(v))
    fill(P((1290, 0), (2490, 0), (2490, 700), (1290, 700)), .08)      # window recess / frame
    fill(P((1405, 0), (1810, 0), (1810, 605), (1405, 605)), .03)      # glass, left
    fill(P((1925, 0), (2395, 0), (2395, 615), (1925, 615)), .03)      # glass, right
    fill(P((0, 165), (1100, 205), (1115, 262), (0, 240)), .20)        # shelf
    fill(P((390, 0), (1065, 0), (1065, 200), (390, 200)), .19)        # frame + plants on the shelf
    fill(P((1215, 690), (2490, 770), (2490, 835), (1215, 755)), .21)  # window sill
    for box in [((1300, 520), (1525, 700)), ((2030, 585), (2180, 745)), ((2210, 545), (2400, 760))]:
        fill(P(box[0], (box[1][0], box[0][1]), box[1], (box[0][0], box[1][1])), .21)   # pots on the sill
    # desk top: depth grows toward the viewer
    back = [(0, 1112), (360, 985), (720, 880), (1115, 838), (1500, 850), (2576, 905)]
    xs = np.array([p[0] for p in back]) * K; ys = np.array([p[1] for p in back]) * K
    yb = np.interp(np.arange(W), xs, ys).astype(np.float32)
    yy = np.arange(H, dtype=np.float32)[:, None]
    t = np.clip((yy - yb[None, :]) / (H - yb[None, :]), 0, 1)
    desk = .26 + .74 * t ** 1.05
    mask = np.zeros((H, W), np.uint8)
    cv2.fillPoly(mask, [P(*back, (2576, 1449), (0, 1449))], 1)
    d = np.where(mask > 0, desk, d)
    fill(P((468, 322), (1205, 316), (1207, 790), (497, 883)), .32)    # monitor head (flat)
    fill(P((770, 840), (895, 840), (895, 905), (770, 905)), .31)      # monitor neck
    small = cv2.resize(d, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 3)
    return small

def save_webp(im, path, **kw):
    im.save(path, 'WEBP', **kw); print('wrote', path, os.path.getsize(path) // 1024, 'KB')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--out', default='room-layers'); ap.add_argument('--depth', help='depth map image (white = near)'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    files = glob.glob(os.path.join(a.src, '*'))
    pick = lambda i, ext: next(f for f in files if i in f and f.lower().endswith(ext))
    bg = Image.open(pick(BG_ID, '.jpg')).convert('RGB'); assert bg.size == (W, H), bg.size
    save_webp(bg, os.path.join(a.out, 'mid.webp'), quality=88, method=6)
    comp = bg.convert('RGBA'); rects = {}
    for i, name in NAMES.items():
        im = Image.open(pick(i, '.png')).convert('RGBA'); assert im.size == (W, H), (name, im.size)
        arr = np.array(im); al = arr[:, :, 3]; ys, xs = np.where(al > ALPHA_MIN)
        x0, y0, x1, y1 = max(xs.min() - PAD, 0), max(ys.min() - PAD, 0), min(xs.max() + 1 + PAD, W), min(ys.max() + 1 + PAD, H)
        arr[:, :, 3] = np.where(al <= 6, 0, al)                                # drop faint noise
        crop = Image.fromarray(arr).crop((x0, y0, x1, y1)); rects[name] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
        save_webp(crop, os.path.join(a.out, name + '.webp'), quality=90, alpha_quality=100, method=6)
        comp.alpha_composite(im)
    if a.depth:
        dimg = Image.open(a.depth).convert('L').resize((W // 2, H // 2), Image.LANCZOS)      # stretched to the 16:9 canvas
    else:
        dimg = Image.fromarray((np.clip(build_depth(), 0, 1) * 255).astype(np.uint8))
    save_webp(dimg.convert('RGB'), os.path.join(a.out, 'depth.webp'), quality=92, method=6)
    blur = comp.convert('RGB').resize((960, 540), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14))
    save_webp(blur, os.path.join(a.out, 'welcome-bg.webp'), quality=80, method=6)
    print('\nPaste into CFG in room.html:\n  rect: ' + '{ ' + ', '.join('%s: %s' % (k, v) for k, v in rects.items()) + ' },')

if __name__ == '__main__':
    main()
