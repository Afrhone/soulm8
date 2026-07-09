#!/usr/bin/env python3
from __future__ import annotations
import argparse, json, zipfile, shutil
from pathlib import Path

VIDEO_EXT = {'.mp4', '.mov', '.webm', '.m4v'}

def safe_name(name: str) -> str:
    base = Path(name).name.replace(' ', '_')
    keep = []
    for ch in base:
        keep.append(ch if ch.isalnum() or ch in '._-()' else '_')
    return ''.join(keep)

def main():
    p = argparse.ArgumentParser(description='Import FLOWMUX videos into media/flowmux for shader video textures')
    p.add_argument('source', help='FLOWMUX.zip or extracted FLOWMUX directory')
    p.add_argument('--out', default='media/flowmux')
    p.add_argument('--mode', default='extract', choices=['extract','symlink-or-extract'])
    args = p.parse_args()

    src = Path(args.source).expanduser().resolve()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    entries = []

    if src.is_file() and src.suffix.lower() == '.zip':
        with zipfile.ZipFile(src) as z:
            for info in z.infolist():
                n = info.filename
                if info.is_dir() or n.startswith('__MACOSX/') or Path(n).name.startswith('._'):
                    continue
                if Path(n).suffix.lower() not in VIDEO_EXT:
                    continue
                target = out / safe_name(n)
                with z.open(info) as r, target.open('wb') as w:
                    shutil.copyfileobj(r, w)
                entries.append({'filename': target.name, 'url': f'./media/flowmux/{target.name}', 'size_bytes': target.stat().st_size})
    elif src.is_dir():
        for file in src.rglob('*'):
            if file.name.startswith('._') or '__MACOSX' in file.parts or file.suffix.lower() not in VIDEO_EXT:
                continue
            target = out / safe_name(file.name)
            if args.mode == 'symlink-or-extract':
                if target.exists() or target.is_symlink():
                    target.unlink()
                target.symlink_to(file)
            else:
                shutil.copy2(file, target)
            entries.append({'filename': target.name, 'url': f'./media/flowmux/{target.name}', 'size_bytes': file.stat().st_size})
    else:
        raise SystemExit(f'Unsupported source: {src}')

    index = {'entries': entries, 'count': len(entries)}
    (out / 'index.json').write_text(json.dumps(index, indent=2), encoding='utf-8')
    print(f'Imported {len(entries)} videos into {out}')

if __name__ == '__main__':
    main()
