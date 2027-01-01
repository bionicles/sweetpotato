"""Cross-site experiment checks with synthetic counterexamples and archived outputs."""
import unittest
from tempfile import TemporaryDirectory
from pathlib import Path
from twin.requirements import choose, inspect, study, COUNTS, RULES, read_data
from twin.render import rows


class Requirements(unittest.TestCase):
    def test_withheld_is_invisible(self):
        raw=read_data('rwanda')
        for i in range(3):
            masked=[r.copy() for r in raw]
            for row in masked:
                row[i+1]=row[i+4]='must not read'
            for rule in RULES:
                for omit in (True,False):
                    self.assertEqual(choose(raw,i,30,rule,omit),choose(masked,i,30,rule,omit))

    def test_missing_and_boundary(self):
        raw=[['one','20','5','6','NA','30','30'],['two','10','10','10','30','35','NA']]
        self.assertEqual(choose(raw,0,30,'both',False),[('one',5.5),('',None),('',None)])
        self.assertEqual(inspect('one',raw[0][1:],0,30,True),('unknown',20.,None))
        for omit,expected in [(True,'absent'),(False,'failed')]:
            self.assertEqual(inspect('one',['0','5','6','NA','30','30'],0,30,omit)[0],expected)

    def test_account_for_every_place(self):
        with TemporaryDirectory() as d:
            study(Path(d))
            for file,n in [('summary',54),('choices',162),('missed',27)]:
                rel=Path('SP12')/(file+'.csv')
                table=rows(Path(d)/rel)
                self.assertEqual(len(table),n)
                self.assertEqual(table,rows(Path('reports')/rel))
                if file=='missed':
                    for row in table:
                        self.assertEqual(sum(int(row[k]) for k in ('kept','missing','low')),int(row['qualified']))
                        if row['site']=='Masoro' and row['minimum']=='35' and row['rule']=='both':
                            self.assertEqual([row[k] for k in ('kept','missing','low')],['0','3','18'])
                if file=='summary':
                    for row in table:
                        self.assertEqual(sum(int(row[k]) for k in COUNTS),3)
                        self.assertLessEqual(float(row['lower']),float(row['observed']))
                        self.assertEqual(bool(row['upper']),not int(row['absent']))
