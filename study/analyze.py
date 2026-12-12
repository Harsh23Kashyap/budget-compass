"""Fixed-grid accounting and hypothetical capacity sensitivity; no synthesis labels."""
import json,math,statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def project(v):
    t,l,r,f=v
    residual=(t-l-r)/3
    interior=[t-residual,l+residual,r+residual]
    candidates=[]
    if min(interior)>=0:candidates.append(interior)
    a=max(0,(t+l)/2);candidates.append([a,a,0])
    b=max(0,(t+r)/2);candidates.append([b,0,b])
    candidates.append([0,0,0])
    best=min(candidates,key=lambda x:sum((a-b)**2 for a,b in zip(x,v)))
    return best+[max(0,f)]

def accounting(v):
    return min(v)>=-1e-6 and abs(v[0]-v[1]-v[2])<=max(1,1e-4*max(abs(v[0]),abs(v[1])+abs(v[2])))

def analyze(row):
    raw=row['raw'];clamp=[max(0,x) for x in raw];projected=project(raw);reviews=[]
    for factor in [.95,1,1.05]:
        budget=[max(1,abs(x))*factor for x in raw]
        decisions=[all(x<=b for x,b in zip(v,budget)) for v in [raw,clamp,projected]]
        a,c,p=decisions
        review='accept' if a and p and accounting(raw) else 'reject' if not a and not p else 'needs_review'
        reviews.append({'factor':factor,'budget':budget,'raw_accept':a,'clamp_accept':c,'project_accept':p,'reject_all_accept':False,'review':review})
    return {**row,'clamped':clamp,'projected':projected,'raw_accounting_pass':accounting(raw),'clamp_accounting_pass':accounting(clamp),'project_accounting_pass':accounting(projected),'raw_residual':raw[0]-raw[1]-raw[2],'projection_l2':math.dist(raw,projected),'clamp_l2':math.dist(raw,clamp),'reviews':reviews}

def summarize(rows):
    return {'cases':len(rows),'raw_accounting_pass':sum(r['raw_accounting_pass'] for r in rows),'clamp_accounting_pass':sum(r['clamp_accounting_pass'] for r in rows),'project_accounting_pass':sum(r['project_accounting_pass'] for r in rows),'negative_output_cases':sum(min(r['raw'])< -1e-6 for r in rows),'mean_absolute_raw_residual':statistics.mean(abs(r['raw_residual']) for r in rows),'max_absolute_raw_residual':max(abs(r['raw_residual']) for r in rows),'mean_projection_l2':statistics.mean(r['projection_l2'] for r in rows),'budget_decisions':{str(f):{'raw_accept':sum(v['raw_accept'] for r in rows for v in r['reviews'] if v['factor']==f),'clamp_accept':sum(v['clamp_accept'] for r in rows for v in r['reviews'] if v['factor']==f),'project_accept':sum(v['project_accept'] for r in rows for v in r['reviews'] if v['factor']==f),'raw_project_differ':sum(v['raw_accept']!=v['project_accept'] for r in rows for v in r['reviews'] if v['factor']==f),'review':{k:sum(v['review']==k for r in rows for v in r['reviews'] if v['factor']==f) for k in ['accept','reject','needs_review']}} for f in [.95,1,1.05]}}

def main():
    output=ROOT/'results/analysis.json'
    assert not output.exists(),'Refuse first-analysis overwrite'
    records=[json.loads(line) for line in (ROOT/'results/first-predictions.jsonl').read_text().splitlines()]
    assert len(records)==2160 and len({r['id'] for r in records})==2160
    rows=[analyze(r) for r in records]
    result={'scope':'Authored feature-grid diagnostic of four released FPGA surrogate components. No synthesis labels or physical feasibility/accuracy result.','all':summarize(rows),'by_model':{m:summarize([r for r in rows if r['model']==m]) for m in sorted({r['model'] for r in rows})},'rows':rows}
    output.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
    print(json.dumps({k:v for k,v in result.items() if k!='rows'},indent=2))
if __name__=='__main__':main()
