"""Policy settings, matched environment tapes and native runner."""
from dataclasses import asdict, dataclass
from pathlib import Path
import ctypes as ct
from functools import lru_cache
import subprocess
import numpy as np
from ..horizon.world import make, TABLE, D, TRAITS, NOISE
from ..model import stream

G, N, L, K = 2400, D.candidates, D.loci, D.parents
METRICS = 'product parent misses diversity group moves novel reserve fallback active early'.split()
CONDITIONS = ['stable', 'random', 'bursts', 'delayed', 'reversals']
CALENDARS = ['regular', 'immediate', 'mixed', 'depleted', 'combined']


@dataclass(frozen=True)
class Policy:
    rule: int = 14
    baseline: int = 0
    calendar: int = 0
    group: int = 3
    reduction: int = 0
    grow: int = 0
    transfer: int = 0
    pulse: int = 0
    novelty: int = 0
    boost: int = 0
    pooled: int = 0
    placement: int = 0


def controls():
    specs = {f'random-{i}':(0,i) for i in range(9)}
    specs.update({'feedback':(1,0),'pause':(2,3),'tournament':(3,0),'front':(4,0),
                  'spread':(5,0),'novel-8':(6,8),'novel-2':(6,2),'distant':(7,0),
                  'weakest':(8,0),'specialists':(9,0),'niches':(10,0),'discount':(11,0),
                  'rank':(12,0),'spread-2':(13,0),'feedback-no-pause':(15,0)})
    result={name:Policy(*params) for name,params in specs.items()}
    for name in ['random-0','random-1','random-2','random-3','feedback','pause',
                 'tournament','niches','novel-2','discount','front']:
        result[name+'-prompt']=Policy(*specs[name],calendar=1)
    return result


def splits():
    rng=stream(101,85)
    result={}
    while len(result)<48:
        group,shrink,grow,transfer,pulse,novel,boost,calendar,side=[
            int(rng.integers(b)) for b in (3,3,2,2,3,3,2,5,2)]
        p=Policy(group=2+group,reduction=shrink,grow=grow,transfer=transfer,
                 pulse=pulse,novelty=novel,boost=boost,calendar=calendar,placement=side)
        if p not in result.values():
            result[f'split-{len(result):02d}']=p
    return result


def targets(seed, index, condition):
    rng=stream(seed, 82+CONDITIONS.index(condition),index)
    t=np.zeros(G,dtype=np.uint8)
    if condition in ('random','delayed'):
        rng=stream(seed, 83,index)
        change=rng.random(G)<.02
        change[0]=False
        t[:]=np.cumsum(change*rng.integers(1,4,G))%4
    if condition=='bursts':
        i=0
        while i<G:
            i+=int(rng.integers(90,181))
            for j in range(4):
                if j:i+=int(rng.integers(3,13))
                if i<G:t[i:]=(t[i-1]+int(rng.integers(1,4)))%4
    if condition=='reversals':
        i=0
        while i<G:
            i+=int(rng.integers(25,131))
            d=int(rng.integers(5,26))
            t[i:i+d]=rng.integers(1,4)
            i+=d
    known=t.copy()
    if condition=='delayed':
        known[:10]=0
        known[10:]=t[:-10]
    return t,known


def build():
    lib=Path('.build/sweetpotato.so').resolve()
    lib.parent.mkdir(exist_ok=True)
    subprocess.run(['g++','-std=c++17','-O3','-ffp-contract=off','-fno-math-errno',
                    '-fPIC','-shared',str(Path(__file__).with_name('kernel.cpp')),'-o',str(lib)],check=True)
    return str(lib)


@lru_cache
def loader(lib):
    fn=ct.CDLL(lib).evaluate
    def ptr(kind):
        return np.ctypeslib.ndpointer(dtype=kind,flags='C_CONTIGUOUS')
    fn.argtypes=[ptr(np.uint8)]*5+[ptr(np.uint16)]+[ptr(float)]*4+[ptr(np.uint8)]*2+[ptr(np.int32),ct.c_int,ptr(float)]
    fn.restype=ct.c_int
    return fn


def tape(seed, n, index):
    w=make(seed,n)
    rng=stream(seed,80,index)
    # 840 is divisible by every possible number of parent slots from 1 to 8.
    pairs=rng.integers(840,size=(G,N,2),dtype=np.uint16)
    return [w.founders[index],w.initial[index],TABLE,
            rng.integers(20,size=(G,N,2,L),dtype=np.uint8),
            rng.integers(N,size=960,dtype=np.uint8),pairs,
            w.state[0][index],w.state[1][index],
            rng.normal(0,NOISE,(G,N,TRAITS+1)),rng.random((G,N))]


def evaluate(lib, inputs, paths, policies):
    params=np.array([list(asdict(p).values()) for p in policies],dtype=np.int32)
    expected=[N*L,K*L,140,G*N*2*L,960,G*N*2,L,L*(TRAITS+1),G*N*(TRAITS+1),G*N,G,G]
    arrays=[*inputs,*paths]
    if [a.size for a in arrays]!=expected or params.shape!=(len(policies),12):
        raise ValueError('input shape mismatch')
    for i, bound in [(0,6),(1,6),(2,3),(3,19),(4,N-1),(10,3),(11,3)]:
        if arrays[i].max()>bound:
            raise ValueError('input out of range')
    if any(not (0<=p.rule<=15 and 0<=p.baseline<=8 and 2<=p.group<=4 and 0<=p.calendar<=4)
           for p in policies):
        raise ValueError('invalid strategy')
    out=np.empty((len(params),G,len(METRICS)))
    result=loader(lib)(*arrays,params,len(params),out)
    if result:raise ValueError(f'kernel invariant {result}')
    return out
