"""Build a self-contained reader from the archived study tables."""
import csv
import json
from pathlib import Path
from .study import OUT
from .field import pack


def rows(path):
    with path.open() as f:
        return list(csv.DictReader(f))


def field_library():
    modules=('quality','operations','cases','model','records','landscape','nursery','tradeoffs','buyer','workview')
    return '\n'.join(Path('field',f'{name}.js').read_text() for name in modules)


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
    (docs/'research.html').write_text(template.replace('/*ATLAS*/',serialized))

    field=Path('field')
    program=field_library()
    planner=(field/'index.html').read_text().replace('/*LIBRARY*/',program)
    planner=planner.replace('/*APP*/',(field/'ui.js').read_text()).replace('/*STYLE*/',(field/'style.css').read_text())
    planner=planner.replace('@TREE@',f'https://github.com/bionicles/sweetpotato/tree/v{version}')
    dataset=json.dumps(dict(version=version,calendar=rows(out/'SP13/calendar.csv'),screening=rows(out/'SP12/summary.csv'),missed=rows(out/'SP12/missed.csv'),**pack(out)),separators=(',',':')).replace('<',r'\u003c')
    (docs/'index.html').write_text(planner.replace('@VERSION@',version).replace('/*DATA*/',dataset))


if __name__=='__main__':
    render()
