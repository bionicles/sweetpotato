"""Shared composition root. Run developmental search and validation separately."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from pathlib import Path
import json
import numpy as np

from .model import Assay, Design, Dosage, Scenario, Profile
from .policy import policies
from .discount import discount_grid
from .engine import simulate, METRICS

DESIGN = Design()
CELLS = [Scenario(noise, shift) for shift in (False, True) for noise in (.45, 1.10)]
SPLITS = {"development": (1, 48), "validation": (2, 192)}
OUT = Path('reports')
STUDIES = {'SP01': (policies, 0), 'SP02': (discount_grid, 2)}


def measured_profile(policy, scenario):
    return policy.profile_factory(scenario.noise) if policy.profile_factory else Profile()


def run(task, observer=None):
    policy, scenario, split, n = task
    return simulate(DESIGN, scenario, policy, n, split, crop=Dosage(), assay=Assay(),
                    profile=measured_profile(policy, scenario), observer=observer)


def write(path, obj):
    path.write_text(json.dumps(obj, indent=2, allow_nan=False)+'\n')


def study(phase, out=OUT, workers=4, study_id='SP01'):
    out.mkdir(exist_ok=True, parents=True)
    split, n = SPLITS[phase]
    factory, offset = STUDIES[study_id]
    if (out/'development.json').exists():
        current = json.loads((out/'development.json').read_text())
        if current['split'] != SPLITS['development'][0]+offset:
            raise ValueError('different study in this directory')
    split += offset
    controls, grid = factory(DESIGN.parents)
    lock = out/'choice.json'
    if phase == "validation":
        chosen = json.loads(lock.read_text())['chosen']
        grid = [next(p for p in grid if p.name == chosen)]
    arms = controls + grid
    names, arr = evaluate_arms(phase, out, workers, split, n, arms)
    if phase == 'development':
        means = dict(zip(names, arr[..., -1, METRICS.index('value')].mean(axis=(1, 2))))
        decision = dict(chosen=max((p.name for p in grid), key=means.get), terminal=means)
        write(lock, decision)
        print(decision)


def evaluate_arms(phase, out, workers, split, n, arms):
    tasks = [(p, s, split, n) for p in arms for s in CELLS]
    with ProcessPoolExecutor(max_workers=workers) as pool:
        arr = np.stack(list(pool.map(run, tasks))).reshape(
            len(arms), len(CELLS), n, DESIGN.cycles, len(METRICS))
    names = [p.name for p in arms]
    write(out/f'{phase}.json', dict(design=asdict(DESIGN), arms=names,
          scenarios=[s.name for s in CELLS], metrics=METRICS, split=split, worlds=n))
    np.save(out/f'{phase}.npy', arr)
    return names, arr


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=SPLITS)
    parser.add_argument('--out', type=Path, default=OUT)
    parser.add_argument('--study', choices=STUDIES, default='SP01')
    args = parser.parse_args()
    study(args.phase, args.out, study_id=args.study)
