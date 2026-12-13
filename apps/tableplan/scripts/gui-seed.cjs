'use strict';
// Fresh customer, full observation set and the six USD adaptations.
// The smoke time window is moved five days so it follows collection.
module.exports=function guiSeed(){
 const data=structuredClone(require('../fixtures/minimal.json'));
 data.observations=structuredClone(require('../data/catalogue.json'));
 data.source_facts=[];
 data.packages=structuredClone(require('../fixtures/history/customer-2.json').data.packages);
 // The preview uses initial prices, independent of customer-specific history.
 for(const p of data.packages)p.versions=p.versions.slice(0,1);
 const w=data.windows[0],t=w.terms[0].definition;
 w.id='lunch-15';
 w.start='2026-12-15T17:00:00Z';w.end='2026-12-15T18:00:00Z';
 t.booking_cutoff='2026-12-14T15:00:00Z';t.change_cutoff='2026-12-14T17:00:00Z';
 // Whole hours avoid overlapping simulated one-hour capacity buckets.
 const site=data.observations.windows[0];
 const slots=site.local_times.filter(time=>time.endsWith(':00'));
 if(!slots.includes('12:00'))throw Error('Lunch slot missing from observations');
 data.windows=['12:00',...slots.filter(time=>time!=='12:00')].map(time=>{
  const start=Date.parse(site.service_date+'T'+time+':00-05:00');
  return {...structuredClone(w),id:time==='12:00'?w.id:'slot-'+time.slice(0,2),
   start:new Date(start).toISOString(),end:new Date(start+3600000).toISOString()};
 });
 return {data,binding:require('../fixtures/binding.json'),virtual_now:'2026-12-13T22:00:00Z',policies:require('../fixtures/policies.json')};
};

// Interactive review always uses a new run, never an existing customer state.
if(require.main===module){
 const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
 const {start}=require('../../../runtime/web/server.cjs'),{Client}=require('../../../runtime/client.cjs');
 const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'tableplan-preview-'));
 let host;
 async function close(){
  await host?.close();
  fs.rmSync(stateDir,{recursive:true,force:true});
 }
 (async()=>{
  host=await start({app:'tableplan',registry:path.resolve(__dirname,'../tableplan.registry.json'),stateDir,run:'catalogue-preview',profile:'scenario'});
  const infra=new Client('tableplan','infra',host.run,stateDir,'preview-loader',{registry:host.registry});
  try{
   await infra.initialize();
   const expected_version=(await infra.call('env.snapshot')).version;
   const load=await infra.call('env.load_seed',{...module.exports(),expected_version,request_id:'gui-catalogue'});
   if(load.status!=='ready')throw Error(load.status);
  }finally{await infra.close();}
  console.log('Open '+host.accessUrl);
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,close);
 })().catch(async e=>{console.error(e);await close();process.exitCode=1;});
}
