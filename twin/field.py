"""SP-11 published benchmarks and inputs for the offline trial planner."""
import csv
import json
from pathlib import Path
from statistics import mean
import numpy as np
from .model import Design, Dosage
from .analysis import export
from .study import OUT, write
from .weather import growing_seasons


def read_data(name):
    with Path(f'evidence/trials/{name}.csv').open() as f:
        return list(csv.reader(f))[1:]


def benchmark(out=OUT):
    dest=out/'SP11'
    dest.mkdir(exist_ok=True, parents=True)
    predictions=[]

    def score(task, unit, actual, estimate, baseline):
        predictions.append(dict(task=task,unit=unit,actual=actual,predicted=estimate,
                                simple=baseline,error=abs(actual-estimate),simple_error=abs(actual-baseline)))

    nc=read_data('north-carolina')
    lbs=[float(r[1])*100 for r in nc]
    for i in range(3,len(lbs)):
        score('NC lb/acre',nc[i][0],lbs[i],mean(lbs[:i]),lbs[i-1])
    moz=read_data('umbeluzi')
    wet,dry=([float(r[i]) for r in moz] for i in [2,3])
    for i,r in enumerate(moz):
        score('Drought t/ha',r[0],dry[i],wet[i]*(sum(dry)-dry[i])/(sum(wet)-wet[i]),
              (sum(dry)-dry[i])/(len(dry)-1))
    raw=read_data('rwanda')
    for label,start,omit in [('Yield t/ha',1,False),('Positive yield t/ha',1,True),('Dry matter %',4,True)]:
        groups=[[float(x) if x!='NA' and (not omit or float(x)>0) else None
                 for x in r[start:start+3]] for r in raw]
        for i,site in enumerate(['Karama','Masoro','Rubona']):
            other=[[v for j,v in enumerate(g) if j!=i and v is not None] for g in groups]
            base=mean(x for g in other for x in g)
            for r,g,ref in zip(raw,groups,other,strict=True):
                if g[i] is not None and ref:
                    score(label+' · '+site,r[0],g[i],mean(ref),base)
    results=[]
    for task in dict.fromkeys(p['task'] for p in predictions):
        sample=[p for p in predictions if p['task']==task]
        results.append(dict(task=task,n=len(sample),**{k:mean(r[k] for r in sample)
                           for k in ['error','simple_error']}))
    def top(values):
        return set(sorted(range(len(values)),key=values.__getitem__,reverse=True)[:8])
    summary=dict(results=results, retained=len(top(wet)&top(dry)), droughtRatio=sum(dry)/sum(wet),
                 baseYield=mean(lbs),price=mean(float(r[2]) for r in nc)/100,
                 dm=mean(float(x) for r in raw for x in r[4:] if x!='NA' and float(x)>0))
    export(predictions,dest/'external.csv')
    write(dest/'summary.json',summary)
    return summary


def pack(out=OUT):
    # Use the existing six-copy simulator only to create an explicitly synthetic panel.
    model=Dosage()
    g,state=model.start(Design(),1,111)
    traits=model.latent(g,state)[0,:9,:3].clip(-2,2)
    panel=[dict(id='Check' if not i else f'SP{i:02d}',markers=genes.tolist(),
                factors=traits[i].round(5).tolist()) for i,genes in enumerate(g[0,:9])]
    # Same weather parser and flags as the published monthly report.
    records=growing_seasons()
    if any(None in r[k] for r in records for k in ('PRCP','TMAX')):
        raise ValueError('Daily data must be complete')
    weather=[[[a,b] for r in records if r['year']==year for a,b in zip(r['PRCP'],r['TMAX'],strict=True)]
             for year in range(1991,2026)]
    responses=[[float(x) for x in r[1:]] for r in read_data('seedlings')]
    paired=[dict(line=r[0],wet=float(r[2]),dry=float(r[3])) for r in read_data('umbeluzi')]
    return dict(panel=panel,weather=weather,paired=paired,responses=responses,bench=json.loads((out/'SP11/summary.json').read_text()),
                **json.loads(Path('field/manifest.json').read_text()))


if __name__=='__main__':
    print(benchmark())
