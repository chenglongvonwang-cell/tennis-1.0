# Slow retry: fetch first candidates we already have URLs for. One request every 3 min.
import json, subprocess, os, time, re
from PIL import Image, ImageOps
cand=json.load(open('photos/cand.json'))
def thumb(u):
    u=u.split('?')[0]; m=re.match(r'(https://upload.wikimedia.org/wikipedia/commons)/(\w/\w\w)/(.+)$',u)
    return f'{m.group(1)}/thumb/{m.group(2)}/{m.group(3)}/960px-{m.group(3)}'
for rnd in range(6):
    left=0
    for pid,cs in cand.items():
        for i,c in enumerate(cs[:3]):
            f=f'photos/cand/{pid}-{i}.jpg'
            if os.path.exists(f): continue
            subprocess.run(['curl','-sS','-L','--max-time','60','-A','tennis-study-app/1.0 (static educational page)','-o',f+'.o',thumb(c['thumb'])])
            try:
                im=ImageOps.exif_transpose(Image.open(f+'.o')).convert('RGB'); im.thumbnail((720,720)); im.save(f,quality=86); print('ok',f,flush=True)
            except Exception: left+=1; print('fail',f,flush=True)
            if os.path.exists(f+'.o'): os.remove(f+'.o')
            time.sleep(180)
    if not left: break
