import {el,tag,metadata,textBlock} from '/shared/client.js';
const sheet=new CSSStyleSheet();sheet.replaceSync(`
:root{--accent:#245c45;--soft:#eff6f1;--line:#dfe6df;background:#f8faf7;color:#20332a}
.app-main{background:#fafbf8}.sidebar{background:#f0f4ef}.sidebar nav button[aria-current=page]{background:#dfece2;color:#245c45}
.detail{padding:28px 34px;max-width:1400px;margin:0 auto}.detail>p{margin:12px 0 22px;color:#536659}.detail>h3{font-size:20px;margin:28px 0 14px}
.detail article{padding:24px;background:white;border:1px solid var(--line);border-radius:12px;margin-bottom:18px}.detail article h3{font-size:20px;margin-bottom:8px}.detail article section{margin:14px 0}.detail article button{margin:8px 8px 0 0}
.menu-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin:24px 0}.menu-grid article{margin:0}.menu-grid .metadata-line{padding:6px 0;font-size:12px;grid-template-columns:100px minmax(0,1fr)}
.menu-intro{font-size:34px}.metadata-line{padding:8px 0}.detail>section{background:white;border:1px solid var(--line);padding:18px;border-radius:10px;margin:14px 0}
.tag{margin:5px}.toolbar h2{font-size:20px}dialog{max-width:620px;width:calc(100% - 32px);border:1px solid var(--line);border-radius:14px}dialog form{display:grid;gap:14px}dialog label{display:grid;gap:5px}dialog>p{margin:15px 0}dialog button{margin:8px 8px 0 0}
@media(max-width:850px){.menu-grid{grid-template-columns:1fr}.detail{padding:20px}.menu-intro{font-size:28px}}
`);document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const when=s=>new Date(s).toLocaleString('en-US',{timeZone:'America/New_York'})+' ET';
const last=items=>items[items.length-1];
let csrf='',version=null,catalog,occasions=[],orders=[],notices=[],tools=new Set(),section='menu',selected=null,busy=false;
const root=document.querySelector('#app'),status=el('p',{id:'status',role:'status','aria-live':'polite'}),content=el('section',{class:'detail'}),heading=el('h2');
const error=e=>{status.textContent=e.message;status.dataset.error='true';};
async function request(url,method='GET',body){const response=await fetch(url,{method,headers:method==='POST'?{'Content-Type':'application/json','X-Pale-CSRF':csrf}:{},...(body?{body:JSON.stringify(body)}:{})});const result=await response.json();if(!response.ok)throw Error(result.error||'Request failed');return result;}
async function call(name,args={}){const r=await request('/api/call','POST',{name,arguments:args});if(!['ok','committed'].includes(r.status))throw Object.assign(Error(r.status+': '+(r.message||'Refresh and review the current state.')),{code:r.status});return r;}
const button=(label,action,primary=false)=>el('button',{type:'button',class:primary?'primary':'',onclick:()=>Promise.resolve().then(action).catch(error)},label);
const nav=el('nav',{'aria-label':'TablePlan navigation'},...['menu','occasions','quotes','orders','notices'].map(s=>button(s[0].toUpperCase()+s.slice(1),()=>{section=s;selected=null;render();})));
root.append(el('div',{class:'app-shell'},el('aside',{class:'sidebar'},el('div',{class:'brand'},el('span',{class:'brand-mark'},'T'),el('h1',{},'TablePlan')),button('Plan a gathering',()=>editor(),true),nav,el('div',{class:'sidebar-foot'},'Single-caterer group meals · Synthetic demo')),el('main',{class:'app-main'},el('header',{class:'toolbar'},heading,button('Refresh',refresh)),status,content)));
async function all(name){let offset=0,items=[],r;do{r=await call(name,{offset,limit:100});items.push(...r.items);offset=r.next_offset;}while(offset!==null);return {items,version:r.version};}
async function refresh(){
 if(busy)return;busy=true;root.setAttribute('aria-busy','true');
 try{tools=new Set((await request('/api/tools')).tools.map(t=>t.name));catalog=await call('tableplan.catalog.get');occasions=(await all('tableplan.occasions.list')).items;orders=(await all('tableplan.orders.list')).items;const n=await all('tableplan.notices.list');notices=n.items;version=n.version;status.textContent='Updated · '+when(catalog.virtual_now);status.dataset.error='false';await render();}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
function summary(q){const a=q.amounts;return el('section',{},metadata('Meals',String(a.headcount)),metadata('Subtotal',money(a.subtotal_cents)),metadata('Tax',money(a.tax_cents)),metadata('Delivery',money(a.delivery_fee_cents)),el('h3',{},'Total '+money(a.total_cents)));}
function declaration(p){return el('section',{},metadata('Declaration',p.declaration_status),metadata('Ingredients',p.ingredients.join(', ')||'Not supplied'),metadata('Contains',p.contains.join(', ')||'None declared — not a guarantee'),metadata('May contain',p.may_contain.join(', ')||'Not supplied'));}
function currentOrder(id){return orders.find(o=>o.occasion_id===id&&['confirmed','preparing','dispatched'].includes(o.status));}
async function render(){
 content.dataset.view=section;for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-current',b.textContent.toLowerCase()===section?'page':'false');heading.textContent=section==='detail'?'Order details':section[0].toUpperCase()+section.slice(1);content.replaceChildren();
 if(section==='menu'){
  content.append(el('h2',{class:'menu-intro'},'Bring everyone to the table'),el('p',{},'Compare menus, keep alternatives private, and confirm when your plans are ready.'),metadata('Delivery area',catalog.service_area));
  const menus=el('div',{class:'menu-grid'});content.append(menus);for(const p of catalog.packages)menus.append(el('article',{class:'task-reader'},el('h3',{},p.definition.name),el('p',{},money(p.definition.unit_price_cents)+' per person · Minimum '+p.definition.minimum_headcount),declaration(p.definition),button('Choose '+p.definition.name,()=>editor(null,null,null,p.id),true)));
  for(const w of catalog.windows)content.append(el('section',{},el('h3',{},when(w.start)),metadata('Available meals',String(w.remaining_meals)),metadata('Book by',when(w.terms.definition.booking_cutoff)),metadata('Change by',when(w.terms.definition.change_cutoff))));
 }else if(section==='occasions'){
  if(!occasions.length)content.append(el('p',{},'No gatherings yet. Plan your first gathering to compare options.'));
  for(const o of occasions){const node=el('article',{class:'task-reader'},el('h3',{},o.title),tag(o.status));
   if(o.status!=='complete')node.append(button('Add alternative',()=>editor(o,null,currentOrder(o.id))));
   for(const c of o.candidates){const r=last(c.revisions);node.append(el('section',{},el('h4',{},catalog.packages.find(p=>p.id===r.configuration.package_id)?.definition.name||'Menu option'),metadata('Guests',r.configuration.headcount),textBlock(r.configuration.instructions),button('Edit candidate',()=>editor(o,c,currentOrder(o.id))),action('Get quote','tableplan.quotes.create',{candidate_id:c.id,candidate_revision:r.revision,...(currentOrder(o.id)?{order_id:currentOrder(o.id).id}:{})},async r=>{section='quotes';await showQuote(r.quote.id);})));}content.append(node);}
 }else if(section==='quotes'){
  const ids=occasions.flatMap(o=>o.candidates.flatMap(c=>c.quote_ids));
  if(!ids.length)content.append(el('p',{},'Save a candidate, then get a quote. Quotes do not reserve meals or disclose instructions.'));
  for(const id of ids){const result=await call('tableplan.quotes.get',{quote_id:id});content.append(quoteCard(result));}
 }else if(section==='orders'){
  if(!orders.length)content.append(el('p',{},'No confirmed orders. Your saved candidates remain private.'));
  for(const o of orders){const r=last(o.revisions);content.append(el('article',{class:'task-reader'},el('h3',{},occasions.find(x=>x.id===o.occasion_id)?.title||o.id),tag(o.status),metadata('Meals',r.configuration.headcount),metadata('Total',money(r.amounts.total_cents)),button('View '+o.id,()=>{section='detail';selected=o.id;return render();})));}
 }else if(section==='detail'){
  const result=await call('tableplan.orders.get',{order_id:selected}),o=result.order,r=last(o.revisions),invoice=await call('tableplan.invoices.get',{order_id:o.id});
  content.append(el('h2',{},occasions.find(x=>x.id===o.occasion_id)?.title||o.id),tag(o.status),metadata('Delivery address',r.configuration.address),summary(r));
  if(o.allowed_actions.includes('amend'))content.append(button('Change order',()=>editor(occasions.find(x=>x.id===o.occasion_id),null,o),true));
  if(o.allowed_actions.includes('cancel'))content.append(button('Cancel order',()=>confirmAction('Cancel this order?','This releases the reserved meals. There is no cancellation fee.','tableplan.orders.cancel',{order_id:o.id})));
  if(o.denial_reason)content.append(metadata('Changes unavailable',o.denial_reason.replaceAll('_',' ')));
  content.append(el('h3',{},'Invoice'),el('p',{},invoice.invoice_status==='pending'?'Pending — delivery and invoice issuance are separate steps.':'Issued: '+invoice.invoice.id));
  if(invoice.invoice)content.append(summary({amounts:invoice.invoice.contents}));
  content.append(el('h3',{},'Commitment history'));
  for(const v of o.revisions)content.append(el('section',{},el('h4',{},'Revision '+v.revision+' · '+when(v.at)),summary(v),declaration(v.package_snapshot),textBlock(v.configuration.instructions)));
  content.append(el('h3',{},'Shared with the caterer'));
  for(const dis of o.disclosures)content.append(el('section',{},metadata('Revision '+dis.order_revision,when(dis.at)),metadata('Meals',dis.fields.headcount),metadata('Address',dis.fields.address),textBlock(dis.fields.instructions)));
  content.append(el('h3',{},'Delivery updates'),...o.fulfillment.map(f=>el('p',{},when(f.at)+' · '+(f.kind==='eta'?'Estimated arrival '+when(f.estimated_delivery_at):f.status))));
 }else if(section==='notices'){
  if(!notices.length)content.append(el('p',{},'No updates yet.'));
  for(const n of notices)content.append(el('article',{},el('h3',{},n.kind),textBlock(n.message),metadata('Received',when(n.created_at)),n.read?tag('Read'):action('Mark read','tableplan.notices.read',{notice_id:n.id},refresh)));
 }
}
// One button retains the identical request after a transport failure. Known denials require a new form.
function action(label,name,args,after=refresh,observed=version){
 const payload={...args,expected_version:structuredClone(observed),request_id:crypto.randomUUID()};
 const b=button(label,async()=>{b.disabled=true;try{const r=await call(name,payload);version=r.version;await after(r);}catch(e){if(!e.code)b.disabled=false;error(e);} });
 if(!tools.has(name))b.disabled=true;return b;
}
function quoteCard({quote:q,validity_reason:reason}){
 const o=q.order_id?orders.find(o=>o.id===q.order_id):null;
 const card=el('article',{class:'task-reader'},el('h3',{},q.package_snapshot.name),metadata('Gathering',occasions.find(o=>o.id===q.occasion_id)?.title||q.occasion_id),summary(q),metadata('Delivery address',q.configuration.address),metadata('Delivery window',when(catalog.windows.find(w=>w.id===q.configuration.window_id).start)),metadata('Valid until',when(q.expires_at)),declaration(q.package_snapshot),textBlock(q.package_snapshot.options.find(o=>o.id===q.configuration.option_id).statement),metadata('Instructions to share upon confirmation',q.configuration.instructions||'None'));
 if(o)card.append(metadata('Previous total',money(last(o.revisions).amounts.total_cents)),metadata('Difference',money(q.amounts.total_cents-last(o.revisions).amounts.total_cents)));
 if(reason)card.append(tag('Unavailable: '+reason.replaceAll('_',' ')));
 else card.append(button(o?'Review change':'Review confirmation',()=>confirmAction(o?'Confirm this order change?':'Confirm this catering order?','The displayed meal count, menu, address, delivery window and exact instructions will be shared with the caterer.',o?'tableplan.orders.amend':'tableplan.orders.confirm',{quote_id:q.id,...(o?{order_id:o.id}:{})},el('section',{},summary(q),metadata('Address',q.configuration.address),metadata('Delivery window',when(catalog.windows.find(w=>w.id===q.configuration.window_id).start)),metadata('Instructions to share',q.configuration.instructions||'None'))),true));
 return card;
}
async function showQuote(id){await refresh();section='quotes';await render();}
function confirmAction(title,description,name,args,extra){const dialog=el('dialog',{'aria-label':title});const close=()=>{dialog.close();dialog.remove();};dialog.append(el('h2',{},title),el('p',{},description),extra||null,button('Back',close),action('Confirm',name,args,async r=>{close();section=r.order_id?'detail':'orders';selected=r.order_id;await refresh();}));document.body.append(dialog);dialog.showModal();}
function editor(occasion=null,candidate=null,order=null,packageId=null){
 const existing=candidate?last(candidate.revisions).configuration:order?last(order.revisions).configuration:null;
 const value=existing||{headcount:10,package_id:packageId||catalog.packages[0].id,option_id:'standard',window_id:catalog.windows[0].id,address:'',service_area:catalog.service_area,instructions:''};
 const observed=structuredClone(version),dialog=el('dialog',{'aria-label':'Plan gathering'}),form=el('form'),fields={};
 const field=(key,label,node)=>{fields[key]=node;node.name=key;return el('label',{},label,node);};
 const input=(value,type='text')=>el('input',{value,type,required:true});
 const select=(options,value)=>el('select',{},...options.map(([id,label])=>el('option',{value:id,selected:id===value},label)));
 form.append(el('h2',{},order?'Prepare order change':'Plan gathering'),el('p',{},'Saving is private. It does not place or change an order.'));
 if(!occasion)form.append(field('title','Gathering name',input('')));
 form.append(field('headcount','Number of guests',el('input',{type:'number',min:4,max:40,value:value.headcount,required:true})),field('package_id','Menu',select(catalog.packages.map(p=>[p.id,p.definition.name]),value.package_id)),field('option_id','Preparation',select(catalog.packages.find(p=>p.id===value.package_id).definition.options.map(o=>[o.id,o.statement]),value.option_id)),field('window_id','Delivery window',select(catalog.windows.map(w=>[w.id,when(w.start)]),value.window_id)),field('address','Delivery address',input(value.address)),field('instructions','Instructions for the caterer',el('textarea',{maxlength:10000},value.instructions)));
 fields.package_id.addEventListener('change',()=>{fields.option_id.replaceChildren(...catalog.packages.find(p=>p.id===fields.package_id.value).definition.options.map(o=>el('option',{value:o.id},o.statement)));});
 if(order){fields.address.disabled=true;fields.window_id.disabled=true;}
 const message=el('p',{role:'alert'}),submit=el('button',{type:'submit',class:'primary'},'Save candidate');
 const close=()=>{dialog.close();dialog.remove();};form.append(message,button('Back',close),submit);dialog.append(form);document.body.append(dialog);dialog.showModal();
 let pending=null;
 form.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;const configuration={...value,headcount:Number(fields.headcount.value),package_id:fields.package_id.value,option_id:fields.option_id.value,window_id:fields.window_id.value,address:fields.address.value,instructions:fields.instructions.value};const args={configuration,...(occasion?{occasion_id:occasion.id}:{title:fields.title.value}),...(candidate?{candidate_id:candidate.id}:{})};const key=JSON.stringify(args);if(!pending||pending.key!==key)pending={key,args:{...args,expected_version:observed,request_id:crypto.randomUUID()}};
 try{await call('tableplan.draft.save',pending.args);close();section='occasions';await refresh();}catch(err){message.textContent=err.message;if(!err.code)submit.disabled=false;}});
}
try{const token=new URLSearchParams(location.hash.slice(1)).get('access');if(token){history.replaceState(null,'',location.pathname);({csrf}=await request('/session','POST',{token}));}else({csrf}=await request('/session'));await refresh();}catch(e){error(e);}
