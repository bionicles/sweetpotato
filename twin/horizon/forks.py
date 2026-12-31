"""SP-06. Rotate the same offers, then change only the future reproduction rule."""
from itertools import product
import numpy as np
from ..model import gather, stream
from ..study import OUT, write
from .study import TEST
from .rules import Mixture
from .engine import run, step, METRICS
from .world import make, D, children, GROUPS

MODES = ('offspring', 'copies')
OFFERS = ('wide', 'narrow', 'none')
TARGET = ('stable', 'shift')
BURN = 100
LENGTH = 20


def intervention(g, bank, offer, rotation):
    x = g.copy()
    if offer == 'wide':
        x[:, -D.parents:] = np.roll(bank, rotation, axis=1)
    elif offer == 'narrow':
        x[:, -D.parents:] = bank[:, rotation:rotation+1]
    elif offer != 'none':
        raise ValueError(offer)
    return x


def forks(out=OUT/'SP06'):
    out.mkdir(exist_ok=True, parents=True)
    world = make(73, TEST)
    elite = Mixture(0)
    _, parents, active = run(world, elite, False, False, BURN)
    pool = children(parents, world.seed, BURN+1)
    rng = stream(73, 22)
    bank_ids = rng.random((TEST, D.candidates)).argsort(1)[:, :D.parents]
    bank = gather(world.founders, bank_ids)
    targets = (np.zeros(TEST, int), rng.integers(1, GROUPS, size=TEST))
    results = np.empty((len(MODES), len(TARGET), len(OFFERS), D.parents, TEST, LENGTH, len(METRICS)))
    for m, t, o in product(range(len(MODES)), range(len(TARGET)), range(len(OFFERS))):
        for b in range(D.parents if o != 2 else 1):
            g = intervention(pool, bank, OFFERS[o], b)
            alive = active.copy()
            for i in range(LENGTH):
                if i:
                    g = (children(selected, world.seed, BURN+1+i) if m == 0
                         else np.repeat(selected, D.candidates//D.parents, axis=1))
                selected, alive, results[m,t,o,b,:,i] = step(
                    world, g, alive, elite, BURN+1+i, targets[t], np.full(TEST, i))
        if o == 2:
            results[m,t,o] = results[m,t,o,0]
    write(out/'design.json', dict(modes=MODES, schedules=TARGET, offers=OFFERS, metrics=METRICS,
                                   rotations=D.parents, worlds=TEST, length=LENGTH, seed=73))
    np.savez_compressed(out/'branches.npz', runs=results, founder_ids=bank_ids,
                        priorities=targets[1], pool=pool, bank=bank)


if __name__ == '__main__':
    forks()
