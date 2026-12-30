"""SP-01 composition root. Run developmental search and validation separately."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from pathlib import Path
import json
import numpy as np

from .model import Assay, Design, Dosage, Profile, Scenario
from .policy import policies
from .engine import simulate, METRICS

DESIGN = Design()
CELLS = [Scenario(noise, shift) for shift in (False, True) for noise in (.45, 1.10)]
SPLITS = {"development": (1, 48), "validation": (2, 192)}
OUT = Path('reports')


def run(task):
    policy, scenario, split, n = task
    return simulate(DESIGN, scenario, policy, n, split, crop=Dosage(), assay=Assay(), profile=Profile())


def write(path, obj):
    path.write_text(json.dumps(obj, indent=2, allow_nan=False)+'\n')


def study(phase, out=OUT, workers=4):
    out.mkdir(exist_ok=True, parents=True)
    split, n = SPLITS[phase]
    controls, grid = policies(DESIGN.parents)
    lock = out/'choice.json'
    if phase == "validation":
        chosen = json.loads(lock.read_text())['chosen']
        grid = [next(p for p in grid if p.name == chosen)]
    arms = controls + grid
    tasks = [(p, s, split, n) for p in arms for s in CELLS]
    with ProcessPoolExecutor(max_workers=workers) as pool:
        arr = np.stack(list(pool.map(run, tasks))).reshape(
            len(arms), len(CELLS), n, DESIGN.cycles, len(METRICS))
    names = [p.name for p in arms]
    write(out/f'{phase}.json', dict(design=asdict(DESIGN), arms=names,
          scenarios=[s.name for s in CELLS], metrics=METRICS, split=split, worlds=n))
    np.save(out/f'{phase}.npy', arr)
    if phase == 'development':
        means = dict(zip(names, arr[..., -1, METRICS.index('value')].mean(axis=(1, 2))))
        decision = dict(chosen=max((p.name for p in grid), key=means.get), terminal=means)
        write(lock, decision)
        print(decision)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=SPLITS)
    parser.add_argument('--out', type=Path, default=OUT)
    args = parser.parse_args()
    study(args.phase, args.out)
