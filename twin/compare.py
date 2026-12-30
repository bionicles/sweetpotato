"""Fixed twelve-arm exploration with independent stream 6. No winner selection."""
from .analysis import export, interval, load, trajectories
from .selection import techniques
from .study import DESIGN, OUT, SPLITS, evaluate_arms


def compare(out=OUT/'SP04'):
    out.mkdir(parents=True, exist_ok=True)
    evaluate_arms('validation', out, 4, 6, SPLITS['validation'][1], techniques(DESIGN.parents))
    meta, data = load(out, 'validation')
    export_comparison(out, meta, data)


def export_comparison(out, meta, data):
    trajectories(out, meta, data)
    reference = meta['arms'].index('elite')
    rows = []
    for i, name in enumerate(meta['arms']):
        for j, cell in enumerate(meta['scenarios']+['average']):
            cells = slice(None) if cell == 'average' else slice(j, j+1)
            for cycle in [1, 12, 13, 24]:
                v = data['value'][:, cells, :, cycle-1].mean(axis=1)
                rows.append(dict(policy=name, scenario=cell, cycle=cycle, value=v[i].mean(),
                                 **interval(v[i]-v[reference]),
                                 diversity=data['diversity'][i, cells, :, cycle-1].mean(),
                                 exceed=data['exceed'][i, cells, :, cycle-1].mean()))
    export(rows, out/'contrasts.csv')


if __name__ == '__main__':
    compare()
