/* Démo : lot matériel, à publier uniquement avec les images validées. */
globalThis.StrideGymExpansion=(()=>{
 'use strict';
 const gear=[
  ['smith','Barre guidée (Smith machine)','Machines'],
  ['fixedbar','Barres libres à poids fixe / barre EZ libre','Charges libres']
 ];
 const entries={
  'reverse-lunge':{name:'Fente arrière au poids du corps',muscles:'Cuisses et fessiers',pattern:'squat',requires:[[]],reps:'8 par côté',guide:[
   'Place-toi debout, pieds écartés à largeur de bassin. Choisis une surface plane et un appui stable si nécessaire.',
   'Recule un pied, plie les deux genoux en gardant le pied avant en appui, puis repousse le sol pour revenir debout. Fais les deux côtés avant de valider la série.',
   'Évite de laisser le genou avant rentrer vers l’intérieur ou de rebondir sur le genou arrière.']},
  'split-squat':{name:'Squat bulgare sur banc',muscles:'Cuisses et fessiers',pattern:'squat',requires:[['bench']],reps:'8 par côté',guide:[
   'Mets le dessus du pied arrière sur un banc stable et avance suffisamment le pied avant.',
   'Fléchis la jambe avant et remonte avec contrôle, sans quitter l’appui du pied avant. Fais les deux côtés avant de valider la série.',
   'Évite de pousser avec la jambe arrière et de chercher une amplitude douloureuse.']},
  rdl:{name:'Soulevé de terre roumain à la barre',muscles:'Ischio-jambiers et fessiers',pattern:'hinge',requires:[['barbell']],guide:[
   'Debout, tiens une barre libre devant les cuisses. Garde les genoux légèrement fléchis et les pieds stables.',
   'Recule les hanches en gardant la barre près des jambes. Arrête la descente quand tu ne peux plus reculer les hanches sans arrondir le dos, puis redresse-toi.',
   'Ne cherche pas à poser la barre au sol. Évite de cambrer en haut et commence avec une charge facile à contrôler.']},
  smithsquat:{name:'Squat à la barre guidée',muscles:'Cuisses et fessiers',pattern:'squat',requires:[['smith']],guide:[
   'Règle les butées et la hauteur de la barre avant de charger. Pose la barre sur le haut du dos, pas sur la nuque.',
   'Fléchis les hanches et les genoux avec les pieds bien en appui. Descends à une amplitude confortable, puis remonte sans à-coup.',
   'Ne décolle pas les talons et ne force pas la profondeur. Apprends à raccrocher la barre à vide avant la première série.']},
  smithbench:{name:'Développé couché à la barre guidée',muscles:'Pectoraux',pattern:'pushH',requires:[['smith','bench']],guide:[
   'Centre un banc plat sous la barre et règle les butées de sécurité. Vérifie à vide que la trajectoire permet de descendre vers le bas des pectoraux.',
   'Pieds stables, descends lentement en gardant les poignets au-dessus des coudes, puis repousse la barre avec contrôle.',
   'Évite le rebond, les poignets cassés et l’amplitude douloureuse. Apprends à raccrocher à vide.']},
  barpullover:{name:'Pull-over à la barre sur banc',muscles:'Dos',pattern:'pullover',requires:[['bench','fixedbar'],['bench','barbell']],guide:[
   'Allonge-toi sur un banc plat, tête soutenue et pieds stables. Tiens une barre libre légère à deux mains au-dessus de la poitrine.',
   'Abaisse la barre en arc vers l’arrière, coudes légèrement fléchis et presque fixes. Remonte par le même trajet, sans élan.',
   'Ne creuse pas le bas du dos et ne force pas les épaules. Si les coudes se plient fortement, ce n’est plus le même geste.']}
 };
 // Une variante n'est disponible qu'avec un jeu complet de matériel confirmé.
 for(const [id,entry] of Object.entries(entries))entry.media=[id+'-start.webp',id+'-end.webp'];
 const hasGear=(k,present,available)=>entries[k]?.requires.some(group=>group.every(id=>present.includes('eq_'+id)&&available(id)))??false;
 const families=[
  ['lat','cablelatbar'],['pullover','straightpull','barpullover'],
  ['press','smithbench','barbench','dbpress'],['leg','smithsquat','hack','belt'],['reverse-lunge','split-squat'],['rdl','kbdead']
 ];
 const conflicts=(a,b)=>a===b||families.some(group=>group.includes(a)&&group.includes(b));
 function resolve(template,safe,alternatives){
  const out=[];
  for(const k of template){
   if(out.some(prev=>conflicts(k,prev)))continue;
   const candidate=safe(k)?k:alternatives(k,[...out,...template]).find(x=>!out.some(y=>conflicts(x,y))&&
      !template.some(y=>y!==k&&safe(y)&&conflicts(x,y)));
   if(candidate&&!out.some(prev=>conflicts(candidate,prev)))out.push(candidate);
  }
  return out;
 }
 function vary(template,{kind,frequency,eligible,confirmed,trial,beginner}){
  if(trial||frequency<2)return template;
  const list=[...template];
  const replace=(base,candidates)=>{
   const at=list.indexOf(base);
   if(at<0)return;
   const variant=candidates.find(k=>eligible(k)&&confirmed(k)&&!list.includes(k));
   if(variant)list[at]=variant;
  };
  if(kind==='fullB'||kind==='upperB'){
   replace('press',beginner?['smithbench','dbpress']:['smithbench','barbench','dbpress']);
  }
  if(kind==='lowerB'||kind==='fullB'){
   replace('leg',['smithsquat','hack',...(beginner?['reverse-lunge']:['split-squat','reverse-lunge'])]);
   if(list.includes('ham')){
    replace('ham',['rdl']);
   }else if(eligible('rdl')&&confirmed('rdl')&&!list.some(k=>conflicts(k,'rdl'))){
    const at=list.indexOf('hip');
    list.splice(at<0?list.length:at+1,0,'rdl');
   }
  }
  if(['pull','upperB'].includes(kind)&&eligible('barpullover')&&confirmed('barpullover')&&
      !list.some(k=>conflicts(k,'barpullover'))){
   // Accessoire : ne déplace ni le tirage ni les exercices de base.
   const at=list.findIndex(k=>['curl','tri','pal'].includes(k));
   list.splice(at<0?list.length:at,0,'barpullover');
  }
  return list;
 }
 return {gear,entries,hasGear,conflicts,resolve,vary};
})();
