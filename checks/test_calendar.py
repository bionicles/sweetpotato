"""SP-13 cross-checks of the archived schedules with an independent day-by-day calculation."""
import csv
from datetime import date, timedelta
from itertools import product
from decimal import Decimal, ROUND_CEILING
from pathlib import Path
from unittest import TestCase
import json


class Calendar(TestCase):
    @classmethod
    def setUpClass(cls):
        with Path('reports/SP13/calendar.csv').open() as f:
            cls.rows=list(csv.DictReader(f))
        cls.tasks=json.loads(Path('field/manifest.json').read_text(),parse_float=Decimal)['jobs']
        cls.hours=[(Decimal(fixed)+12*Decimal(per)).quantize(Decimal('0.1'),rounding=ROUND_CEILING)
                   for _,_,_,fixed,per,*_ in cls.tasks]
        cls.neighbor={date(2027,5,15)+timedelta(days=offset if offset<1000 else 105+offset-1000):
                      (hours,tool) for (offset,*_,tool),hours in zip(cls.tasks,cls.hours,strict=True)}

    def test_best_schedules(self):
        for row in self.rows:
            if not int(row['feasible']):
                self.assertFalse(row['best_lb'] or row['dates'])
                continue
            plant,harvest=map(date.fromisoformat,[row['plant'],row['harvest']])
            days=list(map(date.fromisoformat,row['dates'].split(' / ')))
            self.assertEqual(sorted(set(days)),days)
            self.assertEqual(len(days),12)
            self.assertIn((harvest-plant).days,(95,105,115))
            self.assertGreaterEqual(days[0],date(plant.year,4,1))
            moved=0
            for task,actual in zip(self.tasks,days,strict=True):
                offset=task[0]
                target=plant+timedelta(days=offset) if offset<1000 else harvest+timedelta(days=offset-1000)
                shift=(actual-target).days
                moved+=int(shift!=0)
                self.assertTrue(task[-3]<=shift<=task[-2])
                if row['name'] in ('weekdays','combined'):
                    self.assertLess(actual.weekday(),5)
                if row['group']=='closure':
                    self.assertNotEqual(actual.isoformat(),row['name'])
            self.assertEqual(moved,int(row['moved']))
            if row['mode']=='fixed':
                self.assertEqual(moved,0)
            if row['name'] in ('supply','combined'):
                self.assertNotIn('SP01',row['lines'])
                if 'SP02' in row['lines']:
                    self.assertEqual(plant.month,6)
            if row['name'] in ('neighbor','combined'):
                self.assertGreaterEqual(int(row['land']),4800)
                for job,hours,day in zip(self.tasks,self.hours,days,strict=True):
                    booked,machine=self.neighbor.get(day,(0,None))
                    self.assertLessEqual(hours+booked,8)
                    if job[-1]:
                        self.assertNotEqual(job[-1],machine)

    def test_feasibility(self):
        self.assertEqual(len(self.rows),2*(5+28+12+2))
        self.assertEqual(sum(self.hours),Decimal('29.1'))
        self.assertTrue(all(int(r['tried'])==1008 for r in self.rows))
        for mode,retained in [('fixed',0),('flexible',8)]:
            subset=[r for r in self.rows if r['mode']==mode and r['group']=='closure']
            self.assertEqual(sum(int(r['original_ok']) for r in subset),retained)
            self.assertTrue(all(int(r['feasible']) for r in subset))
        for fixed,flex in zip(self.rows[::2],self.rows[1::2],strict=True):
            self.assertLessEqual(int(fixed['feasible']),int(flex['feasible']))
            self.assertLessEqual(float(fixed['best_lb'] or 0),float(flex['best_lb'] or 0))
        self.assertEqual([int(r['feasible']) for r in self.rows[:10]],[1008,1008,0,112,0,0,450,450,0,0])
        self.assertEqual([int(r['feasible']) for r in self.rows[-4:]],[560,560,0,70])
        for mode,n in [('fixed',24),('flexible',28)]:
            rows=[r for r in self.rows if r['mode']==mode and r['group']=='years']
            self.assertEqual(sum(bool(int(r['feasible'])) for r in rows),n)

    def test_all_weekday_combinations(self):
        # Enumerate full products on one feasible and one infeasible calendar.
        for year in (2027,2028):
            for mode in ('fixed','flexible'):
                count=0
                for (m,d),age in product([(5,1),(5,15),(6,1)],[95,105,115]):
                    windows=[]
                    for offset,_,_,_,_,low,high,_ in self.tasks:
                        start=offset if offset<1000 else age+offset-1000
                        delta=range(low,high+1) if mode=='flexible' else [0]
                        days=[date(year,m,d)+timedelta(days=start+x) for x in delta]
                        windows.append([x for x in days if x.weekday()<5])
                    valid=[x for x in product(*windows) if all(a<b for a,b in zip(x,x[1:]))]
                    count+=bool(valid)*112
                [row]=[r for r in self.rows if r['group']=='years' and r['mode']==mode and int(r['year'])==year]
                self.assertEqual(int(row['feasible']),count)
