"""Descriptive response to announcement lag on the same random-change paths."""
import json
import numpy as np
from ..analysis import export, interval
from .study import ROOT, TEST, comparisons
from .design import build, evaluate, tape, G, CONDITIONS

LAGS=[0,1,2,5,10,20]


def delay(out=ROOT):
    lock=json.loads((out/'choice.json').read_text())
    names=[lock['single'],'two']
    arms=comparisons(lock)
    with np.load(out/'validation.npz') as raw:
        paths=raw['paths'][:,CONDITIONS.index('random'),0]
        stats=raw['stats'][:,:,[list(arms).index(k) for k in names]]
    lib=build()
    rows=[]
    for w,true in enumerate(paths):
        inputs=tape(102,TEST,w)
        for lag in LAGS:
            known=np.pad(true,(lag,0),mode='edge')[:G]
            a=evaluate(lib,inputs,(true,known),[arms[k] for k in names])
            for j,name in enumerate(names):
                value=a[j,:,0].mean()
                if lag in [0,10]:
                    ref=stats[w,CONDITIONS.index('random' if lag==0 else 'delayed'),j,0]
                    np.testing.assert_allclose(value,ref,rtol=0,atol=1e-12)
                rows.append(dict(world=w,policy=name,delay=lag,wrong=(true!=known).mean(),
                                 score=value,change=value-stats[w,1,j,0],stopped=int(a[j,-1,9]==0)))
    export(rows,out/'delay-worlds.csv')
    summary=[]
    for lag in LAGS:
        for name in names:
            sel=[r for r in rows if r['policy']==name and r['delay']==lag]
            d=np.array([r['change'] for r in sel])
            summary.append(dict(policy=name,delay=lag,wrong=np.mean([r['wrong'] for r in sel]),
                       score=np.mean([r['score'] for r in sel]),**interval(d),
                       lower=int((d < -1e-12).sum()),stopped=sum(r['stopped'] for r in sel)))
    export(summary,out/'delay.csv')


if __name__=='__main__':
    delay()
