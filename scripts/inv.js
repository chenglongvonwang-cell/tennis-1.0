const fs=require('fs'),path=require('path');
global.window={};
for(const f of fs.readdirSync('data')) require(path.resolve('data',f));
const M=window.TN_MODULES;
for(const m of M){ console.log('##',m.module,Object.keys(m).join(','));
 for(const a of (m.articles||[])){ const types={}; (a.blocks||[]).forEach(b=>types[b.type]=(types[b.type]||0)+1);
  console.log('  ',a.id,'|',a.title,'|',a.section,a.level??'','|',JSON.stringify(a).length, Object.keys(a).filter(k=>!['id','title','summary','section','level','minutes','tags','takeaways','blocks'].includes(k)).join(','), JSON.stringify(types)); } }
