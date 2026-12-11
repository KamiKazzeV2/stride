/* Zones travaillées · STRIDE Démo. Ne pas substituer un autre avatar ni deviner une phase. */
const strideZoneThemeSlug=Object.freeze({green:'emerald',purple:'amethyst',blue:'sapphire',pink:'rose',yellow:'gold',orange:'amber',red:'ruby',obsidienne:'obsidian',opale:'opal',spectrolite:'spectrolite'});
const strideZoneLabels=Object.freeze({chest:'Pectoraux',shoulders:'Épaules',frontArm:'Avant du bras',forearms:'Avant-bras',trunk:'Abdominaux',sideTrunk:'Obliques',frontThigh:'Quadriceps',innerThigh:'Intérieur de cuisse',frontShin:'Avant du tibia',rearShoulders:'Arrière des épaules',backArm:'Triceps',upperBack:'Haut du dos',lats:'Dorsaux',lowBack:'Lombaires',glutes:'Grand fessier',outerHip:'Côté de la hanche',backThigh:'Ischio-jambiers',calves:'Mollets'});
let strideZoneMaskCount=0;
function strideZoneSelection(key){
 const cfg=window.STRIDE_DEMO_MUSCLE_ZONES;
 if(!cfg||typeof d==='undefined'||!Object.hasOwn(cfg.exercises,key))return null;
 const theme=strideTheme(d?.theme),slug=strideZoneThemeSlug[theme],sex=stridePowerCharacter(theme,d?.powerCharacter);
 const id=slug+'-'+(sex==='female'?'f':'h'),avatar=cfg.avatars[id],entry=cfg.exercises[key];
 if(!avatar||!entry.principales.length||entry.placement==='phase-exacte')return null;
 const all=[...entry.principales,...entry.secondaires];
 if(!all.every(zone=>Object.hasOwn(avatar.masks[0],zone)||Object.hasOwn(avatar.masks[1],zone)))return null;
 return {id,avatar,key,entry};
}
function strideZoneCaption(data,back){
 const v=data.avatar.masks[+back],keys=[...data.entry.principales,...data.entry.secondaires].filter(x=>Object.hasOwn(v,x));
 return keys.map(k=>strideZoneLabels[k]).join(', ')||'Aucune zone mise en évidence';
}
function strideZoneMarkup(data,back){
 const side=+back,{avatar,id,entry}=data,paths=avatar.masks[side],mask='stride-demo-zone-'+(++strideZoneMaskCount);
 const brightness=avatar.brightness?' style="filter:brightness('+avatar.brightness+')'+(avatar.contrast?' contrast('+avatar.contrast+')':'')+'"':'';
 const image='<image href="./stride-zone-art-v1/'+id+'.webp" x="-'+avatar.crop[side]+'" width="1000" height="500"';
 const color=avatar.gradient?'url(#'+mask+'-prism)':avatar.color;
 const grad=avatar.gradient?'<linearGradient id="'+mask+'-prism" x2="65%" y2="100%"><stop stop-color="#70d7f0"/><stop offset=".25" stop-color="#8cacf9"/><stop offset=".5" stop-color="#c19af5"/><stop offset=".75" stop-color="#e58cc4"/><stop offset="1" stop-color="#efb66d"/></linearGradient>':'';
 const make=(key,kind)=>{
  if(!Object.hasOwn(paths,key))return '';
  const part=paths[key];
  const shape=Array.isArray(part)?part.map(p=>'<path d="'+p+'"/>').join(''):'<path d="'+part+'"/><path d="'+part+'" transform="translate(205 0) scale(-1 1)"/>';
  const strength=kind==='primary'?avatar.strength[side]:avatar.strength[side]*.75;
  const outline=avatar.outline?' stroke="'+avatar.outline+'" stroke-opacity="'+(kind==='primary'?'.68':'.42')+'" stroke-width="2.2" stroke-linejoin="round"':'';
  return '<g data-zone="'+key+'" data-kind="'+kind+'" fill-opacity="'+strength+'"'+outline+'>'+shape+'</g>';
 };
 return '<svg class="stride-bike-pilot-art" aria-hidden="true" viewBox="0 0 205 500"><defs>'+grad+'<mask id="'+mask+'" x="0" y="0" width="205" height="500" maskUnits="userSpaceOnUse" style="mask-type:alpha">'+image+'/></mask></defs>'+image+brightness+'/><g mask="url(#'+mask+')" fill="'+color+'">'+entry.secondaires.map(k=>make(k,'secondary')).join('')+entry.principales.map(k=>make(k,'primary')).join('')+'</g></svg>';
}
