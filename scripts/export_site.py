#!/usr/bin/env python3
"""Export only public web resources. No packages or network connections."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '_site'
EXTENSIONS = {'.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.svg', '.webp', '.ico', '.mp4', '.webm', '.woff', '.woff2'}
DIRECTORIES = ('assets', 'shared', 'villa', 'paradise', 'echo', 'verde')

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
shutil.copyfile(ROOT / 'index.html', OUT / 'index.html')
for directory in DIRECTORIES:
    for source in (ROOT / directory).rglob('*'):
        if not source.is_file() or source.is_symlink() or source.suffix.lower() not in EXTENSIONS:
            continue
        relative = source.relative_to(ROOT)
        if any(part.startswith('.') for part in relative.parts):
            continue
        target = OUT / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
(OUT / '.nojekyll').touch()
(OUT / '404.html').write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · Moksha Group</title><link rel="stylesheet" href="/shared/group.css"></head><body><main class="page-section"><p class="label">Moksha Group</p><h1>Page not found.</h1><p>The page may have moved. Explore the Moksha properties from the group home.</p><p class="hero-actions"><a class="button" href="/">Return to Moksha Group</a></p></main></body></html>''')
files = [p for p in OUT.rglob('*') if p.is_file()]
print(f'Exported {len(files)} public resources ({sum(p.stat().st_size for p in files):,} bytes) to _site.')
