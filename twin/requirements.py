"""SP-12. Choose using two sites, then inspect the site that was left out."""
from statistics import mean
from itertools import product
from .field import read_data
from .analysis import export
from .study import OUT

SITES=('Karama','Masoro','Rubona')
RULES=('yield','average','both')
COUNTS=('meets','below','failed','unknown','absent','empty')


def screen(cells,train,floor,rule):
    if rule=='yield':
        return 'kept'
    dm=[float(cells[i+3]) for i in train if cells[i+3]!='NA' and float(cells[i+3])>0]
    if len(dm)<2:
        return 'missing'
    return 'kept' if (mean(dm) if rule=='average' else min(dm))>=floor else 'low'


def choose(rows,held,floor,rule,omit):
    choices=[]
    for name,*cells in rows:
        train=[i for i in range(3) if i!=held]
        weight=[float(cells[i]) for i in train if not omit or float(cells[i])>0]
        if not weight or screen(cells,train,floor,rule)!='kept':
            continue
        choices.append((name,mean(weight)))
    ranked=sorted(choices,key=lambda r:-r[1])[:3]
    return ranked+[('',None)]*(3-len(ranked))


def inspect(name,record,held,floor,omit):
    if not name:
        return 'empty',None,None
    weight=float(record[held])
    dm=record[held+3]
    dm=None if dm=='NA' or float(dm)<=0 else float(dm)
    if not weight:
        return ('absent',None,dm) if omit else ('failed',0.,dm)
    return ('unknown' if dm is None else 'meets' if dm>=floor else 'below'),weight,dm


def study(out=OUT):
    dest=out/'SP12'
    dest.mkdir(parents=True,exist_ok=True)
    raw=read_data('rwanda')
    lookup={name:values for name,*values in raw}
    if len(lookup)!=56:
        raise ValueError('expected 56 families')
    summary,places=[],[]
    for held,floor,rule,omit in product(range(3),(25,30,35),RULES,(False,True)):
        meta=dict(site=SITES[held],minimum=floor,rule=rule,zeros='exclude' if omit else 'keep')
        chosen=choose(raw,held,floor,rule,omit)
        counts=dict.fromkeys(COUNTS,0)
        bulk=passed=possible=0.
        for place,(name,predicted) in enumerate(chosen,1):
            status,weight,dm=inspect(name,lookup.get(name),held,floor,omit)
            counts[status]+=1
            bulk+=weight or 0.
            if status=='meets':
                passed+=weight
            if status in ('meets','unknown'):
                possible+=weight
            places.append(dict(**meta,place=place,family=name,predicted=predicted,
                               status=status,weight=weight,dry_pct=dm))
        summary.append(dict(**meta,**counts,observed=bulk/3,lower=passed/3,
                            upper=None if counts['absent'] else possible/3))
    missed=[]
    for held,floor,rule in product(range(3),(25,30,35),RULES):
        train=[i for i in range(3) if i!=held]
        counts=dict.fromkeys(('kept','missing','low'),0)
        for name,*cells in raw:
            status,_,_=inspect(name,cells,held,floor,False)
            if status=='meets':
                counts[screen(cells,train,floor,rule)]+=1
        missed.append(dict(site=SITES[held],minimum=floor,rule=rule,qualified=sum(counts.values()),**counts))
    export(missed,dest/'missed.csv')
    export(summary,dest/'summary.csv')
    export(places,dest/'choices.csv')


if __name__=='__main__':
    study()
