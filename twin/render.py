"""Offline report adapter. No live data requests or recomputation of estimands."""
import csv
import json
from pathlib import Path
from .study import OUT, CELLS, DESIGN
from .model import Profile
from .horizon.display import payload


def rows(path):
    with path.open() as f:
        return list(csv.DictReader(f))


def render(out=OUT):
    studies = []
    for root in (out, out/'SP02'):
        info = json.loads((root/'summary.json').read_text())
        info['series'] = rows(root/'trajectories.csv')
        studies.append(info)
    schedules = [[Profile().weights(cell, DESIGN, cycle).tolist()
                  for cycle in (1, DESIGN.cycles)] for cell in CELLS]
    comparison = dict(rows=rows(out/'SP04/contrasts.csv'), schedules=schedules)
    data = json.dumps([studies, rows(out/'climate.csv'), comparison, payload(out, rows)], separators=(',', ':'))
    template = Path('view/index.html').read_text().replace('<!--CLIMATE-->',
        '<script>'+Path('view/weather.js').read_text()+'</script>')
    template = template.replace('<!--TECHNIQUES-->', '<script>'+Path('view/techniques.js').read_text()+'</script>')
    for ext in ['html', 'css', 'js']:
        template = template.replace('/*HORIZON.'+ext+'*/', Path('view/horizon.'+ext).read_text())
    version = Path('VERSION').read_text().strip()
    template = template.replace('@REPO@', 'https://github.com/bionicles/sweetpotato/blob/v@VERSION@')
    template = template.replace('@VERSION@', version)
    docs = out.parent/'docs'
    docs.mkdir(exist_ok=True)
    (docs/'index.html').write_text(template.replace('/*ATLAS*/', data.replace('<', r'\u003c')))


if __name__ == '__main__':
    render()
