"""Policy plugins. Inputs contain measurements and markers, never inherited effects."""
from dataclasses import dataclass
from itertools import product
from typing import NamedTuple
import numpy as np

from ..model import gather
from ..policy import top
from .world import D


class View(NamedTuple):
    traits: np.ndarray
    scores: np.ndarray
    eligible: np.ndarray
    lottery: np.ndarray
    markers: np.ndarray
    retained: np.ndarray
    age: np.ndarray


@dataclass(frozen=True)
class Mixture:
    base: int
    gain: int = 0
    pause: int = 0

    @property
    def name(self):
        if self.gain:
            return f'feedback-{self.base}-{self.gain}-{self.pause}'
        return f'random-{self.base}'

    def places(self, v):
        extra = np.rint(self.gain*np.clip(1-v.retained, 0, 1)).astype(int)
        return np.where(v.age < self.pause, 0, self.base+extra)

    def __call__(self, v):
        n = self.places(v)
        best = top(v.scores, v.eligible, D.parents)
        if not n.any():
            return best, n
        # Prioritize the required elite slots, then use one common random permutation.
        fixed = np.arange(D.parents) < D.parents-n[:, None]
        ranks = v.lottery.copy()
        np.put_along_axis(ranks, best, gather(ranks, best)+2*fixed, axis=1)
        return top(ranks, v.eligible, D.parents), n


def grid():
    return ([Mixture(i) for i in range(D.parents+1)],
            [Mixture(*params) for params in product((0, 1, 2), (1, 3, 5), (0, 8))])


def distance(points, reference):
    # Squared Euclidean distances, computed in feature space without a 4D array.
    a = points.astype(float, copy=False)
    b = reference.astype(float, copy=False)
    return np.maximum((a*a).sum(2)[:, :, None]+(b*b).sum(2)[:, None, :]
                      - 2*(a @ b.transpose(0, 2, 1)), 0)


class Novelty:
    """Distance to the three nearest observed specialists in a rolling archive."""
    def __init__(self, reserve):
        self.reserve = reserve
        self.name = f'novel-{reserve}'
        self.recent = []

    def __call__(self, v):
        fixed = top(v.scores, v.eligible, D.parents-self.reserve)
        pool = v.eligible.copy()
        np.put_along_axis(pool, fixed, False, axis=1)
        if self.recent:
            d = distance(v.traits, np.concatenate(self.recent, axis=1))
            rank = np.sqrt(np.partition(d, 2, axis=2)[:, :, :3]).mean(2)
        else:
            rank = v.lottery
        idx = np.concatenate([fixed, top(rank, pool, self.reserve)], axis=1)
        self.recent = (self.recent+[gather(v.traits, np.sort(idx, axis=1))])[-4:]
        return idx, np.zeros(len(idx))


def distant(v):
    idx = top(v.scores, v.eligible, D.parents-2)
    pool = v.eligible.copy()
    for _ in range(2):
        np.put_along_axis(pool, idx, False, axis=1)
        rank = distance(v.markers, gather(v.markers, idx)).min(axis=2)
        idx = np.concatenate([idx, top(rank, pool, 1)], axis=1)
    return idx


def specialists(v):
    from .world import GROUPS, WIDTH
    scores = v.traits.reshape(*v.eligible.shape, GROUPS, WIDTH).mean(-1)
    pool = v.eligible.copy()
    picks = []
    for j in range(D.parents):
        idx = top(scores[:, :, j % GROUPS], pool, 1)
        np.put_along_axis(pool, idx, False, axis=1)
        picks.append(idx)
    return np.concatenate(picks, axis=1)


def weakest(v):
    return top(v.traits.min(axis=2), v.eligible, D.parents)


def niches(v):
    # Best performer in each occupied strongest-trait bin before backfilling.
    group = v.traits.argmax(axis=2)
    high = np.full_like(v.traits[:, 0], -np.inf)
    np.maximum.at(high, (np.arange(len(group))[:, None], group),
                  np.where(v.eligible, v.scores, -np.inf))
    return top(v.scores+2*(v.scores == gather(high, group)), v.eligible, D.parents)


@dataclass
class Ranked:
    name: str
    rule: object
    legacy: bool = False

    def __call__(self, v):
        idx = (self.rule(v.traits, v.scores, v.eligible, v.lottery, D.parents)
               if self.legacy else self.rule(v))
        return idx, np.zeros(len(idx))


def comparison(lock):
    from ..selection import techniques
    fixed, adaptive = grid()
    chosen = next(a for a in adaptive if a.name == lock['adaptive'])
    existing = {a.name: a for a in techniques(D.parents)}
    # Two diagnostic ablations remove feedback or the response pause.
    rules = [chosen, *fixed, Mixture(chosen.base, chosen.gain, 0),
             Pulse(int(lock['fixed'].split('-')[1]), chosen.pause)]
    rules.extend(Ranked(k, existing[k], True) for k in ('tournament', 'front', 'spread'))
    rules.extend([Novelty(8), Novelty(2), Ranked('distant', distant),
                  Ranked('weakest', weakest), Ranked('specialists', specialists),
                  Ranked('niches', niches)])
    return rules


@dataclass(frozen=True)
class Pulse(Mixture):
    def __init__(self, base, pause):
        super().__init__(base, 0, pause)

    @property
    def name(self):
        return 'pause-only'
