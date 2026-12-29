'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {chromium}=require('playwright');
const refs=require('../evidence/data/birley/images.json');
// Separate background observed on the original login and checkout screens.
const banner='https://spoonimg.imgix.net/215/images/logo/background.jpg?auto=format&max-w=2000&max-h=2000&q=80&fit=clip';
refs[banner]={};
const dir=path.resolve(__dirname,'../gui/public/birley');
const hash=b=>createHash('sha256').update(b).digest('hex');
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage(),manifest={};
  for(const [url,expected] of Object.entries(refs)){
   if(!url.startsWith('https://spoonimg.imgix.net/215/images/'))throw Error('Invalid source');
   const id=hash(url).slice(0,16);
   let file=fs.readdirSync(dir).find(f=>f.startsWith(id+'.'));
   if(!file){
    const response=await p.request.get(url,{headers:{Accept:'image/png,image/jpeg,image/webp'},timeout:40000,maxRedirects:0});
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[response.headers()['content-type']?.split(';')[0]];
    if(!response.ok()||!ext)throw Error(response.status()+' '+response.headers()['content-type']);
    file=id+'.'+ext;
    fs.writeFileSync(path.join(dir,file),await response.body());
    await p.waitForTimeout(1050);
   }
   const data=fs.readFileSync(path.join(dir,file));
   const size=await p.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();return [img.naturalWidth,img.naturalHeight];},'data:image/'+file.split('.')[1]+';base64,'+data.toString('base64'));
   if(!size[0]||!size[1]||(url!==banner&&(size[0]!==expected.width||size[1]!==expected.height)))throw Error('Unexpected size '+file);
   manifest[url]={file,sha256:hash(data),bytes:data.length};
  }
  fs.writeFileSync(path.join(__dirname,'../evidence/data/birley/assets.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log(Object.keys(manifest).length,'assets');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
