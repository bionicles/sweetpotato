"""Optional source-level replay for the 16 public North Carolina trials (SP-15)."""
import argparse
from collections import Counter
from hashlib import sha256
import json
import math
from pathlib import Path
import time
from urllib.request import urlopen
from twin.browser_engine import execute
from twin.study import write

STATIONS={'80':'Cunningham','12':'Clinton'}
STUDIES=(1410,1411,1428,1429,1447,1448,1464,1465,1478,1479,1498,1499,1521,1522,1543,1544)
TRAITS={'Weight of commercial storage roots per NET plot in kg|CO_331:0000220':'commercial',
        'Total storage root weight per NET plot in kg|CO_331:0000237':'total'}
GRADES={'0000610':'canner','0000611':'jumbo','0000609':'number1','0000612':'reject'}
BASE='https://sweetpotatobase.org/brapi/v2/'
ARCHIVE=Path('evidence/trials/carolina.json')


def read(cache,kind,study=None):
    path=cache/f'api15{kind}{study or ""}'
    endpoint=f'{kind}?studyDbId={study}&pageSize=1000' if study else 'studies?pageSize=2500'
    if not path.exists():
        with urlopen(BASE+endpoint,timeout=50) as response:
            data=response.read()
        json.loads(data)
        path.write_bytes(data)
        time.sleep(.4)
    result=json.loads(path.read_bytes())
    data=result['result']['data']
    page=result['metadata']['pagination']
    assert page['totalPages']==1 and len(data)==page['totalCount'], endpoint
    return data


def extract(cache):
    studies=read(cache,'all')
    plots,lines,names={}, {}, {}
    metadata=[]
    for index,study in enumerate(STUDIES):
        source,=[s for s in studies if s['studyDbId']==str(study)]
        assert source['additionalInfo']['programName']=='NCSU' and '50 foot plots' in source['studyDescription']
        year=2008+index//2
        assert source['seasons']==[str(year)] and 'ADYT' in source['studyName']
        site=STATIONS[source['locationDbId']]
        units=read(cache,'observationunits',study)
        for u in units:
            key=u['observationUnitDbId']
            pos=u['observationUnitPosition']
            assert u['studyDbId']==str(study) and key not in plots and u['locationDbId']==source['locationDbId']
            assert pos['observationLevel']['levelName']=='plot' and pos['entryType'] in ('test','check')
            line,name=u['germplasmDbId'],u['germplasmName']
            assert line and name and names.setdefault(line,name)==name and lines.setdefault(name,line)==line
            plots[key]=dict(study=study,site=site,year=year,plot=key,id=line,role=pos['entryType'])
        assert set(Counter(u['germplasmDbId'] for u in units).values())=={4}
        for r in read(cache,'observations',study):
            label=r['observationVariableName']
            trait=TRAITS.get(label) or GRADES.get(label.split('CO_331:')[-1])
            if not trait:
                continue
            p=plots[r['observationUnitDbId']]
            assert r['studyDbId']==str(study)==str(p['study']) and p['id']==r['germplasmDbId']
            assert names[p['id']]==r['germplasmName'] and trait not in p
            v=float(r['value'])
            assert math.isfinite(v) and v>=0
            p[trait]=v
        metadata.append(dict(study=study,name=source['studyName'],year=year,site=site,planned=len(units)))
    assert len(set((r['site'],r['year']) for r in metadata))==len(STUDIES)
    rows=sorted(plots.values(),key=lambda p:(p['study'],int(p['plot'])))
    flagged=[]
    for p in rows:
        assert ('total' in p)==('commercial' in p)
        assert p.get('total',0)>=p.get('commercial',0)
        if 'total' in p:
            parts=sum(p[k] for k in ('canner','jumbo','number1'))
            assert abs(p['total']-p['reject']-p['commercial'])<=.020001
            gap=round(p['commercial']-parts,3)
            if abs(gap)>.02:
                flagged.append(dict(study=p['study'],plot=p['plot'],gap=gap))
                p['flag']=True
    assert len(set((p['id'],p['role']) for p in rows))==len(names)
    digest=sha256(json.dumps(rows,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    inputs={}
    for trait in TRAITS.values():
        records=[dict(site=p['site'],year=p['year'],id=p['id'],role=p['role'],value=p.get(trait)) for p in rows]
        checked=[{**r,'value':None if p.get('flag') else r['value']} for r,p in zip(records,rows,strict=True)]
        inputs[trait+'_grades']=dict(rows=checked,mode='complete')
        for mode in ('complete','partial','test'):
            inputs[trait+'_'+mode]=dict(rows=records,mode=mode)
    result=execute('transfer',inputs)
    print(len(rows),'plots,',sum('total' not in p for p in rows),'missing,',len(names),'different lines')
    return dict(digest=digest,flagged=flagged,studies=metadata,groups={k:v['cells'] for k,v in result.items()})


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,default=Path('.build/nc-source'))
    args=parser.parse_args()
    args.cache.mkdir(exist_ok=True,parents=True)
    generated=args.cache/'carolina.json'
    write(generated,extract(args.cache))
    if not ARCHIVE.exists() or generated.read_bytes()!=ARCHIVE.read_bytes():
        raise SystemExit(f'Inspect local extraction at {generated} before using it. Archive missing or different.')
    print('Matched all 16 trial references, normalized plot digest and 128 summary cells.')
