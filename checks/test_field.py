"""Recheck the field evidence, calendar, optimization and input boundaries."""
from pathlib import Path
import json
import subprocess
import unittest
from tempfile import TemporaryDirectory
from statistics import mean
import numpy as np
from twin.field import benchmark,pack,read_data
from twin.weather import climate
from twin.model import Dosage, Design


class Field(unittest.TestCase):
    def test_benchmarks(self):
        with TemporaryDirectory() as d:
            ans=benchmark(Path(d))
            self.assertEqual(ans,json.loads(Path('reports/SP11/summary.json').read_text()))
            self.assertEqual(len(read_data('rwanda')),56)
            self.assertEqual(len(read_data('umbeluzi')),47)
            self.assertEqual(len(read_data('seedlings')),56)
            self.assertEqual(ans['retained'],4)
            rows=ans['results']
            self.assertTrue(all(r['error']<r['simple_error'] for r in rows[2:5]))
            self.assertTrue(all(r['error']>r['simple_error'] for r in rows[5:8]))
            self.assertAlmostEqual(ans['baseYield'],163000/9)
            values=read_data('umbeluzi')
            ratio=sum(float(r[3]) for r in values)/sum(float(r[2]) for r in values)
            self.assertAlmostEqual(ans['droughtRatio'],ratio)

    def test_daily(self):
        weather=pack()['weather']
        self.assertEqual(np.shape(weather),(35,153,2))
        for r in climate():
            from datetime import date
            i=(date(r['year'],r['month'],1)-date(r['year'],5,1)).days
            rain,high=zip(*weather[r['year']-1991][i:i+r['PRCP_days']])
            self.assertAlmostEqual(sum(rain),r['PRCP'],places=3)
            self.assertEqual(round(mean(high),3),r['TMAX'])

    def test_planning(self):
        data=dict(version=Path('VERSION').read_text().strip(),**pack())
        data['expected']=Dosage().diversity(np.array([[l['markers'] for l in data['panel'][1:4]]]),Design())[0]
        code='\n'.join(Path('field/'+name+'.js').read_text() for name in ['model','records','nursery','tradeoffs'])
        checks=Path('checks/field.cjs').read_text()
        subprocess.run(['node','-e',code+'\n'+checks],input=json.dumps(data),check=True,text=True)
