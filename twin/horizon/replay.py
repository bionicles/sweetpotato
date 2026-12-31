"""Build long-run evidence into a provided location."""
from .study import training, validation
from .forks import forks
from .timing import timing, delayed
from .carry import carry
from .analysis import analyze


def reproduce(root):
    out = root/'SP05'
    training(out)
    validation(out)
    forks(root/'SP06')
    for name, fn in [('SP07', timing), ('SP08', carry), ('SP09', delayed)]:
        fn(root/name, out/'choice.json')
    analyze(root)
