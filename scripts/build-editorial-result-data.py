#!/usr/bin/env python3
"""Create compact plotting inputs from existing archived CSVs; never run simulations."""
import csv
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'thesis/figures/data'

def read(name):
    with (DATA / name).open(newline='') as stream:
        return list(csv.DictReader(stream))

def write(name, fields, rows):
    with (DATA / name).open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

rows = []
for row in read('engineering_recovery_departure_diagnostic.csv'):
    if row['scope'] != 'depth':
        continue
    assigned = int(row['runs'])
    recovered = int(row['sustained_return_runs'])
    eligible = int(row['return_paths_with_followup_runs'])
    departed = int(row['later_departure_paths'])
    assert 0 <= departed <= eligible <= recovered <= assigned
    rows.append(dict(depth_id=len(rows)+1, depth=float(row['depth_scale']), assigned=assigned,
                     recovered=recovered, eligible=eligible, departed=departed))
assert len(rows) == 3
write('editorial_recovery_counts.csv', ['depth_id', 'depth', 'assigned', 'recovered', 'eligible', 'departed'], rows)
rows = []
for row in read('h3_by_condition.csv'):
    if row['region'] == 'primary':
        rows.append(dict(condition_id=len(rows)+1, mae_map=row['mae_map'],
                         mae_persistence=row['mae_persistence'], mae_scalar_ar=row['mae_scalar_ar']))
assert len(rows) == 4
write('editorial_map_comparison.csv', ['condition_id', 'mae_map', 'mae_persistence', 'mae_scalar_ar'], rows)
print('Built two editorial plot tables from existing archived summaries; no new simulations.')
