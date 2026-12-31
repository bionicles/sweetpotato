"""Paired SP-10 estimates. Each independent world contributes just once."""
import json
import numpy as np
from ..analysis import export, interval, write
from .study import ROOT, FIELDS, CONDITIONS, G, TEST


def analyze(out=ROOT):
    meta=json.loads((out/'validation.json').read_text())
    lock=json.loads((out/'choice.json').read_text())
    names=list(meta['policies'])
    one,two=[names.index(k) for k in [lock['single'],'two']]
    with np.load(out/'validation.npz') as raw:
        stats,paths=raw['stats'],raw['paths']
        curves=raw['curves'].mean(0)
    if stats.shape!=(TEST,len(CONDITIONS),len(names),len(FIELDS)) or not np.isfinite(stats).all():
        raise ValueError('unexpected data')
    # The two locked rules have complete nomination histories.
    if not (stats[:,:,[one,two],FIELDS.index('active')]==1).all():
        raise ValueError('retirement requires explicit nominee denominators')
    def pooled(a):
        return np.concatenate([a[:,1:].mean(1,keepdims=True),a],axis=1)
    data=pooled(stats)
    differences=data[:,:,two]-data[:,:,one]
    primary=interval(differences[:,0,0])
    increase=differences[:,2:,2].mean(0).max()
    decisions=dict(primary=primary, single=lock['single'], split=lock['split'],
                worst_miss_increase=increase, advance=bool(primary['low']>.005 and increase<=.005))
    modes=['changing',*CONDITIONS]
    rows=[]
    for j,mode in enumerate(modes):
        for k,name in enumerate(names):
            pair=data[:,j,two,0]-data[:,j,k,0]
            row=dict(mode=mode,policy=name,**dict(zip(FIELDS,data[:,j,k].mean(0),strict=True)),
                     **interval(pair),wins=int((pair>0).sum()))
            # Scores include zeros for retired runs. Miss rates use actual nominees.
            row['misses']/=row['active']
            row['stopped']=int(np.sum((stats[:,1:,k,9] if j==0 else stats[:,j-1,k,9])<1))
            if mode=='stable':row['early_value']=None
            rows.append(row)
    export(rows,out/'summary.csv')
    export([dict(world=w, mode=mode, single=data[w,j,one,0], two=data[w,j,two,0],
                 difference=differences[w,j,0], miss_difference=differences[w,j,2])
            for w in range(TEST) for j,mode in enumerate(modes)],out/'pairs.csv')
    export([dict(mode=mode, changes=int(np.count_nonzero(np.diff(paths[:,j,0]))),
                 disagree=float((paths[:,j,0]!=paths[:,j,1]).mean()))
            for j,mode in enumerate(CONDITIONS)],out/'changes.csv')
    checks={f'two minus single {FIELDS[i]}':differences[:,0,i] for i in [1,2,3,10,12,13]}
    for k in [one,two]:
        checks[names[k]+' delayed minus random']=stats[:,3,k,0]-stats[:,1,k,0]
    export([dict(comparison=k,**interval(d),higher=int((d>0).sum()),lower=int((d<0).sum()))
            for k,d in checks.items()],out/'diagnostics.csv')
    write(out/'decision.json',decisions)
    series=pooled(curves[None])[0]
    series[...,2]/=series[...,9]
    write(out/'chart.json',dict(names=names,fields=meta['curves'],modes=modes,
          series=series.round(7).tolist(),bin=meta['bin']))
    print(decisions)


if __name__=='__main__':
    analyze()
