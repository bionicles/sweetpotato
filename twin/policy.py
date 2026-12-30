"""Selectors see only measured benefits, eligibility, scores and lottery numbers."""
from dataclasses import dataclass
import numpy as np


def front(x, valid):
    # Row j dominates column i iff weak improvement everywhere and strict somewhere.
    weak = valid[:, :, None].copy()
    strict = np.zeros_like(weak)
    for v in x.transpose(2, 0, 1):
        weak = weak & (v[:, :, None] >= v[:, None, :])
        strict = strict | (v[:, :, None] > v[:, None, :])
    return valid & ~(weak & strict).any(axis=1)


def top(scores, eligible, k):
    return np.argsort(np.where(eligible, -scores, np.inf), axis=1, kind="stable")[:, :k]


@dataclass(frozen=True)
class Select:
    name: str
    reserve: int
    rank: object
    profile_factory: object = None

    def __call__(self, x, scores, eligible, lottery, k):
        if not 0 <= self.reserve <= k:
            raise ValueError("reserve outside portfolio")
        fixed = top(scores, eligible, k-self.reserve)
        if not self.reserve:
            return fixed
        pool = eligible.copy()
        np.put_along_axis(pool, fixed, False, axis=1)
        additional = top(self.rank(x, scores, pool, lottery), pool, self.reserve)
        return np.concatenate((fixed, additional), axis=1)


def lottery_rank(x, scores, pool, lottery):
    return lottery


def pareto_rank(x, scores, pool, lottery):
    return scores + 2*front(x, pool)


ELITE = Select("elite", 0, None)


def policies(k):
    controls = [Select("random", k, lottery_rank), ELITE,
                Select("front", k, pareto_rank)]
    grid = [Select(f"{label}-{n}", n, rank) for label, rank in
            [("lottery", lottery_rank), ("pareto", pareto_rank)] for n in (1, 2, 4) if n < k]
    return controls, grid
