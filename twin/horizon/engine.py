"""One transition path for training, held-out horizons and intervention forks."""
import numpy as np

from ..model import gather, stream
from .rules import View
from .world import D, CROP, PROFILE, NOISE, TARGETS, cohort

METRICS = ('value', 'diversity', 'variable', 'exceed', 'random', 'active', 'candidate_value')


def step(world, g, alive, policy, generation, target, age):
    truth = CROP.latent(g, world.state)
    y = truth + NOISE*stream(world.seed, 14, generation).normal(size=truth.shape)
    weights = TARGETS[target, :, None]
    x, score, ok = PROFILE.evaluate(y, weights, D.cutoff)
    alive = alive & (ok.sum(axis=1) >= D.parents)
    p = g.mean(axis=1)/D.ploidy
    diversity = (2*p*(1-p)).mean(axis=1)
    view = View(x, score[..., 0], ok | ~alive[:, None],
                stream(world.seed, 15, generation).random(ok.shape), g,
                diversity/world.diversity, age)
    idx, random = policy(view)
    # Canonical order ensures identical sets produce identical paired descendants.
    idx = np.sort(idx, axis=1)
    if (idx.shape != (len(world), D.parents) or idx.min() < 0 or idx.max() >= D.candidates
            or (np.diff(idx, axis=1) == 0).any() or (~gather(view.eligible, idx)).any()):
        raise ValueError('invalid selection')
    _, hidden, clear = PROFILE.evaluate(truth, weights, D.cutoff)
    values = hidden[..., 0]*clear
    row = np.stack([gather(values, idx).mean(1), diversity, ((p>0)&(p<1)).sum(1),
                    (~gather(clear, idx)).mean(1), random, alive, values.mean(1)], axis=1)
    return gather(g, idx), alive, row*alive[:, None]


def run(world, policy, bank, changing, stop=D.cycles, source=None):
    alive = np.ones(len(world), bool)
    parents = world.initial
    age = np.full(len(world), D.cycles)
    target = np.zeros(len(world), int)
    history = np.empty((len(world), stop, len(METRICS)))
    for i in range(stop):
        if changing:
            current = world.target[:, i]
            age = np.where(current != target, 0, age+1)
            target = current
        g = cohort(world, parents, i+1, bank) if source is None else source(world, parents, i+1, age)
        parents, alive, history[:, i] = step(world, g, alive, policy, i+1, target, age)
    return history, parents, alive
