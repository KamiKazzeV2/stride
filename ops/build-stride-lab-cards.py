#!/usr/bin/env python3
"""Build a read-only Lab preview from the exact published Demo power card."""
import re
import sys
from pathlib import Path

demo, lab = map(Path, sys.argv[1:])
source = (demo / 'index.html').read_text()
version = (demo / 'VERSION').read_text().strip()
assert re.fullmatch(r'\d+\.\d+\.\d+', version)

def between(start, end):
    return source[source.index(start):source.index(end, source.index(start))]

styles = '\n'.join(re.findall(r'<style(?:\s[^>]*)?>.*?</style>', source, re.S))
names = ['avatar-roster-v1.js', 'avatars-validated.js', 'avatar-amethyste-v1.js']
scripts = '\n'.join(f'<script src="./{name}?cards={version}"></script>' for name in names)
links = '\n'.join(f'<link rel="stylesheet" href="./{name}?cards={version}">' for name in [
    'stride-session-ui.css', 'avatar-roster-v1.css', 'avatars-monochrome-themes.css', 'theme-spectrolite.css'])
data = between('const powerAssets=', ';let powerAnimation') + ';'
card = between('function powerStage(p){', 'function animatePower(')
roster = between('const stridePaletteNames=', 'function strideAvatarPreviewMarkup(')
theme = between('function applyProfileTheme(){', 'function themeField(')
template = (lab / 'home-cards-frame.template').read_text()
markers = dict(VERSION=version, STYLES=styles, LINKS=links, SCRIPTS=scripts,
               CARD_SOURCE='\n'.join([data, card, roster, theme]))
out = re.sub(r'@@([A-Z_]+)@@', lambda m: markers[m[1]], template)
(lab / 'home-cards-frame.html').write_text(out)
(lab / 'home-cards-frame.template').unlink()
