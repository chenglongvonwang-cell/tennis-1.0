"""Crop a figure out of a book page into the site.
usage: python3 -I scripts/crop.py b02 57 x0 y0 x1 y1 name
  x0 y0 x1 y1 are fractions (0-1) of page width/height: left top right bottom.
  writes site/img/<name>.jpg (max 900px wide, kept under ~110 KB). name: lowercase letters, digits, hyphens; start with the book id, e.g. b02-leg-swing"""
import sys, re, io, pymupdf
from PIL import Image
idx = dict(l.strip().split('|', 1) for l in open('/home/user/tennis/books/index.txt'))
bid, n = sys.argv[1], int(sys.argv[2]); x0, y0, x1, y1 = map(float, sys.argv[3:7]); name = sys.argv[7]
assert re.fullmatch(r'b\d\d-[a-z0-9-]+', name) and name.startswith(bid), 'bad name'
assert 0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1
doc = pymupdf.open(idx[bid]); pg = doc[n - 1]; r = pg.rect
clip = pymupdf.Rect(r.x0 + x0 * r.width, r.y0 + y0 * r.height, r.x0 + x1 * r.width, r.y0 + y1 * r.height)
z = min(3.0, 900 / clip.width)
pix = pg.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=clip)
im = Image.frombytes('RGB' if pix.n >= 3 else 'L', (pix.width, pix.height), pix.samples)
if im.width > 900: im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS)
out = f'/home/user/tennis/site/img/{name}.jpg'
for q in (78, 70, 62, 54, 46):
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=q, optimize=True, progressive=True)
    if buf.tell() <= 110_000: break
open(out, 'wb').write(buf.getvalue()); print(out, im.size, buf.tell() // 1024, 'KB')
