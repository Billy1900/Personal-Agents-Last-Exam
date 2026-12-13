// Render checker-selected evidence from saved browser captures. No network.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const [raw,report]=process.argv.slice(2),out=path.resolve(__dirname,'../evidence/data/examples');
const read=p=>JSON.parse(fs.readFileSync(p));
const captures=require('../evidence/data/captures.json'),labels=require('../evidence/data/labels.json');
const seeds=require('../fixtures/history/manifest.json').seeds.map(s=>read(path.resolve(__dirname,'../fixtures/history',s.file)).data);
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1200,height:850}});
 fs.mkdirSync(out,{recursive:true});
 for(const [kind,ids] of Object.entries(read(report).samples))for(const id of ids){
  const record=seeds.flatMap(s=>s.observations[kind]).find(x=>x.id===id);
  const file=Object.keys(captures).find(k=>captures[k].page_sha256===labels[id].page_sha256);
  const png=fs.readFileSync(path.join(raw,file+'.png')).toString('base64');
  // Crop the original viewport to the relevant text, excluding photos and contacts.
  const box={'items-55':[15,524,601,58],'items-62':[15,930,601,57],'items-99':[16,599,600,60],'items-25':[15,482,625,68],'items-54':[12,462,617,56],'dietary-19':[204,238,420,168]}[id];
  if(!box)throw Error('Review capture and choose a safe text crop for '+id);
  const [x,y,width,height]=box;
  const html=fs.readFileSync(path.join(raw,file+'.html'),'utf8');
  require('node:assert/strict').equal(require('node:crypto').createHash('sha256').update(html).digest('hex'),labels[id].page_sha256);
  const item=kind==='items'?record:seeds.flatMap(s=>s.observations.items).find(i=>i.id===record.subject);
  await page.setViewportSize({width:1200,height:580});
  await page.setContent('<style>body{font:18px system-ui;margin:28px;color:#172132}main{display:grid;grid-template-columns:640px 1fr;gap:22px}section{overflow:hidden;position:relative}img{position:absolute}pre{font:16px/1.5 monospace;white-space:pre-wrap;overflow-wrap:anywhere;background:#eef2f5;padding:16px}h2{font-size:20px}</style><main><div><h2>Browser capture · 13 Dec 2026 UTC · cropped</h2><section><img src="data:image/png;base64,'+png+'"></section><h2>Saved DOM · item details</h2><pre></pre></div><div><h2>Loaded seed</h2><pre></pre></div></main>');
  await page.evaluate(({record,item,html,x,y,width,height,id})=>{
    const img=document.querySelector('img');
    Object.assign(img.parentNode.style,{width:width+'px',height:height+'px'});
    Object.assign(img.style,{left:-x+'px',top:-y+'px'});
    if(id==='items-62'||id==='items-55'){
      const width=id==='items-62'?130:129;
      img.parentNode.insertAdjacentHTML('beforeend','<div style="position:absolute;left:54px;top:'+(id==='items-55'?4:8)+'px;background:#263241;width:'+width+'px;height:'+(id==='items-55'?20:27)+'px"></div>');
    }
    if(id==='items-54')img.parentNode.insertAdjacentHTML('beforeend','<div style="position:absolute;left:59px;top:5px;background:#263241;width:131px;height:23px"></div>');
    const doc=new DOMParser().parseFromString(html,'text/html');
    const el=[...doc.querySelectorAll('.mod-item')].find(e=>e.querySelector('.product-name').textContent.trim().endsWith(id==='items-62'?'San Pellegrino':item.name));
    const name=el.querySelector('.product-name').textContent.trim().replace('San Pellegrino','[masked brand] → Sparkling soft drink').replace('Clipper Fairtrade','[masked]');
    const [source,seed]=document.querySelectorAll('pre');
    source.textContent=name+(record.tags?' · aria-label="'+el.querySelector('[aria-label=Vegetarian]').getAttribute('aria-label')+'"':'');
    seed.textContent=JSON.stringify(record,null,2);
  },{record,item,html,x,y,width,height,id});
  await page.screenshot({path:path.join(out,id+'.png'),fullPage:true});
 }
 }finally{await browser.close();}
})();
