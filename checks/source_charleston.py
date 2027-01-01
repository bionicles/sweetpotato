"""Optional independent comparison with the publisher PDF. See evidence/trials/README.md."""
import argparse
import csv
import re
import subprocess
from pathlib import Path


def extract(text):
    pattern=r'(\d+(?:\.\d+)?)\s*([a-f-]*)'
    return re.findall(pattern,text.replace(',',''))


def verify(pdf):
    raw=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True).splitlines()
    patterns={'lines':r'^ *(‘(?:Beauregard|Covington|Monaco)’|USDA-1[67]-\d{3}) +[0-9]',
              'weeks':r'^ *(Weedy all-season|Weed-free [234] weeks) +[0-9]'}
    count=0
    for name,pattern in patterns.items():
        with Path(f'evidence/trials/charleston-{name}.csv').open() as f:
            items=list(csv.DictReader(f))
        # The PDF contains three tables in this line order. Use the yield and injury tables.
        found=[line.strip() for line in raw if re.search(pattern,line)]
        assert len(found)==(27 if name=='lines' else 6)
        for i,row in enumerate(items):
            pos=i//2+(9 if name=='lines' else 1)
            label=re.search(pattern,found[pos]).group(1)
            year=int(row['year'])-2018
            assert year in [0,1]
            if name=='lines':
                assert label.strip('‘’')==row['line']
            else:
                assert ('0' if label.startswith('Weedy') else label.split()[1])==row['weeks']
            values=extract(found[pos][len(label):])
            for idx,key in enumerate(['total','market','no1']):
                assert values[2*idx+year]==(row[key+'_kg_ha'],row[key+'_group']),(values,row)
                count+=1
            if name=='lines':
                injury=found[pos+9]
                assert injury.startswith(label)
                assert extract(injury[len(label):])[year]==(row['uninjured_pct'],row['uninjured_group'])
                count+=1
    assert count==96
    print(f'{count} values and their letter groups match the published PDF.')


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('pdf',type=Path)
    verify(cli.parse_args().pdf)
