import sys, os, json, time
import fitz, numpy as np, cv2
from rapidocr_onnxruntime import RapidOCR
def main(bid, path, start, end, step):
    eng = RapidOCR()
    doc = fitz.open(path)
    out = f'/home/user/tennis/ocr/{bid}'
    os.makedirs(out, exist_ok=True)
    for p in range(start, min(end, len(doc)), 1):
        if p % step[1] != step[0]: continue
        fp = f'{out}/{p+1:04d}.txt'
        if os.path.exists(fp): continue
        pix = doc[p].get_pixmap(dpi=130, colorspace=fitz.csGRAY)
        img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w)
        res, _ = eng(img)
        lines = []
        if res:
            # sort by y then x
            items = [(min(pt[1] for pt in b), min(pt[0] for pt in b), t) for b, t, s in res if float(s) > 0.5]
            items.sort(key=lambda r: (round(r[0]/12), r[1]))
            lines = [t for _, _, t in items]
        open(fp, 'w').write('\n'.join(lines))
if __name__ == '__main__':
    bid, path, s, e, k, n = sys.argv[1:7]
    main(bid, path, int(s), int(e), (int(k), int(n)))
