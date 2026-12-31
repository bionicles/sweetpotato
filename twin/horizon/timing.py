"""SP-07. Compare release calendars on a common list of founder slots."""
from concurrent.futures import ProcessPoolExecutor
import json
import numpy as np
from ..model import gather, stream
from ..study import OUT, write
from .study import TEST, ROOT
from .rules import comparison
from .world import make, D, children
from .engine import run, METRICS

CALENDARS = ('none', 'regular', 'placebo', 'triggered')


class Calendar:
    def __init__(self, world, kind):
        self.kind = kind
        self.cursor = np.zeros(len(world), int)
        self.sequence = stream(world.seed, 24).integers(D.candidates, size=(len(world), 120))
        self.independent = make(75, len(world)).dates

    def __call__(self, world, parents, generation, age):
        g = children(parents, world.seed, generation)
        if self.kind == 'none':
            return g
        if self.kind == 'regular':
            due = np.full(len(world), generation % 5 == 0)
            amount = 2
        elif self.kind == 'triggered':
            due, amount = age < 3, 8
        elif self.kind.startswith('delay-'):
            start = int(self.kind.split('-')[1])
            due, amount = (age >= start) & (age < start+12), 2
        elif self.kind == 'placebo':
            since = generation-self.independent
            due, amount = ((since >= 0) & (since < 3)).any(1), 8
        else:
            raise ValueError(self.kind)
        if due.any():
            ids = gather(self.sequence[due], self.cursor[due, None]+np.arange(amount))
            g[due, -amount:] = gather(world.founders[due], ids)
            self.cursor[due] += amount
        return g


def timed(job):
    seed, rule, name = job
    w = make(seed, TEST)
    calendar = Calendar(w, name)
    a = run(w, rule, False, True, source=calendar)[0]
    if not np.all(calendar.cursor == (0 if name == 'none' else 120)):
        raise ValueError('founder use mismatch')
    return a


def timing(out=OUT/'SP07', lock_path=ROOT/'choice.json'):
    out.mkdir(exist_ok=True, parents=True)
    lock = json.loads(lock_path.read_text())
    arms = [p for p in comparison(lock) if p.name in ['random-0', lock['adaptive'], 'tournament']]
    schedule(out, 74, arms, CALENDARS)


def delayed(out=OUT/'SP09', lock_path=ROOT/'choice.json'):
    out.mkdir(exist_ok=True, parents=True)
    lock = json.loads(lock_path.read_text())
    rule = next(r for r in comparison(lock) if r.name == lock['adaptive'])
    schedule(out, 77, [rule], ('regular', 'delay-0', 'delay-5', 'delay-15'))


def schedule(out, seed, arms, calendars):
    jobs = [(seed, r, c) for r in arms for c in calendars]
    with ProcessPoolExecutor(max_workers=4) as pool:
        runs = np.stack(list(pool.map(timed, jobs)))
    world = make(seed, TEST)
    calendar = Calendar(world, 'placebo')
    write(out/'design.json', dict(arms=[p.name for p in arms], settings=calendars,
                                   worlds=TEST, metrics=METRICS, seed=seed))
    np.savez_compressed(out/'timing.npz', runs=runs.reshape(len(arms), len(calendars), *runs.shape[1:]),
                        dates=world.dates, placebo=calendar.independent, ids=calendar.sequence)


if __name__ == '__main__':
    timing()
