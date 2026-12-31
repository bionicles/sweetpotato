"""Paired synthetic worlds. Only the view in rules.py is passed to selection."""
from dataclasses import dataclass
from math import comb
import numpy as np
from ..model import Design, Dosage, Profile, gather, stream, gamete

D = Design(cycles=300)
CROP = Dosage()
PROFILE = Profile()
GROUPS, WIDTH = 4, 3
TRAITS = GROUPS*WIDTH
NOISE = .65
TARGETS = np.full((GROUPS, TRAITS), .15/(TRAITS-WIDTH))
for i in range(GROUPS):
    TARGETS[i, i*WIDTH:(i+1)*WIDTH] = .85/WIDTH

# Exactly 20 equally probable draws for sampling three of six copies.
TOTAL = comb(D.ploidy, D.ploidy//2)
TABLE = gamete(np.broadcast_to(np.arange(D.ploidy+1, dtype=np.uint8)[:,None],
                               (D.ploidy+1, TOTAL)), (np.arange(TOTAL)+.5)/TOTAL, D.ploidy)


@dataclass
class World:
    seed: int
    founders: np.ndarray
    state: tuple
    initial: np.ndarray
    diversity: np.ndarray
    target: np.ndarray
    dates: np.ndarray

    def __len__(self):
        return len(self.founders)


def make(seed, n):
    founders, (center, _) = CROP.start(D, n, seed)
    founders = founders.astype(np.uint8)
    rng = stream(seed, 11)
    common = rng.normal(size=(n, D.loci, GROUPS))
    conflict = (common-common.mean(2, keepdims=True))/np.sqrt(1-1/GROUPS)
    benefit = .8*np.repeat(conflict, WIDTH, axis=2) + .6*rng.normal(size=(n, D.loci, TRAITS))
    burden = .2*benefit[:, :, :1]+np.sqrt(.96)*rng.normal(size=(n, D.loci, 1))
    effects = np.concatenate([benefit, burden], axis=2)
    effects /= np.sqrt((center*(1-center/D.ploidy)) @ (effects**2))
    initial = np.sort(rng.random((n, D.candidates)).argsort(axis=1)[:, :D.parents], axis=1)
    dates = np.arange(51, D.cycles, 50)+rng.integers(-9, 10, size=(n, 5))
    target = np.zeros((n, D.cycles), dtype=int)
    for switch in dates.T:
        jump = rng.integers(1, GROUPS, size=n)
        target += (np.arange(1, D.cycles+1) >= switch[:, None])*jump[:, None]
    return World(seed, founders, (center, effects), gather(founders, initial),
                 CROP.diversity(founders, D), target % GROUPS, dates)


def children(parents, seed, generation):
    rng = stream(seed, 12, generation)
    shape = (len(parents), D.candidates)
    left = rng.integers(D.parents, size=shape)
    right = (left+rng.integers(1, D.parents, size=shape)) % D.parents
    def half(idx):
        u = rng.integers(TOTAL, size=(*shape, D.loci), dtype=np.uint8)
        return TABLE[gather(parents, idx), u]
    return half(left)+half(right)


def cohort(world, parents, generation, bank):
    g = children(parents, world.seed, generation)
    if bank and generation % 5 == 0:
        idx = stream(world.seed, 13, generation).integers(D.candidates, size=(len(world), 2))
        g[:, -2:] = gather(world.founders, idx)
    return g
