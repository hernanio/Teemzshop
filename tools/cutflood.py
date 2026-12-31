import numpy as np, cv2
from PIL import Image

def cut_flood(path, out, tol=20):
    rgb = np.array(Image.open(path).convert("RGB"))
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]).astype(np.float32)
    bg = np.median(border, axis=0)
    near = (np.abs(rgb.astype(np.float32) - bg).max(axis=2) <= tol).astype(np.uint8)
    # liga ao exterior (moldura de 1px para alcançar todos os bordos)
    near_p = np.pad(near, 1, constant_values=1)
    hp, wp = near_p.shape
    ff = near_p.copy()
    cv2.floodFill(ff, np.zeros((hp + 2, wp + 2), np.uint8), (0, 0), 2)
    outside = (ff == 2).astype(np.uint8)[1:-1, 1:-1]
    m = 1 - outside
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1:
        m = (lab == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    # fecha buracos interiores (com moldura, senão o fundo por baixo da peça
    # — quando a peça toca nos bordos — era tratado como buraco)
    mp = np.pad(m, 1, constant_values=0)
    ff2 = mp.copy()
    cv2.floodFill(ff2, np.zeros((mp.shape[0] + 2, mp.shape[1] + 2), np.uint8), (0, 0), 1)
    holes = (ff2 == 0).astype(np.uint8)[1:-1, 1:-1]
    m = np.clip(m + holes, 0, 1).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    a = cv2.GaussianBlur(m * 255, (3, 3), 0).astype(np.float32) / 255
    a = np.clip((a - 0.25) / 0.6, 0, 1)
    a8 = (a * 255).astype(np.uint8)
    ys, xs = np.where(a8 > 8)
    pad = 10
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad + 1)
    im = Image.fromarray(np.dstack([rgb, a8])[y0:y1, x0:x1], "RGBA")
    im.save(out, quality=92, method=6)
    return im.size
