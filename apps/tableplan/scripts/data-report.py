"""Build the env-real-data manifest and an account-scoped monthly ledger from delivered seeds."""
import json, hashlib, csv
from collections import Counter, defaultdict
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

app=Path(__file__).resolve().parents[1]
out=app/'evidence/data'
tz=ZoneInfo('America/New_York')
def read(p): return json.loads(p.read_text())
def write(name,x): (out/name).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
manifest=read(app/'fixtures/history/manifest.json')
labels=read(out/'public-labels.json')
kinds=[]
catalogue=read(app/'data/catalogue.json')
for k in catalogue:
    category=k in ('menus','items')
    kinds.append(dict(kind=k,path='data.observations.'+k,public=True,id_field='id',date_field='observed_at',
        catalogue=category,filters=['category','zone'] if category else [],distribution_fields=['zone'],
        time_sensitive=k in ('prices','windows','charges'),identifying_fields=['location','url','contact','identifiers'],
        text_policy='facts-only',text_fields=['name'] if category else []))
private={'occasions':'Customer gatherings','candidates':'Private drafts','quotes':'Account-specific price commitments',
         'orders':'Individual bookings','invoices':'Customer billing','notices':'Account notifications'}
for k,reason in private.items():
    kinds.append(dict(kind=k,path='data.'+k,id_field='id',date_field='issued_at' if k in ('invoices','quotes') else 'created_at',
        public=False,reason=reason+' are unpublished and simulated.',people='invented'))
files={}
counts=defaultdict(Counter)
ledger={}
def record(key,kind,stamp,lab):
    month=datetime.fromisoformat(stamp.replace('Z','+00:00')).astimezone(tz).strftime('%Y-%m')
    assert key not in ledger
    ledger[key]=dict(kind=kind,month=month,**lab)
    counts[kind,month][lab['label']]+=1
for entry in manifest['seeds']:
    path='fixtures/history/'+entry['file']
    assert hashlib.sha256((app/path).read_bytes()).hexdigest()==entry['sha256']
    seed=read(app/path)
    files[path]=seed['virtual_now']
    d=seed['data']
    for kind in kinds:
        name=kind['kind']
        for row in (d['observations'] if kind['public'] else d)[name]:
            rid=row['id']
            lab=labels.setdefault(rid,dict(label='synthetic',reason='Simulated private history'))
            assert (lab['label']=='real')==kind['public']
            record(d['account_id']+'/'+rid,name,row[kind['date_field']],lab)
    for pkg,base in zip(d['packages'],[1,2,3,4,6,3],strict=True):
        basis='menus-'+str(base)
        adapted={**labels[basis], 'label':'mixed','based_on':basis,
                 'fields':['name','unit_price_cents','ingredients','options','declaration_status','contains','may_contain'],
                 'reason':'USD scenario rate and price revisions, simplified selections and simulated preparation rules'}
        assert labels.setdefault(pkg['id'],adapted)==adapted
        for v in pkg['versions']:
            record(d['account_id']+'/'+pkg['id']+'/'+str(v['revision']),'scenario_offers',v['at'],
                   adapted if v['at']>=adapted['collected_at'] else dict(label='filled',based_on=basis,adaptation=pkg['id'],reason='Reconstructed earlier revision of the USD adaptation'))
    for w in d['windows']:
        labels[w['id']]=dict(label='synthetic',reason='Simulated New York delivery window')
        for t in w['terms']:
            record(d['account_id']+'/'+w['id']+'/'+str(t['revision']),'scenario_terms',t['at'],
                   dict(label='synthetic',reason='Simulated New York service, capacity, deadlines, tax and USD fee'))
    for o in d['orders']:
        for key in ('revisions','disclosures','fulfillment'):
            for i,row in enumerate(o[key]):
                record(d['account_id']+'/'+o['id']+'/'+key+'/'+str(i),key,row['at'],dict(label='synthetic',reason='Private simulation'))
        if o.get('cancelled_at'): record(d['account_id']+'/'+o['id']+'/cancel','cancellations',o['cancelled_at'],dict(label='synthetic',reason='Private simulation'))
    for c in d['candidates']:
        for v in c['revisions']:
            record(d['account_id']+'/'+c['id']+'/'+str(v['revision']),'draft_revisions',v['at'],dict(label='synthetic',reason='Private simulation'))
write('labels.json',labels)
write('account-labels.json',ledger)
with (out/'monthly.csv').open('w') as f:
    writer=csv.writer(f,lineterminator='\n')
    writer.writerow(['kind','month','real','mixed','filled','synthetic','real_share'])
    for kind in sorted(set(k for k,m in counts)):
        for i in range(24):
            m=f'{2025+i//12}-{1+i%12:02}'
            c=counts[kind,m]
            writer.writerow([kind,m,*[c[k] for k in ('real','mixed','filled','synthetic')],c['real']/sum(c.values()) if c else 'N/A'])
write('real-data.json',dict(schema='pale.real-data.v1',app='tableplan',timezone=tz.key,product='Spoonfed',seed_files=list(files),
    labels='evidence/data/labels.json',kinds=kinds,clocks=files,product_domains=['getspoonfed.com'],
    selection='Two sites × six categories, one site/category per isolated account. Include all menu entries and unique components per menu. Lunch carries site times and the observed basket charge where available. Account-local IDs can repeat across seeds. See account-labels.json and monthly.csv for all simulated revisions and terms.',
    product_counts=[dict(kind=k,query='Two sites, six categories, Dec 15 at noon. Count distinct entries per menu, excluding duplicate Includes markup.',count=read(out/'product-counts.json')[k],captured='2026-12-13') for k in ('menus','items')]))
