/* UX-only Démo preview: never reads, records or sends an e-mail address. */
(()=>{
'use strict';
 if(!location.pathname.includes('/demo2/')||window.StrideBackupPilot)return;
 const key='stride-demo-backup-preview-v1';
 const seen=new Set();
 function remember(id){seen.add(id);try{localStorage.setItem(key+'-'+id,'1')}catch{}}
 function alreadySeen(id){try{return seen.has(id)||localStorage.getItem(key+'-'+id)==='1'}catch{return seen.has(id)}}
 function draw(dialog,done=false){
  dialog.innerHTML='<header class="stride-faq-head"><h2 id="strideBackupPreviewTitle">'+(done?'Sauvegarde activée':'Sauvegarde ton profil')+'</h2><button class="stride-faq-close" type="button" aria-label="Fermer">×</button></header>'+
   '<div class="stride-faq-list"><p><strong>Aperçu Démo : aucune adresse enregistrée, aucune donnée sauvegardée.</strong></p>'+
   (done?'<p>La première sauvegarde est terminée. Ton profil, ton programme, tes séances et ta progression pourront être récupérés sur un autre téléphone.</p><p><strong>Dernière sauvegarde :</strong> aujourd’hui à 13 h 50 (exemple)</p><p>Tu retrouveras cet état dans <strong>Modifier mon profil</strong>.</p><button type="button" data-preview-back>Revoir la demande d’e-mail</button>':
   '<p>Ajoute ton e-mail pour sauvegarder ton profil, ton programme, tes séances et ta progression. Si ton téléphone casse ou si tu en changes, tu pourras les récupérer avec cette même adresse.</p><label>Adresse e-mail de sauvegarde<input type="email" placeholder="ton-adresse@exemple.fr" disabled></label><p><small>Dans la version finale, tu recevras un lien pour confirmer que c’est bien ton adresse.</small></p><button type="button" data-preview-done>Voir l’écran de confirmation</button><button type="button" data-preview-real>Tester la vraie sauvegarde</button><button type="button" data-preview-close>Plus tard</button>')+'</div>';
  dialog.querySelector('.stride-faq-close').onclick=()=>dialog.close();
  const real=dialog.querySelector('[data-preview-real]');
  if(window.strideEnableBackupPilot)real?.addEventListener('click',()=>window.strideEnableBackupPilot());else real?.remove();
  dialog.querySelector('[data-preview-close]')?.addEventListener('click',()=>dialog.close());
  dialog.querySelector('[data-preview-done]')?.addEventListener('click',()=>draw(dialog,true));
  dialog.querySelector('[data-preview-back]')?.addEventListener('click',()=>draw(dialog,false));
 }
 function show(auto=false){
  const id=profiles.current;
  if(!id||!profiles.items[id]||document.getElementById('strideBackupPreview'))return;
  const dialog=document.createElement('dialog');dialog.id='strideBackupPreview';dialog.className='stride-faq';dialog.setAttribute('aria-labelledby','strideBackupPreviewTitle');
  draw(dialog);
  dialog.addEventListener('close',()=>{if(auto)remember(id);dialog.remove()},{once:true});
  document.body.append(dialog);dialog.showModal();
 }
 function check(){
  const id=profiles.current;
  if(!id||alreadySeen(id)||page!=='home'||document.body.dataset.page!=='home'||d.active||document.querySelector('dialog[open]'))return;
  if(!profiles.items[id]?.name||profiles.items[id]?.email)return;
  show(true);
 }
 window.StrideBackupPreview={show,check};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 addEventListener('pageshow',check);
 check();
})();
