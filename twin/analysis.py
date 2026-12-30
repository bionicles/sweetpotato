"""Fixed-look contrasts and separately identified exploratory diagnostics."""
import csv
import json
from pathlib import Path
import sys

import numpy as np
from scipy.stats import t

from .study import OUT, DESIGN, CELLS, STUDIES, run, write
from .discount import measured_profile
from .model import Assay, Dosage
from .engine import simulate
from .weather import climate


def interval(x):
    mean = x.mean()
    radius = t.ppf(.975, len(x)-1)*x.std(ddof=1)/np.sqrt(len(x))
    return dict(mean=mean, low=mean-radius, high=mean+radius)


def export(rows, path):
    with path.open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def load(out, phase):
    meta = json.loads((out/f'{phase}.json').read_text())
    a = np.load(out/f'{phase}.npy', allow_pickle=False)
    if not (np.isfinite(a).all() and (a >= 0).all() and (a <= 1).all()):
        raise ValueError('corrupt metric')
    return meta, dict(zip(meta['metrics'], np.moveaxis(a, -1, 0), strict=True))


def overlap(out, name):
    meta, data = load(out, 'development')
    factory = next(f for f, offset in STUDIES.values() if offset+1 == meta['split'])
    controls, grid = factory(DESIGN.parents)
    base = next(p for p in controls if p.name == 'elite')
    mix = next(p for p in grid if p.name == name)
    split, n = meta['split'], meta['worlds']
    counts = []
    for j, scenario in enumerate(CELLS):
        swaps = []

        # SP-02 uses different scores, so record the original for the same-pool control.
        profile = measured_profile(mix, scenario)
        original = profile.measured
        baseline = measured_profile(base, scenario)
        def measure(*args):
            nonlocal_scores[:] = [baseline.measured(*args)[1]]
            return original(*args)
        nonlocal_scores = []
        profile.measured = measure

        def paired(*args):
            chosen = mix(*args)
            same = (chosen[:, :, None] == base(args[0], nonlocal_scores[0], *args[2:])[:, None, :]).any(2)
            swaps.append((~same).sum(1))
            return chosen

        replay = simulate(DESIGN, scenario, paired, n, split, crop=Dosage(), assay=Assay(), profile=profile)
        idx = meta['arms'].index(name)
        if not np.array_equal(replay[..., 0], data['value'][idx, j]):
            raise ValueError("overlap replay drift")
        actual = np.array(swaps).T[data['active'][idx, j].astype(bool)]
        counts.append(dict(cell=scenario.name, cohorts=int(actual.size),
                           identical=int((actual == 0).sum()), substitutions=int(actual.sum())))
    return counts


def summarize(out=OUT):
    meta, data = load(out, 'validation')
    lock = json.loads((out/'choice.json').read_text())
    k = meta['design']['parents']
    arms = meta['arms']
    v = data['value'][..., -1]
    a, b = arms.index(lock['chosen']), arms.index('elite')
    delta = v[a]-v[b]
    d = delta.mean(0)
    loo = (d.sum()-d)/(len(d)-1)
    scenarios = meta['scenarios']
    metrics = []
    for i, arm in enumerate(arms):
        for j, cell in enumerate(scenarios):
            for z in range(meta['design']['cycles']):
                series = {key: arr[i, j, :, z] for key, arr in data.items()}
                row = dict(policy=arm, scenario=cell, cycle=z+1)
                row.update({key: x.mean() for key, x in series.items()})
                for key in ('brier', 'frequency'):
                    row[key] = row[key]/row['assayed'] if row['assayed'] else None
                row['active_worlds'] = int(series['active'].sum())
                row['slots'] = row['active_worlds']*k
                row['above'] = int(round(series['exceed'].sum()*k))
                row['q10'], row['q90'] = np.quantile(series['value'], [.1, .9])
                metrics.append(row)
    export(metrics, out/'trajectories.csv')
    export([dict(world=i, **{s: delta[j, i] for j, s in enumerate(scenarios)}, paired=x)
            for i, x in enumerate(d)], out/'paired.csv')
    wx = climate() if meta['split'] == 2 else []
    if wx:
        export(wx, out/'climate.csv')
    q = (data['active']-data['exceed'])[..., -1].mean(2)
    m = v.mean(2)/q
    excess = data['exceed'][a]-data['exceed'][b]
    cells = []
    for j, cell in enumerate(scenarios):
        def decompose(x, y):
            return (x[a, j]-x[b, j])*(y[a, j]+y[b, j])/2
        cells.append(dict(cell=cell, **interval(delta[j]), terminal=excess[j, :, -1].mean(),
                          cumulative=excess[j].mean(), clear_share=decompose(q, m),
                          clear_benefit=decompose(m, q)))
    primary = interval(d)
    result = dict(**meta, **lock, primary=primary, cells=cells, min_active=min(r['active_worlds'] for r in metrics),
                  advance=bool(primary['low'] > .01 and max(c['terminal'] for c in cells) <= .005),
                  quantiles=np.quantile(d, [.05, .5, .95]).tolist(), loo=[loo.min(), loo.max()],
                  interaction=interval(delta[3]-delta[1]-delta[2]+delta[0]),
                  overlap=overlap(out, lock['chosen']))
    write(out/'summary.json', result)
    return result, metrics, wx


if __name__ == '__main__':
    summarize(Path(sys.argv[1]) if len(sys.argv) > 1 else OUT)
