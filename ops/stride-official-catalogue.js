'use strict';
let strideSharedReportsReady=false;
const strideContributionKey='stride-officiel-catalogue-contribution-v1';
function strideContributionCode(){
 try{return localStorage.getItem(strideContributionKey)||''}catch{return ''}
}
async function strideCatalogueRequest(p_action,p_gym=null,p_equipment=null,p_code=strideContributionCode()){
 const response=await fetch(syncURL+'rpc/stride_v1_catalogue_change',{
  method:'POST',signal:AbortSignal.timeout(8000),headers:{apikey:syncKey,'Content-Type':'application/json'},
  body:JSON.stringify({p_code,p_action,p_gym,p_equipment})
 });
 if(!response.ok){const e=new Error('Contribution non enregistrée');e.status=response.status;throw e}
 return response.json();
}
function stridePreserveConfirmedAbsence(facilities,rows){
 for(const row of rows){
  const g=facilities.get(row?.gym);
  if(!g||row.status!=='absent')continue;
  if(!g.absent.includes(row.exercise))g.absent.push(row.exercise);
  g.present=g.present.filter(k=>k!==row.exercise);
 }
}
function strideApplyReportedAbsence(facilities,rows){
 if(!Array.isArray(rows))return;
 for(const row of rows){
  const g=facilities.get(row?.gym),key=row?.equipment_key;
  if(g&&!g.archived&&typeof key==='string'&&row.status==='review'&&!g.absent.includes(key))(g.reportReview??=[]).push(key);
 }
}
function strideContributionDialog(action,gym,key,reopen){
 document.getElementById('strideCatalogueDialog')?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideCatalogueDialog';
 const title={gym:'Partager cette salle',present:'Confirmer un équipement présent',absent:'Signaler une absence',check:'Activer les contributions'}[action];
 const name=key?(key.startsWith('eq_')?equipmentCatalog.find(e=>e[0]===key.slice(3))?.[1]||key:strideExerciseTitle(key)):'';
 const descriptions={
  gym:'Ce nom de salle sera visible par tous sur STRIDE officielle. Aucun inventaire local ni donnée de ton profil ne sera envoyé. Ne publie pas de salle de test ni d’adresse personnelle.',
  present:'Confirme uniquement un équipement que tu as vu dans cette salle.',
  absent:'Le premier signalement affiche « À vérifier ». Il faut deux invitations individuelles différentes pour confirmer l’absence.',
  check:'Tout le monde peut consulter le catalogue. Une invitation individuelle permet de partager des salles et de signaler leur équipement, sans compte ni e-mail.'
 };
 dlg.innerHTML='<h2>'+title+'</h2>'+(gym?'<p><b>'+esc(strideGymLabel(gym))+'</b>'+(name?' · '+esc(name):'')+'</p>':'')+'<p>'+descriptions[action]+'</p><form><div data-code></div><p role="status"></p><button class="primary" type="submit">'+(action==='check'?'Activer':action==='gym'?'Publier au catalogue':'Envoyer')+'</button><button type="button" data-close>Fermer</button></form>';
 const f=dlg.querySelector('form'),area=dlg.querySelector('[data-code]'),state=dlg.querySelector('[role=status]'),submit=f.querySelector('[type=submit]');
 let code=strideContributionCode(),changed=false;
 function showInput(){
  area.innerHTML='<label>Code d’invitation individuel<input name="contribution" type="password" maxlength="48" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>';
 }
 if(code){
  const b=document.createElement('button');b.type='button';b.textContent='Utiliser une autre invitation';b.onclick=()=>{code='';showInput();area.querySelector('input').focus()};area.appendChild(b);
 }else showInput();
 dlg.querySelector('[data-close]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(changed&&reopen)reopen()},{once:true});
 f.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  const val=(new FormData(f).get('contribution')||code).trim().toLowerCase();
  if(!/^[a-f0-9]{48}$/.test(val)){state.textContent='Vérifie ton code d’invitation.';return}
  submit.disabled=true;
  try{
   const result=await strideCatalogueRequest(action,gym,key,val);
   if(action==='gym'?(typeof result!=='string'||!result.includes(' — ')):!({present:['present','absent'],absent:['review','absent'],check:['ok']}[action]||[]).includes(result))throw new Error('Résultat inattendu');
   try{localStorage.setItem(strideContributionKey,val)}catch{}
   if(action==='gym'&&result!==gym){
    // Use the canonical remote entry going forward; keep historical venue IDs intact.
    for(const entry of Object.values(profiles.items))if(entry.data?.gym===gym&&!entry.data.active)entry.data.gym=result;
    if(d.gym===gym&&!d.active)d.gym=result;
    if(gyms[gym]&&!gyms[gym].shared&&!Object.values(profiles.items).some(p=>p.data?.gym===gym))delete gyms[gym];
    gymQueue=gymQueue.filter(q=>q.name!==gym||q.k).map(q=>q.name===gym?{...q,name:result}:q);
    localStorage.setItem(queueKey,JSON.stringify(gymQueue));save();
   }
   await syncGyms();
   changed=true;
   if(!dlg.isConnected)return;
   state.textContent=action==='gym'?'Salle publiée au catalogue officiel.':result==='present'?'Équipement enregistré comme présent.':result==='review'?'À vérifier : la machine reste au catalogue.':result==='absent'?'Absence confirmée dans le catalogue.':'Contributions activées sur cet appareil.';
   area.replaceChildren();submit.remove();
  }catch(err){
   if(!dlg.isConnected)return;
   if(err.status===401||err.status===403){code='';showInput();state.textContent='Invitation non reconnue ou expirée.';}
   else state.textContent='Le catalogue n’a pas confirmé le changement. Réessaie quand tu es en ligne.';
  }finally{submit.disabled=false;}
 };
 document.body.appendChild(dlg);dlg.showModal();
}
function strideReportAbsenceDialog(gym,equipment){
 if(gyms[gym]?.shared&&!gyms[gym]?.archived)strideContributionDialog('absent',gym,equipment);
}
function strideOfficialShareControls(){
 const gym=gymName(),hasGym=gym!==strideHome&&Object.hasOwn(gyms,gym)&&!gyms[gym]?.archived;
 const publish=hasGym&&!gyms[gym].shared?btn('Partager cette salle au catalogue',"strideContributionDialog('gym',gymName(),null,dashboardSettings)"):'';
 return publish+(strideContributionCode()?'':btn('Activer les contributions',"strideContributionDialog('check',null,null,dashboardSettings)"));
}
function strideOfficialInventoryStatus(key,status){
 inventoryStatus(key,status);
 const gym=gymName();
 if(!['present','absent'].includes(status)||!gyms[gym]?.shared||gyms[gym]?.archived||!strideSharedReportsReady)return;
 strideContributionDialog(status,gym,key,gymInventory);
}
window.addEventListener('DOMContentLoaded',()=>{
 // The hand-off is only a contributor credential, never an app login or auto-publication.
 const match=location.hash.match(/^#contribuer=([a-f0-9]{48})$/);
 if(!match)return;
 history.replaceState(null,'',location.pathname+location.search);
 strideCatalogueRequest('check',null,null,match[1]).then(x=>{
  if(x==='ok'){localStorage.setItem(strideContributionKey,match[1]);window.dispatchEvent(new Event('stride-contributor-ready'));}
 }).catch(()=>{});
});
