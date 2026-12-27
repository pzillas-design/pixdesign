/* Bewegung der Seite. Prinzip Magnet: langsam anziehen, schneller werden, andocken.
   Jede Szene bekommt ihren Fortschritt p (0 bis 1) aus der Scrollposition. */
{
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x) => Math.max(0, Math.min(1, x)), seg = (p, a, b) => cl((p - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p;
  const mag = (p) => { if (p <= 0) return 0; if (p >= 1) return 1; if (p < .8) return Math.pow(p / .8, 2.6); const q = (p - .8) / .2; return 1 - .025 * Math.sin(Math.PI * q) * (1 - q); };
  const io = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  let W = innerWidth, H = innerHeight;

  /* Texte in Wörter zerlegen, die beim Scrollen hell werden */
  const zerlegen = (e) => {
    const t = e.textContent;
    e.textContent = '';
    return t.split(' ').map((w) => { const s = document.createElement('span'); s.textContent = w; e.append(s, ' '); return s; });
  };

  const szenen = [];
  /* rein: Element kommt von unten ins Bild. fest: Bühne steht, während weitergescrollt wird. */
  const rein = (el, f, weite = .5, spaet = 0) => szenen.push({ el, f, weite, spaet });
  const fest = (el, f) => szenen.push({ el, f, fest: true });

  /* Überschriften docken von links und rechts an */
  const dock = (h, p) => { const r = 1 - mag(p), [a, b] = h.children; a.style.transform = r ? `translate3d(${-r * 40}%,0,0)` : ''; b.style.transform = r ? `translate3d(${r * 40}%,0,0)` : ''; };
  const lies = (w, p) => w.forEach((s, i) => { s.style.opacity = mix(.16, 1, seg(p * (w.length + 3), i, i + 3)); });

  if (!ruhig) {
    $$('[data-woerter]').forEach((e) => { const w = zerlegen(e); rein(e, (p) => lies(w, p), .62, .08); });
    $$('[data-dock]').forEach((h) => rein(h, (p) => dock(h, p), .42));

    /* Foto: Überschrift, dann öffnet sich die Linse */
    {
      const s = $('.linse'), h = $('h2', s), ring = $('.ring', s), [a, b] = $$('img', s), g = $('.grund', s), t = $('p', s);
      rein(s, (p) => dock(h, p), .8, .1);
      fest(s, (p) => {
        const D = Math.hypot(W, H) / 2 + 2, k = Math.min(W, H) * .3;
        const r = seg(p, .04, .2) < 1 ? k * mag(seg(p, .04, .2)) : mix(k, D, io(seg(p, .24, .46)));
        ring.style.clipPath = `circle(${r}px at 50% 50%)`;
        a.style.clipPath = `circle(${r * io(seg(p, .16, .4))}px at 50% 50%)`;
        a.style.transform = `scale(${mix(1.25, 1.02, seg(p, .16, .7))})`;
        b.style.clipPath = `circle(${D * mag(seg(p, .56, .8))}px at 50% 50%)`;
        b.style.transform = `scale(${mix(1.2, 1.02, seg(p, .56, 1))})`;
        g.style.opacity = t.style.opacity = seg(p, .42, .5);
        t.style.transform = `translate3d(0,${(1 - mag(seg(p, .42, .52))) * 60}px,0)`;
      });
    }

    /* Kacheln klappen in 3D an ihren Platz */
    $$('[data-kipp]').forEach((e, i) => rein(e, (p) => { const r = 1 - mag(p); e.style.transform = r ? `translate3d(0,${r * 110}px,${-r * 220}px) rotateX(${-r * 34}deg)` : ''; e.style.opacity = mix(.0, 1, seg(p, 0, .35)); }, .42, (i % 3) * .05));

    /* Video: ein Pfeil schneidet zur nächsten Szene */
    {
      const s = $('.schnitt'), [, ...art] = $$('article', s), k = $$('.kante', s);
      const keil = (e) => `polygon(0 0,${e}px 0,${e + H / 2}px 50%,${e}px 100%,0 100%)`;
      fest(s, (p) => art.forEach((e, i) => {
        const t = .92 / art.length, q = seg(p, .06 + i * t, .06 + i * t + t * .72), v = q * q * (3 - 2 * q), x = mix(-H * .75, W + 4, v);
        e.style.clipPath = keil(x); k[i].style.clipPath = keil(x + (v > 0 && v < 1 ? Math.min(W, H) * .16 : -2));
        e.style.visibility = v > 0 ? 'visible' : 'hidden';
        const b = e.children[0]; b.style.transform = `translate3d(${(1 - v) * -W * .2}px,0,0)`;
      }));
    }

    /* Web: PIX sticht kurz heraus, dann zieht der Rest nach */
    {
      const h = $('#crispy'), [a, b, c] = h.children;
      rein(h, (p) => {
        const x = mag(seg(p, 0, .5)), y = mag(seg(p, .55, 1));
        for (const e of [a, c]) { e.style.fontStretch = mix(40, 151, y) + '%'; e.style.fontWeight = mix(500, 1000, y); }
        b.style.fontStretch = mix(40, 151, x) + '%'; b.style.fontWeight = mix(500, 1000, x);
        b.style.color = x > .5 && y < 1 ? 'var(--gruen)' : '';
      }, .62);
    }
    /* Projekte setzen sich aus Pixeln zusammen */
    $$('.projekte figure, .stories figure').forEach((f, n) => {
      const c = document.createElement('canvas'), S = n ? 8 : 16, Z = 10, x = c.getContext('2d'); c.width = S * 8; c.height = Z * 8; c.style.imageRendering = 'pixelated'; f.append(c);
      const r = Array.from({ length: S * Z }, (_, i) => { const z = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return (z - Math.floor(z)) * .55 + (1 - Math.floor(i / S) / Z) * .4; });
      rein(f, (p) => { x.clearRect(0, 0, c.width, c.height); r.forEach((d, i) => { if (p >= d + .05) return; x.fillStyle = p > d - .06 ? '#80ff00' : '#000'; x.fillRect(i % S * 8, Math.floor(i / S) * 8, 8, 8); }); f.style.background = p < .05 ? '#000' : ''; }, .62);
    });

    /* Drei Lichtkreise ziehen sich an */
    {
      const s = $('.licht'), k = $$('b', s), h = $('h2', s);
      rein(s, (p) => k.forEach((e) => { e.style.opacity = seg(p, .15, .5); }), .8);
      fest(s, (p) => {
        const nah = mag(seg(p, 0, .34)), gross = mag(seg(p, .48, .82)), w0 = (1 - nah) * -1.1, R0 = Math.min(H * .44, W * .52);
        [Math.PI * 5 / 6, -Math.PI / 2, Math.PI / 6].forEach((a, i) => { const d = mix(Math.min(Math.max(W, H) * .36, H * .5), R0 * .29, nah); k[i].style.transform = `translate3d(${Math.cos(a + w0) * d}px,${Math.sin(a + w0) * d}px,0) scale(${mix(mix(.55, 1, nah), 0, gross)})`; k[i].style.visibility = gross < 1 ? '' : 'hidden'; });
        dock(h, seg(p, .54, .86)); h.style.opacity = seg(p, .6, .74);
      });
    }
    /* Beispiel: Sprache wird Bericht */
    {
      const s = $('.demo'), w = zerlegen($('blockquote', s)), z = $$('dl div', s), b = $('.bericht', s);
      fest(s, (p) => {
        lies(w, seg(p, .02, .62));
        z.forEach((e, i) => { const q = mag(seg(p, .16 + i * .16, .32 + i * .16)); e.style.clipPath = q < 1 ? `inset(0 ${(1 - q) * 100}% 0 0)` : ''; });
      });
      rein(b, (p) => { const r = 1 - mag(p); b.style.transform = r ? `perspective(1400px) translate3d(${r * 80}px,0,0) rotateY(${-r * 26}deg)` : ''; }, .6);
    }
    $$('[data-form]').forEach((e, i) => { const v = e.firstElementChild; rein(e, (p) => { const r = 1 - mag(p); v.style.transform = r ? [`scale(${1 - r})`, `translate3d(${-r * 160}px,0,0)`, `scaleY(${1 - r})`][i] : ''; }, .4, i * .06); });
    { const l = $('#logo'), [a, b, c] = l.children; rein(l, (p) => { const r = 1 - mag(p); a.style.transform = `translate(${-r * 300}px,0)`; b.style.transform = `scale(1,${1 - r})`; b.style.transformOrigin = '0 208px'; c.style.transform = `translate(${r * 300}px,0)`; }, .3); }

    /* Unterseite: Räume laufen seitlich */
    {
      const s = $('.raeume'), b = $('.bahn', s), im = $$('img', b), l = $('.laenge b', s);
      s.mass = () => { if (W > 700) s.style.height = b.scrollWidth - W + H + 'px'; };
      fest(s, (p) => { if (W <= 700) return; b.style.transform = `translate3d(${-p * (b.scrollWidth - W)}px,0,0)`; im.forEach((e, i) => { e.style.transform = `translate3d(${-cl(p * 1.2 - i * .06) * 13.5}%,0,0)`; }); l.style.transform = `scaleX(${p})`; });
    }
    /* Film in Streifen geschnitten, die ineinander gleiten */
    {
      const s = $('.streifen'), b = $('.buehne', s), N = 5, w = $('.wort', s), lagen = [];
      for (let i = 0; i < N; i++) { const l = document.createElement('div'); l.className = 'lage'; l.style.clipPath = `inset(${i * 100 / N}% 0 ${100 - (i + 1) * 100 / N - .15}% 0)`; const m = new Image(); m.src = 'img/bzm.jpg'; m.alt = ''; l.append(m); b.insertBefore(l, w); lagen.push(l); }
      const v = Object.assign(document.createElement('video'), { src: 'img/bzm.mp4', muted: true, loop: true, playsInline: true, preload: 'metadata', className: 'voll' }); v.dataset.clip = ''; v.setAttribute('aria-hidden', 'true'); b.insertBefore(v, w);
      const setz = (p) => { const q = mag(seg(p, 0, .62)); lagen.forEach((l, i) => { l.style.transform = q < 1 ? `translate3d(${(i % 2 ? 1 : -1) * (1 - q) * (70 + i * 9)}%,0,0)` : ''; }); v.style.opacity = seg(p, .64, .7); const t = mag(seg(p, .6, .78)); w.style.opacity = seg(p, .6, .74); w.style.transform = `translate3d(0,${(1 - t) * 60}px,0)`; };
      szenen.push({ el: s, f: setz, weite: 1.7, spaet: .15 });
    }
    /* Karten stapeln sich, die untere kippt weg */
    $$('.karte').forEach((e, i, a) => { if (!i) return; const u = a[i - 1].firstElementChild; rein(e, (p) => { u.style.transform = p > 0 && p < 1 ? `translate3d(0,0,${-p * 260}px) rotateX(${p * 7}deg)` : ''; u.style.opacity = 1 - p * .7; }, 1); });
    /* Menschen: Fotos öffnen sich aus den drei Formen */
    $$('[data-maske]').forEach((f) => {
      const b = f.firstElementChild, art = f.dataset.maske;
      rein(f, (p) => {
        const q = mag(p), w = f.offsetWidth, h = f.offsetHeight;
        f.style.clipPath = p >= 1 ? '' : art === 'kreis' ? `circle(${q * Math.hypot(w, h) / 2 + Math.min(w, h) * .16 * seg(p, 0, .1)}px at 50% 50%)`
          : art === 'weiter' ? `polygon(0 0,${mix(-h / 2, w, q)}px 0,${mix(0, w + h / 2, q)}px 50%,${mix(-h / 2, w, q)}px 100%,0 100%)`
          : `polygon(${mix(24, 0, q)}% 0,${mix(24, 50, q)}% 0,${mix(24, 50, q)}% 100%,${mix(76, 50, q)}% 100%,${mix(76, 50, q)}% 0,${mix(76, 100, q)}% 0,${mix(76, 100, q)}% 100%,${mix(24, 0, q)}% 100%)`;
        b.style.transform = `scale(${mix(1.25, 1, p)})`;
      }, .6);
    });
  } else {
    document.head.append(Object.assign(document.createElement('style'), { textContent: '.szene{height:auto!important}.buehne{position:relative!important;height:auto!important;min-height:60vh!important;overflow:visible!important}.schnitt article{position:relative!important;margin-bottom:64px!important}.kante,.linse .ring,.linse img+img{display:none!important}.linse .buehne{height:100vh!important}.linse .zeile{position:static!important;padding-bottom:32px!important}.linse img{position:static!important;height:70vh!important}.licht b{display:none!important}.licht .zeile{position:static!important;width:100%!important}.bahn{width:auto!important;overflow-x:auto!important}.auftritt .ring{display:none!important}.streifen .buehne{height:100vh!important;background:url(img/bzm.jpg) center/cover}' }));
  }

  /* Messen und zeichnen */
  let ziel = scrollY, ist = scrollY, laeuft = 0;
  const messen = () => {
    W = document.documentElement.clientWidth; H = innerHeight;
    szenen.forEach((s) => s.el.mass && s.el.mass());
    szenen.forEach((s) => { let y = 0, e = s.el; s.da = !!e.offsetParent || e.getClientRects().length > 0; if (!s.da) return;
      const alt = e.style.transform; e.style.transform = 'none'; const q = e.getBoundingClientRect(); e.style.transform = alt; y = q.top + scrollY;
      /* klebende Karten stehen verschoben: Platz aus der Reihenfolge rechnen */
      if (e.classList.contains('karte')) { const k = $$('.karte'), r = $('.stapel .kopfzeile').getBoundingClientRect(); y = r.bottom + scrollY + k.indexOf(e) * q.height; }
      s.y = y; s.h = q.height; });
    zeichne(true);
  };
  const zeichne = (alles) => {
    for (const s of szenen) {
      if (!s.da) continue;
      const p = s.fest ? cl((ist - s.y) / Math.max(1, s.h - H)) : cl((ist + H * (1 - s.spaet) - s.y) / (H * s.weite));
      if (alles || p !== s.p) { s.p = p; s.f(p); }
    }
  };
  const lauf = () => { ziel = scrollY; const d = ziel - ist; ist = Math.abs(d) < .4 || ruhig ? ziel : ist + d * .22; zeichne(); laeuft = ist === ziel ? 0 : requestAnimationFrame(lauf); };
  const kopf = $('#kopf'); let vorher = scrollY;
  addEventListener('scroll', () => {
    if (!laeuft) laeuft = requestAnimationFrame(lauf);
    const y = scrollY; if (Math.abs(y - vorher) > 6) { kopf.classList.toggle('weg', y > vorher && y > 120 && !kopf.classList.contains('offen')); kopf.classList.toggle('fest', y > H * .7); vorher = y; }
  }, { passive: true });
  { let w = 0, h = 0; const neu = () => { if (innerWidth === w && Math.abs(innerHeight - h) < 90) return; w = innerWidth; h = innerHeight; messen(); }; addEventListener('resize', neu); }
  const ro = new ResizeObserver(() => messen()); $$('main,footer').forEach((e) => ro.observe(e));
  if (document.fonts) document.fonts.ready.then(messen);

  /* Tonspur im Beispiel */
  { const t = $('#ton'); for (let i = 0; i < 24; i++) { const b = document.createElement('span'); b.style.height = 18 + Math.abs(Math.sin(i * 1.7 + .6)) * 82 + '%'; t.append(b); if (!ruhig) b.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.3)' }, { transform: 'scaleY(1)' }], { duration: 900 + i % 5 * 140, iterations: Infinity, easing: 'ease-in-out' }); } }

  /* Seitenwechsel: die blaue Linse schließt und öffnet sich */
  const seiten = { start: $('#seite-start'), fotografie: $('#seite-fotografie'), filme: $('#seite-filme'), impressum: $('#seite-impressum') }, blende = $('#blende');
  const titel = { start: 'PIX Michael Pzillas', fotografie: 'Fotos, PIX', filme: 'Videos, PIX', impressum: 'Impressum, PIX' }, farbe = { start: '#000', fotografie: 'var(--blau)', filme: 'var(--rot)', impressum: '#fff' };
  const auftritt = (w) => {
    const a = $('[data-auftritt]', w); if (ruhig || !a) return;
    const D = Math.hypot(W, H) / 2 + 2, o = { duration: 1100, easing: 'cubic-bezier(.75,0,.85,.7)', fill: 'backwards' }, h = H / 2;
    const k = (e) => `polygon(0px 0px,${e}px 0px,${e + h}px 50%,${e}px 100%,0px 100%)`;
    $('.voll', a).animate(a.dataset.auftritt === 'linse' ? [{ clipPath: 'circle(0px at 50% 50%)', transform: 'scale(1.25)' }, { clipPath: `circle(${D}px at 50% 50%)`, transform: 'scale(1)' }] : [{ clipPath: k(-h - 2), transform: 'scale(1.2)' }, { clipPath: k(W + 2), transform: 'scale(1)' }], o);
    const [l, r] = $('h1', a).children, m = { duration: 520, delay: 800, easing: 'cubic-bezier(.75,0,.95,.6)', fill: 'backwards' };
    l.animate([{ transform: 'translateX(-60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], m); r.animate([{ transform: 'translateX(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], m);
  };
  /* Sprungziel. Bei stehenden Szenen dorthin, wo die Überschrift schon angedockt ist. */
  const platz = (n) => { const e = n && n !== 'start' && document.getElementById(n); if (!e) return 0; const q = e.getBoundingClientRect(); return q.top + scrollY + (e.classList.contains('licht') && !ruhig ? (q.height - H) * .9 : 0); };
  let offen = 'start';
  const setze = (n, anker) => {
    offen = n; for (const k in seiten) seiten[k].hidden = k !== n;
    document.title = titel[n]; messen(); scrollTo(0, platz(anker)); ist = scrollY; zeichne(true); kopf.classList.remove('weg'); aktiv(); auftritt(seiten[n]);
  };
  /* Menü: der Punkt, bei dem man gerade ist, wird breit */
  const punkte = $$('#nav a'), orte = [['foto', '#fotografie'], ['video', '#filme'], ['uxui', '#uxui'], ['kontakt', '#kontakt']];
  const aktiv = () => {
    let z = offen === 'start' ? '' : '#' + offen;
    for (const [id, ziel] of orte) { const e = document.getElementById(id); if (e.getClientRects().length && e.getBoundingClientRect().top < H * .5) z = ziel; }
    punkte.forEach((a) => { if (a.getAttribute('href') === z) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', aktiv, { passive: true });
  /* Clips laufen nur, wenn man sie sieht */
  { const io2 = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting: d }) => { if (d && !ruhig) v.play().catch(() => {}); else v.pause(); }), { threshold: .05 }); $$('[data-clip]').forEach((v) => { v.muted = true; io2.observe(v); }); }
  const geh = (erst) => {
    const n = location.hash.slice(1), s = seiten[n] ? n : n === 'kontakt' ? offen : n === 'bzm' ? 'filme' : 'start', anker = seiten[n] ? '' : n;
    zu(); if (s === offen && !erst) { scrollTo(0, platz(anker)); return; }
    if (erst || ruhig) return setze(s, anker);
    const D = Math.hypot(W, H) / 2 + 2; blende.style.background = farbe[s];
    const a = blende.animate([{ clipPath: 'circle(0px at 50% 50%)' }, { clipPath: `circle(${D}px at 50% 50%)` }], { duration: 480, easing: 'cubic-bezier(.75,0,.95,.6)', fill: 'forwards' });
    a.onfinish = () => { setze(s, anker); const b = blende.animate([{ opacity: 1 }, { opacity: 0 }], { duration: s === 'start' ? 260 : 1 }); b.onfinish = () => a.cancel(); };
  };
  const zu = () => { kopf.classList.remove('offen'); $('#menue').setAttribute('aria-expanded', 'false'); $('#menue').textContent = 'Menü'; };
  $('#menue').onclick = (e) => { const o = kopf.classList.toggle('offen'); e.currentTarget.setAttribute('aria-expanded', o); e.currentTarget.textContent = o ? 'Schließen' : 'Menü'; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') zu(); });
  addEventListener('hashchange', () => geh());
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); if (location.hash === a.getAttribute('href')) geh(); else location.hash = a.getAttribute('href'); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* Filme öffnen sich als Player auf der Seite. YouTube und Vimeo laden erst nach dem Klick.
     Die Vorschau auf claude.ai erlaubt keine fremden Player, dort öffnet der Link normal. */
  const kino = $('#kino'), eigen = !/claude/.test(location.hostname) && location.origin !== 'null';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-film]'); if (!a || !eigen || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); const f = document.createElement('iframe');
    f.src = a.dataset.film; f.title = a.dataset.titel; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    kino.append(f); kino.showModal();
  });
  $('button', kino).onclick = () => kino.close();
  kino.addEventListener('close', () => { const f = $('iframe', kino); if (f) f.remove(); });

  $('#kopie').onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText('pzillas2@gmail.com'); b.textContent = 'Kopiert'; } catch { b.textContent = 'Bitte markieren und kopieren'; } setTimeout(() => { b.textContent = 'Adresse kopieren'; }, 2200); };
  geh(true);
  /* Der Browser springt beim Laden selbst zum Anker, danach noch einmal richtig setzen */
  addEventListener('load', () => setTimeout(() => { const n = location.hash.slice(1); if (n && !seiten[n]) { messen(); scrollTo(0, platz(n)); } }, 60));
}
