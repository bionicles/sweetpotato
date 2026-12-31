"""World-level paired estimates. Branches, dates and generations are repeated measures."""
import json
import numpy as np
from ..study import OUT, write
from ..analysis import export, interval
from ..policy import front
from ..model import stream
from .world import make, CROP, NOISE, D
from .study import TEST, ROOT


def front_share():
    w = make(72, TEST)
    truth = CROP.latent(w.founders, w.state)
    measured = truth+NOISE*stream(72, 23).normal(size=truth.shape)
    eligible = measured[:, :, -1] <= D.cutoff
    return [dict(traits=k, share=(front(measured[..., :k], eligible).sum(1)/eligible.sum(1)).mean())
            for k in [2, 3, 6, 12]]


def window(x, dates, width=15):
    """Last two axes must be world and time. Use one-based change dates."""
    return x[..., np.arange(len(dates))[:, None, None], dates[:, :, None]-1+np.arange(width)]


def contrasts(out, name, differences):
    rows = []
    for label, d in differences.items():
        ci = interval(d, .975)
        rows.append(dict(contrast=label, **interval(d), low975=ci['low'], high975=ci['high'],
                         positive=int((d>0).sum()), median=np.median(d)))
    export(rows, out/f'{name}.csv')
    export([dict(world=i, **{k: d[i] for k, d in differences.items()})
            for i in range(len(d))], out/f'{name}-paired.csv')
    return rows


def read(out, name):
    meta = json.loads((out/'design.json').read_text())
    with np.load(out/f'{name}.npz', allow_pickle=False) as archive:
        a = archive['runs']
        dates = archive['dates'] if 'dates' in archive else None
    if not np.isfinite(a).all():
        raise ValueError('non-finite history')
    return meta, dict(zip(meta['metrics'], np.moveaxis(a, -1, 0), strict=True)), dates


def population(out, name):
    meta, data, dates = read(out, name)
    v = data['value']
    post = window(v, dates).mean(axis=(-2, -1))
    avg = v.mean(-1)
    rows, paths = [], []
    for i, arm in enumerate(meta['arms']):
        for j, setting in enumerate(meta['settings']):
            keys = dict(policy=arm, setting=setting)
            rows.append(dict(**keys, mean=avg[i,j].mean(), early=post[i,j].mean(),
                        final=v[i,j,:,-1].mean(), late=v[i,j,:,-50:].mean(),
                        diversity=data['diversity'][i,j,:,-1].mean(),
                        variable=data['variable'][i,j,:,-1].mean(),
                        exceed=data['exceed'][i,j].mean(), random=data['random'][i,j].mean(),
                        survivors=int(data['active'][i,j,:,-1].sum())))
            for t, values in enumerate(zip(*(a[i,j].mean(0) for a in data.values())), 1):
                paths.append(dict(**keys, generation=t, **dict(zip(data, values))))
    export(rows, out/'summary.csv')
    export(paths, out/'generations.csv')
    diff = {}
    arms = meta['arms']
    if name == 'validation':
        lock = json.loads((out/'choice.json').read_text())
        a = arms.index(lock['adaptive'])
        for j, setting in enumerate(meta['settings']):
            for i, arm in enumerate(arms):
                if i == a:
                    continue
                for label, value in [('mean', avg), ('early', post)]:
                    diff[f'{setting}/{label}/feedback-minus-{arm}'] = value[a,j]-value[i,j]
        export(front_share(), out/'front.csv')
    elif 'triggered' in meta['settings']:
        k = meta['settings'].index('triggered')
        for i, arm in enumerate(arms):
            for j, setting in enumerate(meta['settings']):
                if j != k:
                    for label, value in [('mean', avg), ('early', post)]:
                        diff[f'{arm}/{label}/triggered-minus-{setting}'] = value[i,k]-value[i,j]
    else:
        for j, setting in enumerate(meta['settings'][1:], 1):
            for label, value in [('mean', avg), ('early', post)]:
                diff[f'{label}/{setting}-minus-regular'] = value[0,j]-value[0,0]
    return rows, contrasts(out, 'differences', diff)


def assortment(out):
    meta, data, _ = read(out, 'branches')
    v = data['value'].mean(axis=3)  # mode × target × offer × world × response
    diffs, paths = {}, []
    for m, mode in enumerate(meta['modes']):
        for t, target in enumerate(meta['schedules']):
            for o, offer in enumerate(meta['offers']):
                for z in range(meta['length']):
                    paths.append(dict(mode=mode, target=target, offer=offer, generation=z+1,
                        **{k: x[m,t,o,:,:,z].mean() for k,x in data.items()}))
        for period, s in [('later', slice(1, None)), ('immediate', slice(0, 1))]:
            score = v[m, ..., s].mean(-1)
            for o, ref in enumerate(meta['offers'][1:], 1):
                difference = score[:,0]-score[:,o]
                prefix = f'{mode}/{period}/wide-minus-{ref}'
                for t, target in enumerate(meta['schedules']):
                    diffs[f'{prefix}/{target}'] = difference[t]
                diffs[f'{prefix}/interaction'] = difference[1]-difference[0]
    export(paths, out/'generations.csv')
    return contrasts(out, 'differences', diffs)


def carry_summary(out):
    meta, d, _ = read(out, 'carry')
    with np.load(out/'carry.npz', allow_pickle=False) as a:
        past = a['past'][..., 0].mean(-1)
    future = d['value'][..., 1:].mean(-1)
    reference = meta['arms'].index('random-0')
    rows, differences = [], {}
    for i, name in enumerate(meta['arms']):
        gap = future[i]-future[reference]
        rows.append(dict(policy=name, past=past[i].mean(), diversity=d['diversity'][i,0,:,0].mean(),
                         variable=d['variable'][i,0,:,0].mean(),
                         immediate=d['value'][i,1,:,0].mean(), candidates=d['candidate_value'][i,1,:,0].mean(),
                         stable=future[i,0].mean(), shift=future[i,1].mean(),
                         survivors=int(d['active'][i,1,:,-1].sum())))
        for j, label in enumerate(meta['schedules']):
            differences[name+'/'+label] = gap[j]
        differences[name+'/interaction'] = gap[1]-gap[0]
    export(rows, out/'summary.csv')
    contrasts(out, 'differences', differences)


def analyze(root=OUT):
    population(root/'SP05', 'validation')
    assortment(root/'SP06')
    population(root/'SP07', 'timing')
    carry_summary(root/'SP08')
    population(root/'SP09', 'timing')


if __name__ == '__main__':
    analyze()
