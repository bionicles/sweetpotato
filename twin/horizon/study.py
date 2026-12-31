"""Run stages separately to keep development choices separate from validation."""
from concurrent.futures import ProcessPoolExecutor
import argparse
import json
import numpy as np
from ..study import OUT, write
from .world import make
from .engine import METRICS, run
from .rules import comparison, grid

ROOT = OUT/'SP05'
TRAIN, TEST = 32, 96
SETTINGS = ('closed-stable', 'closed-shift', 'open-stable', 'open-shift')


def task(args):
    seed, count, policy, setting = args
    w = make(seed, count)
    return run(w, policy, setting.startswith('open'), setting.endswith('shift'))[0]


def training(out=ROOT):
    out.mkdir(parents=True, exist_ok=True)
    families = grid()
    rules = sum(families, [])
    with ProcessPoolExecutor(max_workers=4) as pool:
        result = list(pool.map(task, [(71, TRAIN, r, 'open-shift') for r in rules]))
    scores = {r.name: a[:, :, 0].mean() for r, a in zip(rules, result)}
    chosen = [max((r.name for r in family), key=scores.get) for family in families]
    write(out/'choice.json', dict(fixed=chosen[0], adaptive=chosen[1], scores=scores))
    np.save(out/'development.npy', np.stack(result)[:, :, :, 0])
    print(chosen, scores[chosen[0]], scores[chosen[1]])


def validation(out=ROOT):
    lock = json.loads((out/'choice.json').read_text())
    arms = comparison(lock)
    jobs = [(72, TEST, a, s) for a in arms for s in SETTINGS]
    with ProcessPoolExecutor(max_workers=4) as pool:
        a = np.stack(list(pool.map(task, jobs, chunksize=1)))
    a = a.reshape(len(arms), len(SETTINGS), *a.shape[1:])
    world = make(72, TEST)
    write(out/'design.json', dict(arms=[r.name for r in arms], settings=SETTINGS,
                                   worlds=TEST, metrics=METRICS, seed=72))
    np.savez_compressed(out/'validation.npz', runs=a, dates=world.dates, targets=world.target)
    print('Validation shape', a.shape, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('stage', choices=['train', 'test'])
    args = parser.parse_args()
    (training if args.stage == 'train' else validation)()
