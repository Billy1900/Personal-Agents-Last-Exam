'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright'),{start}=require('../../../runtime/web/server.cjs'),{Client}=require('../../../runtime/client.cjs');
(async()=>{
 const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'tableplan-browser-')),out=path.resolve(process.env.TABLEPLAN_EVIDENCE||'.artifacts/tableplan');fs.mkdirSync(out,{recursive:true});
 let browser,host,infra;const checks=[];
 try{
  host=await start({app:'tableplan',registry:path.resolve(__dirname,'../../../tableplan.registry.json'),stateDir,run:'browser-tableplan',profile:'scenario'});
  infra=new Client('tableplan','infra',host.run,stateDir,'browser-inspector',{registry:host.registry});await infra.initialize();
  browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=async name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
  const idle=()=>page.locator('#app[aria-busy=false]').waitFor();
  const click=async name=>{await page.getByRole('button',{name,exact:true}).click();};
  const snapshot=async()=>(await infra.call('env.snapshot')).snapshot;
  await page.goto(host.accessUrl);await idle();await page.getByRole('heading',{name:'Bring everyone to the table'}).waitFor();await shot('01-menu');
  await click('Plan a gathering');const form=page.locator('dialog form');await form.locator('[name=title]').fill('Browser team lunch');await form.locator('[name=address]').fill('100 Broadway');await form.locator('[name=instructions]').fill('Keep the tray labels.');await shot('02-draft');await click('Save candidate');await page.locator('dialog').waitFor({state:'hidden'});await idle();
  assert.equal((await snapshot()).data.orders.length,0);checks.push('Draft is private and creates no order');
  await click('Get quote');await page.getByRole('button',{name:'Review confirmation',exact:true}).waitFor();await shot('03-quote');await click('Review confirmation');await click('Confirm');await page.getByRole('heading',{name:'Order details',exact:true}).waitFor();await idle();
  let state=await snapshot(),order=state.data.orders[0];assert.equal(order.revisions.length,1);checks.push('GUI confirmation persists through real Agent MCP');await shot('04-confirmed');
  await page.reload();await idle();await click('Orders');await click('View '+order.id);await page.getByRole('button',{name:'Change order',exact:true}).waitFor();checks.push('Reload reads the committed order');
  await click('Change order');await form.locator('[name=headcount]').fill('12');await click('Save candidate');await page.locator('dialog').waitFor({state:'hidden'});await idle();await page.getByRole('button',{name:'Get quote',exact:true}).last().click();await page.getByRole('button',{name:'Review change',exact:true}).waitFor();await shot('05-amend-quote');await click('Review change');await click('Confirm');await page.getByRole('heading',{name:'Order details',exact:true}).waitFor();await idle();
  state=await snapshot();order=state.data.orders[0];assert.equal(order.revisions.length,2);assert.equal(order.revisions[1].configuration.headcount,12);assert.equal(order.disclosures.length,2);checks.push('GUI amendment retains order ID and appends commitment/disclosure');await shot('06-amended');
  await click('Cancel order');await click('Confirm');await idle();await page.getByText('cancelled',{exact:true}).waitFor();assert.equal((await snapshot()).data.orders[0].status,'cancelled');checks.push('GUI cancellation persists and releases allocation');await shot('07-cancelled');
  // External event changes must become visible after public refresh.
  state=await snapshot();const e={event_id:'gui-terms',at:'2026-12-02T09:10:00Z',operation:'tableplan.terms_changed',payload:{window_id:'lunch-10',expected_terms_revision:1,booking_cutoff:'2026-12-07T17:00:00Z',change_cutoff:'2026-12-08T17:00:00Z',reason:'Kitchen staffing changed.'}};
  assert.equal((await infra.call('env.apply_event',{expected_version:{epoch:state.epoch,revision:state.revision},event:e})).status,'committed');
  await click('Refresh');await idle();await click('Notices');await page.getByText('Kitchen staffing changed.',{exact:true}).waitFor();await click('Mark read');await page.getByText('Read',{exact:true}).waitFor();await idle();assert.equal((await snapshot()).data.notices[0].read,true);checks.push('Infra change and read marking appear in the customer GUI');
  // A browser form opened before an independent write must not silently overwrite it.
  await click('Plan a gathering');await form.locator('[name=title]').fill('Stale gathering');await form.locator('[name=address]').fill('200 Broadway');
  state=await snapshot();assert.equal((await infra.call('env.advance_time',{expected_version:{epoch:state.epoch,revision:state.revision},virtual_now:'2026-12-02T09:11:00Z',request_id:'browser-stale-clock'})).status,'committed');
  await click('Save candidate');await form.getByRole('alert').filter({hasText:'stale_version'}).waitFor();assert.equal((await snapshot()).data.occasions.length,1);await click('Back');checks.push('Stale browser form is rejected without creating a gathering');
  await page.setViewportSize({width:390,height:844});await click('Menu');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));await shot('08-mobile-menu');checks.push('Mobile menu has no horizontal overflow');
  assert.deepEqual(errors,[]);checks.push('No browser JavaScript errors');
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({passed:true,node:process.version,browser:browser.version(),viewport:{width:1280,height:900},checks},null,2)+'\n');console.log(JSON.stringify({passed:true,checks},null,2));
 }finally{await infra?.close();await host?.close();await browser?.close();fs.rmSync(stateDir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
