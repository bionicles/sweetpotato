"""Independent checks for the South Carolina two-season comparison."""
import json
from itertools import combinations
from pathlib import Path
from statistics import mean
from unittest import TestCase

from twin.browser_engine import execute
from twin.charleston import lines, selectors, ROOT
from twin.field import pack
from twin.render import rows


class Charleston(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report=json.loads(Path('reports/SP14/study.json').read_text())
        cls.before=lines(2018)
        cls.after=lines(2019)

    def test_years_and_grades(self):
        self.assertEqual(self.before.keys(),self.after.keys())
        self.assertEqual(len(self.report['lines']),18)
        for r in self.report['lines']+self.report['weeks']:
            self.assertGreaterEqual(int(r['total_kg_ha']),int(r['market_kg_ha']))
            self.assertGreaterEqual(int(r['market_kg_ha']),int(r['no1_kg_ha']))
        amounts=[r['extra_market'] for r in self.report['weeks']]
        self.assertEqual(amounts,[0,0,5890,2720,7620,2810,7710,4710])

    def test_all_groups_and_ties(self):
        picked=selectors(self.before)
        self.assertEqual(set(picked['random']),set(combinations(self.before,3)))
        self.assertEqual(len(picked['market']),2)
        self.assertEqual(len(picked['uninjured']),1)
        top=set(sorted(self.after,key=lambda k:self.after[k]['market'],reverse=True)[:3])
        self.assertEqual(set(picked['uninjured'][0]),top)
        for s in self.report['summary']:
            groups=[r for r in self.report['choices'] if r['rule']==s['rule']]
            self.assertAlmostEqual(sum(g['probability'] for g in groups),1)
            for g in groups:
                names=g['lines'].split(' / ')
                self.assertEqual(g['overlap'],len(top.intersection(names)))
                self.assertAlmostEqual(g['market'],mean(self.after[n]['market'] for n in names))
            self.assertAlmostEqual(s['market'],mean(g['market'] for g in groups))
        self.assertAlmostEqual(self.report['summary'][-1]['market'],mean(r['market'] for r in self.after.values()))

    def test_error_math(self):
        self.assertEqual(len(self.report['predictions']),180)
        for s in self.report['errors']:
            values=[r for r in self.report['predictions'] if r['trait']==s['trait'] and r['rule']==s['rule']]
            self.assertEqual(len(values),9)
            self.assertAlmostEqual(s['mae'],mean(abs(r['predicted']-r['actual']) for r in values))
            self.assertAlmostEqual(s['bias'],mean(r['predicted']-r['actual'] for r in values))
            for r in values:
                self.assertEqual(r['actual'],self.after[r['line']][s['trait']])
                if s['rule']=='automatic':
                    self.assertGreater(r['bias'],0)
                if s['rule']=='line':
                    self.assertEqual(r['predicted'],self.before[r['line']][s['trait']])

    def test_weather_cutoff(self):
        data=pack()
        def evaluate():
            return execute('charleston',dict(data=data,train=[dict(line=k,**v) for k,v in self.before.items()],
                           seasons=rows(ROOT/'charleston-seasons.csv')))
        original=evaluate()
        for year in range(2019,2026):
            data['weather'][year-1991]=[[0,50]]*184
        modified=evaluate()
        self.assertEqual(original['output'],modified['output'])
        self.assertNotEqual(original['station'],modified['station'])
        self.assertEqual(original['station'],self.report['weather'])
