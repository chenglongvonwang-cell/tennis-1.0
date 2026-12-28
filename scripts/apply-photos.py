# Build site/star-photos.js from picked candidates. Usage: python3 scripts/apply-photos.py
import json, os, shutil
PICK = {'laver':(0,'50% 22%'),'evert':(0,'45% 35%'),'graf':(0,'50% 30%'),'sampras':(0,'45% 15%'),'agassi':(0,'30% 5%'),'federer':(2,'50% 50%'),'serena':(1,'40% 54%'),'sinner':(0,'60% 0%')}
BY = {'agassi':'Akademan','federer':'Mike McCune','graf':'Mark Henckel','evert':'Florida Memory（作者不详）'}
cand = json.load(open('photos/cand.json')); out = {}
for pid,(i,pos) in PICK.items():
    f = f'photos/cand/{pid}-{i}.jpg'
    if not os.path.exists(f): continue
    shutil.copy(f, f'site/img/star-{pid}.jpg'); c = cand[pid][i]
    out[pid] = dict(src=f'img/star-{pid}.jpg', by=BY.get(pid) or c['artist'].replace('&amp;','&') or '未知', lic=c['lic'], page=c['page'], pos=pos)
open('site/star-photos.js','w').write('/* Player photos from Wikimedia Commons, open licences. */\nwindow.TN_STAR_PHOTOS = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
print(list(out))
