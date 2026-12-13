'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {generate}=require('../scripts/generate-history.cjs'),plugin=require('../plugin.cjs');
test('history selection excludes boundary/future records and stages only Infra continuation',()=>{
 for(const cutoff of ['2025-01-01T14:00:00Z','2025-01-01T14:00:01Z','2025-01-03T14:00:00Z','2025-01-04T17:00:00Z','2025-01-04T18:20:00Z','2025-01-04T18:50:00Z']){
  const result=generate(1,cutoff),{data,binding,staged_events,expected_after_events}=result;
  for(const record of plugin.records(data))assert(Date.parse(record.created_at)<Date.parse(cutoff));
  for(const order of data.orders){for(const f of order.fulfillment)assert(Date.parse(f.at)<Date.parse(cutoff));for(const r of order.revisions)assert(Date.parse(r.at)<Date.parse(cutoff));}
  assert(staged_events.every(e=>Date.parse(e.at)>=Date.parse(cutoff)));assert(data.occasions.length<=1);
  let replay=structuredClone(data);for(const event of staged_events){const ctx={binding,virtual_now:event.at};replay=plugin.applyEvent(ctx,replay,event);plugin.validateSeed(ctx,replay);}
  assert.deepEqual(replay,expected_after_events);
 }
});
test('public observations respect collection boundaries and local references',()=>{
 const stamp=require('../data/catalogue.json').menus[0].observed_at;
 assert.equal(generate(1,stamp).data.observations.menus.length,0);
 const {data,binding,virtual_now}=generate(1,new Date(Date.parse(stamp)+1).toISOString());
 assert.equal(data.observations.menus.length,2);
 const item=data.observations.items[0];
 item.menu='missing';
 assert.throws(()=>plugin.validateSeed({binding,virtual_now},data),/Unknown menu/);
});
test('task export has all observed site/category rows while customer orders remain isolated',()=>{
 const catalogue=require('../data/catalogue.json');
 for(const account of [1,12]){
  const {data}=generate(account);
  assert.deepEqual(data.observations,catalogue);
  assert(data.orders.every(o=>o.account_id==='tableplan-customer-'+account));
  assert.equal(data.orders.length,8);
 }
});
