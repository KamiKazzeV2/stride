(() => {
  'use strict';
  const families=[
    {key:'obsidienne',name:'Obsidienne',power:'#bfc6d1',bg:'#1c1e22',border:'#6e7788'},
    {key:'opale',name:'Opale',power:'#5f5561',bg:'#fffdf8',border:'#746b78'}
  ];
  // Émeraude Homme has its dragon painted into the last two portraits.
  // Match its first clearly visible anchor (10/11) and final full-power
  // anchor rather than starting an independent fade at a fixed 80%.
  const dragonOpacity=p=>{
    const level=Math.max(0,Math.min(11,p*11/100));
    if(level<=9)return 0;
    if(level<=10)return .55*(level-9);
    return .55+.45*(level-10);
  };
  window.mountStrideMonochrome = (doc, gallery, slider, options) => {
    const source=doc.defaultView, select=doc.getElementById('theme');
    if(!source || !select || typeof source.draw!=='function')return;
    const root=new URL('./monochrome/',location.href);
    const revision='?v=1.26';
    const grid=doc.createElement('div');
    grid.id='labMonochromeGallery';
    grid.className='grid';
    gallery.after(grid);
    const obsidianMan='obsidienne-homme';
    const art=(key,n)=>new URL(key+'/f'+n+'.webp'+(key===obsidianMan?'?v=1.27':revision),root).href;
    const originalDragon=(peak)=>new URL(obsidianMan+'/emeraude-dragon-'+(peak?'100':'91')+'.webp?v=1.27',root).href;
    for(const f of families) {
      const o=doc.createElement('option');
      o.value=f.key; o.textContent=f.name; select.append(o);
    }
    const label=doc.createElement('label'), enabled=doc.createElement('input');
    label.className='avatar-show-stages';
    enabled.type='checkbox'; enabled.checked=true;
    label.append(enabled,' Dragons Obsidienne et Opale');
    options.append(label);
    const cache=new Set();
    function preload(key){
      if(cache.has(key)) return;
      cache.add(key);
      const urls=[...Array.from({length:12},(_,i)=>art(key,i)),...(key===obsidianMan?[originalDragon(false),originalDragon(true)]:[new URL(key+'/dragon.webp'+revision,root).href])];
      for(const src of urls) new source.Image().src=src;
    }
    function rebuild(){
      const selected=select.value;
      const chosen=families.find(f=>f.key===selected);
      if(chosen)doc.documentElement.dataset.labEnergy=chosen.key;
      else delete doc.documentElement.dataset.labEnergy;
      gallery.hidden=!!chosen;
      const gender=['male','female'].find(k=>doc.getElementById(k)?.classList.contains('active'));
      grid.replaceChildren();
      for(const f of families){
        if(selected!=='all' && selected!==f.key)continue;
        const title=doc.createElement('h3');
        title.className='group'; title.textContent=f.name+' · Essai'; title.style.color=f.power;
        if(!chosen&&f.key==='opale') title.style.color='#ded5e0';
        grid.append(title);
        for(const [sex,suffix,name] of [['male','homme','Masculin'],['female','femme','Féminin']]){
          if(gender&&gender!==sex)continue;
          const key=f.key+'-'+suffix;
          const row=doc.createElement('article');
          row.className='lab-mono-card';
          row.dataset.key=key;
          row.style.setProperty('--mono-card',f.bg);
          row.style.setProperty('--mono-accent',f.power);
          row.style.setProperty('--mono-border',f.border);
          const portrait=doc.createElement('div'); portrait.className='lab-mono-portrait';
          for(const [cls,alt] of [['lab-mono-back',f.name+' '+suffix],['lab-mono-next',''],['lab-mono-dragon',''],...(key===obsidianMan?[['lab-mono-dragon lab-mono-dragon-peak','']]:[])]){
            const im=doc.createElement('img'); im.className=cls; im.alt=alt;
            im.decoding='async'; im.loading=chosen?'eager':'lazy';
            if(!alt) im.setAttribute('aria-hidden','true');
            portrait.append(im);
          }
          if(key===obsidianMan){
            const arcs=doc.createElement('img');arcs.className='lab-obsidian-arcs';arcs.alt='';
            arcs.setAttribute('aria-hidden','true');arcs.src=new URL(obsidianMan+'/power-arcs.svg?v=1.28',root).href;
            portrait.append(arcs);
          }
          row.append(portrait);
          const cap=doc.createElement('div');cap.className='lab-mono-caption';
          const b=doc.createElement('b');b.textContent=name;
          const n=doc.createElement('small');n.textContent=key===obsidianMan?'12 étapes · Nouvel essai':'12 étapes · Essai';
          cap.append(b,n);row.append(cap);grid.append(row);
          if(chosen)preload(key);
        }
      }
      update();
    }
    function update(){
      const progress=Math.max(0,Math.min(100,Number(slider.value)||0));
      const level=progress*11/100, i=Math.floor(level), j=Math.min(11,i+1);
      const fade=level-i, dragonFade=enabled.checked?dragonOpacity(progress):0;
      for(const row of grid.querySelectorAll('.lab-mono-card')){
        const key=row.dataset.key;
        const a=row.querySelector('.lab-mono-back'), b=row.querySelector('.lab-mono-next'), d=row.querySelector('.lab-mono-dragon');
        row.style.setProperty('--mono-dragon-focus',String(dragonFade));
        const srcA=art(key,i), srcB=art(key,fade?j:i);
        if(a.src!==srcA)a.src=srcA;
        if(b.src!==srcB)b.src=srcB;
        b.style.opacity=String(fade);
        if(key===obsidianMan){
          // Use the two actual reference anchors; no generated dragon drawing.
          row.style.setProperty('--obsidian-arcs',String(Math.pow(Math.max(0,Math.min(1,(progress-48)/52)),1.28)));
          const peak=row.querySelector('.lab-mono-dragon-peak'),rise=Math.max(0,Math.min(1,level-9)),finish=Math.max(0,level-10);
          if(dragonFade>0&&!d.getAttribute('src')){d.src=originalDragon(false);peak.src=originalDragon(true)}
          d.style.opacity=String(enabled.checked?rise*(1-finish)*.72:0);
          peak.style.opacity=String(enabled.checked?finish*.92:0);
        }else{
          if(dragonFade>0&&!d.getAttribute('src'))d.src=new URL(key+'/dragon.webp'+revision,root).href;
          d.style.opacity=String(dragonFade);
        }
        row.dataset.progress=String(progress);
      }
    }
    const draw=source.draw;
    source.draw=function(){const result=draw.apply(this,arguments);update();return result;};
    select.addEventListener('change',rebuild);
    for(const id of ['all','male','female'])doc.getElementById(id)?.addEventListener('click',rebuild);
    enabled.addEventListener('change',update);
    rebuild();
  };
})();
