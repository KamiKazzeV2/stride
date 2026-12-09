(() => {
  'use strict';

  const nav = document.getElementById('labNav');
  if (!nav) return;

  // Add a module here and a matching section to index.html to extend the Lab.
  // Mounts stay in the DOM so animation reviews and the avatar slider are never reset by switching tabs.
  const modules = [
    { key: 'animations', label: 'Animations', panel: 'labAnimations' },
    { key: 'avatars', label: 'Évolution des avatars', panel: 'labAvatars', mount: mountAvatars },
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
  activate(openAvatar ? 1 : 0);

  function activate(selected) {
    for (const [index, module] of modules.entries()) {
      const current = index === selected;
      module.button.tabIndex = current ? 0 : -1;
      module.button.setAttribute('aria-selected', String(current));
      module.element.hidden = !current;
    }
    const module = modules[selected];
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
    style.href = new URL('./lab-avatar-compact.css?v=1.45', location.href).href;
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
