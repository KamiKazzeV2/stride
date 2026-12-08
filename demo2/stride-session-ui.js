/* STRIDE Démo: gym session presentation; all state remains in the current local profile. */
function strideOpenExerciseGallery(sources,start=0,trigger=null){
 if(!sources.length)return;
 const existing=document.getElementById('strideLargeViewer');
 if(existing?.open)return;
 existing?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideLargeViewer';dlg.setAttribute('aria-labelledby','strideLargeViewerTitle');
 dlg.innerHTML='<header class="slv-head"><strong id="strideLargeViewerTitle"></strong><button type="button" aria-label="Fermer">×</button></header><figure class="slv-stage"><img alt="" draggable="false"><span hidden>Image inaccessible</span></figure><footer class="slv-footer"><button type="button" aria-label="Image précédente">‹</button><span aria-live="polite"></span><button type="button" aria-label="Image suivante">›</button></footer>';
 const heading=dlg.querySelector('strong'),close=dlg.querySelector('.slv-head button'),stage=dlg.querySelector('figure'),photo=stage.firstElementChild,err=photo.nextElementSibling;
 const [prev,next]=dlg.querySelectorAll('footer button'),caption=dlg.querySelector('footer span');
 const sourceTrack=trigger?.closest('.stride-mannequin-track');
 let index=start,touch=null,closed=false;
 heading.textContent=(sourceTrack?.getAttribute('aria-label')||sources[start]?.title||'Illustrations').replace(/^Illustrations de /,'');
 photo.referrerPolicy='no-referrer';
 function show(i){
  index=Math.max(0,Math.min(sources.length-1,i));
  const x=sources[index];err.hidden=true;photo.style.visibility='';photo.alt=x.alt||x.label;
  if(photo.getAttribute('src')!==x.src)photo.src=x.src;
  caption.textContent=(x.label?x.label+' · ':'')+(index+1)+' / '+sources.length;
  prev.disabled=index===0;next.disabled=index===sources.length-1;
  prev.hidden=next.hidden=sources.length===1;
 }
 photo.addEventListener('error',()=>{photo.style.visibility='hidden';err.hidden=false});
 function cleanup(){
  if(closed)return;closed=true;dlg.remove();
  if(sourceTrack?.isConnected&&sourceTrack.clientWidth){sourceTrack.scrollLeft=index*sourceTrack.clientWidth;strideCarouselSync(sourceTrack)}
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
 }
 function exit(){if(dlg.open)dlg.close();cleanup()}
 function bind(el,action){
  el.onclick=action; // Keyboard, mouse and assistive activation.
  let start=null;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{start=null},{passive:true});
  el.addEventListener('touchend',e=>{
   const t=e.changedTouches[0],origin=start;start=null;
   if(!origin||!t||t.identifier!==origin.identifier||e.touches.length||el.disabled||Math.hypot(t.clientX-origin.clientX,t.clientY-origin.clientY)>16)return;
   // A previous horizontal swipe may suppress the synthetic click, especially during fast taps.
   e.preventDefault();action();
  },{passive:false});
 }
 bind(close,exit);
 dlg.addEventListener('cancel',e=>{e.preventDefault();exit()});
 dlg.addEventListener('close',cleanup,{once:true});
 bind(prev,()=>show(index-1));bind(next,()=>show(index+1));
 dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}});
 stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 stage.addEventListener('touchmove',e=>{if(e.touches.length!==1)touch=null},{passive:true});
 stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 stage.addEventListener('touchend',e=>{
  if(touch&&e.changedTouches.length===1&&(!window.visualViewport||window.visualViewport.scale<1.03)){
   const x=e.changedTouches[0].clientX-touch.x,y=e.changedTouches[0].clientY-touch.y;
   if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.3)show(index+(x<0?1:-1));
  }touch=null;
 },{passive:true});
 document.body.append(dlg);show(start);
 try{dlg.showModal();close.focus({preventScroll:true})}catch{cleanup()}
}
function strideInstallExerciseGallery(){
 // Supersede the legacy scroll-snap modal without altering the versioned illustration catalogue.
 window.strideLargeCarouselV1=true;
 const fallback=window.viewMachine;
 window.viewMachine=function(img){
  const track=img.closest('.stride-mannequin-track');
  if(!track)return fallback(img);
  const pictures=[...track.querySelectorAll('.stride-mannequin-frame img')],start=pictures.indexOf(img);
  if(start<0)return fallback(img);
  strideOpenExerciseGallery(pictures.map(p=>({src:p.getAttribute('src')||p.src,alt:p.alt,label:p.closest('figure')?.querySelector('figcaption')?.firstChild?.textContent?.trim()})),start,img);
 };
}
function strideRestNextMarkup(a){
 const k=a.plan[a.i],same=a.logs.at(-1)?.k===k;
 const title=strideExerciseTitle(k),original=E[k]?.[0],entry=strideMannequinEntry(k),im=entry?.images?.[0],video=a.videoMeta?.[k];
 return '<div class="routenext stride-rest-next">'+(im?'<button type="button" class="stride-rest-photo" aria-label="Agrandir le prochain exercice" data-rest-key="'+esc(k)+'" onclick="strideOpenRestGallery(this)"><img src="'+esc(im.url)+'" alt="" onerror="this.parentElement.hidden=true"></button>':'')+'<div><small>'+(same?'APRÈS LE REPOS · MÊME EXERCICE':original==='Fin de séance'?'FIN DE SÉANCE':'REPÈRE LE PROCHAIN EXERCICE')+'</small><b>'+esc(video?.title||title||'Bilan')+'</b>'+
 (!video&&original&&title!==original?'<small>'+esc(original)+'</small>':'')+
 (im?'<small>Photo agrandissable</small>':'')+'</div></div>';
}
function strideOpenRestGallery(button){
 const k=button.dataset.restKey,entry=strideMannequinEntry(k);
 if(!entry?.images?.length)return;
 const title=strideExerciseTitle(k);
 strideOpenExerciseGallery(entry.images.map(im=>({src:im.url,title,label:im.label,alt:title+' — '+im.label})),0,button);
}
function strideBusyReturnOptions(a){
 const k=a?.plan?.[a.i];
 if(!k||a.partial||a.cardioTimer?.index===a.i||a.videoOpened?.[k]||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||!safeAvailable(k))return [];
 return a.plan.slice(a.i+1).filter(x=>Object.hasOwn(a.pendingSets||{},x)&&Object.hasOwn(a.occupiedAttemptAt||{},x)&&safeAvailable(x));
}
function strideBusyReturnMarkup(a){
 const keys=strideBusyReturnOptions(a);if(!keys.length)return '';
 const undo=keys.length===1&&strideCanUndoBusy(a,keys[0]);
 return '<button type="button" class="stride-busy-return" onclick="strideChooseBusyReturn()">'+(undo?'Annuler « Occupé »':'Machine libérée ? Reprendre')+'</button>';
}
function strideCanUndoBusy(a,k){
 const u=a.busyUndo;
 return !!u&&u.k===k&&a.i===u.i&&a.logs.length===u.logs&&a.plan[a.i]===u.next&&a.plan.join('|')===u.order;
}
function strideChooseBusyReturn(){
 const a=d.active,keys=strideBusyReturnOptions(a);if(!keys.length)return;
 if(keys.length===1){strideReturnBusy(a,keys[0]);return}
 strideQuickModal('Quelle machine est libre ?','Les séries déjà faites restent enregistrées.',keys.map(k=>[strideExerciseTitle(k),'Reprendre maintenant',()=>strideReturnBusy(a,k)]));
}
function strideReturnBusy(a,k){
 if(d.active!==a||!strideBusyReturnOptions(a).includes(k)||document.getElementById('feel')?.value==='pain')return;
 const ix=a.plan.indexOf(k,a.i+1),current=a.plan[a.i],u=a.busyUndo;
 if(strideCanUndoBusy(a,k)){
  a.plan.splice(a.i,2,k);a.plan.splice(u.j,0,current);
  const n=a.skipEvents?.findLastIndex(x=>x.k===k&&x.reason==='occupied'&&x.date===u.date)??-1;if(n>=0)a.skipEvents.splice(n,1);
  if(!u.wasDeferred)a.deferred=(a.deferred||[]).filter(x=>x!==k);
 }else{
  a.plan[a.i]=k;a.plan[ix]=current;
 }
 // Only the active exercise's series index moves; never replay or erase completed sets.
 if(a.s>0||strideCanUndoBusyCurrent(u,current,a))a.pendingSets[current]=a.s;
 delete a.occupiedAttemptAt[k];delete a.busyUndo;
 resumeDeferred(a);save();render();
}
function strideCanUndoBusyCurrent(u,k,a){return u?.i===a.i&&u.next===k&&a.occupiedAttemptAt?.[k]!==undefined}
let strideWakeSentinel=null,strideWakeRequest=false,strideWakePage=true;
function strideNeedsWake(){
 const a=d?.active,t=a?.cardioTimer,now=Date.now();
 return strideWakePage&&page==='train'&&document.visibilityState==='visible'&&!!a&&!a.partial&&
  (a.rest>now||t?.index===a.i&&t?.k===a.plan[a.i]&&t.end>now);
}
async function strideSyncWake(){
 if(!strideNeedsWake()){const old=strideWakeSentinel;strideWakeSentinel=null;if(old)try{await old.release()}catch{}return}
 if(!navigator.wakeLock?.request||strideWakeRequest||strideWakeSentinel&&!strideWakeSentinel.released)return;
 strideWakeRequest=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!strideNeedsWake()){await lock.release();return}
  strideWakeSentinel=lock;
  lock.addEventListener('release',()=>{if(strideWakeSentinel===lock)strideWakeSentinel=null},{once:true});
 }catch{}finally{strideWakeRequest=false}
}
function strideBindWakeEvents(){
 document.addEventListener('visibilitychange',strideSyncWake);
 window.addEventListener('pagehide',()=>{strideWakePage=false;strideSyncWake()});
 window.addEventListener('pageshow',()=>{strideWakePage=true;strideSyncWake()});
 window.addEventListener('focus',strideSyncWake);
}
