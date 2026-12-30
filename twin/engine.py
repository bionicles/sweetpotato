"""Pure paired evaluation. No policy registry or reporting dependencies."""
import numpy as np
from .model import gather, stream

METRICS = ('value', 'diversity', 'exceed', 'active', 'brier', 'frequency', 'assayed')


def simulate(d, s, policy, worlds, split, *, crop, assay, profile, observer=None):
    g, state = crop.start(d, worlds, split)
    alive = np.ones(worlds, dtype=bool)
    history = []
    for cycle in range(1, d.cycles+1):
        truth = crop.latent(g, state)
        observed = assay.observe(truth, s, split, cycle)
        brier, frequency = assay.score(truth, observed, s, d, split, cycle)
        weights = profile.weights(s, d, cycle)
        x, scores, passed = profile.measured(observed, weights, d.cutoff)
        assayed = alive.copy()
        alive = alive & (passed.sum(1) >= d.parents)
        # Inactive rows carry dummy indices only. Keep array sizes and streams paired.
        idx = policy(x, scores, passed.copy() | ~alive[:, None],
                     stream(split, 5, cycle).random(scores.shape), d.parents)
        if (idx.shape != (worlds, d.parents) or idx.min() < 0 or idx.max() >= d.candidates
                or (np.diff(np.sort(idx, axis=1), axis=1) == 0).any()
                or (~gather(passed, idx) & alive[:, None]).any()):
            raise ValueError("invalid selection")
        if observer is not None:
            observer(observed.copy(), weights.copy(), idx.copy(), cycle)
        _, value, clear = profile.evaluate(gather(truth, idx), weights, d.cutoff)
        history.append(np.stack([(value*clear).mean(1)*alive, crop.diversity(g, d)*assayed,
                                 (~clear).mean(1)*alive, alive, brier*assayed,
                                 frequency*assayed, assayed], axis=1))
        if cycle < d.cycles:
            g = crop.cross(gather(g, idx), d, split, cycle)
    return np.stack(history, axis=1)
