const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const before=fs.readFileSync('diagnostics/mvc-serviceworker-observed.js','utf8');
const after=fs.readFileSync('diagnostics/mvc-serviceworker-fixed.js','utf8');
function worker(source) {
 const handlers={},network=[],puts=[],matches=[],entries=new Map();let offline=false;
 const cache={addAll:async(urls)=>{for(const url of urls)entries.set(url,new Response('static'));},put:async(req,res)=>{puts.push(req.url);entries.set(req.url,res);}};
 const fetchMock=async(req,init)=>{network.push({url:req.url,cache:init?.cache??req.cache,mode:req.mode});if(offline)throw Error('mock network unavailable');if((init?.cache??req.cache)==='only-if-cached')throw Error('net::ERR_CACHE_MISS');return new Response(req.url.includes('CoEditorContext')?JSON.stringify({permissions:{view:true,edit:true},taxRates:{SR:0.09}}):'mock CO page',{headers:{'Content-Type':req.url.includes('CoEditorContext')?'application/json':'text/html'}});};
 vm.runInNewContext(source,{self:{location:{origin:'http://localhost:65518'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting(){}},URL,Response,fetch:fetchMock,caches:{open:async()=>cache,match:async(req)=>{matches.push(req.url??req);return entries.get(req.url??req)?.clone();},keys:async()=>[],delete:async()=>true},console:{error(){}}});
 return {network,puts,matches,entries,setOffline:()=>offline=true,fetchMock,
 async request(path,options={}) {const req={url:'http://localhost:65518'+path,method:'GET',mode:'same-origin',destination:'',cache:'default',headers:new Headers({Accept:'*/*'}),...options};let promise;handlers.fetch({request:req,respondWith:(p)=>promise=p});const intercepted=promise!==undefined;const response=await(promise??fetchMock(req));await new Promise(r=>setImmediate(r));return {response,intercepted};},
 async install(){let p;handlers.install({waitUntil:(v)=>p=v});await p;return [...entries.keys()];}};
}
(async()=>{
 const original=worker(before);
 const old=await original.request('/Sales/A21OPOrderNew/5870',{cache:'only-if-cached'});
 assert.equal(old.intercepted,true);assert.equal(original.network[0].cache,'only-if-cached');assert.equal(old.response.status,503);assert.ok(original.matches.length);
 // Bypassing interception keeps the browser's incoming cache mode; a cold cache-only request still fails.
 await assert.rejects(original.fetchMock({url:'http://localhost:65518/Sales/A21OPOrderNew/5870',cache:'only-if-cached',mode:'same-origin'}),/ERR_CACHE_MISS/);
 const fixed=worker(after);
 const page=await fixed.request('/Sales/A21OPOrderNew/5870',{cache:'only-if-cached'});
 assert.equal(page.response.status,200);assert.equal(fixed.network[0].cache,'no-store');assert.deepEqual(fixed.puts,[]);assert.deepEqual(fixed.matches,[]);
 const navigation=await fixed.request('/Sales/A21OPOrderNew/5870',{mode:'navigate',destination:'document',headers:new Headers({Accept:'text/html'})});assert.equal(navigation.response.status,200);
 const ctx=await fixed.request('/Sales/A21OPOrderNew/CoEditorContext?itemno=5870&transactionType=CO&transactionDate=2026-11-10',{cache:'no-store',headers:new Headers({Accept:'application/json'})});assert.equal(ctx.response.status,200);assert.equal((await ctx.response.json()).permissions.edit,true);
 await fixed.request('/api/example?v=1');assert.equal(fixed.network.at(-1).cache,'no-store');
 await fixed.request('/new-api/api/example');assert.equal(fixed.network.at(-1).cache,'no-store');
 const staticWorker=worker(after);staticWorker.entries.set('http://localhost:65518/Content/site.css?v=123',new Response('cached css'));
 const css=await staticWorker.request('/Content/site.css?v=123',{destination:'style'});assert.equal(await css.response.text(),'cached css');assert.equal(staticWorker.network.length,0);
 await staticWorker.request('/Scripts/app.js?v=2',{destination:'script'});assert.equal(staticWorker.puts.length,1);
 const install=await staticWorker.install();assert.ok(install.every(url=>!url.startsWith('/')||url.startsWith('/Content/')));
 fixed.setOffline();fixed.entries.set('http://localhost:65518/Sales/A21OPOrderNew/5870',new Response('stale logged-in page'));
 const down=await fixed.request('/Sales/A21OPOrderNew/5870',{mode:'navigate',headers:new Headers({Accept:'text/html'})});assert.equal(down.response.type,'error');assert.deepEqual(fixed.matches,[]);
 const post=worker(after);const posted=await post.request('/api/example',{method:'POST'});assert.equal(posted.intercepted,false);
 console.log('PASS: reproduced inherited cache-only miss and worker 503 fallback; bypass comparison; network-only CO navigation/context/API; no authenticated cache replay; unchanged versioned/static caching; static-only precache; mutation bypass. All responses mocked; no order submitted.');
})().catch(e=>{console.error(e);process.exitCode=1;});
