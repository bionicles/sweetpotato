"""SP-13. Replay operational scenarios in the offline planner engine."""
from .analysis import export
from .study import OUT
from .field import pack
from .browser_engine import execute


def study(out=OUT):
    rows=execute('calendar',pack(out))
    dest=out/'SP13'
    dest.mkdir(exist_ok=True,parents=True)
    export(rows,dest/'calendar.csv')
    return rows


if __name__=='__main__':
    study()
