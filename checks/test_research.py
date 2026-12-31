import ast
import csv
import json
from math import comb
from pathlib import Path
from statistics import mean, stdev
import unittest

import numpy as np

from twin.model import Assay, Design, Dosage, Profile, Scenario, cdf, gamete
from twin.engine import simulate
from twin.policy import policies, front
from twin.analysis import load
from twin.weather import climate
from twin.study import OUT


class Invariants(unittest.TestCase):
    def test_transmission(self):
        for p in [2, 4, 6]:
            u = (np.arange(comb(p, p//2))+.5)/comb(p, p//2)
            for dosage in range(p+1):
                g = gamete(np.full(len(u), dosage), u, p)
                self.assertAlmostEqual(g.mean(), dosage/2)
                self.assertAlmostEqual(g.var(), dosage*(p-dosage)/(4*(p-1)))
                self.assertTrue(np.all((g >= 0) & (g <= p//2)))
        self.assertRaises(ValueError, cdf, 3)

    def test_front(self):
        v = np.array([[[1, 1], [0, 0], [1, 1], [2, .2], [3, 4]]])
        np.testing.assert_array_equal(front(v, np.array([[1, 1, 1, 1, 0]], bool)),
                                      [[True, False, True, True, False]])

    def toy(self, policy, cutoff=1.5, observer=None, crop=None):
        return simulate(Design(ploidy=2, cutoff=cutoff, cycles=4), Scenario(.45, False),
                        policy, 6, 99, crop=crop or Dosage(), assay=Assay(), profile=Profile(),
                        observer=observer)

    def test_no_viable_entries(self):
        h = self.toy(policies(8)[0][1], -1e6)
        self.assertTrue((h[..., [0, 2, 3]] == 0).all())
        self.assertTrue((h[:, 1:] == 0).all())

    def test_interface_and_isolation(self):
        def fake(benefits, scores, passed, lottery, count):
            self.assertEqual(benefits.shape, (6, 48, 3))
            self.assertEqual(lottery.shape, passed.shape)
            return policies(count)[0][0](benefits, scores, passed, lottery, count)

        def disrupt(measured, weights, idx, cycle):
            measured.fill(0)
            weights.fill(0)
            idx.fill(0)

        np.testing.assert_array_equal(self.toy(fake), self.toy(fake, observer=disrupt))
        with self.assertRaises(ValueError):
            self.toy(lambda *args: np.zeros((6, 8), int))

    def test_crop_swap(self):
        class NullTrait(Dosage):
            def latent(self, g, state):
                return np.zeros((*g.shape[:2], 4))
        np.testing.assert_array_equal(self.toy(policies(8)[0][0], crop=NullTrait())[..., 0], .5)

    def test_alias(self):
        meta, data = load(OUT, 'development')
        for x in data.values():
            np.testing.assert_array_equal(x[meta['arms'].index('elite')], x[meta['arms'].index('pareto-1')])

    def test_pairing(self):
        for root in [OUT, OUT/'SP02']:
            for phase in ['development', 'validation']:
                meta, data = load(root, phase)
                for key, x in data.items():
                    np.testing.assert_array_equal(x[:, :2, :, :12], x[:, 2:, :, :12])
                self.assertTrue((data['active'] == 1).all())
                if phase == 'development':
                    lock = json.loads((root/'choice.json').read_text())
                    candidates = [name for name in meta['arms'] if '-' in name]
                    self.assertEqual(lock['chosen'], max(candidates, key=lock['terminal'].get))

    def test_report(self):
        for root in [OUT, OUT/'SP02']:
            summary = json.loads((root/'summary.json').read_text())
            v = np.load(root/'validation.npy')
            # Independent, row-wise calculation including a tabulated t critical value.
            challenger, elite = [summary['arms'].index(k) for k in (summary['chosen'], 'elite')]
            d = [mean(float(v[challenger, c, w, -1, 0]-v[elite, c, w, -1, 0])
                      for c in range(4)) for w in range(192)]
            self.assertAlmostEqual(mean(d), summary['primary']['mean'])
            self.assertAlmostEqual(mean(d)-1.97246*stdev(d)/192**.5, summary['primary']['low'], places=6)
            for cell in summary['cells']:
                self.assertAlmostEqual(cell['mean'], cell['clear_share']+cell['clear_benefit'])
            with (root/'trajectories.csv').open() as f:
                table = list(csv.DictReader(f))
            self.assertEqual(len(table), len(summary['arms'])*4*24)
            for row in table:
                idx = (summary['arms'].index(row['policy']), summary['scenarios'].index(row['scenario']))
                raw = v[idx][:, int(row['cycle'])-1]
                self.assertAlmostEqual(float(row['value']), mean(raw[:, 0]))
                self.assertEqual(int(row['above']), int(sum(raw[:, 2])*8))

    def test_weather(self):
        rows = climate()
        self.assertEqual(len(rows), 175)
        self.assertEqual(max(r['TMAX'] for r in rows), 35.271)
        self.assertEqual(sum(r['PRCP_days'] for r in rows), 5355)
        self.assertEqual(sum(r['TMAX_days'] for r in rows), 5355)

    def test_boundaries_and_duplicate_functions(self):
        bodies = {}
        for p in Path('twin').rglob('*.py'):
            tree = ast.parse(p.read_text())
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef) and sum(1 for _ in ast.walk(node)) >= 20:
                    signature = tuple(ast.dump(s) for s in node.body)
                    self.assertNotIn(signature, bodies, (bodies.get(signature), p, node.name))
                    bodies[signature] = (p, node.name)
                if p.stem in ('policy', 'engine', 'model') and isinstance(node, ast.ImportFrom):
                    self.assertNotIn(node.module, ['study', 'analysis', 'render', 'discount'])
