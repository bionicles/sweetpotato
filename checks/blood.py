"""Render bounded numerical fixtures, compile Blood IR and check its independent sums."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import numpy as np

BOOT = Path(os.environ['BLOOD_BOOT']).resolve()
SEED = BOOT/'seed'
RUNTIME = BOOT/'libblood_runtime_blood.a'
BUILD = Path('.build').resolve()
BUILD.mkdir(exist_ok=True)


def check(path, expected):
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f'Unexpected compiler input {path}')


def command(*args):
    return subprocess.run(args, cwd=BUILD, check=True, text=True, capture_output=True,
                          env={**os.environ, 'BLOOD_RUST_RUNTIME': str(RUNTIME)}).stdout


def verify(out):
    meta = json.loads((out/'summary.json').read_text())
    data = np.load(out/'validation.npy', allow_pickle=False)
    values = data[:, :, :, -1, meta['metrics'].index('value')]
    if values.shape[1] != 4 or values[0].size > 2000 or not ((values >= 0) & (values <= 1)).all():
        raise ValueError('fixture exceeds i32 contract')
    p, c = (np.rint(values[meta['arms'].index(name)].T * 1e6).astype(int)
            for name in (meta['chosen'], 'elite'))
    source = Path('blood/paired.blood').read_text().replace('CELL_COUNT', str(p.size))
    for field, arr in [('CONTROL_VALUES', c), ('POLICY_VALUES', p)]:
        source = source.replace(field, ','.join(map(str, arr.ravel())))
    (BUILD/'paired.blood').write_text(source)
    command(SEED, 'build', 'paired.blood', '--no-cache', '--emit', 'llvm-ir', '-o', 'paired.ll')
    command(os.getenv('LLC', 'llc-19'), '-filetype=obj', '-relocation-model=pic',
            'paired.ll', '-o', 'paired.o')
    command('gcc', 'paired.o', RUNTIME, '-Wl,-z,muldefs', '-lm', '-ldl', '-lpthread', '-o', 'audit')
    result = list(map(int, command('./audit').split()))
    diffs = (p-c).sum(axis=1)
    if result != [diffs.sum(), (diffs > 0).sum(), (diffs < 0).sum()]:
        raise ValueError(result)
    if abs(result[0]/(p.size*1e6)-meta['primary']['mean']) > 1e-6:
        raise ValueError('report mismatch')
    print(meta['chosen'], 'sum, wins, losses at fixed precision', *result)


if __name__ == '__main__':
    check(SEED, 'ad7067b6cb3024abcdb5f7c6b1dd121839690b82f2645e1a1051a260145ca822')
    check(RUNTIME, 'b46bfbc68f268cec4dd4fd26ea4fe9772cf435adc4cfe4d52c75d0a9ffe91ae0')
    for root in (Path('reports'), Path('reports/SP02')):
        verify(root)
