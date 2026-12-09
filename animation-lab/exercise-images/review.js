const roster=[['emerald','Émeraude'],['amethyst','Améthyste'],['sapphire','Saphir'],['rose','Quartz rose'],['gold','Or'],['amber','Ambre'],['ruby','Rubis'],['obsidian','Obsidienne'],['opal','Opale'],['spectrolite','Spectrolite']]
 .flatMap(([key,name])=>[['h','Homme'],['f','Femme']].map(([sex,label])=>[key+'-'+sex,name+' · '+label]));
const variants={
 'emerald-h:assistdip':{file:'emerald-dips-r1.webp',rev:1,note:'Essai de style 3D sur la machine du Guide. Deux prises peu séparées de profil.',labels:['Position haute','Position basse']},
 'emerald-h:press':{file:'emerald-chest-r1.webp',rev:1,note:'Essai visuel : regard et pile de poids à reprendre.'},
 'amethyst-f:press':{file:'amethyst-chest-r1.webp',rev:1,note:'Essai de déclinaison : regard corrigé, pile de poids à reprendre.'},
};
const KEY='stride-lab-image-reviews-v1';
const statuses={ok:'Validé',fix:'À reprendre',bad:'Incorrect',ready:'À vérifier',missing:'Non produit'};
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function mount(panel){
 const catalogue=JSON.parse(document.getElementById('catalog').textContent);
 const references=new Set(catalogue.map(x=>x.ref)).size;
 let reviews={};
 try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))reviews=x}catch{}
 panel.innerHTML=`
 <div class="lab-avatar-intro"><h2>Images d’exercices</h2><small>Lab V1.82</small></div>
 <p class="muted">Les poses du Guide avec les personnages STRIDE. ${catalogue.length} mouvements et variantes du Lab, issus de ${references} fiches. Les animations se valident séparément.</p>
 <div class="img-review-tools">
 <label>Personnage<select data-pick="avatar"></select></label>
 <label>Statut<select data-pick="filter"><option value="">Tous les statuts</option><option value="present">Images disponibles</option><option value="ready">À vérifier</option><option value="ok">Validé</option><option value="fix">À reprendre</option><option value="bad">Incorrect</option><option value="missing">Non produit</option></select></label>
 <label>Rechercher un mouvement<input type="search" data-pick="search" placeholder="Ex. Chest Press"></label>
 <label>Exercice<select data-pick="move"></select></label>
 </div>
 <p data-part="count" class="muted" role="status"></p><div data-part="detail"></div>
 <div class="img-review-nav"><button type="button" data-step="-1">← Précédent</button><button type="button" data-step="1">Suivant →</button></div>
 <p class="muted" data-part="save" role="status">Les avis sont enregistrés sur cet appareil, sans synchronisation avec les animations.</p>
 <button type="button" data-export>Exporter mes avis images</button>`;
 const q=x=>panel.querySelector(x),avatar=q('[data-pick=avatar]'),filter=q('[data-pick=filter]'),search=q('[data-pick=search]'),move=q('[data-pick=move]'),detail=q('[data-part=detail]'),notice=q('[data-part=save]');
 let rows=[],pose='both';
 avatar.replaceChildren(...roster.map(([key,label])=>new Option(label,key)));
 const asset=id=>variants[avatar.value+':'+id];
 const reviewKey=(id,v)=>avatar.value+':'+id+':r'+v.rev;
 const state=id=>{const v=asset(id);return v?(reviews[reviewKey(id,v)]?.status||'ready'):'missing'};
 function refresh(preferred=move.value||'press'){
  const term=norm(search.value.trim());
  rows=catalogue.filter(x=>(!term||norm(x.name+' '+x.group).includes(term))&&(!filter.value||(filter.value==='present'?!!asset(x.id):state(x.id)===filter.value)));
  move.replaceChildren(...rows.map(x=>new Option(x.name,x.id)));
  if(rows.some(x=>x.id===preferred))move.value=preferred;
  move.disabled=!rows.length;
  const built=catalogue.filter(x=>asset(x.id)).length,valid=catalogue.filter(x=>state(x.id)==='ok').length;
  q('[data-part=count]').textContent=built+' / '+catalogue.length+' disponibles · '+valid+' validé'+(valid===1?'':'s')+' · '+rows.length+' résultat'+(rows.length===1?'':'s');
  render();
 }
 function render(){
  const index=rows.findIndex(x=>x.id===move.value),x=rows[index];
  q('[data-step="-1"]').disabled=index<=0;q('[data-step="1"]').disabled=index<0||index>=rows.length-1;
  detail.replaceChildren();
  if(!x){detail.textContent='Aucun exercice ne correspond à ces filtres.';return;}
  const heading=document.createElement('h3');heading.textContent=x.name;
  const progress=document.createElement('p');progress.className='muted';progress.textContent=statuses[state(x.id)]||statuses.ready;
  detail.append(heading,progress);
  const v=asset(x.id);
  if(v){
   const note=document.createElement('p');note.textContent=v.note;detail.append(note);
   const toggles=document.createElement('div');toggles.className='img-review-pose';
   const frame=document.createElement('div');frame.className='img-review-frame';
   const img=new Image();img.src='./exercise-images/'+v.file;img.alt=x.name+' avec '+avatar.selectedOptions[0].textContent+' : départ et arrivée';frame.append(img);
   const options=[['both','Comparer'],['left',v.labels?.[0]||'Départ'],['right',v.labels?.[1]||'Arrivée']];
   const selectPose=()=>{frame.dataset.pose=pose;for(const b of toggles.children)b.setAttribute('aria-pressed',String(b.value===pose));};
   for(const [key,label] of options){const b=document.createElement('button');b.type='button';b.value=key;b.textContent=label;b.onclick=()=>{pose=key;selectPose()};toggles.append(b);}
   selectPose();detail.append(toggles,frame);
   const review=document.createElement('div');review.className='img-review-tools';
   const label=document.createElement('label');label.textContent='Ton avis';const picker=document.createElement('select');picker.setAttribute('aria-label','Ton avis');
   picker.replaceChildren(...['ready','ok','fix','bad'].map(key=>new Option(statuses[key],key)));picker.value=state(x.id);label.append(picker);review.append(label);
   const memo=document.createElement('textarea');memo.setAttribute('aria-label','Commentaire');memo.placeholder='Note un détail à corriger…';memo.maxLength=1600;memo.value=reviews[reviewKey(x.id,v)]?.note||'';
   const button=document.createElement('button');button.type='button';button.textContent='Enregistrer l’avis';
   button.onclick=()=>{const key=reviewKey(x.id,v),updated={...reviews,[key]:{status:picker.value,note:memo.value.trim(),at:new Date().toISOString()}};
    try{localStorage.setItem(KEY,JSON.stringify(updated));reviews=updated;notice.textContent='Avis enregistré sur cet appareil.';refresh(x.id);}catch{notice.textContent='Enregistrement impossible sur cet appareil.';}};
   detail.append(review,memo,button);
  }else{
   const msg=document.createElement('p');msg.textContent='L’illustration de ce personnage n’est pas encore disponible pour cet exercice.';detail.append(msg);
  }
  if(x.images?.length){const box=document.createElement('details'),title=document.createElement('summary');title.textContent='Comparer au mannequin du Guide';box.append(title);
   box.addEventListener('toggle',()=>{if(!box.open||box.children.length>1)return;
    const refs=document.createElement('div');refs.className='img-review-ref';
    for(const source of x.images){if(!/^(?:https:\/\/|data:image\/)/i.test(source.url))continue;const fig=document.createElement('figure'),i=new Image(),caption=document.createElement('figcaption');i.loading='lazy';i.src=source.url;i.alt=source.label||x.name;caption.textContent=source.label||'Référence';fig.append(i,caption);refs.append(fig);}box.append(refs);});
   detail.append(box);
  }
 }
 for(const s of [avatar,filter,search])s.addEventListener(s===search?'input':'change',()=>refresh());
 move.addEventListener('change',()=>{pose='both';render();});
 for(const b of panel.querySelectorAll('[data-step]'))b.onclick=()=>{const index=move.selectedIndex+Number(b.dataset.step);if(index>=0&&index<rows.length){move.selectedIndex=index;pose='both';render();detail.querySelector('h3')?.scrollIntoView({block:'nearest'});}};
 q('[data-export]').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schema:'stride-lab-image-reviews-v1',reviews},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='stride-lab-avis-images.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
 refresh('press');
}
