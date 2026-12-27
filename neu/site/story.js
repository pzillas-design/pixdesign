/* Projekte als Story: drei Bilder, laufen von selbst weiter.
   Tippen: vor und zurück. Halten: Pause. Wischen: nächstes Projekt, nach unten: schließen. */
{
  const P = [
    { id: 'leasehub', name: 'Leasehub', t: ['Makler behalten alle Abläufe und ihre Zahlen im Blick.', 'Jeder Vertrag hat eine Timeline, in der alle Änderungen stehen.', 'Endkunden verwalten ihren Vertrag über einen eigenen, einfachen Zugang.'] },
    { id: 'tososto', name: 'Tososto', t: ['Im Profil zeigen Firmen ihre Leistungen, Qualifikationen und Referenzen.', 'Referenzprojekte gibt es auch auf der Karte.', 'Mit Filtern finden Interessenten schnell passende Immobilien.'] },
    { id: '600kids', name: '600kids', link: ['https://www.600kids.org/', '600kids.org öffnen'], t: ['Webseite für eine Organisation, die Bildung in armen Regionen fördert.', 'Im Mittelpunkt stehen die Kinder und was schon erreicht wurde.', 'Spender sehen, wofür ihr Geld eingesetzt wird.'] },
    { id: 'wassertechnik', name: 'Techniker-App', t: ['Im Büro werden die Touren der Techniker geplant.', 'Vor Ort erfasst der Techniker am Tablet, was er am Wasserspender vorfindet.', 'Am Ende geht der fertige Bericht als PDF ans Büro.'] },
    { id: 'crewting', name: 'Crewting', t: ['Startpunkt ist der Feed mit Posts, Events und Umfragen.', 'Coffee Break ist ein Raum für virtuelle Pausen. Das Team stimmt ab, was gespielt wird.', 'Die Leitung sieht, wie sich die Stimmung im Unternehmen entwickelt.'] },
    { id: 'pms-manager', name: 'PMS Manager', t: ['Abläufe baut man als Grafik und sieht sofort, was wovon abhängt.', 'Gruppen, Server und Skripte stehen in einer klaren Baumstruktur.', 'Skripte aus der Datenbank lassen sich auswählen und vergleichen.'] },
  ];
  const d = document.getElementById('story'), $ = (s) => d.querySelector(s), blick = $('.blick'), balken = $('.balken'), halt = $('.halt');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, DAUER = 5200;
  let pi = 0, bi = 0, t = 0, vorher = 0, raf = 0, pause = false, haelt = false, bild = null, von = null;
  const pfad = (p, b) => `img/projekte/${P[p].id}-${b + 1}.jpg`;
  const laden = (p, b) => { if (P[p] && b < 3) new Image().src = pfad(p, b); };

  /* Hochformat: Bild groß zeigen und langsam seitlich fahren. Querformat: ganz zeigen. */
  const legen = () => {
    if (!bild || !bild.naturalWidth) return;
    const W = blick.clientWidth, H = blick.clientHeight, v = bild.naturalWidth / bild.naturalHeight, hoch = W < H * 1.1;
    let h = hoch && v > 1 ? Math.min(H, W * 1.12) : Math.min(H, (W - 40) / v, bild.naturalHeight * 1.15), w = h * v;
    bild.style.width = w + 'px'; bild.style.height = h + 'px';
    bild.weg = Math.max(0, w - W); bild.px = bild.weg ? 0 : (W - w) / 2; bild.py = (H - h) / 2; fahren();
  };
  const fahren = () => {
    if (!bild) return; const p = ruhig ? .5 : t / DAUER, e = p * p * (3 - 2 * p);
    bild.style.transform = `translate3d(${(bild.px || 0) - (bild.weg || 0) * e}px,${bild.py || 0}px,0) scale(${bild.weg || ruhig ? 1 : 1 + .03 * p})`;
  };
  const strich = () => [...balken.children].forEach((s, i) => { s.firstChild.style.transform = `scaleX(${i < bi ? 1 : i > bi ? 0 : ruhig ? 1 : t / DAUER})`; });

  const zeige = (p, b, richtung = 0, dreh = false) => {
    pi = p; bi = b; t = 0; const q = P[p], alt = blick.lastElementChild, neu = document.createElement('div');
    if (balken.children.length !== 3) balken.innerHTML = '<span><b></b></span>'.repeat(3);
    $('h2').textContent = q.name; $('.unter p').textContent = q.t[b];
    const a = $('.unter a'); a.hidden = !q.link; if (q.link) { a.href = q.link[0]; a.textContent = q.link[1]; a.target = '_blank'; a.rel = 'noopener'; }
    bild = new Image(); bild.alt = q.t[b]; bild.draggable = false; bild.onload = legen; bild.src = pfad(p, b); neu.append(bild); blick.append(neu); if (bild.complete) legen();
    while (blick.children.length > 2) blick.firstElementChild.remove();
    if (alt && richtung && !ruhig) {
      const r = richtung, o = { duration: dreh ? 460 : 340, easing: 'cubic-bezier(.7,0,.9,.55)', fill: 'both' };
      if (dreh) {
        alt.animate([{ transform: 'none', opacity: 1 }, { transform: `translate3d(${-r * 60}%,0,-300px) rotateY(${-r * 50}deg)`, opacity: 0 }], o);
        neu.animate([{ transform: `translate3d(${r * 100}%,0,-300px) rotateY(${r * 50}deg)` }, { transform: 'none' }], o).onfinish = () => alt.remove();
      } else {
        const W = blick.clientWidth, h = blick.clientHeight / 2, k = (x) => r > 0 ? `polygon(${x - h}px 0,${W + h}px 0,${W + h}px 100%,${x - h}px 100%,${x}px 50%)` : `polygon(${-h}px 0,${W - x + h}px 0,${W - x}px 50%,${W - x + h}px 100%,${-h}px 100%)`;
        neu.style.background = '#000'; neu.animate([{ clipPath: k(W + h) }, { clipPath: k(-1) }], o).onfinish = (e) => { e.target.cancel(); alt.remove(); };
      }
    } else if (alt) alt.remove();
    strich(); laden(p, b + 1); if (b === 2) laden(p + 1, 0);
  };
  const vor = () => bi < 2 ? zeige(pi, bi + 1, 1) : pi < P.length - 1 ? zeige(pi + 1, 0, 1, true) : d.close();
  const rueck = () => bi > 0 ? zeige(pi, bi - 1, -1) : pi > 0 ? zeige(pi - 1, 0, -1, true) : zeige(pi, 0);
  const projekt = (r) => { const n = pi + r; if (n < 0) zeige(0, 0); else if (n >= P.length) d.close(); else zeige(n, 0, r, true); };

  const lauf = (jetzt) => {
    const dt = Math.min(100, jetzt - (vorher || jetzt)); vorher = jetzt;
    if (!pause && !haelt && !ruhig && !document.hidden && bild && bild.complete) { t += dt; if (t >= DAUER) { vor(); if (!d.open) return; } }
    fahren(); strich(); raf = requestAnimationFrame(lauf);
  };
  const setzePause = (p) => { pause = p; halt.textContent = p ? 'Weiter' : 'Pause'; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-story]'); if (!b) return;
    von = b; setzePause(false); blick.textContent = ''; d.showModal(); document.documentElement.style.overflow = 'hidden';
    zeige(P.findIndex((q) => q.id === b.dataset.story), 0); vorher = 0; raf = requestAnimationFrame(lauf);
  });
  d.addEventListener('close', () => { cancelAnimationFrame(raf); document.documentElement.style.overflow = ''; blick.textContent = ''; bild = null; haelt = false; if (von) von.focus({ preventScroll: true }); });
  halt.hidden = ruhig; halt.onclick = () => setzePause(!pause); $('.weg').onclick = () => d.close();
  addEventListener('resize', legen);

  /* Tippen, Halten, Wischen */
  let x0 = 0, y0 = 0, t0 = 0, schluck = false, uhr = 0;
  d.querySelectorAll('.zone').forEach((z) => {
    z.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); schluck = false; uhr = setTimeout(() => { haelt = true; }, 180); z.setPointerCapture(e.pointerId); });
    const ende = (e) => {
      clearTimeout(uhr); haelt = false; const dx = e.clientX - x0, dy = e.clientY - y0;
      if (e.type === 'pointercancel') return;
      if (dy > 90 && dy > Math.abs(dx)) { schluck = true; d.close(); } else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { schluck = true; projekt(dx < 0 ? 1 : -1); } else if (performance.now() - t0 > 320) schluck = true;
    };
    z.addEventListener('pointerup', ende); z.addEventListener('pointercancel', ende);
    z.addEventListener('contextmenu', (e) => e.preventDefault());
    z.addEventListener('click', (e) => { if (schluck && e.detail) { schluck = false; return; } z.classList.contains('vor') ? vor() : rueck(); });
  });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); vor(); } if (e.key === 'ArrowLeft') { e.preventDefault(); rueck(); } });
}
