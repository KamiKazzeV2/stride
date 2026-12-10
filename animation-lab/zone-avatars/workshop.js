const roster=[['emerald','Émeraude'],['amethyst','Améthyste'],['sapphire','Saphir'],['rose','Quartz rose'],['gold','Or'],['amber','Ambre'],['ruby','Rubis'],['obsidian','Obsidienne'],['opal','Opale'],['spectrolite','Spectrolite']]
 .flatMap(([key,label])=>[['h','Homme'],['f','Femme']].map(([sex,name])=>[key+'-'+sex,label+' · '+name]));
const ready={
 'emerald-h':{crop:[245,547],color:'#75c382',sample:['M59 234Q69 229 81 239Q89 248 90 272Q85 296 75 318Q70 331 59 330Q53 312 51 292Q46 262 59 234Z','M63 218Q82 210 101 221L101 245Q88 259 65 250Q57 240 63 218Z']},
 'emerald-f':{crop:[233,554],color:'#75c382',sample:['M55 242Q71 234 89 248Q93 268 88 284Q79 309 68 324Q58 331 54 310L48 280Q46 260 55 242Z','M63 214Q82 205 100 217L100 247Q90 263 70 255Q55 248 63 214Z']}
};
let renderId=0;
function art(id,body,back){
 const offset=body.crop[back],mask='lab-zone-mask-'+(++renderId);
 const image='<image href="./zone-avatars/'+id+'.webp?v=1" x="-'+offset+'" width="1000" height="500"/>';
 const d=body.sample[back],opacity=back ? .38 : .62;
 const paint='<path d="'+d+'"/><path d="'+d+'" transform="translate(205 0) scale(-1 1)"/>';
 return '<svg viewBox="0 0 205 500" aria-hidden="true"><defs><mask id="'+mask+'" x="0" y="0" width="205" height="500" maskUnits="userSpaceOnUse" style="mask-type:alpha">'+image+'</mask></defs>'+image+'<g mask="url(#'+mask+')" fill="'+body.color+'" opacity="'+opacity+'">'+paint+'</g></svg>';
}
export function mount(panel){
 const css=document.createElement('style');css.textContent=`
 #labSilhouettes>h2{margin:0 0 6px}
 #labSilhouettes p{margin:8px 0}
 #labSilhouettes .zone-lab-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:380px;margin:12px auto;text-align:center}
 #labSilhouettes .zone-lab-pair figure{margin:0}
 #labSilhouettes .zone-lab-pair svg{display:block;width:100%;height:min(38vh,330px)}
 #labSilhouettes figcaption{font-size:.84rem;margin-top:5px}
 #labSilhouettes .zone-lab-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 `;
 document.head.append(css);
 panel.innerHTML='<h2>Silhouettes</h2><p>Un seul exemple pour comparer le dessin de chaque avatar. Les muscles sont vérifiés séparément.</p><label>Avatar<select id="lab-zone-avatar"></select></label><p data-zone-status aria-live="polite"></p><div data-zone-views></div><div class="zone-lab-nav"><button type="button" data-zone-step="-1">Précédent</button><button type="button" data-zone-step="1">Suivant</button></div>';
 const select=panel.querySelector('select'),status=panel.querySelector('[data-zone-status]'),view=panel.querySelector('[data-zone-views]');
 for(const [id,label] of roster)select.add(new Option(label,id));
 for(const b of panel.querySelectorAll('[data-zone-step]'))b.onclick=()=>{select.selectedIndex=(select.selectedIndex+Number(b.dataset.zoneStep)+roster.length)%roster.length;draw()};
 select.onchange=draw;
 function draw(){
  const id=select.value,body=ready[id];
  status.textContent=Object.keys(ready).length+' / '+roster.length+' silhouettes disponibles'+(body?' · Exemple : vélo assis':' · En préparation');
  view.innerHTML=body?'<div class="zone-lab-pair"><figure>'+art(id,body,0)+'<figcaption>Face · Quadriceps</figcaption></figure><figure>'+art(id,body,1)+'<figcaption>Dos · Fessiers</figcaption></figure></div>':'';
 }
 draw();
}
