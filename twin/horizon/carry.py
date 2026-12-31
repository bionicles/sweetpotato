"""SP-08. Vary the past. Use one common selection rule in both future branches."""
from concurrent.futures import ProcessPoolExecutor
import json
import numpy as np
from ..study import OUT, write
from ..model import stream
from .engine import run, step, METRICS
from .world import make, children, GROUPS
from .rules import comparison, Mixture
from .forks import BURN, LENGTH
from .study import TEST, ROOT


def history(rule):
    world = make(76, TEST)
    past, start, active = run(world, rule, False, False, BURN)
    target = stream(76, 22).integers(1, GROUPS, size=TEST)
    results = np.empty((2, TEST, LENGTH, len(METRICS)))
    for t in [0, 1]:
        parents, alive = start, active
        for i in range(LENGTH):
            generation = BURN+i+1
            g = children(parents, 76, generation)
            parents, alive, results[t,:,i] = step(
                world, g, alive, Mixture(0), generation, target*t, np.full(TEST, i))
    return past, results


def carry(out=OUT/'SP08', lock_path=ROOT/'choice.json'):
    out.mkdir(exist_ok=True, parents=True)
    lock = json.loads(lock_path.read_text())
    names = ['random-0', lock['fixed'], lock['adaptive'], 'tournament', 'front',
             'spread', 'novel-8', 'novel-2', 'distant', 'niches']
    rules = {r.name:r for r in comparison(lock)}
    with ProcessPoolExecutor(max_workers=4) as pool:
        past, results = zip(*pool.map(history, [rules[k] for k in names]))
    write(out/'design.json', dict(arms=names, schedules=['stable','shift'], worlds=TEST,
                                   metrics=METRICS, seed=76))
    np.savez_compressed(out/'carry.npz', past=np.stack(past), runs=np.stack(results))


if __name__ == '__main__':
    carry()
