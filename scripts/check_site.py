#!/usr/bin/env python3
"""Check a built static site without contacting any service."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re
import sys

PROJECT = Path(__file__).resolve().parents[1]
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else PROJECT / '_site'

class Page(HTMLParser):
    def __init__(self, text):
        self.references = []
        self.ids = set()
        self.images = []
        self.headings = 0
        super().__init__()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        if tag == 'h1':
            self.headings += 1
        if tag == 'img':
            self.images.append(attrs)
        for key in ('href', 'src', 'poster'):
            if attrs.get(key):
                self.references.append((key, attrs[key]))

errors = []
pages = {p: Page(p.read_text()) for p in ROOT.rglob('*.html')}
count = 0
for path, page in pages.items():
    if page.headings != 1:
        errors.append(f'{path.relative_to(ROOT)} needs exactly one h1.')
    if any('alt' not in image for image in page.images):
        errors.append(f'{path.relative_to(ROOT)} has an image without alt text.')
    for kind, reference in page.references:
        parsed = urlsplit(reference)
        if parsed.scheme or parsed.netloc:
            if kind in ('src', 'poster'):
                errors.append(f'{path.relative_to(ROOT)} loads an external resource: {reference}')
            continue
        target = (ROOT / unquote(parsed.path).lstrip('/')).resolve() if parsed.path.startswith('/') else ((path.parent / unquote(parsed.path)).resolve() if parsed.path else path)
        if target.is_dir():
            target = target / 'index.html'
        count += 1
        if not target.is_relative_to(ROOT) or not target.is_file():
            errors.append(f'{path.relative_to(ROOT)}: missing/invalid target {reference}')
        elif parsed.fragment and target in pages and unquote(parsed.fragment) not in pages[target].ids:
            errors.append(f'{path.relative_to(ROOT)}: missing anchor {reference}')
    if '/Users/' in path.read_text():
        errors.append(f'{path.relative_to(ROOT)} contains a local machine path.')

for relative in ('index.html', 'villa/index.html', 'paradise/index.html', 'echo/index.html', 'verde/index.html'):
    if not (ROOT / relative).is_file():
        errors.append(f'Missing required page: {relative}')
for relative in ('shared/booking-config.js', 'verde/booking-config.js'):
    text = (ROOT / relative).read_text()
    if re.search(r'\benabled\s*:\s*true\b', text):
        errors.append(f'{relative}: this informational release must keep external inquiry delivery disabled.')
    if "mode: 'inquiry-only'" not in text:
        errors.append(f'{relative}: inquiry-only policy is missing.')
for slug in ('villa', 'paradise', 'echo'):
    html = (ROOT / slug / 'index.html').read_text()
    if re.search(r'event[- ]space|event rental', html, re.I):
        errors.append(f'{slug}: event rentals are reserved for Verde.')
for path in ROOT.rglob('*'):
    if path.is_file() and path.suffix.lower() in ('.md', '.zip', '.heic', '.mov', '.py'):
        errors.append(f'Non-public source/document leaked into export: {path.relative_to(ROOT)}')

if errors:
    print('\n'.join(errors), file=sys.stderr)
    raise SystemExit(1)
print(f'Checked {len(pages)} HTML pages and {count} local references; no broken targets or unintended public documents. Inquiry delivery remains disabled.')
