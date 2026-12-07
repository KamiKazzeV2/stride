(() => {
  'use strict';
  // Test Lab uniquement : des lueurs vectorielles, aucune modification des poses sources.
  const shapes = {
    female: {
      body:'M77 91C92 79 95 66 86 55C83 51 77 48 69 47L60 45L51 48L42 47L33 43L24 45L18 41L20 37L9 35L6 30L15 25L24 24L31 17L45 13L50 9L46 2L58 6L65 14L74 17L80 15L88 8L86 21L92 28L89 36L95 45L93 54L98 64L95 68C99 79 91 89 77 91Z',
      main:'M15 30L26 30L34 24L44 25L53 19L65 20L73 27L72 34L84 41M9 33L23 34L33 31L40 34L47 33M20 40L30 40L39 37L46 40L58 37L68 42M45 15L53 13L49 6M66 16L74 20L83 16M66 46C86 53 89 68 84 78L79 84M74 47C92 52 95 69 90 76',
      eye:'M36 25L45 25L41 28Z',
      accents:'M26 27L30 26M25 35L26 38L29 34M32 34L33 37L36 33M12 30L14 28M42 12L37 9L32 10M57 15L60 17M55 27L59 25L63 26M52 30L56 32L60 30M64 34L68 32L73 34M76 52L80 55L84 55M81 57L85 61L89 60M84 63L87 67L91 66M85 70L87 74L90 73',
      whisker:'M28 34C17 35 14 42 5 41M31 38C21 40 14 49 9 52M57 16C52 8 55 5 59 1M63 15C65 9 70 8 73 4M78 26C92 23 98 18 98 13M80 47C95 55 83 63 93 71M76 83L69 89L80 86',
    },
  };
  const originals = new Set(['green_male','red_male']);
  let idCounter = 0;
  const originalArt = new URL('./dragon-emeraude-source.webp', location.href).href;
  function svg(name) {
    const s = shapes[name];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox','0 0 100 100');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.classList.add('lab-avatar-dragon');
    svg.innerHTML = '<path class="dragon-silhouette" d="'+s.body+'"/><path class="dragon-main" d="'+s.main+'"/><path class="dragon-whisker" d="'+s.whisker+'"/><path class="dragon-accents" d="'+s.accents+'"/><path class="dragon-eye" d="'+s.eye+'"/>';
    return svg;
  }
  function originalDragon() {
    // Réutilise les pixels du dragon déjà dessiné, pas un nouveau contour masculin.
    // Le masque ne retient que ses éclairs ; le portrait source n’est pas chargé en plein.
    const tag = 'strideDragon' + (++idCounter);
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox','0 0 151 158');
    el.setAttribute('aria-hidden','true');
    el.setAttribute('focusable','false');
    el.classList.add('lab-avatar-dragon','lab-avatar-dragon-original');
    el.innerHTML =
      '<defs><clipPath id="'+tag+'c"><path d="M0 37L15 23L37 19L58 0H142L136 9L111 24L130 28L116 36L102 45L111 55L102 68L100 87L96 106L94 124L88 142L91 151L52 156L34 142L24 127L31 113L22 91L8 83L0 68Z"/></clipPath>'+
      '<filter id="'+tag+'f" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 0 0 .08 .36 .86 1"/><feFuncG type="table" tableValues="0 0 0 .08 .36 .86 1"/><feFuncB type="table" tableValues="0 0 0 .08 .36 .86 1"/></feComponentTransfer></filter>'+
      '<mask id="'+tag+'m" maskUnits="userSpaceOnUse" x="0" y="0" width="151" height="158" style="mask-type:luminance">'+
      '<image x="0" y="0" width="355" height="358" href="'+originalArt+'" clip-path="url(#'+tag+'c)" filter="url(#'+tag+'f)"/></mask></defs>'+
      '<rect width="151" height="158" fill="currentColor" mask="url(#'+tag+'m)"/>';
    return el;
  }
  window.mountStrideDragonTest = (doc, gallery, controls, slider, output, options) => {
    const label = doc.createElement('label');
    label.className = 'avatar-show-stages';
    const enable = doc.createElement('input');
    enable.type = 'checkbox';
    enable.checked = true;
    label.append(enable,' Afficher les dragons en essai');
    options.append(label);
    const refresh = () => {
      for (const card of gallery.querySelectorAll('.card')) {
        const key = card.dataset.key;
        if (!key || originals.has(key) || card.dataset.dragon) continue;
        const figure = key.endsWith('_female') ? svg('female') : originalDragon();
        card.querySelector('.portrait').append(doc.adoptNode(figure));
        card.dataset.dragon = 'pilot';
        const badge = doc.createElement('span');
        badge.className = 'lab-dragon-test-badge';
        badge.textContent = 'Dragon · Essai';
        card.querySelector('.caption').append(badge);
      }
    };
    const sync = () => {
      const t = Math.max(0, Math.min(1, (Number(slider.value)-80)/20));
      const opacity = t*t*(3-2*t);
      gallery.style.setProperty('--dragon-strength', String(opacity));
      gallery.classList.toggle('has-dragons', enable.checked);
    };
    refresh();
    sync();
    const observer = new MutationObserver(refresh);
    observer.observe(gallery,{childList:true});
    const progress = new MutationObserver(sync);
    progress.observe(output,{childList:true,characterData:true,subtree:true});
    enable.addEventListener('change', sync);
  };
})();
