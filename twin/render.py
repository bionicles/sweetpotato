"""Build a self-contained reader from the archived study tables."""
import csv
import json
from pathlib import Path
from .study import OUT


def rows(path):
    with path.open() as f:
        return list(csv.DictReader(f))


def render(out=OUT):
    root=out/'SP10'
    data=dict(chart=json.loads((root/'chart.json').read_text()),
              decision=json.loads((root/'decision.json').read_text()),
              delays=rows(root/'delay.csv'),results=rows(root/'summary.csv'), wx=rows(out/'climate.csv'),
              short=rows(out/'SP04/contrasts.csv'), long=rows(out/'SP05/summary.csv'))
    template=Path('view/index.html').read_text()
    for asset in ['page.css','reader.js','weather.js','roots.svg']:
        template=template.replace('/*'+asset+'*/',Path('view',asset).read_text())
    version=Path('VERSION').read_text().strip()
    template=template.replace('@REPO@','https://github.com/bionicles/sweetpotato/blob/v@VERSION@')
    template=template.replace('@VERSION@',version)
    docs=out.parent/'docs'
    docs.mkdir(exist_ok=True)
    serialized=json.dumps(data,separators=(',',':')).replace('<',r'\u003c')
    (docs/'index.html').write_text(template.replace('/*ATLAS*/',serialized))


if __name__=='__main__':
    render()
