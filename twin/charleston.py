"""SP-14. Charleston line selection and historical component tests, 2018 to 2019."""
from itertools import combinations
from pathlib import Path
from statistics import mean

from .study import OUT,write
from .field import pack
from .analysis import export
from .browser_engine import execute
from .render import rows

ROOT=Path('evidence/trials')
METRICS=('total','market','no1','uninjured')


def lines(year):
    values={}
    for r in rows(ROOT/'charleston-lines.csv'):
        if int(r['year'])==year:
            values[r['line']]={k:float(r[k+('_pct' if k=='uninjured' else '_kg_ha')]) for k in METRICS}
    if len(values)!=9:
        raise ValueError('expected nine lines')
    return values


def selectors(train):
    def rank(k,v):
        other=[r[k] for r in train.values()]
        return sum(x>v for x in other)+(1+other.count(v))/2
    score={k:{name:r[k] for name,r in train.items()} for k in METRICS}
    score['balance']={name:-mean(rank(k,r[k]) for k in ('market','uninjured')) for name,r in train.items()}
    universe=list(combinations(train,3))
    def top(values):
        scores=[sum(values[n] for n in group) for group in universe]
        best=max(scores)
        return [group for group,s in zip(universe,scores,strict=True) if s==best]
    return {k:top(v) for k,v in score.items()}|{'random':universe}


def choices(train,test):
    best=set(sorted(test,key=lambda n:-test[n]['market'])[:3])
    for rule,groups in selectors(train).items():
        for group in groups:
            yield dict(rule=rule,lines=' / '.join(group),probability=1/len(groups),
                       overlap=len(best.intersection(group)),**{k:mean(test[n][k] for n in group) for k in METRICS})


def estimates(train,weather):
    for key in METRICS:
        base=mean(row[key] for row in train.values())
        for name,row in train.items():
            for rule,share in [('mean',0),('line',1),('half',.5),('quarter',.25)]:
                yield dict(line=name,trait=key,rule=rule,predicted=(1-share)*base+share*row[key])
    for r in weather:
        for key in ('total','market'):
            yield dict(line=r['line'],trait=key,rule=r['rule'],predicted=r[key])


def errors(predictions,test):
    for prediction in predictions:
        actual=test[prediction['line']][prediction['trait']]
        bias=prediction['predicted']-actual
        yield dict(**prediction,actual=actual,bias=bias,error=abs(bias))


def summarize(predictions):
    for key,rule in dict.fromkeys((r['trait'],r['rule']) for r in predictions):
        group=[r for r in predictions if r['trait']==key and r['rule']==rule]
        base={r['line']:r['error'] for r in predictions if r['trait']==key and r['rule']=='mean'}
        diff=[base[r['line']]-r['error'] for r in group]
        omitted=[mean(diff[:i]+diff[i+1:]) for i in range(len(diff))]
        yield dict(trait=key,rule=rule,n=len(group),mae=mean(r['error'] for r in group),
                   bias=mean(r['bias'] for r in group),gain=mean(diff),wins_omitting_one=sum(x>1e-8 for x in omitted),
                   min_gain=min(omitted),max_gain=max(omitted))


def study(out=OUT):
    dest=out/'SP14'
    dest.mkdir(parents=True,exist_ok=True)
    train,test=lines(2018),lines(2019)
    seasons=rows(ROOT/'charleston-seasons.csv')
    inputs=dict(data=pack(out),train=[dict(line=n,**v) for n,v in train.items()],seasons=seasons)
    weather=execute('charleston',inputs)
    predicted=list(errors(estimates(train,weather['output']),test))
    summary=list(summarize(predicted))
    raw=list(choices(train,test))
    selected=[]
    for rule in dict.fromkeys(r['rule'] for r in raw):
        group=[r for r in raw if r['rule']==rule]
        selected.append(dict(rule=rule,sets=len(group),**{k:mean(r[k] for r in group) for k in (*METRICS,'overlap')},
                             low=min(r['market'] for r in group),high=max(r['market'] for r in group)))
    periods=rows(ROOT/'charleston-weeks.csv')
    for r in periods:
        base=next(v for v in periods if v['year']==r['year'] and v['weeks']=='0')
        r['extra_market']=int(r['market_kg_ha'])-int(base['market_kg_ha'])
    for name,table in [('predictions',predicted),('errors',summary),('choices',raw),('selection',selected),
                       ('management',periods),('weather',weather['station'])]:
        export(table,dest/(name+'.csv'))
    write(dest/'study.json',dict(lines=rows(ROOT/'charleston-lines.csv'),choices=raw,summary=selected,
         errors=summary,predictions=predicted,weeks=periods,weather=weather['station']))


if __name__=='__main__':
    study()
