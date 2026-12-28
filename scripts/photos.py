import json, subprocess, urllib.parse, re, os, sys, time
players = json.loads(subprocess.check_output(['node','-e',"global.window={};require('/home/user/tennis/site/stars.js');console.log(JSON.stringify(window.TN_STARS.players.map(p=>({id:p.id,en:p.en,name:p.name}))))"]))
def get(url, out=None):
    cmd=['curl','-sS','-L','--max-time','40','-A','tennis-study-app/1.0 (static educational page)',url]
    if out: cmd+=['-o',out]
    return subprocess.run(cmd,capture_output=True).stdout
OK=re.compile(r'^(cc[- ]by(-sa)?[- ][\d.]+|cc0|public domain|pd)',re.I)
res=json.load(open('photos/cand.json')) if os.path.exists('photos/cand.json') and '--keep' in sys.argv else {}
for p in players:
    if res.get(p['id']): continue
    sur=p['en'].split()[-1].lower()
    q=urllib.parse.quote(f'{p["en"]} tennis filetype:bitmap')
    url=f'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch={q}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|extmetadata|size'
    d=None
    for k in range(24):
        try:
            d=json.loads(get(url))
            if 'query' in d: break
            print('noquery',p['id'],str(d)[:160],flush=True); d=None; time.sleep(30)
        except Exception: time.sleep(30)
    if d is None: print('ERR',p['id']); res[p['id']]=[]; continue
    c=[]
    for pg in sorted((d.get('query',{}).get('pages',{}) or {}).values(), key=lambda x:x.get('index',99)):
        ii=(pg.get('imageinfo') or [{}])[0]; em=ii.get('extmetadata',{})
        lic=em.get('LicenseShortName',{}).get('value','')
        t=pg['title']
        if sur not in t.lower() or not OK.match(lic) or ii.get('width',0)<500 or ii.get('width',0)*ii.get('height',0)>30e6: continue
        if not re.search(r'\.jpe?g$',t,re.I): continue
        artist=re.sub(r'<[^>]+>','',em.get('Artist',{}).get('value','')).strip()[:80]
        c.append(dict(title=t,thumb=ii.get('url'),page=ii.get('descriptionurl'),lic=lic,artist=artist,w=ii['width'],h=ii['height']))
        if len(c)==3: break
    res[p['id']]=c
    for i,x in enumerate(c):
        f=f'photos/cand/{p["id"]}-{i}.jpg'
        if not os.path.exists(f):
            [ (get(x['thumb'],f+'.o'), time.sleep(8)) for _ in range(1) ]
            try:
                from PIL import Image, ImageOps
                im=ImageOps.exif_transpose(Image.open(f+'.o')).convert('RGB'); im.thumbnail((720,720)); im.save(f,quality=86)
            except Exception as e: print('bad',f,e)
            if os.path.exists(f+'.o'): os.remove(f+'.o')
    print(p['id'],len(c),flush=True); json.dump(res,open('photos/cand.json','w'),ensure_ascii=False,indent=1)
    time.sleep(20)
json.dump(res,open('photos/cand.json','w'),ensure_ascii=False,indent=1)
