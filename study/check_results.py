"""Independent recorded-outcome, KKT and capacity checks; no analyzer imports."""
import hashlib,itertools,json,math
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def near(a,b):return abs(a-b)<=1e-8*max(1,abs(a),abs(b))
def passes(v):
    total,logic,ram,ff=v
    return all(x>=-1e-6 for x in v) and abs(total-logic-ram)<=max(1,1e-4*max(abs(total),abs(logic)+abs(ram)))
def block(rows):
    checks={k:sum(r[k] for r in rows) for k in ['raw_accounting_pass','clamp_accounting_pass','project_accounting_pass']}
    checks.update(cases=len(rows),negative_output_cases=sum(any(v< -1e-6 for v in r['raw']) for r in rows),mean_absolute_raw_residual=sum(abs(r['raw'][0]-r['raw'][1]-r['raw'][2]) for r in rows)/len(rows),max_absolute_raw_residual=max(abs(r['raw'][0]-r['raw'][1]-r['raw'][2]) for r in rows),mean_projection_l2=sum(math.dist(r['raw'],r['projected']) for r in rows)/len(rows))
    checks['budget_decisions']={}
    for f in [.95,1,1.05]:
        values=[next(v for v in r['reviews'] if v['factor']==f) for r in rows]
        checks['budget_decisions'][str(f)]={k:sum(v[k] for v in values) for k in ['raw_accept','clamp_accept','project_accept']}
        checks['budget_decisions'][str(f)].update(raw_project_differ=sum(v['raw_accept']!=v['project_accept'] for v in values),review={k:sum(v['review']==k for v in values) for k in ['accept','reject','needs_review']})
    return checks

def equal(a,b):
    if isinstance(a,dict):assert set(a)==set(b);[equal(v,b[k]) for k,v in a.items()]
    elif isinstance(a,list):assert len(a)==len(b);[equal(x,y) for x,y in zip(a,b)]
    elif isinstance(a,(float,int)):assert near(a,b),(a,b)
    else:assert a==b,(a,b)

def main():
    for name in ['RUN_FREEZE.json','FIRST_RESULTS.json','ANALYSIS_SEAL.json']:
        for path,digest in json.loads((R/name).read_text()).items():assert hashlib.sha256((R/path).read_bytes()).hexdigest()==digest,(name,path)
    inputs=json.loads((R/'data/cases.json').read_text());raw=[json.loads(s) for s in (R/'results/first-predictions.jsonl').read_text().splitlines()];analysis=json.loads((R/'results/analysis.json').read_text());assert len(raw)==len(inputs)==len(analysis['rows'])==2160
    for case,prediction,row in zip(inputs,raw,analysis['rows']):
        for key,value in case.items():assert row[key]==prediction[key]==value
        assert prediction['raw']==row['raw'] and len(row['raw'])==4 and all(math.isfinite(x) for x in row['raw'])
        t,l,r,f=row['raw'];pt,pl,pr,pf=row['projected'];assert min(pt,pl,pr,pf)>=-1e-9 and near(pt,pl+pr)
        # KKT conditions are sufficient for this strictly convex quadratic.
        gl=2*((pl+pr-t)+(pl-l));gr=2*((pl+pr-t)+(pr-r))
        assert abs(gl)<1e-7 if pl>1e-9 else gl>=-1e-7
        assert abs(gr)<1e-7 if pr>1e-9 else gr>=-1e-7
        assert near(pf,max(0,f))
        assert row['clamped']==[max(0,x) for x in row['raw']]
        assert row['raw_accounting_pass']==passes(row['raw'])
        assert row['clamp_accounting_pass']==passes(row['clamped'])
        assert row['project_accounting_pass']==passes(row['projected'])
        assert near(row['raw_residual'],t-l-r)
        assert near(row['projection_l2'],math.dist(row['raw'],row['projected']))
        assert near(row['clamp_l2'],math.dist(row['raw'],row['clamped']))
        assert [v['factor'] for v in row['reviews']]==[.95,1,1.05]
        for v in row['reviews']:
            capacity=[max(1,abs(x))*v['factor'] for x in row['raw']];assert capacity==v['budget']
            a=all(x<=c for x,c in zip(row['raw'],capacity));c=all(x<=b for x,b in zip(row['clamped'],capacity));p=all(x<=b for x,b in zip(row['projected'],capacity))
            assert [a,c,p,False]==[v[k] for k in ['raw_accept','clamp_accept','project_accept','reject_all_accept']]
            expected='accept' if a and p and passes(row['raw']) else 'reject' if not a and not p else 'needs_review';assert expected==v['review']
    equal(block(analysis['rows']),analysis['all'])
    for m,b in analysis['by_model'].items():equal(block([r for r in analysis['rows'] if r['model']==m]),b)
    out={'passed':True,'actual_prediction_records':2160,'projection_KKT_checks':2160,'hypothetical_capacity_reviews':6480,'aggregate_blocks':5,'independent_of_analyzer':True,'no_physical_ground_truth':True};(R/'results/verification.json').write_text(json.dumps(out,indent=2)+'\n');print(out)
if __name__=='__main__':main()
