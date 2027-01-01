"""Replay in a separate tree and compare evidence byte by byte."""
from filecmp import cmp
from twin.study import study, OUT
from twin.analysis import summarize
from twin.render import render
from twin.field import benchmark
from twin.requirements import study as screen_study
from twin.calendar import study as work_study
from twin.carolina import study as station_study
from twin.charleston import study as local_study
from twin.compare import compare
from twin.horizon.replay import reproduce
from pathlib import Path
from twin.islands.study import development, validation
from twin.islands.analysis import analyze
from twin.islands.delay import delay


def replay():
    target = Path('.build/replay/reports')
    for name, root in [('SP01', target), ('SP02', target/'SP02')]:
        for phase in ('development', 'validation'):
            study(phase, root, study_id=name)
        summarize(root)
    compare(target/'SP04')
    reproduce(target)
    development(target/"SP10")
    validation(target/"SP10")
    analyze(target/"SP10")
    delay(target/"SP10")
    benchmark(target)
    screen_study(target)
    work_study(target)
    local_study(target)
    station_study(target)
    render(target)
    compare_outputs(target)


def compare_outputs(target):
    outputs = {p.relative_to(OUT) for p in OUT.rglob('*') if p.suffix in ('.json', '.csv', '.npy', '.npz', '.html')}
    outputs.update([Path('../docs/index.html'),Path('../docs/research.html')])
    for rel in sorted(outputs):
        if not cmp(OUT/rel, target/rel, shallow=False):
            raise ValueError(f'Drift in {rel}')
    print(f'Replayed and matched {len(outputs)} files.')


if __name__ == '__main__':
    replay()
