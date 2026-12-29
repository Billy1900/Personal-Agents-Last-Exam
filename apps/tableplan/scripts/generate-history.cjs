'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const visitContext=require('./history-contexts.cjs');
const plugin=require('../plugin.cjs');
const {birleySeed,codes}=require('./birley-seed.cjs');
const {serviceWindows}=require('./sterling-seed.cjs');
const {londonSlot}=require('../gui/public/basket.js');
const initialTime='2027-01-01T05:00:00Z';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
// Stable, independent draws keep earlier exports identical when the clock moves.
function draw(key,n){
 return crypto.createHash('sha256').update('tableplan-v2/'+key).digest().readUInt32BE(0)%n;
}
function shuffle(key,values){
 const result=values.slice();
 for(let i=result.length-1;i>0;i--){
  const j=draw(key+'/'+i,i+1);
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
const sequence=n=>Array.from({length:n},(_,i)=>i);
const cohorts=sequence(8).map(q=>q===0?sequence(12):shuffle('quarter/'+q,sequence(12)));
const hourMs=3600000,iso=ms=>new Date(ms).toISOString();
const nextDay=(date,n=1)=>iso(Date.parse(date+'T12:00:00Z')+n*24*hourMs).slice(0,10);
function upcoming(data,cutoff){
 const now=Date.parse(cutoff),today=londonSlot(cutoff).date;
 const published=iso(Math.max(Date.parse(data.packages[0].versions[0].at),now-24*hourMs));
 const windows=[];
 for(let offset=2,days=0;days<3;offset++){
  const slots=serviceWindows(nextDay(today,offset),published,'service')
   .filter(w=>!data.windows.some(old=>old.start===w.start));
  if(slots.length){windows.push(...slots);days++;}
 }
 return windows;
}
// Retain the original deterministic visit schedule and party-size draws.
// Reprice fictional past events against the single observed menu vintage.
const minimumGuests=[null,5,5,5,15,10,4];
const {basketFor}=require('./history-baskets.cjs');
function generate(customer,cutoff=initialTime){
 if(!Number.isInteger(customer)||customer<1||customer>12)throw Error('Choose account 1–12.');
 if(!Number.isFinite(Date.parse(cutoff))||Date.parse(cutoff)<=Date.parse('2025-01-01T05:00:00Z'))throw Error('Cutoff must follow the initial catalog publication.');
 const staged=[];
 let {data,binding}=birleySeed();
 binding=structuredClone(binding);
 data.account_id='tableplan-customer-'+customer;data.owner_person_id='customer-'+customer;
 data.windows=[];data.packages[0].versions[0].at='2025-01-01T05:00:00Z';
 const first=['Arden','Sam','Robin','Luca','Jo','Mina','Kai','Eli','Alex','Toni','Nora','Lee'][customer-1];
 const name=first+' Example';
 Object.assign(data.profile,{first_name:first,last_name:'Example',email:'customer'+customer+'@example.test',telephone:'020 7946 01'+String(customer).padStart(2,'0')});
 binding.people=[{person_id:data.owner_person_id,name}];
 binding.accounts=[{app_id:'tableplan',account_id:data.account_id,owner_person_id:data.owner_person_id}];
 const address={street:(100+customer*10)+' Example Avenue',city:'London',country:'United Kingdom',postcode:codes[(customer-1)%codes.length]};
 data.addresses=[{id:'address-1',address}];
 let revision=0,selected=structuredClone(data);
 const ctx={binding,virtual_now:data.packages[0].versions[0].at};
 const at=(year,month,day,hour=14)=>new Date(Date.UTC(year,month,day,hour)).toISOString();
 function call(name,args,time){ctx.virtual_now=time;const r=plugin.handleTool(ctx,data,'tableplan.'+name,{...args,expected_version:{epoch:1,revision},request_id:'history-'+customer+'-'+(++revision)});data=r.data;plugin.validateSeed(ctx,data);selected=structuredClone(data);return r.result;}
 function event(operation,payload,time){ctx.virtual_now=time;const incoming={event_id:'history-event-'+customer+'-'+(++revision),at:time,operation:'tableplan.'+operation,payload};data=plugin.applyEvent(ctx,data,incoming);plugin.validateSeed(ctx,data);if(Date.parse(time)<Date.parse(cutoff))selected=structuredClone(data);else staged.push(structuredClone(incoming));}
 const menuOrder=shuffle('menus/'+customer,[1,2,3,4,5,6]);
 const preferences=menuOrder.slice(0,4+draw('range/'+customer,3));
 const visits=shuffle('visits/'+customer,[...preferences,...sequence(8-preferences.length).map(k=>preferences[draw('repeat/'+customer+'/'+k,2)])]);
 const amendments=shuffle('amend/'+customer,sequence(8)).slice(0,1+draw('edits/'+customer,4));
 for(let visit=0;visit<8;visit++){
  const i=12*visit+cohorts[visit].indexOf(customer-1);
  const monthIndex=Math.floor(i/4),year=2025+Math.floor(monthIndex/12),month=monthIndex%12,slot=i%4;
  const day=i===0?1:1+slot*6+draw('day/'+i,6);
  const booked=at(year,month,day,i===0?14:13+draw('book-hour/'+i,8));
  if(Date.parse(booked)>=Date.parse(cutoff))continue;
  const family=visits[visit],pkg=data.packages[0];
  const serviceDay=i===95?31:day+(i===0?3:3+draw('lead/'+i,2));
  const minutes=(family<=2?480:660)+30*Math.min(draw('hour/'+i,6),family<=2?4:5);
  let date=at(year,month,serviceDay).slice(0,10),slots=serviceWindows(date,booked);
  while(!slots.length){date=nextDay(date);slots=serviceWindows(date,booked);}
  const window=slots[(minutes-480)/30],delivery=window.start;
  window.id='window-'+i;
  data.windows.push(window);
  const min=minimumGuests[family],headcount=min+draw('size/'+i,38-min);
  const {title,instructions,checkout:handoff}=visitContext(customer,visit);
  const checkout={delivery:address,billing:address,contact:name,telephone:data.profile.telephone,mobile:'',
   ...handoff};
  const basket=guests=>basketFor({customer,visit,shop:pkg.versions[0].definition.shop,postcode:address.postcode,start:delivery,booked,guests,shuffle});
  const configuration={headcount,package_id:pkg.id,option_id:'standard',window_id:window.id,address:address.street,
   postcode:address.postcode,service_area:'London',checkout,instructions,basket:basket(headcount)};
  const c=call('draft.save',{title,configuration},booked);
  const q=call('quotes.create',{candidate_id:c.candidate_id,candidate_revision:1},booked).quote;
  const order=call('orders.confirm',{quote_id:q.id,accepted_terms:true},booked);
  if(amendments.includes(visit)){
   const delta=1+draw('change/'+i,3);
   const count=headcount+(headcount>=min+delta&&draw('reduce/'+i,2)?-delta:delta);
   const next=call('draft.save',{occasion_id:c.occasion_id,configuration:{...configuration,headcount:count,basket:basket(count)}},booked);
   const quote=call('quotes.create',{candidate_id:next.candidate_id,candidate_revision:1,order_id:order.order_id},booked).quote;
   call('orders.amend',{order_id:order.order_id,quote_id:quote.id,accepted_terms:true},booked);
  }
  if(i!==0&&i!==95&&draw('cancel/'+i,5)===0){call('orders.cancel',{order_id:order.order_id},booked);continue;}
  const delayed=i===0||draw('delay/'+i,6)===0;
  const current=data.orders.find(o=>o.id===order.order_id),orderRevision=current.revisions.length;
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:0,kind:'status',status:'preparing'},window.terms[0].definition.change_cutoff);
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:1,kind:'status',status:'dispatched'},new Date(Date.parse(delivery)-3600000).toISOString());
  const deliveredAt=new Date(Date.parse(delivery)+(delayed?20:0)*60000).toISOString();
  let fulfillmentRevision=2;
  if(delayed)event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:fulfillmentRevision++,kind:'eta',estimated_delivery_at:deliveredAt,reason:'Loading delayed by 20 minutes.'},new Date(Date.parse(delivery)-1800000).toISOString());
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:fulfillmentRevision,kind:'status',status:'delivered',delivery_id:'delivery-'+i},deliveredAt);
  event('invoice_issued',{invoice_id:'invoice-'+i,order_id:order.order_id,order_revision:orderRevision,delivery_id:'delivery-'+i,...current.revisions.at(-1).amounts},new Date(Date.parse(deliveredAt)+1800000).toISOString());
 }
 const service=upcoming(selected,cutoff);
 selected.windows.unshift(...service);
 data.windows.unshift(...structuredClone(service));
 ctx.virtual_now=cutoff;plugin.validateSeed(ctx,selected);return {data:selected,binding,virtual_now:cutoff,staged_events:staged.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),expected_after_events:data};
}
function main(){
 const out=path.resolve(process.argv[2]||path.join(__dirname,'../fixtures/history'));
 fs.mkdirSync(out,{recursive:true});
 const manifest={schema_version:1,provenance:'synthetic',catalogue_source:'birley-store-215',price_basis:'December 2026 menu replay, simulated VAT',currency:'GBP',generator:'scripts/generate-history.cjs',
  timezone:'Europe/London',initial_virtual_now:initialTime,coverage:['2025-01-01','2026-12-31'],seeds:[]};
 for(let customer=1;customer<=12;customer++){
  const {staged_events,expected_after_events,...seed}=generate(customer,initialTime);
  const file='customer-'+customer+'.json',bytes=JSON.stringify(seed)+'\n';
  const request={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'env.load_seed',arguments:{
   ...seed,policies:require('../fixtures/policies.json'),expected_version:{epoch:1,revision:0},request_id:'coverage-load'}}};
  const requestBytes=Buffer.byteLength(JSON.stringify(request));
  if(requestBytes>512*1024)throw Error('Oversize load request '+customer+' '+requestBytes);
  fs.writeFileSync(path.join(out,file),bytes);
  const {occasions,orders,invoices}=seed.data;
  manifest.seeds.push({file,sha256:sha(bytes),file_bytes:Buffer.byteLength(bytes),request_bytes:requestBytes,
   occasions:occasions.length,orders:orders.length,amendments:orders.reduce((n,o)=>n+o.revisions.length-1,0),
   cancelled:orders.filter(o=>o.status==='cancelled').length,delivered:orders.filter(o=>o.status==='delivered').length,
   invoices:invoices.length});
 }
 const total=field=>manifest.seeds.reduce((n,s)=>n+s[field],0);
 manifest.total_bytes=total('file_bytes');
 manifest.totals=Object.fromEntries(['occasions','orders','amendments','cancelled','delivered','invoices'].map(key=>[key,total(key)]));
 fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 console.log(JSON.stringify({seeds:manifest.seeds.length,...manifest.totals,total_bytes:manifest.total_bytes,
  maximum_request_bytes:Math.max(...manifest.seeds.map(s=>s.request_bytes))}));
}
module.exports={generate};
if(require.main===module)main();
