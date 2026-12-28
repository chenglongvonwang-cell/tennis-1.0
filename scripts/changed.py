import json, hashlib, os, sys
O='/tmp/claude-0/s/980252313972/scratchpad/claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/49b0b7e7-0a58-4b27-b2bf-c2dcb22b7b43/'
state='/home/user/tennis/published.json'
pub=json.load(open(state)) if os.path.exists(state) else {}
h=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest()
out=[]; new={}
for f in json.load(open('/home/user/tennis/filelist.json')):
    x=h(f['path']); new[f['as']]=x
    old=pub.get(f['as']) or (h(O+f['as']) if os.path.exists(O+f['as']) else None)
    if x!=old: out.append(f)
json.dump(new,open('/home/user/tennis/pending.json','w'))
print(len(out)); print(json.dumps(out,ensure_ascii=False))
