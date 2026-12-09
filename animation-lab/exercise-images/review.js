import {bindReviewGestures} from './review-gestures.js?v=1.84';
import {syncImageReviews,mergeImageReviews} from './review-sync.js?v=1.84';
const roster=[['emerald','Émeraude'],['amethyst','Améthyste'],['sapphire','Saphir'],['rose','Quartz rose'],['gold','Or'],['amber','Ambre'],['ruby','Rubis'],['obsidian','Obsidienne'],['opal','Opale'],['spectrolite','Spectrolite']]
 .flatMap(([key,name])=>[['h','Homme'],['f','Femme']].map(([sex,label])=>[key+'-'+sex,name+' · '+label]));
const variants={
 'emerald-h:assistdip':{file:'emerald-dips-r1.webp',rev:1,note:'Essai de style 3D sur la machine du Guide. Deux prises peu séparées de profil.',labels:['Position haute','Position basse']},
 'emerald-h:press':{file:'emerald-chest-r1.webp',rev:1,note:'Essai visuel : regard et pile de poids à reprendre.'},
 'amethyst-f:press':{file:'amethyst-chest-r1.webp',rev:1,note:'Essai de déclinaison : regard corrigé, pile de poids à reprendre.'},
};
const KEY='stride-lab-image-reviews-v1';
const OWNER=KEY+':paired-owner';
const statuses={ok:'Validé',fix:'À reprendre',bad:'Incorrect',ready:'À vérifier',missing:'Non produit'};
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
export function mount(panel){
 const catalogue=JSON.parse(document.getElementById('catalog').textContent);
 const references=new Set(catalogue.map(x=>x.ref)).size;
 let reviews={};
 try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))reviews=x}catch{}
 panel.innerHTML=`
 <div class="lab-avatar-intro"><h2>Images d’exercices</h2><small>Lab V1.84</small></div>
 <p class="muted">Les poses du Guide avec les personnages STRIDE. ${catalogue.length} mouvements et variantes du Lab, issus de ${references} fiches. Les animations se valident séparément.</p>
 <div class="img-review-tools">
 <label>Personnage<select data-pick="avatar"></select></label>
 <label>Statut<select data-pick="filter"><option value="">Tous les statuts</option><option value="present">Images disponibles</option><option value="ready">À vérifier</option><option value="ok">Validé</option><option value="fix">À reprendre</option><option value="bad">Incorrect</option><option value="missing">Non produit</option></select></label>
 <label>Rechercher un mouvement<input type="search" data-pick="search" placeholder="Ex. Chest Press"></label>
 <label>Exercice<select data-pick="move"></select></label>
 </div>
 <p data-part="count" class="muted" role="status"></p><div data-part="detail"></div>
 <div class="img-review-nav"><button type="button" data-step="-1">← Précédent</button><button type="button" data-step="1">Suivant →</button></div>
 <div class="img-review-feedback" hidden><span data-part="feedback" role="status"></span> <button type="button" data-undo>Annuler</button></div>
 <p class="muted" data-part="save" role="status">Les avis sont enregistrés sur cet appareil.</p>
 <div class="img-review-pose"><button type="button" data-sync>Synchroniser mes avis</button><button type="button" data-pair hidden>Activer la synchronisation privée</button></div>
 <button type="button" data-export>Exporter mes avis images</button>`;
 const q=x=>panel.querySelector(x),avatar=q('[data-pick=avatar]'),filter=q('[data-pick=filter]'),search=q('[data-pick=search]'),move=q('[data-pick=move]'),detail=q('[data-part=detail]'),notice=q('[data-part=save]');
 let rows=[],pose='left',undo=null,epoch=0,syncing=false,syncTimer=0,syncAgain=false,firstSync=true;
 const dirty=new Set();
 const syncButton=q('[data-sync]'),pairButton=q('[data-pair]');
 function queueSync(delay=300){
  clearTimeout(syncTimer);
  syncTimer=setTimeout(runSync,delay);
 }
 async function runSync(){
  if(syncing){syncAgain=true;return;}
  syncing=true;syncButton.disabled=true;
  const snapshot=reviews,revision=epoch,keys=new Set(dirty);
  notice.textContent='Synchronisation des avis images…';
  let result;
  try{
   const getToken=()=>localStorage.getItem('stride-animation-lab-private-token')||'';
   const token=getToken(),known=localStorage.getItem(OWNER);
   const paired=/^[a-f0-9]{64}$/.test(token);
   const owner=paired?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join(''):'';
   if((known&&owner&&known!==owner)||getToken()!==token){
    result={reviews:snapshot,state:'denied',message:'Accès privé différent · les avis précédents restent sur cet appareil.'};
   }else{
    result=await syncImageReviews(snapshot,firstSync?{}:{dirty:[...keys]});
    if(getToken()!==token)result={reviews:snapshot,state:'denied',message:'Accès privé modifié · les avis restent sur cet appareil.'};
    else if(result.state==='synced'&&owner)localStorage.setItem(OWNER,owner);
   }
  }catch{result={reviews:snapshot,state:'offline',message:'Synchronisation indisponible · les avis restent sur cet appareil.'};}
  if(result.state==='synced'){
   const current=reviews,merged=mergeImageReviews(current,result.reviews),before=JSON.stringify(current),after=JSON.stringify(merged);
   if(before!==after){try{localStorage.setItem(KEY,after);reviews=merged;if(epoch===revision&&!panel.querySelector('.img-fix-dialog[open]'))refresh();}catch{}}
   for(const key of keys)if(current[key]===snapshot[key])dirty.delete(key);
   firstSync=false;
  }
  notice.textContent=result.message;pairButton.hidden=!['unpaired','denied'].includes(result.state);
  syncButton.disabled=false;syncing=false;
  if(syncAgain){syncAgain=false;queueSync();}
 }
 syncButton.onclick=()=>queueSync(0);
 pairButton.onclick=()=>{document.getElementById('lab-tab-animations')?.click();document.getElementById('pair')?.click();queueSync(0);};
 addEventListener('online',()=>queueSync(0));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!panel.hidden)queueSync(0);});
 document.getElementById('lab-tab-images')?.addEventListener('click',()=>queueSync(0));
 for(const name of ['pointerdown','keydown','input'])panel.addEventListener(name,()=>epoch++,{capture:true});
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
 const feedback=q('.img-review-feedback');
 function saveEntry(key,status,note){
  const at=new Date(Math.max(Date.now(),(Date.parse(reviews[key]?.at)||0)+1)).toISOString();
  const updated={...reviews,[key]:{status,note:note.trim(),at}};
  try{localStorage.setItem(KEY,JSON.stringify(updated));reviews=updated;notice.textContent='Avis enregistré sur cet appareil.';dirty.add(key);queueSync();return true;}
  catch{notice.textContent='Enregistrement impossible sur cet appareil.';return false;}
 }
 function vote(x,v,status,note){
  const key=reviewKey(x.id,v),prev=reviews[key];
  if(!saveEntry(key,status,note??prev?.note??''))return;
  undo={key,prev,avatar:avatar.value,id:x.id};feedback.hidden=false;
  q('[data-part=feedback]').textContent=statuses[status]+' · '+x.name;
  const rest=rows.filter(row=>row.id!==x.id&&asset(row.id)&&state(row.id)==='ready');
  const current=catalogue.indexOf(x),next=rest.find(row=>catalogue.indexOf(row)>current)||rest[0];
  pose='left';refresh(next?.id||x.id);
  if(next)detail.querySelector('.img-review-frame')?.scrollIntoView({block:'nearest'});
 }
 q('[data-undo]').onclick=()=>{
  if(!undo)return;
  const {key,prev,id,avatar:person}=undo;
  if(!saveEntry(key,prev?.status||'ready',prev?.note||''))return;
  undo=null;feedback.hidden=true;avatar.value=person;pose='left';if(!rows.some(x=>x.id===id)){filter.value='';search.value='';}refresh(id);
 };
 function fixDialog(x,v){
  if(panel.querySelector('.img-fix-dialog'))return;
  const dlg=document.createElement('dialog');dlg.className='img-fix-dialog';
  dlg.innerHTML='<form><h3>À reprendre</h3><label>Qu’est-ce qui ne va pas ?<textarea aria-label="Commentaire" required maxlength="1600" placeholder="Ex. Les pieds ne touchent pas les pédales…"></textarea></label><div class="img-review-pose"><button type="button" data-cancel>Annuler</button><button type="submit" class="primary">Enregistrer</button></div></form>';
  const memo=dlg.querySelector('textarea');memo.value=reviews[reviewKey(x.id,v)]?.note||'';
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const n=memo.value.trim();if(!n){memo.focus();return;}dlg.close();vote(x,v,'fix',n);};
  dlg.addEventListener('close',()=>dlg.remove());panel.append(dlg);dlg.showModal();memo.focus();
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
   const frame=document.createElement('div');frame.className='img-review-frame';frame.tabIndex=0;
   frame.setAttribute('role','group');frame.setAttribute('aria-label','Image interactive : toucher pour alterner les poses');
   const img=new Image();img.draggable=false;img.src='./exercise-images/'+v.file;img.alt=x.name+' avec '+avatar.selectedOptions[0].textContent+' : départ et arrivée';frame.append(img);
   const options=[['left',v.labels?.[0]||'Avant'],['right',v.labels?.[1]||'Après'],['both','Comparer']];
   const selectPose=()=>{frame.dataset.pose=pose;for(const b of toggles.children)b.setAttribute('aria-pressed',String(b.value===pose));};
   for(const [key,label] of options){const b=document.createElement('button');b.type='button';b.value=key;b.textContent=label;b.onclick=()=>{pose=key;selectPose()};toggles.append(b);}
   const act=kind=>kind==='fix'?fixDialog(x,v):vote(x,v,kind);
   const shortcuts=document.createElement('div');shortcuts.className='img-review-votes';
   for(const [key,label,icon] of [['bad','Incorrect','✕'],['fix','À reprendre','✎'],['ok','Validé','✓']]){
    const b=document.createElement('button');b.type='button';b.dataset.action=key;b.textContent=icon+' '+label;b.onclick=()=>act(key);shortcuts.append(b);
   }
   const hint=document.createElement('small');hint.className='muted';hint.textContent='Tap : avant/après · ← Incorrect · ↓ À reprendre · → Validé';
   bindReviewGestures(frame,{flip:()=>{pose=pose==='left'?'right':'left';selectPose()},vote:act});
   selectPose();detail.append(toggles,hint,frame,shortcuts);
   const previous=reviews[reviewKey(x.id,v)]?.note;if(previous){const note=document.createElement('p');note.className='muted';note.textContent='Ton commentaire : '+previous;detail.append(note);}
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
 for(const s of [avatar,filter,search])s.addEventListener(s===search?'input':'change',()=>{pose='left';refresh();});
 move.addEventListener('change',()=>{pose='left';render();});
 for(const b of panel.querySelectorAll('[data-step]'))b.onclick=()=>{const index=move.selectedIndex+Number(b.dataset.step);if(index>=0&&index<rows.length){move.selectedIndex=index;pose='left';render();detail.querySelector('h3')?.scrollIntoView({block:'nearest'});}};
 q('[data-export]').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schema:'stride-lab-image-reviews-v1',reviews},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='stride-lab-avis-images.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
 refresh('press');queueSync(0);
}
