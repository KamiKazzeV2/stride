(async()=>{
'use strict';
 const el=document.getElementById('backup-return');
 const u=new URL(location.href),state=u.searchParams.get('s'),code=u.searchParams.get('code');
 history.replaceState(null,'',u.pathname);
 if(!state||!code){el.textContent='Ce lien est invalide ou a expiré. Retourne dans STRIDE Démo pour en demander un nouveau.';return;}
 const client=window.StrideBackupCore.client({base:'https://oukcdxjjwanfdzjertqv.supabase.co',key:'sb_publishable_3tmS3i-EhZZx301ahLRLuQ_VoFO8KY3'});
 try{
  el.textContent=await client.deliver(state,code)?'Lien reçu. Retourne dans l’écran de STRIDE Démo où tu as demandé la sauvegarde.':'Ce lien a déjà été utilisé ou a expiré. Retourne dans STRIDE Démo.';
 }catch{
  el.textContent='Confirmation indisponible. Retourne dans STRIDE Démo et demande un nouveau lien.';
 }
})();
