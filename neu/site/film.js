/* PIX Film: 15 Sekunden, gezeichnet auf Canvas. */
{
const R = '#ff0000', G = '#80ff00', B = '#1400ff', K = '#000', Wt = '#fff';
const cl = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const io = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const out = (p) => 1 - Math.pow(1 - p, 4);
/* Magnet: zieht langsam an, wird immer schneller, dockt an und gibt minimal nach */
const mag = (p) => { if (p <= 0) return 0; if (p >= 1) return 1; const d = .74; if (p < d) return Math.pow(p / d, 3.4); const q = (p - d) / (1 - d); return 1 - .045 * Math.sin(Math.PI * q) * (1 - q); };
const mix = (a, b, p) => a + (b - a) * p;
const END = 15, N = 60;

/* Jede Form besteht aus zwei Teilen, damit sie ineinander übergehen können */
const weg = (ecken) => {
  const l = ecken.map((p, i) => { const q = ecken[(i + 1) % ecken.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const sum = l.reduce((a, b) => a + b, 0), r = [];
  for (let n = 0; n < N; n++) {
    let d = sum * n / N, i = 0;
    while (d > l[i]) { d -= l[i]; i++; }
    const p = ecken[i], q = ecken[(i + 1) % ecken.length], f = l[i] ? d / l[i] : 0;
    r.push([mix(p[0], q[0], f), mix(p[1], q[1], f)]);
  }
  return r;
};
const bogen = (s) => { const r = []; for (let k = 0; k <= 40; k++) { const a = -Math.PI / 2 + Math.PI * k / 40; r.push([s * Math.cos(a) * .5, Math.sin(a) * .5]); } return r; };
const kasten = (a, b) => [[a, -.5], [b, -.5], [b, .5], [a, .5]];
const FORM = {
  kreis: [weg(bogen(-1).reverse()), weg(bogen(1))],
  weiter: [weg([[-.5, -.5], [0, 0], [-.5, .5]]), weg([[0, -.5], [.5, 0], [0, .5]])],
  pause: [weg(kasten(-.4, -.13)), weg(kasten(.13, .4))],
  pixel: [weg(kasten(-.5, 0)), weg(kasten(0, .5))]
};
FORM.kreis[0] = (() => { const a = FORM.kreis[0]; let k = 0; a.forEach((p, i) => { if (p[1] < a[k][1]) k = i; }); return a.slice(k).concat(a.slice(0, k)); })();

class Film {
  constructor(w) {
    this.c = w.querySelector('canvas');
    this.im = [...w.querySelectorAll('img')];
    this.tx = [...w.querySelectorAll('div')];
    this.b = w.querySelector('button');
    this.v = w.querySelector('video'); this.v.muted = true;
    this.pos = 0; this.an = true; this.vis = true;
    this.b.onclick = () => { if (this.pos >= END) { this.pos = 0; this.an = true; } else this.an = !this.an; this.play(); };
    new ResizeObserver(() => this.draw()).observe(this.c);
    new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !this.vis) { this.vis = v; this.play(); } this.vis = v; }).observe(this.c);
    document.fonts.addEventListener('loadingdone', () => this.draw());
    this.im.forEach((m) => { if (!m.complete) m.addEventListener('load', () => this.draw()); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.pos = END; this.an = false; }
    this.play();
  }

  play() {
    cancelAnimationFrame(this.raf);
    const ende = this.pos >= END;
    this.b.setAttribute('aria-label', ende ? 'Animation noch einmal abspielen' : this.an ? 'Animation anhalten' : 'Animation abspielen');
    this.b.querySelector('path').setAttribute('d', ende ? 'M9 2a7 7 0 1 0 7 7h-2.6A4.4 4.4 0 1 1 9 4.6V8l5-4.6L9-1z' : this.an ? 'M3 1h4v16H3zM11 1h4v16h-4z' : 'M3 1 17 9 3 17z');
    this.draw();
    if (!this.an || ende) return;
    let last = performance.now();
    const step = (n) => {
      if (!this.vis) return;
      this.pos = Math.min(END, this.pos + Math.min(.1, (n - last) / 1000));
      last = n; this.draw();
      if (this.pos >= END) { this.an = false; this.play(); return; }
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  draw() {
    const c = this.c;
    if (!c) return;
    const cw = c.clientWidth, ch = c.clientHeight;
    if (!cw || !ch) return;
    const q = Math.min(window.devicePixelRatio || 1, 1.5, 1920 / cw), w = Math.round(cw * q), h = Math.round(ch * q);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this.W = w; this.H = h; this.cw = cw; this.ch = ch;
    const x = c.getContext('2d'), t = this.pos;
    const zeigt = this.an && this.vis && t > 7.3 && t < 9.06;
    if (zeigt && this.v.paused) { this.v.currentTime = 0; this.v.play().catch(() => {}); } else if (!zeigt && !this.v.paused) this.v.pause();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = K; x.fillRect(0, 0, w, h);
    if (t < 2.7) this.auftakt(x, t);
    if (t > 1.95 && t < 6.05) this.foto(x, t);
    if (t >= 6.05 && t < 9.05) this.video(x, t);
    if (t >= 9.05 && t < 11.75) this.web(x, t);
    if (t >= 11.45) this.farben(x, t);
    this.texte(t, x);
  }

  /* zwei Teile einer Form, von a nach b gemischt */
  form(x, a, b, p, u, v, s, auseinander) {
    x.beginPath();
    for (let k = 0; k < 2; k++) {
      const A = FORM[a][k], Z = FORM[b][k], d = (k ? 1 : -1) * (auseinander || 0);
      for (let n = 0; n < N; n++) {
        const px = u + d + mix(A[n][0], Z[n][0], p) * s, py = v + mix(A[n][1], Z[n][1], p) * s;
        if (n) x.lineTo(px, py); else x.moveTo(px, py);
      }
      x.closePath();
    }
  }

  voll(x, farbe) { x.fillStyle = farbe; x.fill(); x.strokeStyle = farbe; x.lineWidth = 1; x.stroke(); }

  /* Farbwechsel über Weiß, nie über Mischtöne */
  farbe(a, b, p) {
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.length === 4 ? c[(i + 1) / 2] + c[(i + 1) / 2] : c.substr(i, 2), 16));
    const [u, v, f] = p < .5 ? [h(a), [255, 255, 255], p * 2] : [[255, 255, 255], h(b), p * 2 - 1];
    return 'rgb(' + u.map((n, i) => Math.round(mix(n, v[i], f))).join(',') + ')';
  }

  pic(x, n, z, dx) {
    const clip = n === 2 && this.v.readyState > 1, m = clip ? this.v : this.im[n], { W, H } = this;
    if (clip) { m.naturalWidth = m.videoWidth; m.naturalHeight = m.videoHeight; }
    if (!m || (!clip && !m.complete) || !m.naturalWidth) { x.fillStyle = '#222'; x.fillRect(0, 0, W, H); return; }
    const s = Math.max(W / m.naturalWidth, H / m.naturalHeight) * z, a = m.naturalWidth * s, b = m.naturalHeight * s;
    x.drawImage(m, (W - a) / 2 + (dx || 0) * (a - W) / 2, (H - b) / 2, a, b);
  }

  tile(x, k, u, v, s, turn, grow) {
    x.save();
    x.translate(u + s / 2, v + s / 2); x.rotate(turn * Math.PI / 2); x.scale(grow, grow); x.translate(-s / 2, -s / 2);
    const f = (c) => { x.fillStyle = c; x.fillRect(-.6, -.6, s + 1.2, s + 1.2); }, kr = (c, r) => { x.fillStyle = c; x.beginPath(); x.arc(s / 2, s / 2, r, 0, 7); x.fill(); };
    if (k === 0) { f(R); kr(K, s / 2); }
    if (k === 1) { x.fillStyle = G; x.beginPath(); for (const a of [0, s / 2]) { x.moveTo(a, 0); x.lineTo(a + s / 2, s / 2); x.lineTo(a, s); x.closePath(); } x.fill(); }
    if (k === 2) { x.fillStyle = B; x.fillRect(0, 0, s / 4, s); x.fillRect(s / 2, 0, s / 4, s); }
    if (k === 3) { x.fillStyle = Wt; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, s, 0, Math.PI / 2); x.fill(); }
    if (k === 4) { kr(Wt, s / 2); kr(R, s / 4); }
    if (k === 5) { f(B); kr(K, s / 2); }
    x.restore();
  }

  auftakt(x, t) {
    const { W, H } = this, s = H / 2, n = 5, x0 = (W - n * s) / 2;
    const set = [2, 4, 0, 9, 5, 3, 9, 1, 3, 2];
    for (let a = 0; a < n; a++) for (let b = 0; b < 2; b++) {
      const id = a * 2 + b, mitte = Math.abs(a - 2), d = mitte * .1 + b * .08;
      const g = out(seg(t, d, d + .6)) * (1 - io(seg(t, 1.75 + (2 - mitte) * .1, 2.3 + (2 - mitte) * .1)));
      if (g <= .001) continue;
      const q = mag(seg(t, .7 + d, 1.2 + d)) + mag(seg(t, 1.35 + d, 1.8 + d));
      this.tile(x, set[id], x0 + a * s, b * s, s, q * (id % 2 ? 1 : -1), g);
    }
  }

  /* Blau: der Kreis wird zur Linse */
  foto(x, t) {
    const { W, H } = this, u = W / 2, v = H / 2, D = Math.hypot(W, H) / 2 * 1.02, r0 = H * .31;
    const da = out(seg(t, 1.95, 2.6)), auf = io(seg(t, 3.5, 4.15)), zu = mag(seg(t, 5.05, 5.6)), m = mag(seg(t, 5.6, 6.05));
    if (m > 0) { this.form(x, 'kreis', 'weiter', m, u, v, mix(r0 * 2, H * .4, m)); this.voll(x, this.farbe(B, R, m)); return; }
    const r = mix(r0, D, auf * (1 - zu)) * da;
    x.save();
    x.beginPath(); x.arc(u, v, r, 0, 7); x.fillStyle = B; x.fill();
    const innen = io(seg(t, 3.3, 3.85)) * (1 - io(seg(t, 5.25, 5.6)));
    if (innen > .002) {
      x.beginPath(); x.arc(u, v, r * innen, 0, 7); x.clip();
      this.pic(x, 0, 1.16 - (t - 3.3) * .04, 0);
      const zwei = io(seg(t, 4.25, 4.85));
      if (zwei > 0) { x.beginPath(); x.arc(u, v, zwei * D, 0, 7); x.clip(); this.pic(x, 1, 1.14 - (t - 4.25) * .05, 0); }
    }
    x.restore();
  }

  /* Rot: die Pfeile öffnen den Schnitt */
  video(x, t) {
    const { W, H } = this, u = W / 2, v = H / 2;
    const teil = mag(seg(t, 6.2, 6.7)), los = seg(t, 7.35, 7.95), l = los * los * (3 - 2 * los), raus = io(seg(t, 8.5, 9.05));
    const keil = (e) => { x.lineTo(e, 0); x.lineTo(e + H / 2, H / 2); x.lineTo(e, H); };
    if (l > 0) {
      const e = mix(-H * .75, W + 2, l), a = mix(-H * .75, W + 2, raus);
      x.save(); x.beginPath(); x.moveTo(a, 0);
      keil(e); x.lineTo(a, H); x.lineTo(a + H / 2, H / 2); x.closePath(); x.clip();
      this.pic(x, 2, 1.25, mix(-.8, .8, seg(t, 7.35, 9.05)));
      x.restore();
      for (const [k, p] of [[e, l], [a, raus]]) if (p > 0 && p < 1) {
        const b = H * .13; x.beginPath(); x.moveTo(k, 0); x.lineTo(k + b, 0); x.lineTo(k + b + H / 2, H / 2); x.lineTo(k + b, H); x.lineTo(k, H); x.lineTo(k + H / 2, H / 2); x.closePath(); x.fillStyle = R; x.fill();
      }
    }
    if (los < 1) { this.form(x, 'weiter', 'weiter', 0, u + l * W, v, mix(H * .4, H * .15, teil), W * .2 * teil); this.voll(x, R); }
  }

  /* Grün: Pause wird Tonspur, Tonspur wird Oberfläche */
  web(x, t) {
    const { W, H } = this, u = W / 2, v = H / 2, S = H * .4, n = 21;
    const da = out(seg(t, 9.05, 9.5)), ton = io(seg(t, 9.6, 9.95)), blatt = mag(seg(t, 10.3, 10.75)), auf = io(seg(t, 10.75, 11.2)), weg2 = mag(seg(t, 11.25, 11.75));
    const pw = W * .3, ph = H * .74, px = u - pw / 2, py = v - ph / 2;
    if (blatt > 0) {
      const a = mix(pw, W, auf) * (1 - weg2), b = mix(ph * blatt, H, auf) * (1 - weg2);
      x.save(); x.beginPath(); x.rect(u - a / 2, v - b / 2, a, b); x.clip();
      x.fillStyle = Wt; x.fillRect(0, 0, W, H);
      if (auf > 0) { x.globalAlpha = Math.min(1, auf * 1.6); this.pic(x, 3, mix(1.12, 1.03, seg(t, 10.75, 11.75)), 0); }
      x.restore();
    }
    if (auf >= .6) return;
    x.globalAlpha = 1 - auf / .6;
    const schlag = .55 + .45 * Math.cos((t - 9.6) * 13);
    for (let k = 0; k < n; k++) {
      const m = k - 10, haupt = m === -1 || m === 1, an = haupt ? 1 : cl(ton * 11 - Math.abs(m));
      if (an <= 0 || (!haupt && m === 0 && ton < .5)) continue;
      const a = Math.abs(Math.sin(k * 1.7 + 1)), hoch = H * (.07 + a * mix(.3, .62, schlag));
      const bx = mix(haupt ? m * S * .265 : m * W * .03, m * W * .03, ton), bw = mix(haupt ? S * .27 : W * .012, W * .012, ton), bh = mix(haupt ? S * da : 0, hoch * (haupt ? 1 : an), ton);
      const z = Math.floor(k / 3), sp = k % 3, lw = [.5, .24, .16][(sp + z) % 3] * pw * .86, lx = px + pw * .07 + [0, 1, 2].slice(0, sp).reduce((q, i) => q + [.5, .24, .16][(i + z) % 3] * pw * .86 + pw * .03, 0), ly = py + ph * (.12 + z * .118);
      x.fillStyle = haupt || k % 5 === 2 || blatt > .5 ? (blatt > .5 && !(haupt || k % 5 === 2) ? K : G) : Wt;
      x.fillRect(mix(u + bx - bw / 2, lx, blatt), mix(v - bh / 2, ly, blatt), mix(bw, lw, blatt), mix(bh, ph * .035, blatt));
    }
    x.globalAlpha = 1;
  }

  /* Alle drei: Formen, Licht, Pixel */
  farben(x, t) {
    const { W, H } = this, u = W / 2, v = H / 2;
    const rund = io(seg(t, 12.05, 12.4)), nah = mag(seg(t, 12.3, 12.95)), klein = mag(seg(t, 12.95, 13.4));
    const z = this.ziel(t);
    x.globalCompositeOperation = nah > 0 && klein < .98 ? 'lighter' : 'source-over';
    [['kreis', B], ['weiter', R], ['pause', G]].forEach(([f, c], k) => {
      const da = out(seg(t, 11.5 + k * .12, 12 + k * .12)), w = [Math.PI * 5 / 6, -Math.PI / 2, Math.PI / 6][k] - (1 - nah) * .9 + seg(t, 12.85, 13.4) * .5;
      const S = H * .24;
      let fx = mix(u + (k - 1) * W * .19, u + Math.cos(w) * H * .125, nah), fy = mix(v, v + Math.sin(w) * H * .125, nah), s = mix(S, H * .44, nah) * da;
      if (klein > 0) { const q = z.s; fx = mix(fx, z.x + q * (k + .5), klein); fy = mix(fy, z.y - q / 2, klein); s = mix(s, q, klein); }
      if (s < .5) return;
      if (klein > 0 || rund >= 1 || f === 'kreis') { x.beginPath(); x.roundRect(fx - s / 2, fy - s / 2, s, s, s / 2 * (1 - klein)); } else this.form(x, f, 'kreis', rund, fx, fy, s);
      x.fillStyle = [B, R, G][k]; x.fill();
    });
    x.globalCompositeOperation = 'source-over';
  }

  /* Platz der drei Pixel: hinter dem Slogan, die ganze Zeile sitzt in der Mitte */
  ziel(t) {
    const { W, H } = this, f = W / this.cw, e = this.tx[3];
    const p = mag(seg(t, 13.35, 14.1)), alle = mag(seg(t, 14.2, 14.8)), da = seg(t, 13.35, 13.8), px = this.cw * mix(mix(.054, .09, p), .067, alle);
    const w = e.children, b = mix(mix(60, 30, p), 151, alle), g = mix(mix(500, 600, p), 1000, alle);
    e.style.fontSize = px + 'px';
    w[0].style.fontStretch = w[2].style.fontStretch = b + '%';
    w[0].style.fontWeight = w[2].style.fontWeight = g;
    w[1].style.fontStretch = mix(60, 151, p) + '%';
    w[1].style.fontWeight = mix(500, 1000, p);
    const k = this.c.getBoundingClientRect().width / this.cw || 1, tw = e.getBoundingClientRect().width / k;
    const s = px * .15, auf = io(da), ganz = (tw + px * .06) * auf + s * 3, links = (this.cw - ganz) / 2, base = this.ch / 2 + px * .355;
    e.style.left = links + (tw + px * .06) * (auf - 1) + 'px';
    e.style.top = base - px * .834 + 'px';
    e.style.clipPath = 'inset(-20% 0 -20% ' + (1 - auf) * 100 + '%)';
    e.style.opacity = t >= 13.35 ? io(seg(t, 13.35, 13.8)) : 0;
    return { x: (links + (tw + px * .06) * auf) * f, y: base * f, s: s * f };
  }

  texte(t) {
    const [a, b, c, d] = this.tx, cw = this.cw;
    if (!d) return;
    if (t < 12.95) d.style.opacity = 0;
    const pa = seg(t, 2.35, 3.1), wa = io(seg(t, 3.2, 3.5));
    a.style.fontSize = Math.max(cw * .029, 17) + 'px';
    a.style.fontWeight = mix(200, 800, io(pa));
    a.style.opacity = io(seg(t, 2.35, 2.75)) * (1 - wa);
    a.style.transform = 'translate(-50%,-50%)';
    const pb = io(seg(t, 6.35, 6.8)), schnitt = Math.sin(Math.PI * io(seg(t, 6.95, 7.35))), geht = io(seg(t, 7.4, 7.65));
    [b, c].forEach((e, k) => {
      const g = Math.max(cw * mix(.029, .036, pb), 17);
      e.style.fontSize = g + 'px';
      e.style.opacity = pb * (t < 7.7 ? 1 : 0);
      e.style.clipPath = k ? 'inset(50% -5% -20% -5%)' : 'inset(-20% -5% 50% -5%)';
      e.style.transform = 'translate(calc(-50% + ' + ((k ? -1 : 1) * schnitt * cw * .012 + (k ? 1 : 1) * geht * cw * .6) + 'px),-50%)';
    });
  }
}

new Film(document.querySelector('.film'));
}
