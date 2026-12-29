'use strict';
// Revisit the states sampled by the data checker. The source hash belongs to
// the initial reading. The left-hand screenshot is a separate dated recheck.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {base,key}=require('./birley-capture.cjs');
const dir=path.resolve(__dirname,'../evidence/data');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,'birley',name+'.json')));
const data=read('catalogue'),labels=read('../labels'),pages=read('pages');
const {samples}=JSON.parse(fs.readFileSync(process.argv[2]));
const display=date=>date.split('-').reverse().join('/');
(async()=>{
 const browser=await chromium.launch();
 try{
  const board=await browser.newPage({viewport:{width:1420,height:700}});
  const opened=new Map();
  for(const [kind,ids] of Object.entries(samples))for(const id of ids){
   if(process.argv[3]&&process.argv[3]!==kind)continue;
   const record=data[kind].find(r=>r.id===id),source=pages[labels[id].page_sha256];
   const selection=kind==='items'?data.selections.find(x=>key(x)===source.selection):record;
   assert(selection&&['items','boundaries'].includes(kind));
   const state=source.selection||id;
   if(!opened.has(state)){
    const p=await browser.newPage({timezoneId:'Europe/London',locale:'en-GB',viewport:{width:1280,height:900}});
    opened.set(state,p);
    await p.goto(base,{waitUntil:'load',timeout:75000});
    await p.locator('[id$=tbPostCode]').fill(selection.postcode);
    await p.waitForTimeout(1600);
    await p.locator('.btnSelPostcode').click();
    const date=p.locator('input[id$=tbSelectionDate]:visible'),time=p.locator('select[id$=ddlSelectionTime]');
    await date.waitFor();await time.locator('option[value="08:00"]').waitFor({state:'attached'});
    await p.waitForTimeout(2400);
    await p.waitForFunction(()=>!document.querySelector('select[id$=ddlSelectionTime]').disabled);
    await date.fill(display(selection.date));await date.press('Tab');
    await p.locator('body').click({position:{x:10,y:320}});
    await p.waitForTimeout(2000);
    await p.waitForFunction(()=>{const t=document.querySelector('select[id$=ddlSelectionTime]');return !t.disabled&&!t.textContent.includes('Loading');});
    assert.equal(await date.inputValue(),display(selection.date));
    assert.deepEqual((await time.locator('option').allTextContents()).map(s=>s.trim()).filter(s=>/^\d\d:\d\d$/.test(s)),selection.times);
    if(kind==='items'){
     await time.selectOption({label:selection.time});
     await p.locator('[id$=btnContinue]').click();
     await p.locator('.menu-category-item').first().waitFor();
     await p.waitForTimeout(1400);
     await p.goto(source.url,{waitUntil:'load',timeout:60000});
     assert((await p.locator('body').innerText()).includes('05 Jan 08:00'));
    }else assert.equal(await p.locator('[id$=btnContinue]').isVisible(),selection.continue_visible);
   }
   const page=opened.get(state);
   let node=page.locator('.delivery-selection-wrapper').first();
   if(kind==='items'){
    const menu=page.locator('[data-menuid="'+record.menu_id+'"]');
    if(!await menu.isVisible())await menu.locator('xpath=ancestor::div[contains(@class,"menu-item-wapper")][1]').locator('.menu-item-title').first().click();
    node=menu.locator('.mod-item').filter({has:page.locator('[data-item="'+record.item_id+'"]')});
    await node.waitFor();
    assert.equal((await node.locator('.product-name').innerText()).trim(),record.name);
    assert.equal((await node.locator('.item-amount').innerText()).trim(),'£'+(record.pence/100).toFixed(2));
   }
   await node.evaluate(n=>n.scrollIntoView({block:"center",behavior:"instant"}));
   await page.waitForTimeout(1000);
   const shot=await node.screenshot();
   await board.setContent(`<!doctype html><meta charset=utf-8><style>
    body{font:18px/1.5 system-ui;padding:30px;margin:0;color:#223338;background:#f0f4f4}
    main{display:grid;grid-template-columns:1.4fr 1fr;gap:24px}section{padding:24px;background:white;min-width:0}
    header{font-weight:bold;color:#00645c;font-size:16px;padding-bottom:14px;border-bottom:2px solid #addbd6}
    pre{font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}footer{font:15px monospace;margin-top:24px}
    img{display:block;max-width:100%;margin:40px auto}</style><h1>Birley Sandwiches · Public data check</h1>
    <main><section><header>Original storefront · live recheck</header><p></p><img src="data:image/png;base64,${shot.toString('base64')}"></section>
    <section><header>Normalized catalogue · GBP amounts in pence</header><pre></pre></section></main><footer></footer>`);
   await board.evaluate(async({record,context,stamp,hash})=>{
    document.querySelector('p').textContent=context+' · Rechecked '+stamp;
    document.querySelector('pre').textContent=JSON.stringify(record,null,2);
    document.querySelector('footer').textContent='Initial HTML SHA-256  '+hash;
    await document.images[0].decode();
   },{record,context:[selection.postcode,selection.date,selection.time,record.category].filter(Boolean).join(' · '),stamp:new Date().toISOString(),hash:labels[id].page_sha256});
   await board.screenshot({path:path.join(dir,'examples',id+'.png'),fullPage:true});
   console.log(id);
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
