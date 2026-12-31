"""Recorta uma peça da fotografia original da loja: fundo removido, cabide
removido (quando existe) e alpha suavizado nas bordas."""
import sys, numpy as np, cv2
from PIL import Image
from cut import bg_model

def seg(rgb):
    h, w = rgb.shape[:2]
    bg = bg_model(rgb)
    d = cv2.GaussianBlur(np.abs(rgb.astype(np.float32) - bg.astype(np.float32)).max(axis=2), (3, 3), 0)
    fg = (d > 18).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    if n > 1:
        fg = (lab == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    ff = fg.copy()
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 1)
    mask = np.clip(fg + (ff == 0).astype(np.uint8), 0, 1)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    gc = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    gc[d > 24] = cv2.GC_FGD
    gc[mask == 1] = cv2.GC_PR_FGD
    gc[d < 5] = cv2.GC_BGD
    gc[:2] = gc[-2:] = cv2.GC_BGD; gc[:, :2] = gc[:, -2:] = cv2.GC_BGD
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), gc, None,
                np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64), 4, cv2.GC_INIT_WITH_MASK)
    m = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 1, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1:
        m = (lab == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    ff = m.copy()
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 1)
    m = np.clip(m + (ff == 0).astype(np.uint8), 0, 1).astype(np.uint8)
    return m

def drop_hanger(rgb, m):
    """O cabide é preto e sem cor, e vive acima dos ombros."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    v = hsv[..., 2].astype(np.float32); s = hsv[..., 1].astype(np.float32) / 255
    ys, xs = np.where(m > 0)
    if not len(ys): return m
    y0, y1 = ys.min(), ys.max()
    band = int((y1 - y0) * 0.26)
    top, bot = max(0, y0 - 4), y0 + band
    sub = m[top:bot] > 0
    if sub.sum() < 50: return m
    # a peça é escura? então não mexer (o cabide confunde-se com o tecido)
    lowm = m[bot:y1] > 0
    body_v = float(v[bot:y1][lowm].mean()) if lowm.any() else 255
    body_s = float(s[bot:y1][lowm].mean()) if lowm.any() else 1
    if body_v < 95 and body_s < 0.3:
        return m
    hang = sub & (v[top:bot] < 92) & (s[top:bot] < 0.3)
    if hang.mean() < 0.02: return m
    out = m.copy()
    out[top:bot][hang] = 0
    out = cv2.morphologyEx(out, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    return out

def recut(src, dst):
    rgb = np.array(Image.open(src).convert("RGB"))
    m = drop_hanger(rgb, seg(rgb))
    # só a maior componente (o cabide pode ter ficado solto)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 2:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > stats[keep, cv2.CC_STAT_AREA] * 0.02]
        m = np.isin(lab, keep).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    alpha = cv2.GaussianBlur(m * 255, (3, 3), 0).astype(np.float32) / 255
    alpha = np.clip((alpha - 0.12) / 0.7, 0, 1)
    a8 = (alpha * 255).astype(np.uint8)
    out = np.dstack([rgb, a8])
    ys, xs = np.where(a8 > 6)
    if not len(ys): raise SystemExit("vazio")
    pad = 6
    y0, y1 = max(0, ys.min() - pad), min(rgb.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(rgb.shape[1], xs.max() + pad + 1)
    im = Image.fromarray(out[y0:y1, x0:x1], "RGBA")
    im.save(dst, quality=90, method=6)
    return im.size

if __name__ == "__main__":
    print(recut(sys.argv[1], sys.argv[2]))
