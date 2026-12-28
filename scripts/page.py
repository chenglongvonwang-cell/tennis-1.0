"""Render one book page to a PNG for viewing.  usage: python3 -I scripts/page.py b02 57  -> pages/b02-0057.png (1-based page)"""
import sys, pymupdf
idx = dict(l.strip().split('|', 1) for l in open('/home/user/tennis/books/index.txt'))
bid, n = sys.argv[1], int(sys.argv[2])
doc = pymupdf.open(idx[bid]); pg = doc[n - 1]
z = 1000 / pg.rect.width
pix = pg.get_pixmap(matrix=pymupdf.Matrix(z, z))
out = f'/home/user/tennis/pages/{bid}-{n:04d}.png'; pix.save(out); print(out, pix.width, pix.height)
