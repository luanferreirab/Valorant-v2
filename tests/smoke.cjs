const {JSDOM, ResourceLoader, VirtualConsole}=require('jsdom');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../out');
const snapshot=JSON.parse(fs.readFileSync(path.join(root,'../src/data/catalog.json')));
class LocalResources extends ResourceLoader {fetch(url){const u=new URL(url);if(u.hostname==='localhost'){return Promise.resolve(fs.readFileSync(path.join(root,u.pathname)))}return null}}
const virtualConsole=new VirtualConsole();virtualConsole.on('jsdomError',err=>{if(!err.message.includes('CSS stylesheet'))console.log('JSDOM',err.message)});virtualConsole.on('error',(...args)=>console.log('JS ERROR',...args));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'http://localhost/',runScripts:'dangerously',resources:new LocalResources(),pretendToBeVisual:true,virtualConsole,beforeParse(w){w.matchMedia=()=>({matches:false,addListener(){},removeListener(){}});w.HTMLElement.prototype.scrollIntoView=function(){};w.fetch=async url=>({ok:true,json:async()=>({data:snapshot[new URL(url).pathname.split('/').pop()]})})}});
const {document}=dom.window;
const get=(label)=>[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===label || b.textContent.trim()===label);
const click=async(label)=>{const btn=get(label);assert(btn,'missing '+label);btn.click();await wait(90)};
for(let i=0;i<50 && document.querySelector('.status')?.textContent!=='API ONLINE';i++)await wait(100);
assert.equal(document.querySelector('h1').textContent,'Jett');
assert.equal(document.querySelector('.status').textContent,'API ONLINE');
await click('Adicionar aos favoritos');assert.equal(JSON.parse(dom.window.localStorage.getItem('protocol-favorites')).length,1);
await click('Favoritos');assert.equal(document.querySelectorAll('.catalog-card').length,1);
await click('Arsenal');assert.equal(document.querySelector('h1').textContent,'Vandal');
await click('Pistolas');assert([...document.querySelectorAll('.card-info small')].every(e=>e.textContent==='Pistolas'));
await click('Mapas');assert.equal(document.querySelector('h1').textContent,'Ascent');
await click('Ver planta tática');assert(document.querySelector('[role=dialog]'));
await click('Fechar planta');assert(!document.querySelector('[role=dialog]'));
await click('Agentes');await click('Duelista');assert([...document.querySelectorAll('.card-info small')].every(e=>e.textContent==='Duelista'));
await click('Próximo');assert.notEqual(document.querySelector('h1').textContent,'Jett');
console.log('PASS — hydration, API status, favorites, tabs, filters, navigation and map modal');
dom.window.close()
})().catch(e=>{console.error(e);process.exit(1)})
