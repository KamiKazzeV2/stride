/* STRIDE Guide prototype: original vector artwork, distinct from movement media. */
const strideMuscleNames={chest:'Pectoraux',shoulders:'Épaules',frontArm:'Biceps',backArm:'Triceps',trunk:'Abdominaux',upperBack:'Haut du dos',lats:'Grand dorsal',glutes:'Fessiers',frontThigh:'Quadriceps',backThigh:'Ischio-jambiers',calves:'Mollets'};
const strideMuscleProfiles={
 bike:[['frontThigh','glutes'],['backThigh','calves']],
 press:[['chest'],['shoulders','backArm']],
 row:[['upperBack','lats'],['frontArm']],
 leg:[['frontThigh','glutes'],[]],
 curl:[['frontArm'],[]],
 dead:[['trunk'],[]],
 lat:[['lats'],['frontArm','upperBack']],
 pec:[['chest'],['shoulders']],
 ham:[['backThigh'],[]],
 tri:[['backArm'],[]],
 pal:[['trunk'],[]],
 hip:[['glutes'],['backThigh']],
 abduct:[['glutes'],[]],
 kick:[['glutes'],['backThigh']],
 shoulder:[['shoulders'],['backArm']],
 rear:[['shoulders'],['upperBack']],
 calf:[['calves'],[]]
};
/* Two reusable graphic silhouettes, with theme accents rather than character skins. */
const strideZonePatterns={
 pushH:[['chest'],['shoulders','backArm']],incline:[['chest'],['shoulders','backArm']],fly:[['chest'],['shoulders']],
 pullH:[['upperBack','lats'],['frontArm']],pullV:[['lats'],['frontArm','upperBack']],
 pullover:[['lats'],['chest','backArm']],pushV:[['shoulders'],['backArm']],lateral:[['shoulders'],[]],rear:[['shoulders'],['upperBack']],
 curl:[['frontArm'],[]],tri:[['backArm'],[]],squat:[['frontThigh','glutes'],['trunk']],
 kneeExt:[['frontThigh'],[]],kneeFlex:[['backThigh'],[]],hipExt:[['glutes'],['backThigh']],kick:[['glutes'],[]],
 abduct:[['glutes'],[]],adduct:[['innerThigh'],[]],calf:[['calves'],[]],hinge:[['glutes','backThigh'],['trunk']],
 core:[['trunk'],[]],antiRotate:[['trunk'],[]],crunch:[['trunk'],[]]
};
strideMuscleNames.innerThigh='Adducteurs';
Object.assign(strideMuscleProfiles,{
 cardio:strideMuscleProfiles.bike,ergellip:[['frontThigh','glutes'],['backThigh','calves']],
 walkmill:[['frontThigh','glutes','calves'],['backThigh']],ergstairs:[['frontThigh','glutes'],['calves']],
 ergair:[['frontThigh','glutes'],['shoulders','backThigh']],ergrow:[['frontThigh','glutes','upperBack'],['backThigh','frontArm']],
 ergski:[['lats','trunk'],['backArm']],farmcarry:[['trunk','upperBack'],[]],sideplank:[['trunk'],['shoulders']],
 strideMarch:[['frontThigh'],['glutes','calves']],strideBox:[['shoulders','trunk'],['backArm']]
});
function strideZoneProfile(k){
 if(typeof k!=='string')return null;
 const exact=Object.hasOwn(strideMuscleProfiles,k)?strideMuscleProfiles[k]:null;
 const pattern=typeof movementPatterns!=='undefined'?movementPatterns[k]:null;
 const zones=exact||(pattern&&Object.hasOwn(strideZonePatterns,pattern)?strideZonePatterns[pattern]:null);
 return zones?.[0]?.length?zones:null;
}
function strideAthleticZoneSvg(back,female,zones) {
 const [main=[],helper=[]]=zones;
 const body=female?'M43 32Q39 35 28 39L23 43L20 55L16 69L10 86L6 97L10 104L15 101L19 92L26 75L30 61L35 65L38 75L31 94L32 112L36 137L37 151L35 165L37 176L33 185L45 185L48 178L47 165L50 120L53 165L52 178L55 185L67 185L63 176L65 165L63 151L64 137L68 112L69 94L62 75L65 65L70 61L74 75L81 92L85 101L90 104L94 97L90 86L84 69L80 55L77 43L72 39Q61 35 57 32Z':
 'M43 31L31 35L23 38L17 48L15 62L11 77L6 89L4 100L9 106L15 103L21 91L26 82L29 69L33 58L36 72L33 89L31 105L34 121L37 142L35 157L37 171L33 181L36 186L47 183L48 174L46 160L48 144L50 113L52 144L54 160L52 174L53 183L64 186L67 181L63 171L65 157L63 142L66 121L69 105L67 89L64 72L67 58L71 69L74 82L79 91L85 103L91 106L96 100L94 89L89 77L85 62L83 48L77 38L69 35L57 31Z';
 const face='M42 13L46 11L58 13L60 22L57 29L54 33L46 33L42 28L40 21Z';
 const hair=female?(back?'M39 22Q35 8 46 5Q64 2 62 20Q66 27 61 38L54 42L47 34L42 35Z':'M39 23Q35 9 44 6Q59 0 64 13L63 25L59 19L57 12Q49 17 42 17L42 26Z'):(back?'M39 21L37 15L41 6L53 4L62 10L63 19L58 28L43 28Z':'M39 21L37 16L41 8L44 9L46 5L54 7L57 4L64 12L61 21L58 14L52 17L45 14L42 22Z');
 const features=back?'':'<path class="sz-features" d="M43 20L47 21M53 21L57 20M50 22L49 25L51 25M47 28Q50 29 53 28"/>';
 const fabric=back?'M31 38L41 34L44 48L50 54L56 48L59 34L69 38L64 62L61 77L65 92L35 92L39 77L36 62Z':'M30 39L40 34Q45 50 50 48Q55 50 60 34L70 39L65 62L61 77L65 91L35 91L39 77L35 62Z';
 const shorts='M35 86L65 86L69 104L66 123L53 122L50 106L47 122L34 123L31 104Z';
 const seam=back?'M39 46Q43 60 50 63Q57 60 61 46M50 64V87M38 99L48 102M62 99L52 102':'M41 49Q45 57 50 57Q55 57 59 49M43 62L40 79M57 62L60 79M37 95L45 101M63 95L55 101';
 const zone=(id,p)=>'<path d="'+p+'" class="sz-muscle '+(main.includes(id)?'sz-primary':helper.includes(id)?'sz-secondary':'sz-neutral')+'"/>';
 const pair=(id,p)=>zone(id,p)+'<g transform="translate(100 0) scale(-1 1)">'+zone(id,p)+'</g>';
 const front=pair('chest','M48 44Q41 40 33 44L35 53Q41 58 48 53Z')+zone('trunk','M43 60Q50 58 57 60L59 70L56 81L50 86L44 81L41 70Z')+pair('frontArm','M22 51L29 53L25 67L21 72L18 66Z')+pair('frontThigh','M34 94Q41 91 45 97L45 116L41 133L36 129Z')+pair('innerThigh','M47 98L49 105L47 122L43 126Z');
 const rear=pair('upperBack','M47 40L33 43L35 51L47 56Z')+pair('lats','M34 52L48 58L48 74L42 80L36 69Z')+pair('backArm','M22 52L28 55L25 68L20 71L18 66Z')+pair('glutes','M35 86Q41 82 48 87L48 101Q42 105 35 100Z')+pair('backThigh','M34 102Q41 107 47 103L45 122L41 135L36 129Z')+pair('calves','M39 141Q43 138 46 143L44 157L41 169L38 158Z');
 const shoulder=pair('shoulders',female?'M28 40Q22 42 21 49L22 53L29 51L32 45Z':'M27 39Q20 41 18 48L21 53L29 50L33 43Z');
 return '<svg class="stride-zone-body" viewBox="0 0 100 190" aria-hidden="true" focusable="false"><path class="sz-outline" d="'+body+'"/><path class="sz-head" d="'+face+'"/><path class="sz-hair" d="'+hair+'"/>'+features+'<path class="sz-kit" d="'+fabric+'"/><path class="sz-kit" d="'+shorts+'"/><path class="sz-seam" d="'+seam+'"/>'+(back?rear:front)+shoulder+'</svg>';
}
function strideExerciseZoneMini(k,back,zones){
 if(!zones)return '';
 const female=typeof stridePowerCharacter==='function'&&stridePowerCharacter()==='female',label=back?'Dos':'Face';
 return '<button class="stride-zone-mini '+(back?'stride-zone-rear':'stride-zone-front')+'" type="button" aria-label="Zones travaillées, vue '+label.toLowerCase()+'" onclick="strideOpenZones(this)" data-zone-exercise="'+esc(k)+'">'+strideAthleticZoneSvg(back,female,zones)+'<span>'+label+'</span></button>';
}
function strideOpenZones(button){
 const k=button.dataset.zoneExercise,zones=strideZoneProfile(k);
 if(!zones||document.getElementById('strideExerciseZones'))return;
 const [main,helper]=zones,female=stridePowerCharacter()==='female';
 const dlg=document.createElement('dialog');dlg.id='strideExerciseZones';dlg.setAttribute('aria-labelledby','strideExerciseZonesTitle');
 const label=xs=>esc(xs.map(x=>strideMuscleNames[x]).filter(Boolean).join(', '));
 dlg.innerHTML='<header><div><h2 id="strideExerciseZonesTitle">Zones travaillées</h2><p>'+esc(strideExerciseTitle(k))+'</p></div><button type="button" aria-label="Fermer">×</button></header><div class="stride-zones-body-pair"><figure>'+strideAthleticZoneSvg(false,female,zones)+'<figcaption>Face</figcaption></figure><figure>'+strideAthleticZoneSvg(true,female,zones)+'<figcaption>Dos</figcaption></figure></div><div class="stride-zones-key"><p><b>Principaux :</b> '+label(main)+'</p>'+(helper.length?'<p><b>Secondaires :</b> '+label(helper)+'</p>':'')+'</div>';
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(button.isConnected)button.focus({preventScroll:true})},{once:true});
 document.body.append(dlg);try{dlg.showModal()}catch{dlg.remove()}
}
