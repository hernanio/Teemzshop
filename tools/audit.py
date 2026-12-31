import json, numpy as np, cv2
from PIL import Image
d=json.load(open('src/data/catalog.json'))
rows=[]
for p in d['products']:
    if not p['cut']: continue
    try: im=Image.open(f'public/img/{p["id"]}.webp').convert('RGBA')
    except Exception as e: print('ERR',p['id'],e); continue
    a=np.array(im); al=a[...,3]
    h,w=al.shape
    border=np.concatenate([al[0],al[-1],al[:,0],al[:,-1]])
    bo=(border>10).mean()
    # bg estimate from transparent pixels
    bgpx=a[al<5][:,:3].astype(np.float32)
    # edge band: opaque pixels within 5px of non-opaque
    m=(al>200).astype(np.uint8)
    er=cv2.erode(m,np.ones((3,3),np.uint8))
    edge=(m==1)&(er==0)
    edge=cv2.dilate(edge.astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)&(m==1)
    band=a[edge][:,:3].astype(np.float32)
    if len(bgpx)>200 and len(band)>0:
        bgmed=np.median(bgpx,axis=0)
        close=(np.abs(band-bgmed).max(axis=1)<14).mean()
    else: close=0
    op=(al>200).mean()
    rows.append((p['id'],p['title'],round(float(bo),3),round(float(close),3),round(float(op),3),w,h))
rows.sort(key=lambda r:-(r[2]*2+r[3]))
print(f"{'id':<5}{'title':<38}{'borda':>7}{'bgEdge':>8}{'area':>7}")
for r in rows: print(f"{r[0]:<5}{r[1][:36]:<38}{r[2]:>7}{r[3]:>8}{r[4]:>7}")
