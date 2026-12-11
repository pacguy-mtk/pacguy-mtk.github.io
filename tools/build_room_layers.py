#!/usr/bin/env python3
"""Build room-layers/*.webp from the ComfyUI exports (v2.3 room art, 2688 x 1512).

Usage:  python tools/build_room_layers.py <folder with the 6 PNGs + 1 JPG> [--out room-layers]

What it does
  * mid.webp          the clean background (the JPG; no objects, monitor included)
  * <name>.webp       each cut-out PNG, CROPPED to its visible pixels (alpha > 16), lossy RGBA
  * depth.webp        grey depth map (white = near), resized to 1344 x 756. Pass your own with --depth map.png
                      (any size, same picture; made with a depth model in ComfyUI). Without --depth a rough
                      hand-traced fallback is drawn (flat boxes + a desk ramp) so the page still works.
  * shadow-<name>.webp soft cast + contact shadows for keyboard, radio, lumie, mug, lamp, drawn from each
                      cut-out's silhouette. Light comes from the lamp (upper right), so shadows fall to the left
                      and a little toward the viewer, like the shadows already painted in the background.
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


# ---------------------------------------------------------------- shadows
SHADOW_RGB = (20, 8, 4)
# mode 'flat': thing lying on the desk (silhouette offset + blur).  mode 'stand': thing standing up
# (every pixel is projected onto the desk: left by `a` px per px of height, toward the viewer by `b`).
# base='column': the bottom edge follows the shape (boxes). hmax: parts higher than this (px) cast nothing.  k: overall strength.  All sizes in full-res px.
SHADOWS = {
    'keyboard': dict(mode='flat',  off=(-30, 18), k=1.0),
    'radio':    dict(mode='stand', base='column', a=.34, b=.12, hmax=300, k=1.0),
    'lumie':    dict(mode='stand', a=.45, b=.10, hmax=300, k=.8),
    'mug':      dict(mode='stand', a=.65, b=.10, hmax=190, k=1.0),
    'lamp':     dict(mode='stand', a=.40, b=.08, hmax=150, k=1.0),
}

def _blur(m, sigma):
    return cv2.GaussianBlur(m, (0, 0), max(sigma, .1))

def make_shadow(alpha_full, cfg):
    """alpha_full: H x W uint8 of the cut-out on the full canvas. Returns half-res float alpha (H/2 x W/2) in 0..1."""
    al = cv2.resize(alpha_full, (W // 2, H // 2), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    sil = al > .35; h2, w2 = al.shape; out = np.zeros_like(al)
    if cfg['mode'] == 'flat':
        dx, dy = [v // 2 for v in cfg['off']]
        M = np.float32([[1, 0, dx], [0, 1, dy]]); sh = cv2.warpAffine(al, M, (w2, h2))
        out = np.maximum.reduce([_blur(sh, 5) * .7, _blur(sh * 1.0, 14) * .45, _blur(cv2.warpAffine(al, np.float32([[1, 0, dx // 4], [0, 1, 2]]), (w2, h2)), 2) * .7])
        return np.clip(out * cfg['k'], 0, .85)
    ys, xs = np.where(sil)
    colb = np.full(w2, -1); np.maximum.at(colb, xs, ys)          # lowest silhouette pixel in each column = where it touches the desk
    if cfg.get('base') == 'column': yb = colb[xs]                  # box-like: the bottom edge follows the shape
    else:                                                          # one flat base line, except where the round bottom curves up:
        gb = ys.max(); yb = np.where(colb[xs] >= gb - 22, colb[xs], gb)   # those columns use their own bottom, so the shadow hugs the curve
    hgt = (yb - ys).astype(np.float32)                           # height above the desk, in half-res px
    hmax = cfg['hmax'] / 2; keep = hgt <= hmax
    xs, ys, yb, hgt = xs[keep], ys[keep], yb[keep], hgt[keep]
    dx = xs - cfg['a'] * hgt; dy = yb - 3 + cfg['b'] * hgt
    bins = [(0, 6, 2.5, .80), (6, hmax * .30, 5, .55), (hmax * .30, hmax * .65, 9, .38), (hmax * .65, hmax + 1, 15, .22)]
    for lo, hi, sig, strength in bins:
        sel = (hgt >= lo) & (hgt < hi)
        if not sel.any(): continue
        m = np.zeros((h2, w2), np.float32)
        px = np.clip(np.round(dx[sel]).astype(int), 0, w2 - 1); py = np.clip(np.round(dy[sel]).astype(int), 0, h2 - 1)
        m[py, px] = 1
        m = cv2.dilate(m, np.ones((3, 3), np.uint8))
        out = np.maximum(out, np.clip(_blur(m, sig) * 2.6, 0, 1) * strength)     # x2.6: a thin footprint loses its peak when blurred
    # soft ambient darkening right under the object
    foot = np.zeros((h2, w2), np.float32); sel = hgt < 14; foot[np.clip(yb[sel] - 3, 0, h2 - 1), np.clip(xs[sel], 0, w2 - 1)] = 1
    out = np.maximum(out, np.clip(_blur(cv2.dilate(foot, np.ones((5, 5), np.uint8)), 7) * 3, 0, 1) * .6)
    return np.clip(out * cfg['k'], 0, .85)


def bleed_edges(arr):
    """Copy the colour of the nearest solid pixel into the (nearly) transparent pixels. WebP and the GPU's smooth
    scaling blend neighbouring colours, so black or grey hiding under transparent pixels shows up as a dark,
    lumpy outline around the object."""
    a = arr[:, :, 3]; solid = (a >= 200).astype(np.uint8)
    _, labels = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(solid > 0); lut = np.zeros((labels.max() + 1, 3), np.uint8)
    lut[labels[ys, xs]] = arr[ys, xs, :3]
    fill = a < 200; out = arr.copy(); out[fill, :3] = lut[labels[fill]]
    return out

def save_webp(im, path, **kw):
    im.save(path, 'WEBP', **kw); print('wrote', path, os.path.getsize(path) // 1024, 'KB')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--out', default='room-layers'); ap.add_argument('--depth', help='depth map image (white = near)'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    files = glob.glob(os.path.join(a.src, '*'))
    pick = lambda i, ext: next(f for f in files if i in f and f.lower().endswith(ext))
    bg = Image.open(pick(BG_ID, '.jpg')).convert('RGB'); assert bg.size == (W, H), bg.size
    save_webp(bg, os.path.join(a.out, 'mid.webp'), quality=88, method=6)
    comp = bg.convert('RGBA'); rects = {}; srects = {}; shadow_comp = []
    for i, name in NAMES.items():
        im = Image.open(pick(i, '.png')).convert('RGBA'); assert im.size == (W, H), (name, im.size)
        arr = np.array(im); al = arr[:, :, 3]; ys, xs = np.where(al > ALPHA_MIN)
        x0, y0, x1, y1 = max(xs.min() - PAD, 0), max(ys.min() - PAD, 0), min(xs.max() + 1 + PAD, W), min(ys.max() + 1 + PAD, H)
        arr[:, :, 3] = np.where(al <= 6, 0, al)                                # drop faint noise
        arr = bleed_edges(arr)
        crop = Image.fromarray(arr).crop((x0, y0, x1, y1)); rects[name] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
        save_webp(crop, os.path.join(a.out, name + '.webp'), quality=90, alpha_quality=100, method=6)
        if name in SHADOWS:
            sh = make_shadow(np.array(Image.open(pick(i, '.png')).convert('RGBA'))[:, :, 3], SHADOWS[name])
            ys, xs = np.where(sh > .01)
            if len(xs):
                sx0, sy0, sx1, sy1 = max(xs.min() - 2, 0), max(ys.min() - 2, 0), min(xs.max() + 3, W // 2), min(ys.max() + 3, H // 2)
                a8 = (sh[sy0:sy1, sx0:sx1] * 255).astype(np.uint8)
                rgba = np.zeros(a8.shape + (4,), np.uint8); rgba[:, :, :3] = SHADOW_RGB; rgba[:, :, 3] = a8
                save_webp(Image.fromarray(rgba), os.path.join(a.out, 'shadow-' + name + '.webp'), quality=85, alpha_quality=100, method=6)
                srects[name] = [int(sx0 * 2), int(sy0 * 2), int((sx1 - sx0) * 2), int((sy1 - sy0) * 2)]
                shadow_comp.append((name, sx0 * 2, sy0 * 2, rgba))
        comp.alpha_composite(im)
    if a.depth:
        dimg = Image.open(a.depth).convert('L').resize((W // 2, H // 2), Image.LANCZOS)      # stretched to the 16:9 canvas
    else:
        dimg = Image.fromarray((np.clip(build_depth(), 0, 1) * 255).astype(np.uint8))
    save_webp(dimg.convert('RGB'), os.path.join(a.out, 'depth.webp'), quality=92, method=6)
    blur = comp.convert('RGB').resize((960, 540), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14))
    save_webp(blur, os.path.join(a.out, 'welcome-bg.webp'), quality=80, method=6)
    print('\nPaste into CFG in room.html:\n  rect: ' + '{ ' + ', '.join('%s: %s' % (k, v) for k, v in rects.items()) + ' },')
    print('  shadowRect: ' + '{ ' + ', '.join('%s: %s' % (k, v) for k, v in srects.items()) + ' },')

if __name__ == '__main__':
    main()
