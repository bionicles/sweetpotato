"""One browser library and Node adapter for model checks and the published app."""
from pathlib import Path
import json
import subprocess


def field_library():
    modules=('quality','operations','cases','model','records','landscape','nursery','tradeoffs','buyer','workview','charleston','review','transfer','stations')
    return '\n'.join(Path('field',f'{name}.js').read_text() for name in modules)


def execute(entry,inputs):
    source=field_library()+'\n'+Path('checks',entry+'.cjs').read_text()
    run=subprocess.run(['node','-e',source],input=json.dumps(inputs),text=True,capture_output=True)
    if run.returncode:
        raise RuntimeError(run.stderr[-2000:])
    return json.loads(run.stdout) if run.stdout else None
