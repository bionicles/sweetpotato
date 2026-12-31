"""Exploratory rules for SP-04. These functions receive only measured data."""
from functools import partial

import numpy as np

from .discount import discount_grid
from .model import gather
from .policy import Select, front, policies, top


def tournament(x, scores, eligible, lottery, *, count):
    # Round-robin assignment of a random permutation to eight disjoint groups.
    order = top(lottery, eligible, scores.shape[1])
    shuffled = gather(np.where(eligible, scores, -np.inf), order)
    padded = np.pad(shuffled, ((0, 0), (0, -scores.shape[1] % count)), constant_values=-np.inf)
    rows = padded.reshape(len(scores), -1, count).argmax(axis=1)
    winners = gather(order, rows*count + np.arange(count))
    mask = np.zeros_like(eligible)
    np.put_along_axis(mask, winners, True, axis=1)
    return mask.astype(float)


def rank_lottery(x, scores, eligible, lottery):
    order = top(scores, eligible, scores.shape[1])
    ranks = np.argsort(order, axis=1) + 1
    # Independent exponential waiting times give weighted draws without replacement.
    return np.log1p(-lottery) * ranks**1.5


def gaps(x, group):
    distance = np.zeros(group.shape)
    last = (group.sum(axis=1) - 1)[:, None]
    positions = np.arange(x.shape[1])
    for trait in x.transpose(2, 0, 1):
        order = top(-trait, group, x.shape[1])
        values = gather(trait, order)
        span = np.take_along_axis(values, last, axis=1) - values[:, :1]
        gap = np.roll(values, -1, axis=1) - np.roll(values, 1, axis=1)
        gap /= np.where(span > 0, span, 1)
        gap[(positions == 0) | (positions == last)] = np.inf
        gap = np.where((span > 0) & (positions <= last), gap, 0)
        distance += gather(gap, np.argsort(order, axis=1))
    return distance


def spread(x, scores, eligible, lottery, *, count):
    if np.any(eligible.sum(1) < count):
        raise ValueError('not enough eligible candidates')
    pool = eligible.copy()
    selected = np.zeros_like(pool)
    result = np.zeros_like(scores)
    while (selected.sum(1) < count).any():
        group = front(x, pool)
        room = count - selected.sum(1)
        # Only the group straddling the capacity boundary needs a spacing rule.
        partial = (room > 0) & (group.sum(1) > room)
        full = (room > 0) & ~partial
        result[group & full[:, None]] = x.shape[2]+3
        if partial.any():
            sub = group[partial]
            result[partial] = np.where(sub, np.minimum(gaps(x[partial], sub), x.shape[2]+1)+1,
                                       result[partial])
        selected |= group & (room > 0)[:, None]
        pool &= ~group
    return result


def techniques(k):
    controls, grid = policies(k)
    _, discount = discount_grid(k)
    return [*controls, *(p for p in grid if p.name.startswith('lottery-') or p.name == 'pareto-4'),
            discount[0], Select('tournament', k, partial(tournament, count=k)),
            Select('rank', k, rank_lottery), Select('spread', k, partial(spread, count=k)),
            Select('spread-2', 2, partial(spread, count=2))]
