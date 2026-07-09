#!/usr/bin/env python3
from __future__ import annotations
import argparse, zipfile
from pathlib import Path


def main():
    p = argparse.ArgumentParser(description='Export only shader source files as a compact pack')
    p.add_argument('--out', default='hyper59-shaders-only.zip')
    args = p.parse_args()
    root = Path(__file__).resolve().parents[1]
    with zipfile.ZipFile(root / args.out, 'w', zipfile.ZIP_DEFLATED) as z:
        for path in (root / 'shaders').glob('*.glsl'):
            z.write(path, path.relative_to(root))
        z.write(root / 'docs/UNIFORMS.md', 'docs/UNIFORMS.md')
        z.write(root / 'config/dimensions59.json', 'config/dimensions59.json')
    print(root / args.out)

if __name__ == '__main__':
    main()
