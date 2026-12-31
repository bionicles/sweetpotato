"""Package only aggregated numerical series for the offline view."""
import json


def payload(out, rows):
    root = out/'SP05'
    paths = {}
    for r in rows(root/'generations.csv'):
        curves = paths.setdefault(r['setting'], {}).setdefault(r['policy'], {})
        for key in ('value', 'diversity', 'random', 'exceed'):
            curves.setdefault(key, []).append(round(float(r[key]), 6))
    return dict(lock=json.loads((root/'choice.json').read_text()), paths=paths,
                summaries=rows(root/'summary.csv'), effects=rows(root/'differences.csv'),
                fronts=rows(root/'front.csv'), forks=rows(out/'SP06/generations.csv'),
                forkEffects=rows(out/'SP06/differences.csv'), carry=rows(out/'SP08/summary.csv'),
                times=rows(out/'SP09/summary.csv'), timeEffects=rows(out/'SP09/differences.csv'))
