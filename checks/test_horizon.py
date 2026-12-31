"""Independent checks of locked comparisons, equal budgets and intervention pairing."""
import json
import csv
import unittest
import numpy as np
from twin.study import OUT
from twin.horizon.world import TABLE, TOTAL, D, make, TARGETS
from twin.horizon.rules import Mixture, View, Novelty, distance, grid
from twin.horizon.timing import Calendar
from twin.horizon.forks import intervention
from twin.horizon.analysis import read, window


class LongRun(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.meta, cls.data, cls.dates = read(OUT/'SP05', 'validation')

    def test_exact_lottery(self):
        from itertools import combinations
        for dosage, row in enumerate(TABLE):
            expected = [sum(j < dosage for j in triplet) for triplet in combinations(range(6), 3)]
            self.assertEqual(sorted(row), sorted(expected))
        self.assertEqual(TOTAL, 20)

    def test_feedback_and_pause(self):
        v = View(None, np.tile(np.arange(12.),(4,1)), np.ones((4,12),bool),
                 np.tile(-np.arange(12.)/12,(4,1)), None,
                 np.array([1.,.4,.1,.1]), np.array([10,10,7,8]))
        idx, n = Mixture(0,3,8)(v)
        np.testing.assert_array_equal(n,[0,2,0,3])
        self.assertEqual(set(idx[3]),{0,1,2,7,8,9,10,11})
        self.assertEqual(set(idx[2]),set(range(4,12)))

    def test_training_lock(self):
        data = np.load(OUT/'SP05/development.npy')
        lock = json.loads((OUT/'SP05/choice.json').read_text())
        scores = {r.name: row.mean() for r, row in zip(sum(grid(), []), data, strict=True)}
        for family, key in zip(grid(), ['fixed','adaptive']):
            self.assertEqual(max(family, key=lambda r:scores[r.name]).name,lock[key])
        self.assertEqual(len(scores), 27)

    def test_window_and_no_foresight(self):
        value = self.data['value']
        np.testing.assert_array_equal(value[:,0,:,:41],value[:,1,:,:41])
        np.testing.assert_array_equal(value[:,2,:,:41],value[:,3,:,:41])
        np.testing.assert_array_equal(value[:,0,:,:4],value[:,2,:,:4])
        for key in ('random-8','novel-8','spread'):
            i=self.meta['arms'].index(key)
            np.testing.assert_array_equal(self.data['diversity'][i,2],self.data['diversity'][i,3])
        post = window(value[0,3], self.dates)
        for i, dates in enumerate(self.dates):
            for j, g in enumerate(dates):
                np.testing.assert_array_equal(post[i,j],value[0,3,i,g-1:g+14])
        np.testing.assert_allclose(TARGETS.sum(1),1)

    def test_novelty_archive(self):
        p = Novelty(2)
        x = np.zeros((1,12,12))
        v = View(x, np.arange(12.)[None], np.ones((1,12),bool), np.zeros((1,12)), None,None,None)
        p(v)
        x[0,2:4] = 1
        idx, _ = p(v)
        self.assertEqual(set(idx[0,-2:]), {2,3})
        self.assertEqual(distance(x,x)[0,0,2],12)
        for _ in range(5):
            p(v)
        self.assertEqual(len(p.recent),4)

    def test_matching(self):
        with np.load(OUT/'SP06/branches.npz') as z:
            wide = intervention(z['pool'],z['bank'],'wide',0).mean(1)/6
            narrow = np.stack([intervention(z['pool'],z['bank'],'narrow',i).mean(1)/6
                               for i in range(8)])
        np.testing.assert_allclose(wide,narrow.mean(0))
        _, a, _ = read(OUT/'SP06','branches')
        for key in a:
            np.testing.assert_array_equal(a[key][0,...,0],a[key][1,...,0])
        merits = a['candidate_value'][...,0].mean(3)
        np.testing.assert_allclose(merits[:,:,0],merits[:,:,1],atol=1e-14)
        measured = a['diversity'][0,0,:,:, :,0].mean(1)
        np.testing.assert_allclose(measured[0]-measured[1], 2*narrow.var(0).mean(1), atol=1e-14)

    def test_intervals(self):
        # Compute world-level t estimates independently of the CSV generator.
        v = self.data['value']
        i = self.meta['arms'].index('random-3')
        diff = (v[0,3]-v[i,3]).mean(1)
        with (OUT/'SP05/differences.csv').open() as f:
            row = next(r for r in csv.DictReader(f) if r['contrast']=='open-shift/mean/feedback-minus-random-3')
        self.assertAlmostEqual(diff.mean(),float(row['mean']))
        self.assertAlmostEqual(diff.mean()-1.98525*diff.std(ddof=1)/np.sqrt(96),float(row['low']),places=6)
        _, fork, _ = read(OUT/'SP06','branches')
        raw = fork['value'][0,...,1:]
        change = raw[1]-raw[0]
        self.assertAlmostEqual((change[0]-change[1]).mean(),.022784700805,places=10)

    def test_budget_and_announcement(self):
        for seed, names, cap in [(74, ['regular','triggered','placebo'],8),
                                 (77,['regular','delay-0','delay-5','delay-15'],2)]:
            w=make(seed,3)
            for k in names:
                c=Calendar(w,k)
                original=w.initial
                events=[]
                for g in range(1,D.cycles+1):
                    age = np.min(np.where(w.dates<=g,g-w.dates,999),axis=1)
                    before=c.cursor.copy()
                    c(w, original, g, age)
                    events.append(c.cursor-before)
                np.testing.assert_array_equal(c.cursor,120)
                self.assertLessEqual(np.max(events),cap)
                if k.startswith('delay-'):
                    for j, d in enumerate(w.dates):
                        where=np.flatnonzero(np.array(events)[:,j])+1
                        np.testing.assert_array_equal(where[::12],d+int(k.split('-')[1]))

    def test_carryover(self):
        _, data, _ = read(OUT/'SP08','carry')
        np.testing.assert_array_equal(data['diversity'][:,0,:,0], data['diversity'][:,1,:,0])
        np.testing.assert_array_equal(data['random'],0)
