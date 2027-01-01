"""Prediction, coverage, ranking and timing checks for SP-15."""
import json
from pathlib import Path
from statistics import mean
import unittest
from twin.browser_engine import execute


class Carolina(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source=json.loads(Path('evidence/trials/carolina.json').read_text())
        cls.results=execute('transfer',{k:dict(cells=v) for k,v in cls.source['groups'].items()})

    def test_coverage(self):
        archive=self.source
        self.assertEqual(len(archive['studies']),16)
        self.assertEqual(len(archive['flagged']),1)
        self.assertEqual(archive['flagged'][0]['gap'],10.06)
        for tag,n,comparisons in [('complete',51,13),('test',27,7),('partial',58,14),('grades',51,13)]:
            r=self.results['commercial_'+tag]
            self.assertEqual(sum(c['plots'] for c in r['cells']),464)
            self.assertEqual(sum(c['missing'] for c in r['cells']),9 if tag=='grades' else 8)
            self.assertEqual(sum(c['n'] for c in r['cells']),n)
            self.assertEqual(r['periods'],comparisons)
        self.assertEqual(self.results['commercial_grades']['stats'],self.results['commercial_complete']['stats'])

    def test_weights_and_choice(self):
        for r in self.results.values():
            for summary in r['stats']:
                k=summary['method']
                values=[c['scores'][k]['miss'] for c in r['scored']]
                self.assertAlmostEqual(summary['miss'],mean(values))
                self.assertAlmostEqual(summary['weighted'],mean(v for c,v in zip(r['scored'],values,strict=True) for _ in range(c['n'])))
                self.assertAlmostEqual(summary['gain'],r['stats'][1]['miss']-mean(values))
            for c in r['scored']:
                earlier=[p for p in r['scored'] if p['year']<c['year']]
                keys=[k for k in c['scores'] if k!='adaptive']
                winner=min(keys,key=lambda k:round(sum(p['scores'][k]['miss'] for p in earlier),8))
                self.assertEqual(c['winner'],winner)
                self.assertEqual(c['scores']['adaptive'],c['scores'][winner])

    def test_before_after(self):
        def example(y,site,a,b):
            return [dict(year=y,site=site,id=k,role='test',value=v) for k,v in zip('ab',[a,b],strict=True)]
        rows=example(2000,'A',10,10)+example(2000,'B',0,20)+example(2001,'A',5,25)
        future=example(2002,'A',1000,0)+example(2001,'B',50,30)
        both=execute('transfer',dict(short=dict(rows=rows),long=dict(rows=rows+future)))
        first=both['short']['scored'][0]
        self.assertEqual(first,both['long']['scored'][0])
        self.assertEqual(first['selection'],dict(line=15,both=25,random=15,highest=25))
        self.assertEqual(first['scores']['both']['miss'],5)
        self.assertEqual(first['scores']['line']['miss'],10)
        self.assertEqual(first['winner'],'site')

    def test_missing_and_zero(self):
        rows=[dict(site='A',year=y,id='same',role='test',value=v) for y,v in
              [(2009,20),(2010,0),(2010,None),(2011,0),(2012,5),(2014,20)]]
        result=execute('transfer',{k:dict(rows=rows,mode=k) for k in ('partial','complete')})
        self.assertEqual([r['year'] for r in result['complete']['scored']],[2012])
        self.assertEqual([r['year'] for r in result['partial']['scored']],[2010,2011,2012])
        self.assertIsNone(result['partial']['picks'])
        self.assertEqual(result['complete']['scored'][0]['scores']['line']['miss'],5)
