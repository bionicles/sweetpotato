"""SP-15. Re-evaluate all forecasting methods from the archived site-year summaries."""
import json
from pathlib import Path
from .analysis import export
from .browser_engine import execute
from .study import OUT


def study(out=OUT):
    dest=out/'SP15'
    dest.mkdir(exist_ok=True,parents=True)
    archive=json.loads(Path('evidence/trials/carolina.json').read_text())
    results=execute('transfer',{name:dict(cells=cells) for name,cells in archive['groups'].items()})
    summaries,errors,picks,coverage=[],[],[],[]
    for name,group in results.items():
        trait,mode=name.split('_')
        tags=dict(trait=trait,mode=mode)
        summaries.extend({**tags,**r} for r in group['stats'])
        for r in group['cells']:
            coverage.append({**tags,**{k:v for k,v in r.items() if k not in ('scores','selection')},
                             'unscored_prior':r['prior']-r['n']})
        for r in group['scored']:
            key=dict(**tags,site=r['site'],year=r['year'],n=r['n'])
            if r['selection']:
                picks.append({**key,**r['selection']})
            for k,values in r['scores'].items():
                errors.append(dict(**key,method=k,used=r['winner'] if k=='adaptive' else k,**values))
    for name,table in [('coverage',coverage),('errors',errors),('summary',summaries),('selection',picks)]:
        export(table,dest/(name+'.csv'))


if __name__=='__main__':
    study()
