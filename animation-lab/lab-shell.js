(() => {
  'use strict';

  const nav = document.getElementById('labNav');
  if (!nav) return;

  const silhouettes=document.createElement('section');
  silhouettes.id='labSilhouettes';
  silhouettes.className='panel';
  silhouettes.hidden=true;
  document.getElementById('labHomeCards')?.after(silhouettes);

  // Add a module here and a matching section to index.html to extend the Lab.
  // Mounts stay in the DOM so animation reviews and the avatar slider are never reset by switching tabs.
  const modules = [
    { key: 'animations', label: 'Animations', panel: 'labAnimations' },
    { key: 'avatars', label: 'Évolution des avatars', panel: 'labAvatars', mount: mountAvatars },
    { key: 'cartes', label: 'Cartes d’accueil', panel: 'labHomeCards', mount: mountHomeCards },
    { key: 'images', label: 'Images d’exercices', panel: 'labExerciseImages', mount: mountExerciseImages },
    { key: 'silhouettes', label: 'Silhouettes', panel: 'labSilhouettes', mount: mountSilhouettes },
  ].map(module => ({ ...module, element: document.getElementById(module.panel) }));
  if (modules.some(module => !module.element)) return;

  const tabs = document.createElement('div');
  tabs.className = 'lab-module-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Ateliers STRIDE');

  for (const [index, module] of modules.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'lab-tab-' + module.key;
    button.className = 'lab-module-tab';
    button.textContent = module.label;
    button.tabIndex = index === 0 ? 0 : -1;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', module.panel);
    button.setAttribute('aria-selected', String(index === 0));
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => navigate(event, index));

    module.button = button;
    module.element.setAttribute('role', 'tabpanel');
    module.element.setAttribute('aria-labelledby', button.id);
    module.element.tabIndex = 0;
    module.element.classList.add('lab-module-panel');
    tabs.append(button);
  }

  nav.append(tabs);
  const avatarLink=new URLSearchParams(location.search).get('avatar');
  const openAvatar=/^(?:(?:obsidienne|opale|spectrolite)-(?:homme|femme)|spectrolite|rubis-homme)$/.test(avatarLink||'');
  const atelier = new URLSearchParams(location.search).get('atelier');
  const initialWorkshop = modules.some(module => module.key === atelier) ? atelier : openAvatar ? 'avatars' : 'images';
  activate(modules.findIndex(module => module.key === initialWorkshop));

  function activate(selected) {
    for (const [index, module] of modules.entries()) {
      const current = index === selected;
      module.button.tabIndex = current ? 0 : -1;
      module.button.setAttribute('aria-selected', String(current));
      module.element.hidden = !current;
    }
    const module = modules[selected];
    document.documentElement.classList.toggle('lab-image-deck', module.key === 'images');
    if (module.mount && !module.mounted) {
      module.mount(module.element);
      module.mounted = true;
    }
  }

  function navigate(event, index) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % modules.length;
    else if (event.key === 'ArrowLeft') next = (index + modules.length - 1) % modules.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = modules.length - 1;
    else return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    // Enter/Space activate the focused native button; arrow keys only move focus.
    for (const [i, module] of modules.entries()) module.button.tabIndex = i === next ? 0 : -1;
    modules[next].button.focus();
  }

  function mountSilhouettes(panel) {
    import('./zone-avatars/workshop.js?v=1.92.19').then(module => module.mount(panel)).catch(() => {
      panel.textContent = 'Impossible de charger l’atelier Silhouettes. Actualise le Lab pour réessayer.';
    });
  }

  function mountExerciseImages(panel) {
    import('./exercise-images/review.js?v=1.92.19').then(module => module.mount(panel)).catch(() => {
      panel.textContent = 'Impossible de charger l’atelier Images d’exercices. Actualise le Lab pour réessayer.';
    });
  }

  function mountHomeCards(panel) {
    panel.innerHTML = `<div class="lab-avatar-intro"><h2>Cartes d’accueil</h2><small id="lab-card-version"></small></div>
      <p class="muted lab-card-hint">Le vrai rendu de « Ton parcours », sans créer de profil ni faire de séance.</p>
      <label class="lab-card-select">Personnage<select id="lab-card-character"></select></label>
      <div class="lab-card-window" aria-busy="true">
        <iframe title="Carte Ton parcours de STRIDE" class="lab-card-frame" tabindex="-1"></iframe>
      </div>
      <p class="lab-avatar-notice" id="lab-card-status" role="status" hidden></p>
      <label class="lab-card-progress" for="lab-card-percent"><span>Transformation</span><output id="lab-card-value" for="lab-card-percent">100 %</output></label>
      <input id="lab-card-percent" type="range" min="0" max="100" step="1" value="100">
      <div class="lab-card-shortcuts" aria-label="Étapes de la transformation">
        <button type="button" data-percent="0">0 %</button><button type="button" data-percent="40">40 %</button>
        <button type="button" data-percent="80">80 %</button><button type="button" data-percent="100">100 %</button>
      </div>
      <label class="lab-card-fade">Jonction avec l’image <select id="lab-card-fade" aria-describedby="lab-card-format-notice"><option value="cutout">Contour transparent</option><option value="wide">Format large</option><option value="cross">Fondu croisé</option><option value="backdrop">Fond raccordé</option><option value="soft">Plus doux</option><option value="original">Actuel (Démo)</option></select></label>
      <p class="lab-avatar-notice" id="lab-card-format-notice" role="status" hidden></p>
      <div class="lab-card-nav"><button type="button" data-step="-1">← Précédent</button><button type="button" data-step="1">Suivant →</button></div>`;
    const q = selector => panel.querySelector(selector);
    const select = q('#lab-card-character'), frame = q('iframe'), viewport = q('.lab-card-window'),
      slider = q('input'), fade = q('#lab-card-fade'), output = q('output'), status = q('#lab-card-status');
    const themes = [
      ['green','Émeraude'],['purple','Améthyste'],['blue','Saphir'],['pink','Quartz rose'],['yellow','Or'],
      ['orange','Ambre'],['red','Rubis'],['obsidienne','Obsidienne'],['opale','Opale'],['spectrolite','Spectrolite'],
    ];
    for (const [theme,name] of themes) {
      select.add(new Option(name+' · Homme', theme+'/male'));
      select.add(new Option(name+' · Femme', theme+'/female'));
    }
    const query=new URLSearchParams(location.search);
    const chosen=query.get("perso");
    if(chosen&&Array.from(select.options).some(option=>option.value===chosen))select.value=chosen;
    fade.value="wide";
    const formatNotice=q("#lab-card-format-notice");
    let ready = false;
    const setFrameHeight = () => {
      const narrow = matchMedia('(max-width: 600px)').matches;
      frame.style.height = (narrow ? Math.min(852, Math.max(360, innerHeight)) : 852) + 'px';
    };
    const sync = () => {
      const [theme,character] = select.value.split('/');
      const percent = Number(slider.value);
      const available=Object.hasOwn(window.strideLabWideRoster||{},select.value);
      const waiting=fade.value==='wide'&&!available;
      formatNotice.hidden=!waiting;
      formatNotice.textContent=waiting?'Format large pas encore disponible pour ce personnage. Aperçu : Contour transparent.':'';
      const effectiveFade=waiting?'cutout':fade.value;
      output.value = percent + ' %';
      slider.setAttribute('aria-valuetext', output.value);
      for (const b of panel.querySelectorAll('[data-percent]')) b.setAttribute('aria-pressed',String(Number(b.dataset.percent)===percent));
      if (ready) frame.contentWindow.postMessage({type:'stride-lab-card-set',theme,character,percent,fade:effectiveFade}, location.origin);
    };
    addEventListener('message', ({origin,source,data}) => {
      if (origin!==location.origin || source!==frame.contentWindow || data?.type!=='stride-lab-card-measured') return;
      if (!Number.isInteger(data.height) || data.height<60 || data.height>270) return;
      const first = !ready;
      ready = true;
      status.hidden = true;
      viewport.setAttribute('aria-busy','false');
      viewport.style.height = data.height+'px';
      q('#lab-card-version').textContent = 'Démo V'+data.version;
      if (first) sync();
    });
    frame.addEventListener('load', () => {
      if (!ready) setTimeout(() => {
        if (ready) return;
        viewport.setAttribute('aria-busy','false');
        status.textContent = 'L’aperçu n’a pas chargé. Réessaie avec Actualiser.';
        status.hidden = false;
      }, 3500);
    });
    select.addEventListener('change', sync);
    fade.addEventListener('change', sync);
    slider.addEventListener('input', sync);
    for (const button of panel.querySelectorAll('[data-percent]')) button.addEventListener('click', () => {
      slider.value = button.dataset.percent;
      sync();
    });
    for (const button of panel.querySelectorAll('[data-step]')) button.addEventListener('click', () => {
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + select.length) % select.length;
      sync();
    });
    addEventListener('resize', setFrameHeight);
    setFrameHeight();
    sync();
    frame.src = './home-cards-frame.html?lab=1.81';
  }

  function mountAvatars(panel) {
    const tester = '../demo2/avatars-validation.html?v=1.2';

    const header = document.createElement('div');
    header.className = 'lab-avatar-intro';
    const title = document.createElement('h2');
    title.textContent = 'Tester l’évolution des avatars';
    const direct = document.createElement('a');
    direct.href = tester;
    direct.target = '_blank';
    direct.rel = 'noopener';
    direct.textContent = 'Ouvrir la galerie à part ↗';
    header.append(title, direct);

    const message = document.createElement('p');
    message.className = 'lab-avatar-notice';
    message.hidden = true;
    message.setAttribute('role', 'status');
    message.textContent = 'La galerie intégrée ne répond pas. Essaie le lien ci-dessus.';

    const frame = document.createElement('iframe');
    frame.title = 'STRIDE : galerie interactive des sept énergies';
    frame.className = 'lab-avatar-frame';
    frame.addEventListener('error', () => { message.hidden = false; });
    frame.addEventListener('load', () => {
      // The dedicated tester is same-origin. A 404 or a blank offline response may still fire "load".
      try {
        const embedded = frame.contentDocument;
        const hasTester = !!embedded?.getElementById('progress');
        message.hidden = !embedded || hasTester;
        // A gesture policy stops at the frame boundary. Apply it only to this borrowed
        // instance of the same-origin tester; the full-size standalone gallery is unchanged.
        if (hasTester) compactAvatarFrame(embedded);
      } catch {
        // The direct link remains usable when the browser restricts frame introspection.
        message.hidden = true;
      }
    });
    frame.src = tester;
    panel.append(header, message, frame);
  }

  function compactAvatarFrame(doc) {
    const controls = doc.querySelector('.control');
    const gallery = doc.getElementById('gallery');
    const slider = doc.getElementById('progress');
    const sliderLabel = doc.querySelector('label[for="progress"]');
    if (!controls || !gallery || !slider || !sliderLabel || controls.dataset.compact) return;
    const rows = [...controls.querySelectorAll('.buttons')];
    const style = doc.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./lab-avatar-compact.css?v=1.49', location.href).href;
    style.addEventListener('load', () => {
      doc.documentElement.classList.add('lab-avatar-compact');
      controls.dataset.compact = 'true';

      const bar = doc.createElement('div');
      bar.className = 'avatar-bar';
      const out = doc.getElementById('pct');
      sliderLabel.replaceChildren('Évolution ', out);
      const toggle = doc.createElement('button');
      toggle.type = 'button';
      toggle.textContent = 'Options';
      toggle.setAttribute('aria-controls', 'labAvatarOptions');
      toggle.setAttribute('aria-expanded', 'false');
      bar.append(sliderLabel, slider, toggle);

      const options = doc.createElement('div');
      options.id = 'labAvatarOptions';
      options.hidden = true;
      options.append(...rows);
      const label = doc.createElement('label');
      label.className = 'avatar-show-stages';
      const stages = doc.createElement('input');
      stages.type = 'checkbox';
      stages.addEventListener('change', () => gallery.classList.toggle('show-stages', stages.checked));
      label.append(stages, ' Afficher les étapes sous les portraits');
      options.append(label);
      toggle.addEventListener('click', () => {
        options.hidden = !options.hidden;
        toggle.setAttribute('aria-expanded', String(!options.hidden));
      });
      controls.prepend(options, bar);

      const scroll = doc.createElement('div');
      scroll.className = 'avatar-gallery-scroll';
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', 'Portraits des énergies');
      scroll.tabIndex = 0;
      gallery.before(scroll);
      scroll.append(gallery);
      scroll.after(controls);
      window.mountStrideDragonRoster?.(doc, gallery, slider, options);
      window.mountStrideAmethystePilot?.(doc, gallery, slider, options);
      window.mountStrideSaphirPilot?.(doc, gallery, slider, options);
      window.mountStrideEmeraudeFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideAmethysteHommePilot?.(doc, gallery, slider, options);
      window.mountStrideQuartzHommePilot?.(doc, gallery, slider, options);
      window.mountStrideQuartzFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideOrPilots?.(doc, gallery, slider, options);
      window.mountStrideAmbrePilots?.(doc, gallery, slider, options);
      window.mountStrideRubisPilot?.(doc, gallery, slider, out, options);
      window.mountStrideRubisFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideMonochrome?.(doc, gallery, slider, options);
      for (const id of ['all', 'male', 'female', 'theme']) {
        const input = doc.getElementById(id);
        const update = () => {
          scroll.scrollTop = 0;
          const narrowed = doc.getElementById('theme').value !== 'all'
            || !doc.getElementById('all').classList.contains('active');
          toggle.textContent = narrowed ? 'Options •' : 'Options';
        };
        input?.addEventListener(id === 'theme' ? 'change' : 'click', update);
      }
      if(openAvatar){
        const theme=doc.getElementById('theme');
        theme.value=avatarLink==='rubis-homme'?'red':avatarLink.split('-')[0];
        theme.dispatchEvent(new Event('change'));
        doc.getElementById(avatarLink==='spectrolite'?'all':avatarLink.endsWith('-femme')?'female':'male')?.click();
        slider.value=new URLSearchParams(location.search).get('etat')==='100'?100:0;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }, { once: true });
    doc.head.append(style);
  }
})();
