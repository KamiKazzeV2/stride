#!/usr/bin/env python3
"""Stage a release candidate apart from the source Demo and Lab."""
import argparse, json, re, shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--icon',type=Path,required=True)
a=p.parse_args()
src,dst=a.source.resolve(),a.output.resolve()
if src==dst or src in dst.parents or dst.exists():
    p.error('Choose a new, separate output directory')
demo_version=(src/'VERSION').read_text().strip()
version=(Path(__file__).with_name("stride-official-version.txt")).read_text().strip()
cache_revision="catalogue-4"
label="1.0" if version=="1.0.0" else version
if not re.fullmatch(r'[1-9]\d*\.\d+\.\d+',version):
    raise ValueError(f'Unsupported official version: {version}')
shutil.copytree(src,dst,ignore=shutil.ignore_patterns('tests','avatars-validation.html'))
def edit(name, func):
    file=dst/name
    file.write_text(func(file.read_text()))
def index(s):
    old='name="application-version" content="'+demo_version+'"'
    assert s.count(old)==1
    s=s.replace(old,'name="application-version" content="'+version+'"')
    start=s.index('const strideStorageKey=')
    end=s.index(';let d=',s.index('const key=strideMigrateStorage',start))
    s=s[:start]+"""const strideStorageKey='stride-officiel-web-v1';
function strideBackupKindAllowed(kind){return kind===strideStorageKey}
const key=strideStorageKey"""+s[end:]
    for old,new in {
        "||{'ON AIR Pessac':{absent:[]}}":"||{}",
        "gymAPI('demo_gyms?":"gymAPI('stride_v1_gyms?",
        "gymAPI('demo_equipment?":"gymAPI('stride_v1_equipment?",
        "await gymAPI('rpc/stride_absence_catalogue').catch(()=>null)":"await gymAPI('rpc/stride_v1_catalogue_reviews').catch(()=>null)",
        "Catalogue commun en lecture. Les modifications restent sur cet appareil. Tes réglages et performances restent personnels.":"Les salles et les équipements publiés sont communs. Ton profil, tes séances et tes performances restent personnels.",
        "Catalogue commun à jour · modifications sur cet appareil":"Catalogue commun à jour",
        "Tous les équipements sont présumés disponibles. Le catalogue commun est consultable ici. Tes modifications restent sur cet appareil. Les exercices dépendants sont automatiquement exclus.":"Par défaut, les équipements sont présumés disponibles. Une présence peut être confirmée ; il faut deux signalements pour confirmer une absence dans le catalogue.",
        "onchange=\"inventoryStatus(":"onchange=\"strideOfficialInventoryStatus(",
        "+btn('Ajouter une salle',\"document.getElementById('dashsettings').remove();addGym()\")":"+btn('Ajouter une salle',\"document.getElementById('dashsettings').remove();addGym()\")+strideOfficialShareControls()",
        " strideApplyReportedAbsence(facilities,votes);":" stridePreserveConfirmedAbsence(facilities,rows);\n strideApplyReportedAbsence(facilities,votes);",
        "strideReportAbsenceDialog(gym,equipment);":"strideReportAbsenceDialog(gym,equipment,a);",
        "(g.reportReview?.includes(k)&&!g.absent.includes(k)?' · À vérifier':'')":"(g.reportReview?.includes(k)?' · À vérifier':'')",
        'STRIDE Démo':'STRIDE',
        'Démo actualisée.':'STRIDE actualisé.',
        'stride-demo-last-refresh':'stride-officiel-last-refresh',
        'stride-profiles-backup-v1':'stride-officiel-profiles-backup-v1',
        "try{localStorage.removeItem('stride-youtube-api-key')}catch(e){}":'',
        'Actualiser la démo':'Actualiser STRIDE',
    }.items(): s=s.replace(old,new)
    assert s.count('esc(strideBuildVersion())')==2
    return s.replace('esc(strideBuildVersion())','esc('+json.dumps(label)+')')
edit('index.html',index)
edit('sw.js',lambda s:re.sub(r"const C='[^']+'","const C='stride-officiel-shell-v"+version+'-'+cache_revision+"'",s,count=1)
    .replace("startsWith('coach-demo2-')","startsWith('stride-officiel-shell-')")
    .replace("stride-demo-illustrations-v7-1","stride-officiel-illustrations-v7-1")
    .replace("stride-demo-avatars-v1","stride-officiel-avatars-v1"))
edit('stride-offline-media.js',lambda s:s.replace('stride-demo-illustrations-v7-1','stride-officiel-illustrations-v7-1').replace('la Démo en ligne','STRIDE en ligne'))
# Official-only contributions; the Demo keeps its own code and catalogue.
shutil.copyfile(Path(__file__).with_name('stride-official-catalogue.js'),dst/'stride-gym-reports.js')
def manifest(s):
    x=json.loads(s)
    x.update(name='STRIDE',short_name='STRIDE',id='./',description='Un pas de plus, à chaque séance.')
    return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
edit('manifest.webmanifest',manifest)
(dst/'VERSION').write_text(version+'\n')
first_release_notes=['Première version officielle de STRIDE, avec un stockage de profils, de programmes et de séances indépendant de la Démo.',
               'Programmes guidés à la salle et à la maison ; reprise de séance et suivi dans le journal.',
               'Vingt avatars et dix thèmes, dont Spectrolite, avec évolution liée à la progression.',
               'Objectifs : le coach comprend mieux les préparations sportives et les priorités écrites librement, avant confirmation.']
release_notes=['Catalogue officiel commun : partage de salles et confirmation des équipements sans compte ni code.',
               'Le premier signalement d’absence indique « À vérifier » ; un deuxième signalement confirme l’absence, y compris par la même personne lors d’une autre séance.',
               'Aucune salle de la Démo ni aucune information de profil n’est publiée.']
def changelog(s):
    s=s.replace('## V1.0.0\n','## Démo V1.0.0\n',1)
    return s.replace('# STRIDE Démo — Notes de version','# STRIDE — Notes de version\n\n## V'+label+'\n'+''.join('- '+x+'\n' for x in first_release_notes+release_notes)+'\n## Historique de la Démo',1)
edit('CHANGELOG.md',changelog)
def history(s):
    x=json.loads(s);x['currentVersion']=version
    x['entries']=[r for r in x['entries'] if r['version'] not in (version,'1.0.0')]
    x['entries'].insert(0,{'version':version,'displayVersion':label,'summary':first_release_notes+release_notes})
    return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
edit('release-history.json',history)
if a.icon:
    for name in ('icon-192.png','icon-512.png','apple-touch-icon.png'):
        shutil.copyfile(a.icon/name,dst/name)
shell=re.search(r'\.addAll\((\[.*?\])\)',(dst/'sw.js').read_text()).group(1)
for asset in re.findall(r"'([^']+)'",shell):
    assert (dst/asset.split('?')[0]).exists(), asset
assert 'coach-pessac-demo2-web-v1' not in (dst/'index.html').read_text()
print(f'Démo {demo_version} → candidate STRIDE {version}, separate storage, manifest and caches, assets checked')
