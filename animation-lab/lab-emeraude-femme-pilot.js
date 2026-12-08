(() => {
  'use strict';
  window.mountStrideEmeraudeFemmePilot = (doc, gallery, slider, options) => {
    const src = new URL('./emeraude-femme-pilot/dragon.webp', location.href).href;
    const label = doc.createElement('label');
    const enable = doc.createElement('input');
    label.className = 'avatar-show-stages';
    enable.type = 'checkbox';
    enable.checked = true;
    label.append(enable, ' Émeraude Femme : dragon en essai');
    options.append(label);

    function update() {
      const row = gallery.querySelector('.card[data-key="green_female"]');
      if (!row) return;
      row.classList.toggle('lab-emeraude-femme-preview', enable.checked);
      const portrait = row.querySelector('.portrait');
      let aura = portrait.querySelector('.lab-emeraude-femme-aura');
      if (!enable.checked) {
        aura?.remove();
        return;
      }
      if (!aura) {
        aura = doc.createElement('img');
        aura.className = 'lab-emeraude-femme-aura';
        aura.alt = '';
        aura.setAttribute('aria-hidden', 'true');
        aura.decoding = 'async';
        aura.src = src;
        portrait.append(aura);
      }
      const t = Math.max(0, Math.min(1, (Number(slider.value) - 80) / 20));
      aura.style.opacity = String(t * t * (3 - 2 * t));
      row.querySelector('.lab-roster-dragon')?.remove();
    }

    slider.addEventListener('input', update);
    slider.addEventListener('change', update);
    enable.addEventListener('change', update);
    new doc.defaultView.MutationObserver(update).observe(gallery, { childList: true });
    update();
  };
})();
