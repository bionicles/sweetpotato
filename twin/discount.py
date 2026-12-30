"""SP-02 extends the composition root without changing the simulator."""
from functools import partial
from scipy.special import ndtr
from .model import Profile
from .policy import ELITE, Select


class Discount(Profile):
    def __init__(self, exponent, noise):
        self.exponent, self.noise = exponent, noise

    def measured(self, values, weights, cutoff):
        benefits, score, passed = self.evaluate(values, weights, cutoff)
        prob = ndtr((cutoff-values[..., -1])/self.noise)
        return benefits, score * prob**self.exponent, passed


def discount_grid(k):
    return [ELITE], [
        Select(f'discount-{power}', 0, None, partial(Discount, power))
        for power in (.25, .5, 1, 2)]
