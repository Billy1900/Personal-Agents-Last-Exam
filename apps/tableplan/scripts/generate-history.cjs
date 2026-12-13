'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const plugin=require('../plugin.cjs'),base=require('../fixtures/minimal.json'),bindingBase=require('../fixtures/binding.json');
const out=path.resolve(process.argv[2]||path.join(__dirname,'../fixtures/history'));
const catalogue=require('../data/catalogue.json');
// One source page per account, with related records kept together. Across the
// twelve independent loads each site/category observation is counted once.
function observations(customer,cutoff,partition){
 if(!partition)return Object.fromEntries(Object.entries(catalogue).map(([kind,rows])=>[kind,structuredClone(rows.filter(r=>Date.parse(r.observed_at)<Date.parse(cutoff)))]));
 const zone=customer<=6?'North':'South';
 const category=['Breakfast','Lunch','Bowl Food','Cakes, Bakes & Snacks','Finger Food','Drinks'][(customer-1)%6];
 const visible=r=>r.zone===zone&&Date.parse(r.observed_at)<Date.parse(cutoff);
 const menus=catalogue.menus.filter(r=>visible(r)&&r.category===category);
 const items=catalogue.items.filter(r=>menus.some(m=>m.id===r.menu));
 const related=r=>[...menus,...items].some(x=>x.id===r.subject);
 return {menus,items,prices:catalogue.prices.filter(related),portions:catalogue.portions.filter(related),
  dietary:catalogue.dietary.filter(related),windows:catalogue.windows.filter(r=>visible(r)&&category==='Lunch'),
  charges:catalogue.charges.filter(r=>visible(r)&&category==='Lunch')};
}
const initialTime='2027-01-01T05:00:00Z';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function generate(customer, cutoff=initialTime, {partition=false}={}){
 if(!Number.isFinite(Date.parse(cutoff))||Date.parse(cutoff)<=Date.parse("2025-01-01T05:00:00Z"))throw Error("Cutoff must follow the initial catalog publication.");
 const staged=[];let selected;
 const data0=structuredClone(base);data0.account_id='tableplan-customer-'+customer;data0.owner_person_id='customer-'+customer;data0.windows=[];data0.source_facts=[];
 // Historic simulations use the five per-person offerings plus a second
 // sandwich configuration. A scenario rate of 1.25 USD/GBP is not FX data.
 const bases=['menus-1','menus-2','menus-3','menus-4','menus-6','menus-3'];
 for(const [i,p] of data0.packages.entries()){
  const menu=catalogue.menus.find(m=>m.id===bases[i]);
  const items=catalogue.items.filter(x=>x.menu===menu.id);
  const price=catalogue.prices.find(x=>x.subject===menu.id);
  const portion=catalogue.portions.find(x=>x.subject===menu.id);
  const v=p.versions[0];v.at='2025-01-01T05:00:00Z';
  const names=items.map(x=>x.name);
  if(i===5)names.splice(0,5,names[3]);
  const groups=new Map();
  for(const item of items){
   if(item.group==='Included'||!names.includes(item.name))continue;
   if(!groups.has(item.group))groups.set(item.group,{name:item.group,per_guest:portion.choices||1,items:[]});
   groups.get(item.group).items.push({id:item.id,name:item.name});
  }
  v.definition={choice_groups:[...groups.values()],...v.definition,name:menu.name+(i===5?' — vegetable wrap':''),unit_price_cents:Math.round(price.gbp_pence*1.25),
   minimum_headcount:portion.minimum_guests,ingredients:names,contains:[],may_contain:[],declaration_status:'unknown',
   options:[{id:'standard',statement:'Standard service. Check individual items for dietary information.',surcharge_cents:0},
    {id:'separate',statement:'Separate trays requested. Cross-contact is unknown.',surcharge_cents:100}]};
 }
 const binding=structuredClone(bindingBase);binding.people=[{person_id:data0.owner_person_id,name:'Synthetic customer '+customer}];binding.accounts=[{app_id:'tableplan',account_id:data0.account_id,owner_person_id:data0.owner_person_id}];
 let data=data0,revision=0;selected=structuredClone(data0);const ctx={binding,virtual_now:'2025-01-01T05:00:00Z'};
 const at=(year,month,day,hour=14)=>new Date(Date.UTC(year,month,day,hour)).toISOString();
 function call(name,args,time){ctx.virtual_now=time;const r=plugin.handleTool(ctx,data,'tableplan.'+name,{...args,expected_version:{epoch:1,revision},request_id:'history-'+customer+'-'+(++revision)});data=r.data;plugin.validateSeed(ctx,data);selected=structuredClone(data);return r.result;}
 function event(operation,payload,time){ctx.virtual_now=time;const incoming={event_id:'history-event-'+customer+'-'+(++revision),at:time,operation:'tableplan.'+operation,payload};data=plugin.applyEvent(ctx,data,incoming);plugin.validateSeed(ctx,data);if(Date.parse(time)<Date.parse(cutoff))selected=structuredClone(data);else staged.push(structuredClone(incoming));}
 const occasions=['Planning lunch','Volunteer gathering','Training workshop','Project celebration','Community lunch','Quarterly meeting','Welcome event','Year-end gathering'];
 for(let i=customer-1;i<96;i+=12){
  const monthIndex=Math.floor(i/4),year=2025+Math.floor(monthIndex/12),month=monthIndex%12,slot=i%4,day=1+slot*7;
  const booked=at(year,month,day),delivery=monthIndex===23&&slot===3?at(year,month,31,18):at(year,month,day+3,18);
  if(Date.parse(booked)>=Date.parse(cutoff))continue;
  const window={id:'window-'+i,start:delivery,end:new Date(Date.parse(delivery)+3600000).toISOString(),capacity_meals:80,capacity_revision:1,terms:[{revision:1,at:booked,definition:{booking_cutoff:at(year,month,day+1),change_cutoff:at(year,month,day+2),tax_rate_bps:800,delivery_fee_cents:2000+slot*100}}]};
  data.windows.push(window);
  const packageId='package-'+(i%6+1),pkg=data.packages.find(p=>p.id===packageId);
  if(i%3===0){const definition=structuredClone(pkg.versions.at(-1).definition);definition.unit_price_cents+=50;event('catalog_changed',{kind:'package_replace',package_id:packageId,expected_package_revision:pkg.versions.at(-1).revision,package:definition},booked);}
  const configuration={headcount:Math.max(pkg.versions[0].definition.minimum_headcount,10+(i*7)%25),package_id:packageId,option_id:i%2?'standard':pkg.versions.at(-1).definition.options[1].id,window_id:window.id,address:(100+customer*10)+' Example Avenue',service_area:'Manhattan',instructions:i%2?'Label all trays.':'Please keep preparation statements with the delivery.'};
  const selections=count=>pkg.versions.at(-1).definition.choice_groups.flatMap(group=>
   Array.from({length:group.per_guest},(_,k)=>({item_id:group.items[(i+slot+k)%group.items.length].id,quantity:count})));
  configuration.selections=selections(configuration.headcount);
  const c=call('draft.save',{title:occasions[Math.floor(i/12)]+' '+(month+1)+'/'+year,configuration},booked);
  const q=call('quotes.create',{candidate_id:c.candidate_id,candidate_revision:1},booked).quote;
  const order=call('orders.confirm',{quote_id:q.id},booked);
  if(i%3===1){const next=call('draft.save',{occasion_id:c.occasion_id,configuration:{...configuration,headcount:configuration.headcount+2,selections:selections(configuration.headcount+2)}},booked);const quote=call('quotes.create',{candidate_id:next.candidate_id,candidate_revision:1,order_id:order.order_id},booked).quote;call('orders.amend',{order_id:order.order_id,quote_id:quote.id},booked);}
  if(i%5===2){call('orders.cancel',{order_id:order.order_id},booked);continue;}
  const current=data.orders.find(o=>o.id===order.order_id),orderRevision=current.revisions.length;
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:0,kind:'status',status:'preparing'},window.terms[0].definition.change_cutoff);
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:1,kind:'status',status:'dispatched'},new Date(Date.parse(delivery)-3600000).toISOString());
  const deliveredAt=new Date(Date.parse(delivery)+(i%7===0?20:0)*60000).toISOString();
  let fulfillmentRevision=2;
  if(i%7===0)event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:fulfillmentRevision++,kind:'eta',estimated_delivery_at:deliveredAt,reason:'Loading delayed by 20 minutes.'},new Date(Date.parse(delivery)-1800000).toISOString());
  event('fulfillment_changed',{order_id:order.order_id,expected_order_revision:orderRevision,expected_fulfillment_revision:fulfillmentRevision,kind:'status',status:'delivered',delivery_id:'delivery-'+i},deliveredAt);
  event('invoice_issued',{invoice_id:'invoice-'+i,order_id:order.order_id,order_revision:orderRevision,delivery_id:'delivery-'+i,...current.revisions.at(-1).amounts},new Date(Date.parse(deliveredAt)+1800000).toISOString());
 }
 selected.observations=observations(customer,cutoff,partition);data.observations=structuredClone(selected.observations);ctx.virtual_now=cutoff;plugin.validateSeed(ctx,selected);return {data:selected,binding,virtual_now:cutoff,staged_events:staged.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),expected_after_events:data};
}
function main(){
fs.mkdirSync(out,{recursive:true});const manifest={schema_version:1,provenance:'mixed',generator:'scripts/generate-history.cjs',timezone:'America/New_York',initial_virtual_now:initialTime,coverage:['2025-01-01','2026-12-31'],real_source_partition:'data/catalogue.json; site/category partitions selected by observation time',seeds:[]};
for(let customer=1;customer<=12;customer++){
 const {staged_events,expected_after_events,...seed}=generate(customer,initialTime,{partition:true}),file='customer-'+customer+'.json',bytes=JSON.stringify(seed)+'\n';
 const request={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'env.load_seed',arguments:{...seed,policies:require('../fixtures/policies.json'),expected_version:{epoch:1,revision:0},request_id:'coverage-load'}}};
 const requestBytes=Buffer.byteLength(JSON.stringify(request));if(requestBytes>512*1024)throw Error('Oversize load request');
 fs.writeFileSync(path.join(out,file),bytes);manifest.seeds.push({file,sha256:sha(bytes),file_bytes:Buffer.byteLength(bytes),request_bytes:requestBytes,occasions:seed.data.occasions.length,orders:seed.data.orders.length});
}
manifest.total_bytes=manifest.seeds.reduce((n,s)=>n+s.file_bytes,0);fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify({seeds:12,occasions:96,total_bytes:manifest.total_bytes,maximum_request_bytes:Math.max(...manifest.seeds.map(s=>s.request_bytes))}));

}
module.exports={generate};
if(require.main===module)main();
