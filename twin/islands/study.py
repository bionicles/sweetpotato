"""SP-10 development and fresh comparisons, run from the repository root."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict, replace
import json
import numpy as np
from ..study import OUT,write
from .design import build, tape, evaluate, targets, splits, controls, METRICS, CONDITIONS, G, K, CALENDARS

ROOT=OUT/'SP10'
TRAIN=8
TEST=32
BIN=50
FIELDS=METRICS[:-1]+['early_value','early_count','last200','worst100']


def trial(args):
    lib, seed, n, i, policies, conditions=args
    inputs=tape(seed,n,i)
    records,curves,paths=[],[],[]
    for cond in conditions:
        target,known=targets(seed,i,cond)
        a=evaluate(lib,inputs,(target,known),policies)
        if not np.isfinite(a).all():
            raise ValueError('non-finite output')
        early=np.zeros(G,bool)
        for t in np.flatnonzero(target[1:]!=target[:-1])+1:
            early[t:t+15]=True
        v=a[:,:,0]
        stats=np.column_stack([a[:,:,:-1].mean(1), v[:,early].mean(1) if early.any()
                              else np.zeros(len(a)), np.full(len(a),early.sum()),v[:,-200:].mean(1),
                              v.reshape(len(a),-1,100).mean(2).min(1)])
        records.append(stats)
        curves.append(a[:,:,:-1].reshape(len(a),G//BIN,BIN,-1).mean(2))
        paths.append((target,known))
    return np.stack(records), np.stack(curves), np.array(paths)


def run(out, name, policies, seed, n, conditions):
    out.mkdir(exist_ok=True,parents=True)
    lib=build()
    jobs=[(lib,seed,n,i,list(policies.values()),conditions) for i in range(n)]
    with ProcessPoolExecutor(max_workers=4) as pool:
        result=list(pool.map(trial,jobs))
    stats,curves,paths=[np.stack(group) for group in zip(*result)]
    def fields(p):
        # Keep the field spelling of the pre-validation development lock.
        return {('spare' if k=='pooled' and name=='development' else k):v
                for k,v in asdict(p).items()}
    write(out/f'{name}.json',dict(seed=seed,worlds=n,conditions=conditions,
          policies={k:fields(v) for k,v in policies.items()},calendars=CALENDARS,
          generations=G,bin=BIN,fields=FIELDS,curves=METRICS[:-1]))
    np.savez_compressed(out/f'{name}.npz',stats=stats,curves=curves,paths=paths)
    return stats


def development(out=ROOT):
    families=[controls(),splits()]
    policies=families[0]|families[1]
    stats=run(out,'development',policies,101,TRAIN,['random','bursts'])
    means=dict(zip(policies,stats[:,:,:,0].mean((0,1)),strict=True))
    single,split=[max(group,key=means.get) for group in families]
    write(out/'choice.json',dict(single=single,split=split,mean=means))
    print(single,means[single],split,means[split],policies[split],flush=True)


def comparisons(lock):
    single=controls()
    best=splits()[lock['split']]
    return single | {
        'two':best,
        'pooled':replace(best,pooled=1),
        'vary-novelty':replace(best,boost=1),
        'constant-transfer':replace(best,pulse=0),
        'fixed-two':type(best)(group=3,transfer=1,novelty=1),
        'no-migration':replace(best,transfer=0,pulse=0),
        'no-novelty':replace(best,novelty=0,boost=0),
        'fixed-size':replace(best,reduction=0,grow=0),
        'regular-two':replace(best,calendar=0),
        'other-side':replace(best,placement=1-best.placement),
        'same-calendar':replace(single[lock['single']],calendar=best.calendar),
        'matched-elite':replace(single['random-0'],calendar=best.calendar),
        'matched-feedback':replace(single['feedback'],calendar=best.calendar),
    }


def validation(out=ROOT):
    lock=json.loads((out/'choice.json').read_text())
    run(out,'validation',comparisons(lock),102,TEST,CONDITIONS)


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('phase',choices=['development','validation'])
    (development if cli.parse_args().phase=='development' else validation)()
