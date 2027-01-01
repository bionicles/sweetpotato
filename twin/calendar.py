"""SP-13. Replay operational scenarios in the offline planner engine."""
import json
from pathlib import Path
import subprocess
from .analysis import export
from .study import OUT
from .field import pack
from .render import field_library


def study(out=OUT):
    source=field_library()+'\n'+Path('checks/calendar.cjs').read_text()
    result=subprocess.run(['node','-e',source],check=True,input=json.dumps(pack(out)),text=True,capture_output=True)
    rows=json.loads(result.stdout)
    dest=out/'SP13'
    dest.mkdir(exist_ok=True,parents=True)
    export(rows,dest/'calendar.csv')
    return rows


if __name__=='__main__':
    study()
