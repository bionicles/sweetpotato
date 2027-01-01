"""Parse only the narrow NOAA station extract used in this report."""
from calendar import monthrange
from pathlib import Path


def climate(path=Path('evidence/charleston.dly'), daily=False, months=range(5,10)):
    data = {}
    for line in path.read_text().splitlines():
        year, month, field = int(line[11:15]), int(line[15:17]), line[17:21]
        if line[:11] != 'USW00013880' or len(line) != 269 or field not in ('TMAX', 'PRCP'):
            raise ValueError('unexpected station, width or element')
        row = data.setdefault((year, month), dict(year=year, month=month))
        if field in row:
            raise ValueError('duplicate station month')
        days = monthrange(year, month)[1]
        slots = [line[21+8*i:29+8*i] for i in range(days)]
        series = [int(x[:5])/10 if int(x[:5]) != -9999 and x[6] == ' ' else None for x in slots]
        values = [v for v in series if v is not None]
        if daily:
            row[field] = series
            continue
        row[field+'_days'] = len(values)
        row[field] = (round(sum(values)/(days if field == 'TMAX' else 1), 3)
                      if len(values) == days else None)
    if set(data) != {(y, m) for y in range(1991, 2026) for m in months}:
        raise ValueError('station coverage changed')
    return [data[k] for k in sorted(data)]


def growing_seasons():
    records=climate(daily=True)+climate(Path('evidence/october.dly'),daily=True,months=[10])
    return sorted(records,key=lambda row:(row['year'],row['month']))
