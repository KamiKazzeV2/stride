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
  activate(0);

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
        if (hasTester) embedded.documentElement.style.touchAction = 'manipulation';
      } catch {
        // The direct link remains usable when the browser restricts frame introspection.
        message.hidden = true;
      }
    });
    frame.src = tester;
    panel.append(header, message, frame);
  }
})();
