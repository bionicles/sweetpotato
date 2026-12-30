import unittest
import numpy as np
from twin.analysis import load
from twin.policy import top
from twin.selection import spread, techniques
from twin.model import Profile
from twin.study import CELLS, DESIGN, OUT


class RuleChecks(unittest.TestCase):
    def test_weight_switch(self):
        for cell in CELLS:
            for cycle in range(1, 25):
                expected = [.2, .2, .6] if cell.shift and cycle >= 13 else [.5, .3, .2]
                np.testing.assert_array_equal(Profile().weights(cell, DESIGN, cycle), expected)

    def test_spread_mixed_depth(self):
        # One world finishes on the first front, the other needs a second front.
        x = np.array([[[.1,.1],[.3,.7],[.5,.5],[.8,.2],[.0,.0]],
                      [[.5,.5],[.4,.4],[.3,.3],[.2,.2],[.1,.1]]])
        valid = np.ones(x.shape[:2], bool)
        chosen = top(spread(x, x.mean(2), valid, None, count=2), valid, 2)
        np.testing.assert_array_equal(chosen, [[1, 3], [0, 1]])

    def test_lottery_and_groups(self):
        policy = {p.name: p for p in techniques(8)}
        values = np.arange(16.).reshape(1, 16)
        good = values < 15
        for n in [1, 2, 4]:
            idx = policy[f'lottery-{n}'](None, values, good, -values, 8)[0]
            self.assertEqual(list(idx), list(range(14, 6+n, -1))+list(range(n)))
        result = policy['tournament'](None, values, good, -values, 8)
        np.testing.assert_array_equal(result, [np.arange(7,15)])

    def test_replay_design(self):
        meta, data = load(OUT/'SP04', 'validation')
        self.assertEqual(len(meta['arms']), 12)
        self.assertEqual(meta['split'], 6)
        for v in data.values():
            np.testing.assert_array_equal(v[:, :2, :, :12], v[:, 2:, :, :12])
        for arm in ['random', 'spread']:
            for key in ['diversity', 'exceed', 'brier']:
                x = data[key][meta['arms'].index(arm)]
                np.testing.assert_array_equal(x[:2], x[2:])

    def test_all_comparisons(self):
        import csv
        meta, data = load(OUT/'SP04', 'validation')
        with (OUT/'SP04/contrasts.csv').open() as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 12*5*4)
        for row in rows:
            arm = meta['arms'].index(row['policy'])
            scenario = row['scenario']
            cells = range(4) if scenario == 'average' else [meta['scenarios'].index(scenario)]
            for field in ['value', 'diversity', 'exceed']:
                raw = data[field][:, :, :, int(row['cycle'])-1]
                self.assertAlmostEqual(float(row[field]), np.mean([raw[arm, c].mean() for c in cells]))
            raw = data['value'][:, :, :, int(row['cycle'])-1]
            d = np.mean([raw[arm, c]-raw[meta['arms'].index('elite'), c] for c in cells], axis=0)
            self.assertAlmostEqual(float(row['mean']), d.mean())
            half = 1.97246*d.std(ddof=1)/np.sqrt(len(d))
            for key, sign in [('low', -1), ('high', 1)]:
                self.assertAlmostEqual(float(row[key]), d.mean()+sign*half, places=6)
