'use strict';
// Both the launcher and the standalone Host use the manifest's default seed.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {birleySeed}=require('./birley-seed.cjs');
module.exports=birleySeed;
if(require.main===module){
 if(process.argv.includes('--write')){
  const seed=birleySeed();
  fs.writeFileSync(path.resolve(__dirname,'../fixtures/catalogue.json'),JSON.stringify(seed.data,null,2)+'\n');
  const smoke=seed.data;
  smoke.windows=smoke.windows.filter(w=>w.id==='slot-2027-01-06-720');
  const shop=smoke.packages[0].versions[0].definition.shop;
  shop.products=shop.products.filter(p=>['i33850','i48903','m151869'].includes(p.id));
  fs.writeFileSync(path.resolve(__dirname,'../fixtures/minimal.json'),JSON.stringify(smoke,null,2)+'\n');
  return;
 }
 const {start}=require('../../../runtime/web/server.cjs');
 const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'tableplan-preview-'));
 let host;
 async function close(){
  await host?.close();
  fs.rmSync(stateDir,{recursive:true,force:true});
 }
 (async()=>{
  host=await start({app:'tableplan',registry:path.resolve(__dirname,'../tableplan.registry.json'),stateDir,run:'storefront',profile:'scenario'});
  if(['--customer','--menu'].includes(process.argv[2])){
   let seed;
   if(process.argv[2]==='--menu'){
    seed=require('./menu-import.cjs').build(JSON.parse(fs.readFileSync(process.argv[3],'utf8'))).seed;
    if(!seed)throw Error('No menu states in the supplied observations.');
   }else{
    const number=Number(process.argv[3]);
    if(!Number.isInteger(number)||number<1||number>12)throw Error('Choose --customer 1 through 12.');
    seed=require('../fixtures/history/customer-'+number+'.json');
   }
   const {Client}=require('../../../runtime/client.cjs');
   const infra=new Client('tableplan','infra',host.run,stateDir,'seed-preview',{registry:host.registry});
   try{
    await infra.initialize();
    const result=await infra.call('env.load_seed',{...seed,policies:require('../fixtures/policies.json'),
     expected_version:(await infra.call('env.snapshot')).version,request_id:'seed-preview'});
    if(result.status!=='ready')throw Error(result.message||result.status);
   }finally{await infra.close();}
  }
  console.log('Open '+host.accessUrl);
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,close);
 })().catch(async e=>{console.error(e);await close();process.exitCode=1;});
}
