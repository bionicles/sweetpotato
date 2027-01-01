"""Independent arithmetic check on SP-15 using observation names and exact fractions.

Run checks.source_carolina first. This audit deliberately uses neither the plot parser
nor the JS scoring code. A complete mean needs four distinct observed plots here.
"""
from collections import defaultdict
from csv import DictReader
from fractions import Fraction
from json import loads
from pathlib import Path
from statistics import mean

SOURCE=Path('.build/nc-source')
OUT=Path('reports/SP15')


def audit():
    raw=defaultdict(dict)
    for path in SOURCE.glob('api15observations*'):
        for r in loads(path.read_text())['result']['data']:
            code=r['observationVariableName'].split('|')[-1]
            if code!='CO_331:0000220':
                continue
            site={'CUN':'Cunningham','HCR':'Clinton'}[r['observationUnitName'].split('_')[0][-3:]]
            key=site,int(r['season']['year']),r['germplasmName']
            raw[key][r['observationUnitName']]=Fraction(r['value'])
    assert sum(map(len,raw.values()))==456
    groups=defaultdict(dict)
    for (site,y,line),plots in raw.items():
        if len(plots)==4:
            groups[site,y][line]=mean(plots.values())
    def complete(table):
        with (OUT/(table+'.csv')).open() as f:
            return [r for r in DictReader(f) if (r['mode'],r['trait'])==('complete','commercial')]
    def check(value,entry):
        assert abs(value-Fraction(entry))<Fraction(1,10**9),(value,entry)
    def forecasts(r):
        s,y=r['site'],int(r['year'])
        new,old=groups[s,y],groups[s,y-1]
        matched=sorted(set(old)&set(new))
        assert len(matched)==int(r['n'])
        center=mean(old.values())
        rolling=mean(mean(groups[s,i].values()) for i in range(max(y-3,2008),y))
        for line in matched:
            local=old[line]
            across=mean(lines[line] for (_,t),lines in groups.items() if t==y-1 and line in lines)
            yield new[line],dict(site=center,line=local,recent=rolling,both=across,blend=(center+local)/2)
    errors=complete('errors')
    assert len(errors)==84
    for row in errors:
        delta=[pred[row['used']]-actual for actual,pred in forecasts(row)]
        check(mean(map(abs,delta)),row['miss'])
        check(mean(delta),row['bias'])
    choices=complete('selection')
    assert len(choices)==13
    for row in choices:
        values=list(forecasts(row))
        check(mean(a for a,_ in values),row['random'])
        check(max(a for a,_ in values),row['highest'])
        for k in ('line','both'):
            high=max(p[k] for _,p in values)
            check(mean(a for a,p in values if p[k]==high),row[k])
    print('Matched 84 commercial error rows and all 13 shortlist comparisons for complete lines.')


if __name__=='__main__':
    audit()
