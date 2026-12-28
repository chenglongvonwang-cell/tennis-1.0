const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const ROOT='/home/user/tennis/site'
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.mp4':'video/mp4'}
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(ROOT,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain'});r.end(d)})})
;(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch();const W=+process.argv[2]||1280
const p=await b.newPage({viewport:{width:W,height:W<600?844:800}});await p.goto('http://localhost:'+srv.address().port+'/index.html?nointro'+(process.argv[4]||''));await p.waitForSelector('#view > *');await p.waitForTimeout(800)
const h=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(160)}
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(900);await p.screenshot({path:process.argv[3],fullPage:true});await b.close();srv.close()})()
