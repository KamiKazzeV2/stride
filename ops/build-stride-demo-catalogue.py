#!/usr/bin/env python3
"""Stage the same catalogue UI as official; never copy official rows or keys."""
import argparse, json, re
from pathlib import Path
from stride_catalogue_build import catalogue_index, catalogue_script, demo_sql

p=argparse.ArgumentParser()
p.add_argument('stage',type=Path,nargs='?')
p.add_argument('--sql',action='store_true')
a=p.parse_args()
if a.sql:
    print(demo_sql(),end='')
    raise SystemExit(0)
if a.stage is None:
    p.error('Pass the staged Demo directory')
def edit(name,f):
    path=a.stage/name
    path.write_text(f(path.read_text()))
version=(a.stage/'VERSION').read_text().strip()
notes=['Catalogue Démo partagé sans code, distinct du catalogue officiel.',
       'Machine absente : premier signalement « À vérifier » ; le second confirme l’absence, y compris par la même personne lors d’une autre séance.']
edit('index.html',lambda s:catalogue_index(s,'demo'))
(a.stage/'stride-gym-reports.js').write_text(catalogue_script('demo'))
edit('sw.js',lambda s:re.sub(r"(const C='[^']+)(')",r"\1-catalogue-5\2",s,count=1))
def history(s):
    h=json.loads(s)
    current=next(x for x in h['entries'] if x['version']==version)
    current['summary']=[*current['summary'],*notes]
    return json.dumps(h,ensure_ascii=False,indent=2)+'\n'
edit('release-history.json',history)
edit('CHANGELOG.md',lambda s:s.replace('## V'+version+'\n','## V'+version+'\n'+''.join('- '+n+'\n' for n in notes),1))
