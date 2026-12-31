import sys, numpy as np, cv2
from PIL import Image

def bg_model(img):
    h, w = img.shape[:2]
    k = max(3, w // 64)
    left = np.median(img[:, :k].reshape(h, k, 3), axis=1)
    right = np.median(img[:, -k:].reshape(h, k, 3), axis=1)
    t = np.linspace(0, 1, w)[None, :, None]
    bg = left[:, None, :] * (1 - t) + right[:, None, :] * t
    return bg

def cut(path, out, debug="/tmp/pv"):
    rgb = np.array(Image.open(path).convert("RGB"))
    h, w = rgb.shape[:2]
    bg = bg_model(rgb)
    diff = np.abs(rgb.astype(np.float32) - bg.astype(np.float32)).max(axis=2)
    # suaviza ruído de compressão
    d = cv2.GaussianBlur(diff, (3, 3), 0)
    fg = (d > 18).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    if n > 1:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = (lab == keep).astype(np.uint8)
    # preenche buracos
    ff = fg.copy()
    m2 = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, m2, (0, 0), 1)
    holes = (ff == 0).astype(np.uint8)
    mask = np.clip(fg + holes, 0, 1)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    # reforço por grabCut para afinar contornos
    gc = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    gc[d > 22] = cv2.GC_FGD
    gc[mask == 1] = cv2.GC_PR_FGD
    gc[d < 5] = cv2.GC_BGD
    gc[:2] = gc[-2:] = cv2.GC_BGD
    gc[:, :2] = gc[:, -2:] = cv2.GC_BGD
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), gc, None, bgd, fgd, 4, cv2.GC_INIT_WITH_MASK)
    m = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        m = ((lab == keep) * 255).astype(np.uint8)
    ff = (m > 0).astype(np.uint8); m2 *= 0
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 1)
    m = np.clip((m > 0).astype(np.uint8) + (ff == 0).astype(np.uint8), 0, 1) * 255
    alpha = cv2.GaussianBlur(m, (5, 5), 0).astype(np.float32) / 255.0
    alpha = np.clip((alpha - 0.18) / 0.62, 0, 1)
    a8 = (alpha * 255).astype(np.uint8)
    out_img = np.dstack([rgb, a8])
    ys, xs = np.where(a8 > 8)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    out_img = out_img[y0:y1, x0:x1]
    im = Image.fromarray(out_img, "RGBA")
    im.save(out)
    prev = Image.new("RGBA", im.size, (233, 236, 238, 255)); prev.alpha_composite(im)
    prev.convert("RGB").save(debug + "/" + out.split("/")[-1].replace(".webp", "-pv.png"))
    return im.size, (x1 - x0, y1 - y0)

if __name__ == "__main__":
    print(cut(sys.argv[1], sys.argv[2]))
