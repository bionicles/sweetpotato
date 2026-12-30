"""Independent loci. No haplotypes, double reduction, linkage or genotype-specific fertility."""
from dataclasses import dataclass
from functools import lru_cache
from math import comb

import numpy as np
from scipy.special import ndtr


@dataclass(frozen=True)
class Design:
    cycles: int = 24
    candidates: int = 48
    parents: int = 8
    loci: int = 30
    ploidy: int = 6
    cutoff: float = 1.5


@dataclass(frozen=True)
class Scenario:
    noise: float
    shift: bool

    @property
    def name(self):
        return f"{'shift' if self.shift else 'stable'}-{self.noise:.2f}"


def stream(split, channel, cycle=0):
    return np.random.default_rng([30012027, split, channel, cycle])


@lru_cache
def cdf(ploidy):
    if ploidy < 2 or ploidy % 2:
        raise ValueError("requires even ploidy")
    half = ploidy // 2
    pmf = [[comb(d, i)*comb(ploidy-d, half-i)/comb(ploidy, half)
            for i in range(half+1)] for d in range(ploidy+1)]
    return np.cumsum(pmf, axis=1)[:, :-1]


def gamete(parent, u, ploidy):
    result = np.zeros_like(parent)
    for threshold in cdf(ploidy).T:
        result += u >= threshold[parent]
    return result


def gather(x, indices):
    return x[np.arange(len(x))[:, None], indices]


class Dosage:
    def start(self, design, worlds, split):
        base = stream(split, 1)
        p = base.uniform(.15, .85, (worlds, 1, design.loci))
        g = base.binomial(design.ploidy, p, (worlds, design.candidates, design.loci))
        # Deliberate yield / stress tradeoff, mild shared yield / burden loading.
        b = base.normal(size=(worlds, design.loci, 4))
        b[..., 2] = .8*b[..., 2] - .6*b[..., 0]
        b[..., 3] = np.sqrt(.91)*b[..., 3] + .3*b[..., 0]
        scale = np.sqrt((design.ploidy*p*(1-p)) @ (b*b))
        return g.astype(np.int16), (design.ploidy*p, b/scale)

    def latent(self, g, state):
        center, effects = state
        return (g-center) @ effects

    def cross(self, chosen, d, split, cycle):
        rng = stream(split, 2, cycle)
        shape = (len(chosen), d.candidates)
        left = rng.integers(d.parents, size=shape)
        right = (left + rng.integers(1, d.parents, size=shape)) % d.parents
        return sum(gamete(gather(chosen, idx), rng.random((*shape, d.loci)), d.ploidy)
                   for idx in (left, right))

    def diversity(self, g, d):
        p = g.mean(1)/d.ploidy
        return (2*p*(1-p)).mean(1)


class Assay:
    def observe(self, truth, scenario, split, cycle):
        return truth + scenario.noise*stream(split, 3, cycle).normal(size=truth.shape)

    def score(self, truth, observed, scenario, d, split, cycle):
        # Predict a second noisy burden assay by plug-in normal prediction.
        repeat = truth[..., -1] + scenario.noise*stream(split, 4, cycle).normal(size=truth.shape[:2])
        predicted = ndtr((observed[..., -1]-d.cutoff)/scenario.noise)
        event = repeat > d.cutoff
        return ((predicted-event)**2).mean(1), event.mean(1)


class Profile:
    def weights(self, scenario, d, cycle):
        if scenario.shift and cycle > d.cycles//2:
            return np.array([.2, .2, .6])
        return np.array([.5, .3, .2])

    def measured(self, values, weights, cutoff):
        return self.evaluate(values, weights, cutoff)

    def evaluate(self, values, weights, cutoff):
        benefits = (1 + np.tanh(values[..., :-1]/2))/2
        return benefits, benefits @ weights, values[..., -1] <= cutoff
