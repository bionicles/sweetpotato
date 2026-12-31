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
