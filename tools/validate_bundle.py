#!/usr/bin/env python3
from pathlib import Path
import json
root = Path(__file__).resolve().parents[1]
required = [
    'index.html', 'server.py', 'src/app.js', 'src/presets.js', 'src/videoMux.js',
    'shaders/hyper59.vert.glsl', 'shaders/hyper59.frag.glsl', 'docs/UNIFORMS.md', 'config/dimensions59.json'
]
missing = [p for p in required if not (root / p).exists()]
if missing:
    raise SystemExit('missing: ' + ', '.join(missing))
conf = json.loads((root / 'config/dimensions59.json').read_text())
assert len(conf['dimensions']) == 59, 'expected 59 dimensions'
frag = (root / 'shaders/hyper59.frag.glsl').read_text()
assert '#define MAX_DIM 59' in frag
print('ok: shader-3d-59d-flowmux-bundle validated')
