import json
from statistics import mean,stdev
import unittest
import numpy as np
from twin.islands.study import comparisons, ROOT, FIELDS
from twin.islands.design import build, evaluate, tape, targets, Policy, G, N, controls, splits


class Islands(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lib=build()
        cls.inputs=tape(201,1,0)

    def test_hidden_objective_cannot_change_choices(self):
        real,known=targets(201,0,'delayed')
        a=evaluate(self.lib,self.inputs,(real,known),[Policy(transfer=1,novelty=2)])
        b=evaluate(self.lib,self.inputs,(known,known),[Policy(transfer=1,novelty=2)])
        np.testing.assert_equal(a[:,:,2:10],b[:,:,2:10])
        self.assertGreater(np.abs(a[:,:,0]-b[:,:,0]).sum(),0)
        np.testing.assert_equal(real[:-10],known[10:])
        np.testing.assert_equal(real,targets(201,0,'random')[0])

    def test_adaptation_and_accounting(self):
        real,known=targets(201,0,'random')
        lock=json.loads((ROOT/'choice.json').read_text())
        rules=comparisons(lock)
        a,b,c,d=evaluate(self.lib,self.inputs,(real,known),
                         [rules[k] for k in ['two','vary-novelty','no-migration','no-novelty']])
        for x in [a,b,c,d]:
            self.assertTrue((x[:,9]==1).all())
            self.assertEqual(x[:,7].sum(),960)
            self.assertTrue(np.isin(x[:,7],[0,2]).all())
            self.assertTrue((x[:,5]<=2).all())
            self.assertTrue((x[:,6]<=x[:,4]).all())
        self.assertEqual(c[:,5].sum()+d[:,6].sum(),0)
        self.assertGreater(np.ptp(b[:,6]),0)
        size=np.full(G,4)
        for i in np.flatnonzero(np.diff(known))+1:size[i:i+10]=3
        np.testing.assert_equal(a[:,4],size)
        self.assertTrue((a[size==4,5]<=1).all())

    def test_rejection_and_bounds(self):
        real,known=targets(201,0,'stable')
        self.assertRaises(ValueError,evaluate,self.lib,self.inputs,(real,known+4),[Policy()])
        modified=self.inputs.copy()
        modified[8]=modified[8].copy()
        modified[8][4,:,-1]=1e8
        x=evaluate(self.lib,modified,(real,known),[Policy()])[0]
        self.assertEqual(x[:,9].sum(),4)
        self.assertEqual(x[:,7].sum(),2)
        self.assertTrue((x[4:,0]==0).all())

    def test_archive(self):
        lock=json.loads((ROOT/'choice.json').read_text())
        for phase in ['development','validation']:
            meta=json.loads((ROOT/(phase+'.json')).read_text())
            names=list(meta['policies'])
            with np.load(ROOT/(phase+'.npz')) as raw:
                s=raw['stats']
                np.testing.assert_allclose(raw['curves'].mean(3),s[:,:,:,:10],atol=1e-12)
                np.testing.assert_allclose(s[...,7][s[...,9]==1]*G,960)
                self.assertLessEqual(s[...,7].max()*G,960)
                self.assertEqual(int((s[...,9]<1).sum()),0 if phase=='development' else 26)
                if phase=='validation':
                    self.assertTrue((s[:,:,[names.index('two'),names.index(lock['single'])],9]==1).all())
                if phase=='development':
                    for name,group in [('single',controls()),('split',splits())]:
                        self.assertEqual(max(group,key=lambda k:s[:,:,names.index(k),0].mean()),lock[name])
                    continue
                self.assertEqual(s.shape,(32,5,48,len(FIELDS)))
                self.assertTrue(set(controls())<=set(names))
                np.testing.assert_equal(raw['paths'][:,1,0],raw['paths'][:,3,0])
                a,b=names.index('two'),names.index(lock['single'])
                delta=[mean(float(w[j,a,0]-w[j,b,0]) for j in range(1,5)) for w in s]
                ans=json.loads((ROOT/'decision.json').read_text())
                self.assertAlmostEqual(mean(delta),ans['primary']['mean'])
                self.assertAlmostEqual(mean(delta)-2.039513*stdev(delta)/32**.5,ans['primary']['low'])
                self.assertAlmostEqual(max((s[:,1:,a,2]-s[:,1:,b,2]).mean(0)),ans['worst_miss_increase'])
