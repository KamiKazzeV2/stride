const direction=(dx,dy)=>{
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>=65&&ax>=ay*1.35)return dx>0?'ok':'bad';
 if(dy>=68&&dy>=ax*1.35)return 'fix';
 return '';
};
const symbols={ok:'✓ Validé',bad:'✕ Incorrect',fix:'✎ À reprendre'};
export function bindReviewGestures(frame,{flip,vote}){
 let pointer=null;
 const cue=document.createElement('span');cue.className='img-review-gesture-cue';cue.setAttribute('aria-hidden','true');cue.hidden=true;frame.append(cue);
 const reset=()=>{pointer=null;cue.hidden=true;frame.style.removeProperty('--gesture-x');frame.style.removeProperty('--gesture-y');};
 frame.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){reset();return;}
  if(e.button!==0||pointer)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  frame.setPointerCapture(e.pointerId);
 });
 frame.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer?.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,d=direction(dx,dy);
  cue.hidden=!d;cue.dataset.action=d;cue.textContent=symbols[d]||'';
  if(d){frame.style.setProperty('--gesture-x',Math.max(-18,Math.min(18,dx*.14))+'px');frame.style.setProperty('--gesture-y',dy>0&&d==='fix'?Math.min(18,dy*.14)+'px':'0px');}
  else {frame.style.removeProperty('--gesture-x');frame.style.removeProperty('--gesture-y');}
 });
 frame.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer?.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,d=direction(dx,dy);
  reset();
  if(d)vote(d);else if(Math.hypot(dx,dy)<13)flip();
 });
 for(const type of ['pointercancel','lostpointercapture'])frame.addEventListener(type,e=>{if(e.pointerId===pointer?.id)reset();});
 frame.addEventListener('keydown',e=>{
  if(e.target!==frame||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const k={ArrowRight:'ok',ArrowLeft:'bad',ArrowDown:'fix'}[e.key];
  if(k||e.key===' '||e.key==='Enter'){e.preventDefault();if(k)vote(k);else flip();}
 });
}
