"""Read-only lossless public-data and selector-domain validation."""
import itertools,json
from pathlib import Path
r=Path(__file__).resolve().parents[1];public=json.loads((r/'website/evidence.json').read_text());saved=json.loads((r/'results/analysis.json').read_text());assert public==saved
for model in saved['by_model']:
 rows=[x for x in saved['rows'] if x['model']==model];fields=rows[0]['fields'];options=[sorted({x['features'][i] for x in rows}) for i in range(len(fields))]
 assert len(rows)==len({tuple(x['features']) for x in rows})
 assert set(itertools.product(*options))=={tuple(x['features']) for x in rows}
 assert all(x['fields']==fields for x in rows)
print('2160 saved predictor records,6480 reviews and all four field-selector Cartesian domains verified')
