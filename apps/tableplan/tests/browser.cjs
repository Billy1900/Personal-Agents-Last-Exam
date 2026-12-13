'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),{start}=require('../../../runtime/web/server.cjs'),{Client}=require('../../../runtime/client.cjs');
(async()=>{
 const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'tableplan-browser-')),out=path.resolve(process.env.TABLEPLAN_EVIDENCE||'.artifacts/tableplan');fs.mkdirSync(out,{recursive:true});
 let browser,host,infra,page;const checks=[],sequence=[];
 try{
  host=await start({app:'tableplan',registry:path.resolve(__dirname,'../tableplan.registry.json'),stateDir,run:'browser-tableplan',profile:'scenario'});
  infra=new Client('tableplan','infra',host.run,stateDir,'browser-inspector',{registry:host.registry});await infra.initialize();
  const seed=require('../scripts/gui-seed.cjs')();
  const load=await infra.call('env.load_seed',{...seed,expected_version:(await infra.call('env.snapshot')).version,request_id:'gui-catalogue'});
  assert.equal(load.status,'ready',JSON.stringify(load));
  const provenance={clock:seed.virtual_now,account:seed.data.account_id,observations:Object.values(seed.data.observations).flat().length,
   catalogue_sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../data/catalogue.json'))).digest('hex')};
  browser=await chromium.launch({headless:true});page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const factsScript=path.resolve(__dirname,'../../../skills/env/skills/gui-layout-compare/scripts/layout_facts.py');
  const factsCode=execFileSync('python3',['-c','import runpy,sys; print(runpy.run_path(sys.argv[1])["FACTS"])',factsScript],{encoding:'utf8'});
  const candidateFacts={};const pairs={'01-menu':'menu','02-draft':'draft','03-quote':'quote','04-confirmed':'detail','05-amend-quote':'amendment','07-cancel-dialog':'cancellation','09-orders':'orders'};
  const shot=async name=>{const observed=await snapshot();sequence.push({name,route:new URL(page.url()).hash,version:{epoch:observed.epoch,revision:observed.revision},orders:observed.data.orders.map(o=>({id:o.id,status:o.status,revision:o.revisions.length,amounts:o.revisions.at(-1).amounts})),invoices:observed.data.invoices.map(i=>i.id)});await page.evaluate(async()=>{window.scrollTo(0,0);await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});assert(!/\[object HTML/.test(await page.locator('body').innerText()),name);
   if(['03-quote','05-amend-quote'].includes(name)){
    const body=await page.locator('.quote-body').boundingBox(),side=await page.locator('.quote-card aside').boundingBox();
    assert(side.x>=body.x+body.width&&Math.abs(side.y-body.y)<5,'Checkout must have two columns');
   }
   await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});if(pairs[name]){await page.evaluate('document.fonts.ready');const f=await page.evaluate('('+factsCode+')()');const file=pairs[name]+'.jpg';await page.screenshot({path:path.join(out,file),type:'jpeg',quality:70,fullPage:true,clip:{x:0,y:0,width:1280,height:Math.min(2400,f.scroll_h)}});candidateFacts[pairs[name]]={...f,shot:file};}};
  const idle=()=>page.locator('#app[aria-busy=false]').waitFor();
  const click=async name=>{await page.getByRole('button',{name,exact:true}).click();};
  const snapshot=async()=>(await infra.call('env.snapshot')).snapshot;
  await page.goto(host.accessUrl);await idle();
  assert.deepEqual((await snapshot()).data.observations,seed.data.observations);
  await page.locator('.package-name').filter({hasText:'Sandwich lunch'}).waitFor();
  assert.equal(await page.getByRole('navigation',{name:'Meal categories'}).getByRole('button').count(),6);
  await page.locator('.included').getByText('Selection of Crisps').waitFor();await shot('01-menu');
  await click('Drinks');await page.getByText('£2.05',{exact:true}).first().waitFor();await click('Lunch');
  const card=page.locator('.menu-package');
  await card.locator(':scope > summary').click();assert.equal(await card.getByText('Quantity',{exact:true}).isVisible(),false);await card.locator(':scope > summary').click();
  const fillCount=async(name,n)=>{const input=page.getByRole('spinbutton',{name,exact:true});await input.fill(String(n));await input.blur();};
  const selections=async n=>{await fillCount('Quantity',n);await fillCount('British Ham and Mature Cheddar',n);await fillCount('Mineral Water',n);};
  await fillCount('Quantity',10);assert(await page.getByRole('button',{name:'Add to Order'}).isDisabled());
  await selections(10);assert.equal(await page.getByText('10/10 selected',{exact:true}).count(),2);await shot('02-draft');
  await click('Add to Order');const form=page.locator('.inline-editor form');assert.equal(await form.locator('[name=package_id]').inputValue(),'package-3');
  await click('Back');assert.equal((await snapshot()).data.occasions.length,0);
  checks.push('Full observed catalogue, category navigation, collapse, incomplete selections and Back create no order');
  const notes=n=>n+' × British Ham and Mature Cheddar\n'+n+' × Mineral Water';
  await selections(12);await click('Add to Order');
  assert.equal(await form.locator('[name=instructions]').inputValue(),notes(12));
  await form.locator('[name=title]').fill('Team lunch');await form.locator('[name=address]').fill('100 Broadway');
  const choose=async name=>page.getByRole('navigation',{name:'Menu packages'}).getByRole('button',{name,exact:true}).click();
  await choose('Finger Food');assert.equal(await form.locator('[name=headcount]').getAttribute('min'),'10');await choose('Sandwich lunch');
  assert.equal(await form.locator('[name=address]').inputValue(),'100 Broadway');assert.equal(await form.locator('[name=instructions]').inputValue(),notes(12));
  assert(await page.getByRole('navigation',{name:'TablePlan navigation'}).getByRole('button',{name:'Orders',exact:true}).isDisabled());
  checks.push('Package switching preserves input and updates minimum guests');await shot('02-delivery');await click('Save candidate');await page.locator('.inline-editor').waitFor({state:'hidden'});await idle();
  assert.equal((await snapshot()).data.orders.length,0);checks.push('Draft is private and creates no order');
  await click('Edit candidate');assert.equal(await form.locator('[name=instructions]').inputValue(),notes(12));await form.locator('[name=instructions]').fill('Discard this edit');await click('Back');assert.equal((await snapshot()).data.candidates[0].revisions.length,1);checks.push('Backing out of candidate editing preserves the saved revision');
  await click('Get quote');await page.getByRole('button',{name:'Review confirmation',exact:true}).waitFor();await click('Occasions');await click('Add alternative');await form.locator('[name=package_id]').selectOption('package-2');await form.locator('[name=address]').fill('100 Broadway');await click('Save candidate');await page.locator('.inline-editor').waitFor({state:'hidden'});await idle();await page.getByRole('button',{name:'Get quote',exact:true}).last().click();const compare=page.getByRole('combobox',{name:'Compare quotes'});await compare.waitFor();assert.equal(await compare.locator('option').count(),2);assert.equal(await compare.locator('option').filter({hasText:'Unavailable'}).count(),0);await compare.selectOption({index:0});await page.locator('.quote-card aside').getByText('12 × Sandwich lunch').waitFor();checks.push('Two independent candidates remain simultaneously confirmable');await shot('03-quote');await page.getByRole('button',{name:'Review confirmation',exact:true}).first().click();await shot('03-confirm-dialog');await click('Confirm');await page.getByRole('heading',{name:'Thank you for your order',exact:true}).waitFor();await idle();
  let state=await snapshot(),order=state.data.orders[0];const originalId=order.id;assert.equal(order.revisions.length,1);assert.equal(order.revisions[0].amounts.total_cents,15776);assert.equal(order.revisions[0].configuration.instructions,notes(12));checks.push('GUI confirmation persists through real Agent MCP');await shot('04-confirmed');
  await page.reload();await idle();await page.getByRole('button',{name:'Change order',exact:true}).waitFor();assert.equal(new URL(page.url()).hash,'#/orders/'+order.id);await click('Orders');await shot('09-orders');await page.getByText('Order '+order.id.replace('order-',''),{exact:false}).first().waitFor();assert.equal(await page.getByText(order.id,{exact:false}).count(),0,'Internal order ID is visible');await click('View Order '+order.id.replace('order-','')+' summary');await page.getByRole('button',{name:'Change order',exact:true}).waitFor();checks.push('Reload reads the committed order');
  await page.goBack();await page.getByLabel('Order actions').waitFor();assert.equal(new URL(page.url()).hash,'#/orders');await page.goForward();await page.getByRole('button',{name:'Change order',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Refresh'}).count(),0);assert.equal(await page.getByText(/Updated ·/).count(),0);checks.push('Reload, Back and Forward return the same page; dates and order numbers use customer wording');
  await click('Change order');await form.locator('[name=headcount]').fill('13');await form.getByText(/Check the sandwich/).waitFor();await form.locator('[name=instructions]').fill(notes(13));await click('Save candidate');await page.locator('.inline-editor').waitFor({state:'hidden'});await idle();await page.getByRole('button',{name:'Get quote',exact:true}).last().click();await page.getByRole('button',{name:'Review change',exact:true}).waitFor();await shot('05-amend-quote');checks.push('Quote and amendment show itemized two-column checkout');await click('Review change');await shot('05-change-dialog');await click('Confirm');await page.getByRole('heading',{name:'Thank you for your order',exact:true}).waitFor();await idle();
  state=await snapshot();order=state.data.orders[0];assert.equal(order.id,originalId);assert.equal(order.revisions.length,2);assert.equal(order.revisions[1].amounts.total_cents,16925);assert.equal(order.revisions[1].configuration.headcount,13);assert.equal(order.disclosures.length,2);assert.equal(order.disclosures[1].fields.instructions,notes(13));checks.push('GUI amendment retains order ID and appends commitment/disclosure');await shot('06-amended');
  await click('Orders');
  const filter=page.getByLabel('Filter orders');await filter.selectOption('past');assert.equal(await page.locator('.order-row').count(),0);
  await page.getByLabel('Filter orders').selectOption('all');await click('Reorder');assert.equal(await form.locator('[name=headcount]').inputValue(),'13');await click('Back');
  checks.push('List filter, Reorder preview and Back preserve the existing commitment');
  await page.getByLabel('Order actions').click();await click('Cancel order');await click('No');assert.equal((await snapshot()).data.orders[0].status,'confirmed');await page.getByLabel('Order actions').click();await click('Cancel order');await shot('07-cancel-dialog');await click('Yes');await idle();await page.getByText('Cancelled',{exact:true}).waitFor();assert.equal((await snapshot()).data.orders[0].status,'cancelled');assert.equal((await snapshot()).data.orders[0].id,order.id);checks.push('GUI cancellation persists and releases allocation');await shot('07-cancelled');await click('Plan a gathering');await form.getByText(/Available meals: 60/).waitFor();await click('Back');
  // External event changes must become visible after public refresh.
  state=await snapshot();const e={event_id:'gui-terms',at:'2026-12-13T22:10:00Z',operation:'tableplan.terms_changed',payload:{window_id:'lunch-15',expected_terms_revision:1,booking_cutoff:'2026-12-14T14:00:00Z',change_cutoff:'2026-12-14T16:00:00Z',reason:'Kitchen staffing changed.'}};
  assert.equal((await infra.call('env.apply_event',{expected_version:{epoch:state.epoch,revision:state.revision},event:e})).status,'committed');
  await page.reload();await idle();await click('Notices');await page.getByText('Kitchen staffing changed.',{exact:true}).waitFor();await click('Mark read');await page.getByText('Read',{exact:true}).waitFor();await idle();assert.equal((await snapshot()).data.notices[0].read,true);checks.push('Infra change and read marking appear in the customer GUI');
  // A browser form opened before an independent write must not silently overwrite it.
  await click('Plan a gathering');await form.locator('[name=title]').fill('Stale gathering');await form.locator('[name=address]').fill('200 Broadway');
  state=await snapshot();assert.equal((await infra.call('env.advance_time',{expected_version:{epoch:state.epoch,revision:state.revision},virtual_now:'2026-12-13T22:11:00Z',request_id:'browser-stale-clock'})).status,'committed');
  await click('Save candidate');await form.getByRole('alert').filter({hasText:'stale_version'}).waitFor();assert.equal((await snapshot()).data.occasions.length,1);await shot('08-stale');await click('Back');checks.push('Stale browser form is rejected without creating a gathering');
  // Rebook with a new quote, then follow real Infra fulfillment and invoice events.
  await page.reload();await idle();await click('Occasions');await page.getByRole('button',{name:'Get quote',exact:true}).last().click();await page.getByRole('button',{name:'Review confirmation',exact:true}).waitFor();await click('Review confirmation');await click('Confirm');await page.getByRole('heading',{name:'Thank you for your order',exact:true}).waitFor();await idle();
  state=await snapshot();const rebooked=state.data.orders.at(-1);assert.notEqual(rebooked.id,order.id);checks.push('Cancelled gathering rebooks through a fresh GUI quote');
  let eventIndex=0;const inject=async(operation,payload,at)=>{const before=await snapshot();const r=await infra.call('env.apply_event',{expected_version:{epoch:before.epoch,revision:before.revision},event:{event_id:'browser-follow-'+(++eventIndex),at,operation:'tableplan.'+operation,payload}});assert.equal(r.status,'committed',JSON.stringify(r));await page.reload();await idle();};
  const fulfillment=(kind,extra,revision)=>({order_id:rebooked.id,expected_order_revision:1,expected_fulfillment_revision:revision,kind,...extra});
  await inject('fulfillment_changed',fulfillment('status',{status:'preparing'},0),'2026-12-14T16:00:00Z');await page.getByText('Preparing',{exact:true}).waitFor();await shot('10-preparing');
  await inject('fulfillment_changed',fulfillment('status',{status:'dispatched'},1),'2026-12-15T16:00:00Z');
  await inject('fulfillment_changed',fulfillment('eta',{estimated_delivery_at:'2026-12-15T18:20:00Z',reason:'Loading delayed.'},2),'2026-12-15T16:30:00Z');await page.getByText(/Estimated arrival/).waitFor();assert.equal((await snapshot()).data.orders.at(-1).delivery,null);await shot('11-delayed');
  await inject('fulfillment_changed',fulfillment('status',{status:'delivered',delivery_id:'browser-delivery'},3),'2026-12-15T18:20:00Z');await page.getByText('Delivered',{exact:true}).waitFor();await page.getByText('Pending — delivery and invoice issuance are separate steps.',{exact:true}).waitFor();await shot('12-delivered-pending');
  await inject('invoice_issued',{invoice_id:'browser-invoice',order_id:rebooked.id,order_revision:1,delivery_id:'browser-delivery',...rebooked.revisions[0].amounts},'2026-12-15T18:30:00Z');await page.getByText('Issued · Invoice browser-invoice',{exact:true}).waitFor();assert.deepEqual((await snapshot()).data.invoices[0].contents,{invoice_id:"browser-invoice",order_id:rebooked.id,order_revision:1,delivery_id:"browser-delivery",...rebooked.revisions[0].amounts});await shot('13-invoice');checks.push('GUI distinguishes ETA, delivered-with-pending-invoice, and reconciled final invoice');
  fs.writeFileSync(path.join(out,'candidate.json'),JSON.stringify(candidateFacts,null,2)+'\n');
  await page.setViewportSize({width:390,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile order details overflow');
  await click('Quotes');
  await page.locator('.quote-card').first().waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile quotes overflow');
  await click('Orders');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile orders overflow');
  await click('Plan a gathering');await form.waitFor();assert(await form.evaluate(e=>e.scrollWidth<=e.clientWidth),'Mobile editor overflow');await click('Back');
  checks.push('Mobile order details, quotes, orders and editor have no horizontal overflow');
  await click('Menu');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));await shot('08-mobile-menu');checks.push('Mobile menu has no horizontal overflow');
  assert.deepEqual(errors,[]);checks.push('No browser JavaScript errors');
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({passed:true,provenance,node:process.version,browser:browser.version(),viewport:{width:1280,height:900},checks,sequence},null,2)+'\n');console.log(JSON.stringify({passed:true,checks},null,2));
 }catch(e){console.error((await page?.locator('body').innerText())?.slice(0,400));throw e;}finally{await infra?.close();await host?.close();await browser?.close();fs.rmSync(stateDir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
