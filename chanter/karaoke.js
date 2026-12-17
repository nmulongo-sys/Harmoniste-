/* Mode karaoké de « Chanter par-dessus » : paroles qui défilent avec une boule, guide de hauteur,
   appréciation par syllabe (hauteur et tenue) et par phrase, score final avec bonus du plan choisi.
   Les chansons s'inscrivent dans window.KARAOKE_CHANSONS (voir seances/hallelujah-trio/karaoke.js). */
(function () {
  var NOTES = ['do', 'do♯', 'ré', 'mi♭', 'mi', 'fa', 'fa♯', 'sol', 'la♭', 'la', 'si♭', 'si'];
  function noteName(m) { m = Math.round(m); return NOTES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }

  // Niveaux : ils ne règlent que la tolérance de hauteur. bien = écart (cents) jugé « bien » ; « parfait » = 40 % de cet écart.
  // Échelle d'équivalence : coef = (25 / bien) ^ 0,5. Un point gagné à ±10 c vaut 2,5 fois plus qu'à ±62 c.
  // Référence ×1 à ±25 c (le « bien » mesuré sur la voix de Jean). Pour régler un niveau, change seulement « bien ».
  var NIVEAUX = [
    { id: 'decathlon', nom: 'Employé du Décathlon', bien: 100 },
    { id: 'douche', nom: 'Chanteur de douche', bien: 70 },
    { id: 'mariage', nom: 'Roi du karaoké de mariage', bien: 50 },
    { id: 'variete', nom: 'Choriste de variété', bien: 35 },
    { id: 'telecrochet', nom: 'Candidat de télé-crochet', bien: 20 },
    { id: 'mariah', nom: 'Mariah Carey en devenir', bien: 10 }
  ];
  var TENUE = 0.7; // part de la syllabe à tenir sur la note pour la note pleine, identique à tous les niveaux
  NIVEAUX.forEach(function (L) {
    L.parfait = Math.round(L.bien * 0.4); L.tenue = TENUE;
    L.coef = Math.round(100 * Math.sqrt(25 / L.bien)) / 100;
    L.desc = 'bien à ±' + L.bien + ' c, parfait à ±' + L.parfait + ' c · points × ' + L.coef.toFixed(2).replace('.', ',');
  });

  // ---- Avatars : 4 personnages de départ, 10 étapes par chanson selon le score ----
  var ETAPES = [
    [0, 'Murmure'], [1000, 'Fredonneur'], [2000, 'Chanteur de couloir'], [3000, 'Voix de cuisine'], [4500, 'Choriste'],
    [6000, 'Soliste du dimanche'], [7500, 'Tête d\'affiche'], [9000, 'Star du quartier'], [11000, 'Idole'], [13000, 'Légende']
  ];
  function etape(score) { var k = 0; for (var i = 0; i < ETAPES.length; i++) if (score >= ETAPES[i][0]) k = i; return { n: k + 1, nom: ETAPES[k][1], seuil: ETAPES[k][0], suivant: ETAPES[k + 1] ? ETAPES[k + 1][0] : null }; }
  var AVATARS = [
    { id: 'merle', nom: 'Le Merle', c: '#3d3d4a', c2: '#f2a30f' },
    { id: 'note', nom: 'La Croche', c: '#6a4cd6', c2: '#ffd166' },
    { id: 'micro', nom: 'Le Micro', c: '#2f8f83', c2: '#e8e8ee' },
    { id: 'chat', nom: 'Le Chat', c: '#e07a3a', c2: '#ffe0c2' }
  ];
  function avatarSVG(id, n) {
    var A = AVATARS.filter(function (a) { return a.id === id; })[0] || AVATARS[0], c = A.c, c2 = A.c2, h = '';
    var gold = n >= 10 ? '#ffcf3a' : null;
    if (n >= 8) h += '<circle cx="50" cy="52" r="46" fill="' + (gold || '#ffe58a') + '" opacity=".35"/>';
    if (n >= 4) h += '<g fill="#ff4fa3"><text x="6" y="30" font-size="16">♪</text><text x="80" y="40" font-size="14">♫</text></g>';
    // corps
    if (A.id === 'merle') h += '<ellipse cx="50" cy="60" rx="26" ry="24" fill="' + (gold || c) + '"/><circle cx="50" cy="38" r="17" fill="' + (gold || c) + '"/><path d="M64 38 l14 4 l-14 4z" fill="' + c2 + '"/>';
    if (A.id === 'note') h += '<rect x="58" y="14" width="6" height="46" fill="' + (gold || c) + '"/><path d="M64 14 q16 8 12 26 q-2 -12 -12 -14z" fill="' + (gold || c) + '"/><ellipse cx="48" cy="62" rx="20" ry="16" fill="' + (gold || c) + '"/>';
    if (A.id === 'micro') h += '<rect x="44" y="56" width="12" height="30" rx="4" fill="#555"/><circle cx="50" cy="42" r="22" fill="' + (gold || c) + '"/><path d="M32 40 h36 M32 48 h36" stroke="' + c2 + '" stroke-width="2" opacity=".6"/>';
    if (A.id === 'chat') h += '<ellipse cx="50" cy="66" rx="24" ry="20" fill="' + (gold || c) + '"/><circle cx="50" cy="42" r="19" fill="' + (gold || c) + '"/><path d="M33 32 l4 -16 l10 10z M67 32 l-4 -16 l-10 10z" fill="' + (gold || c) + '"/><path d="M40 50 q10 6 20 0" stroke="' + c2 + '" stroke-width="2" fill="none"/>';
    // visage
    var ey = A.id === 'note' ? 60 : 40, ex = A.id === 'note' ? 42 : 43;
    if (n >= 6) h += '<rect x="' + (ex - 8) + '" y="' + (ey - 5) + '" width="30" height="9" rx="3" fill="#111"/>';
    else h += '<circle cx="' + ex + '" cy="' + ey + '" r="3" fill="#fff"/><circle cx="' + (ex + 14) + '" cy="' + ey + '" r="3" fill="#fff"/><circle cx="' + ex + '" cy="' + ey + '" r="1.5" fill="#111"/><circle cx="' + (ex + 14) + '" cy="' + ey + '" r="1.5" fill="#111"/>';
    if (n >= 2) h += '<path d="M' + (ex + 1) + ' ' + (ey + 8) + ' q6 ' + (n >= 3 ? 7 : 4) + ' 12 0" stroke="#fff" stroke-width="2" fill="none"/>';
    if (n >= 5) h += '<path d="M30 74 q20 10 40 0 l-4 8 q-16 6 -32 0z" fill="#e63946"/>';
    if (n >= 7) h += '<g><rect x="80" y="54" width="5" height="22" rx="2" fill="#333"/><circle cx="82.5" cy="52" r="6" fill="#999"/></g>';
    if (n >= 9) h += '<path d="M34 20 l6 -12 l6 8 l4 -10 l4 10 l6 -8 l6 12z" fill="#ffcf3a" stroke="#b8860b"/>';
    if (n >= 10) h += '<g fill="#fff"><text x="10" y="90" font-size="12">✦</text><text x="84" y="18" font-size="12">✦</text></g>';
    return '<svg viewBox="0 0 100 100" class="k-av" role="img" aria-label="' + A.nom + ', étape ' + n + '">' + h + '</svg>';
  }

  var PHRASES = [
    [0.85, 'Bravo !', 'k-top'], [0.7, 'Très bien', 'k-good'], [0.5, 'Pas mal', 'k-mid'], [0.3, 'Bof…', 'k-low'], [-1, 'Catastrophique !', 'k-bad']
  ];
  var LABELS = [[0.85, 'Parfait', 'k-top'], [0.65, 'Bien', 'k-good'], [0.4, 'Presque', 'k-mid'], [0.15, 'Bof', 'k-low'], [-1, 'Raté', 'k-bad']];
  function pick(tab, v) { for (var i = 0; i < tab.length; i++) if (v >= tab[i][0]) return tab[i]; return tab[tab.length - 1]; }

  // YIN sur une trame décimée vers ~11 kHz (même méthode que l'analyse de la page)
  function pitchFrame(x, sr) {
    var f = Math.max(1, Math.round(sr / 11025)), srd = sr / f, n = Math.floor(x.length / f), d = new Float32Array(n), i, k, s, e = 0;
    for (i = 0; i < n; i++) { s = 0; for (k = 0; k < f; k++) s += x[i * f + k]; d[i] = s / f; e += d[i] * d[i]; }
    var TM = Math.min(Math.floor(srd / 68), n >> 1), W = n - TM, TMIN = Math.floor(srd / 1000);
    if (W < 64 || Math.sqrt(e / n) < 0.004) return NaN;
    var cm = new Float32Array(TM + 2), run = 0, tau, j;
    cm[0] = 1;
    for (tau = 1; tau <= TM; tau++) { s = 0; for (j = 0; j < W; j++) { var q = d[j] - d[j + tau]; s += q * q; } run += s; cm[tau] = run > 0 ? s * tau / run : 1; }
    var best = -1;
    for (tau = TMIN; tau < TM; tau++) { if (cm[tau] < 0.15) { while (tau + 1 < TM && cm[tau + 1] < cm[tau]) tau++; best = tau; break; } }
    if (best < 0) { var mn = 1e9; for (tau = TMIN; tau < TM; tau++) if (cm[tau] < mn) { mn = cm[tau]; best = tau; } if (mn > 0.3) return NaN; }
    if (best <= TMIN || best >= TM - 1) return NaN;
    var y0 = cm[best - 1], y1 = cm[best], y2 = cm[best + 1], den = y0 - 2 * y1 + y2, ti = best + (den !== 0 ? 0.5 * (y0 - y2) / den : 0), f0 = srd / ti;
    return (f0 >= 60 && f0 <= 1000) ? 69 + 12 * Math.log(f0 / 440) / Math.LN2 : NaN;
  }
  function fold(dev) { var k = Math.round(dev / 12); return { d: dev - 12 * k, oct: k !== 0 }; }
  function median(a) { if (!a.length) return NaN; a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; }

  // Évalue une syllabe à partir des trames de voix, selon le niveau L.
  function nearTol(L) { return Math.max(50, L.bien) / 100; }
  function judge(s, frames, L) {
    var a = s.t + Math.min(0.07, s.dur * 0.2), b = s.t + s.dur, n = 0, near = 0, devs = [], octs = 0, voiced = 0, tolN = nearTol(L);
    for (var i = 0; i < frames.length; i++) {
      var fr = frames[i]; if (fr.t < a || fr.t > b) continue; n++;
      if (fr.m !== fr.m) continue; voiced++;
      var f = fold(fr.m - s.m); if (Math.abs(f.d) > 1.5) continue;
      devs.push(f.d); if (f.oct) octs++;
      if (Math.abs(f.d) <= tolN) near++;
    }
    var r = { n: n, tenue: n ? near / n : 0, cents: NaN, oct: devs.length > 0 && octs > devs.length / 2, attack: null };
    if (devs.length >= 2) r.cents = median(devs) * 100;
    var c = Math.abs(r.cents), h = 0;
    if (c === c) h = c <= L.parfait ? 1 : c <= L.bien ? 0.85 : c <= 2 * L.bien ? 0.5 : c <= 4 * L.bien ? 0.2 : 0;
    if (r.oct) h *= 0.5;
    r.hauteur = h;
    var tc = L.tenue ? Math.min(1, r.tenue / L.tenue) : (near > 0 ? 1 : 0);
    r.score = n ? 0.55 * h + 0.45 * tc : 0;
    for (i = 0; i < frames.length; i++) {
      fr = frames[i]; if (fr.t < s.t - 0.08 || fr.t > s.t + 0.25 || fr.m !== fr.m) continue;
      f = fold(fr.m - s.m); if (Math.abs(f.d) > 3) continue;
      r.attack = f.d < -Math.max(0.4, L.bien / 100) ? 'dessous' : 'franche'; break;
    }
    var lab = pick(LABELS, r.score); r.label = lab[1]; r.cls = lab[2];
    if (c === c && c > L.bien && r.score < 0.85) r.sens = r.cents < 0 ? 'trop bas' : 'trop haut';
    if (r.oct) r.sens = 'à l\'octave';
    if (!voiced) r.sens = 'pas entendu';
    return r;
  }

  function Karaoke(root) {
    this.root = root;
    root.innerHTML =
      '<div class="k-fx" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="k-hud"><span class="k-avbox"></span><span class="k-sec"></span><span class="k-score">0</span></div>' +
      '<div class="k-lane"><canvas></canvas><div class="k-pop" aria-live="polite"></div></div>' +
      '<div class="k-lyr"><div class="k-ball"></div><div class="k-line"></div><div class="k-next"></div></div>' +
      '<div class="k-combo"></div>';
    this.cv = root.querySelector('canvas'); this.pop = root.querySelector('.k-pop');
    this.lineEl = root.querySelector('.k-line'); this.nextEl = root.querySelector('.k-next'); this.ball = root.querySelector('.k-ball');
    this.secEl = root.querySelector('.k-sec'); this.avEl = root.querySelector('.k-avbox'); this.scoreEl = root.querySelector('.k-score'); this.comboEl = root.querySelector('.k-combo');
  }
  Karaoke.NIVEAUX = NIVEAUX; Karaoke.AVATARS = AVATARS; Karaoke.avatarSVG = avatarSVG; Karaoke.etape = etape;
  Karaoke.noteName = noteName;

  Karaoke.prototype.load = function (song, niveau, avatar) {
    this.song = song; this.niv = niveau; this.avatar = avatar || this.avatar || 'merle';
    var lines = [], cur = [];
    song.syl.forEach(function (s, i) { s.i = i; s.res = null; if (s.nolyr) return; cur.push(s); if (s.nl) { lines.push(cur); cur = []; } });
    if (cur.length) lines.push(cur);
    this.lines = lines;
    this.targets = song.syl.filter(function (s) { return s.m != null; }).sort(function (a, b) { return a.t - b.t; });
    var lo = 1e9, hi = -1e9, wsum = 0;
    this.targets.forEach(function (s) { lo = Math.min(lo, s.m); hi = Math.max(hi, s.m); s.w = s.dur * (s.gold ? 2 : 1); wsum += s.w; });
    lo -= 3; hi += 3; while (hi - lo < 14) { hi++; lo--; }
    this.lo = lo; this.hi = hi; this.wsum = wsum;
    this.end = Math.max.apply(null, song.syl.map(function (s) { return s.t + s.dur; }));
    this.reset();
    this.renderLine(-1);
    this.drawLane(-3);
  };
  Karaoke.prototype.reset = function () {
    this.frames = []; this.buf = null; this.bufN = 0; this.sinceHop = 0; this.next = 0; this.combo = 0; this.best = 0;
    this.points = 0; this.lineIdx = -1; this.lineDone = {}; this.running = false; this.pop.innerHTML = ''; this.comboEl.textContent = '';
    this.scoreEl.textContent = '0'; this.etapeN = 0; this.showAvatar(0);
    if (this.targets) this.targets.forEach(function (s) { s.res = null; });
  };

  Karaoke.prototype.start = function (ctx, refStart, outLat) {
    this.reset(); this.ctx = ctx; this.refStart = refStart; this.outLat = outLat || 0; this.running = true;
    var self = this;
    (function tick() { if (!self.running) return; self.frame(); self.raf = requestAnimationFrame(tick); })();
  };

  // Morceau de micro : data commence à l'instant tChunk (horloge du contexte audio)
  Karaoke.prototype.feed = function (data, tChunk) {
    if (!this.running) return;
    var sr = this.ctx.sampleRate, N = Math.round(sr * 0.05), hop = Math.round(sr * 0.02);
    if (!this.buf) { this.buf = new Float32Array(N); this.bufN = 0; }
    for (var i = 0; i < data.length; i++) {
      this.buf[this.bufN % N] = data[i]; this.bufN++; this.sinceHop++;
      if (this.sinceHop >= hop && this.bufN >= N) {
        this.sinceHop = 0;
        var w = new Float32Array(N), st = this.bufN % N;
        for (var k = 0; k < N; k++) w[k] = this.buf[(st + k) % N];
        var tc = tChunk + (i + 1 - N / 2) / sr;
        this.frames.push({ t: tc - this.refStart - this.outLat, m: pitchFrame(w, sr) });
      }
    }
  };

  Karaoke.prototype.now = function () { return this.ctx.currentTime - this.refStart - this.outLat; };

  Karaoke.prototype.frame = function () {
    var t = this.now(), tol = this.niv;
    // juger les syllabes terminées
    while (this.next < this.targets.length && t > this.targets[this.next].t + this.targets[this.next].dur + 0.12) {
      var s = this.targets[this.next++];
      s.res = judge(s, this.frames, tol);
      this.points += 8000 * s.w * s.res.score / this.wsum;
      if (s.res.score >= 0.65) { this.combo++; this.best = Math.max(this.best, this.combo); } else this.combo = 0;
      var live = Math.round(this.points * this.song.coef * this.niv.coef);
      this.scoreEl.textContent = live.toLocaleString('fr-BE');
      this.showAvatar(live);
      this.comboEl.textContent = this.combo >= 3 ? 'Série × ' + this.combo : '';
      this.markSyl(s);
      if (s.dur >= 0.9 || s.gold) this.popup(s.res.label + (s.res.sens ? ' · ' + s.res.sens : ''), s.res.cls, false);
    }
    // appréciation de phrase
    for (var li = 0; li < this.lines.length; li++) {
      var ln = this.lines[li]; if (this.lineDone[li]) continue;
      var last = ln[ln.length - 1]; if (t < last.t + last.dur + 0.15) break;
      var tg = ln.filter(function (x) { return x.m != null; });
      if (tg.length && tg.every(function (x) { return x.res; })) {
        var sum = 0, ws = 0; tg.forEach(function (x) { sum += x.res.score * x.dur; ws += x.dur; });
        var P = pick(PHRASES, sum / ws); this.popup(P[1], P[2], true); ln.avg = sum / ws;
      }
      if (!tg.length || tg.every(function (x) { return x.res; })) this.lineDone[li] = 1;
    }
    // section en cours
    var sec = ''; this.song.secs.forEach(function (x) { if (t >= x.t - 1.5) sec = x.txt; });
    var first = this.song.syl[0].t;
    if (t < first - 0.5) { var left = Math.ceil(first - t); sec = left <= 4 ? 'Ça part dans ' + left + '…' : 'Intro · ça part dans ' + left + ' s'; }
    if (this.secEl.textContent !== sec) this.secEl.textContent = sec;
    // ligne de paroles
    var idx = 0;
    for (li = 0; li < this.lines.length; li++) { if (this.lines[li][0].t - 1.6 <= t) idx = li; }
    if (idx !== this.lineIdx) this.renderLine(idx);
    this.moveBall(t);
    this.drawLane(t);
    var bp = ((t % this.song.beat) + this.song.beat) % this.song.beat / this.song.beat;
    this.root.style.setProperty('--pulse', (1 - bp).toFixed(2));
  };

  Karaoke.prototype.renderLine = function (idx) {
    this.lineIdx = idx;
    var self = this;
    function html(ln) {
      return ln.map(function (s) {
        var txt = s.txt || (s.m != null ? noteName(s.m) : '♪'), hy = /-$/.test(txt);
        var cls = 'k-s' + (s.m == null ? ' k-mute' : '') + (s.gold ? ' k-gold' : '') + (s.txt ? '' : ' k-nn');
        return '<span class="' + cls + '" data-i="' + s.i + '">' + (hy ? txt.slice(0, -1) + '<i>-</i>' : txt) + '</span>' + (hy ? '' : ' ');
      }).join('');
    }
    var ln = this.lines[Math.max(0, idx)];
    this.lineEl.innerHTML = html(ln);
    this.nextEl.innerHTML = this.lines[Math.max(0, idx) + 1] ? html(this.lines[Math.max(0, idx) + 1]) : '';
    this.spans = Array.prototype.slice.call(this.lineEl.querySelectorAll('.k-s'));
    this.cur = ln;
    ln.forEach(function (s) { if (s.res) self.markSyl(s); });
  };
  Karaoke.prototype.markSyl = function (s) {
    var el = this.lineEl.querySelector('[data-i="' + s.i + '"]'); if (!el || !s.res) return;
    el.classList.add('k-done', s.res.cls); el.title = s.res.label + (s.res.sens ? ' (' + s.res.sens + ')' : '');
  };
  Karaoke.prototype.moveBall = function (t) {
    var ln = this.cur, sp = this.spans; if (!ln || !sp || !sp.length) return;
    var box = this.lineEl.getBoundingClientRect(), host = this.root.querySelector('.k-lyr').getBoundingClientRect();
    function cx(k) { var r = sp[k].getBoundingClientRect(); return { x: r.left + r.width / 2 - host.left, y: r.top - host.top }; }
    var x, y, k = -1;
    for (var i = 0; i < ln.length; i++) { if (ln[i].t <= t) k = i; sp[i].classList.toggle('k-on', ln[i].t <= t && t < ln[i].t + ln[i].dur + 0.05); sp[i].classList.toggle('k-past', ln[i].t <= t); }
    var beat = this.song.beat;
    if (k < 0) {
      var p0 = cx(0), dt = ln[0].t - t, ph = (dt % beat) / beat;
      x = p0.x - Math.min(40, dt * 20); y = p0.y - 6 - 26 * 4 * ph * (1 - ph);
    } else if (k >= ln.length - 1) {
      var pl = cx(ln.length - 1); x = pl.x; y = pl.y - 6;
    } else {
      var a = cx(k), b = cx(k + 1), span = ln[k + 1].t - ln[k].t, f = Math.min(1, (t - ln[k].t) / span), hgt = Math.min(34, 10 + span * 18);
      x = a.x + (b.x - a.x) * f; y = Math.min(a.y, b.y) - 6 - hgt * 4 * f * (1 - f);
      if (b.y > a.y + 4) y = a.y - 6 + (b.y - a.y) * f - hgt * 4 * f * (1 - f);
    }
    void box;
    this.ball.style.transform = 'translate(' + (x - 7) + 'px,' + (y - 14) + 'px)';
  };

  Karaoke.prototype.showAvatar = function (score) {
    var e = etape(score);
    if (e.n === this.etapeN) return;
    var up = this.etapeN && e.n > this.etapeN; this.etapeN = e.n;
    this.avEl.innerHTML = avatarSVG(this.avatar, e.n) + '<span>' + e.n + '/10 · ' + e.nom + '</span>';
    if (up) { this.popup('Évolution ! ' + e.nom, 'k-top', true); this.avEl.classList.remove('k-evo'); void this.avEl.offsetWidth; this.avEl.classList.add('k-evo'); }
  };
  Karaoke.prototype.popup = function (txt, cls, big) {
    var d = document.createElement('div'); d.className = 'k-msg ' + cls + (big ? ' k-big' : ''); d.textContent = txt;
    this.pop.appendChild(d); setTimeout(function () { d.remove(); }, big ? 1900 : 1300);
    while (this.pop.children.length > 3) this.pop.firstChild.remove();
  };


  Karaoke.prototype.drawLane = function (t) {
    var cs = getComputedStyle(this.root); function css(n) { return cs.getPropertyValue(n).trim(); }
    var cv = this.cv, W = cv.parentNode.clientWidth || 600, H = 210, sc = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * sc)) { cv.width = Math.round(W * sc); cv.height = Math.round(H * sc); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    var g = cv.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0);
    g.clearRect(0, 0, W, H);
    var past = 2.2, fut = 5.5, nowX = W * 0.26, xs = (W - nowX) / fut, lo = this.lo, hi = this.hi, rowH = (H - 16) / (hi - lo);
    function X(tt) { return nowX + (tt - t) * xs; }
    function Y(m) { return 8 + (hi - m) * rowH; }
    g.font = '11px system-ui,sans-serif'; g.textBaseline = 'middle';
    for (var m = lo; m <= hi; m++) {
      var pc = ((m % 12) + 12) % 12;
      g.fillStyle = css(pc === 0 ? '--gridstrong' : '--grid'); g.fillRect(0, Math.round(Y(m)), W, 1);
    }
    var self = this, live = null;
    this.targets.forEach(function (s) {
      var x0 = X(s.t), x1 = X(s.t + s.dur); if (x1 < -10 || x0 > W + 10) return;
      var y = Y(s.m), h = Math.max(7, rowH * 0.9);
      var col = s.gold ? css('--gold') : css('--target');
      if (s.res) col = css('--' + s.res.cls);
      g.fillStyle = col; g.globalAlpha = s.res ? 0.9 : 0.35;
      rr(g, x0 + 1, y - h / 2, Math.max(4, x1 - x0 - 2), h, h / 2); g.fill(); g.globalAlpha = 1;
      if (s.gold && !s.res) { g.strokeStyle = css('--gold'); g.lineWidth = 2; rr(g, x0 + 1, y - h / 2, Math.max(4, x1 - x0 - 2), h, h / 2); g.stroke(); }
      if (x1 - x0 > 34 && s.txt) { g.fillStyle = css('--soft'); g.font = '11px system-ui,sans-serif'; g.fillText(s.txt.replace(/-$/, ''), x0 + 6, y - h / 2 - 7); }
      if (t >= s.t && t <= s.t + s.dur) live = s;
    });
    if (live) self.liveTarget = live;
    // voix : points
    var fr = this.frames, cutoff = t - past;
    for (var i = fr.length - 1; i >= 0 && fr[i].t >= cutoff; i--) {
      var f = fr[i]; if (f.m !== f.m || f.t > t + 0.1) continue;
      var tg = null; for (var j = 0; j < this.targets.length; j++) { var s = this.targets[j]; if (s.t <= f.t && f.t <= s.t + s.dur) { tg = s; break; } if (s.t > f.t) break; }
      var vm = f.m; if (tg) { var fo = fold(f.m - tg.m); if (fo.oct) vm = tg.m + fo.d; }
      var ok = tg && Math.abs(fold(f.m - tg.m).d) <= nearTol(this.niv);
      g.fillStyle = ok ? css('--k-top') : css('--voice');
      var yy = Math.max(4, Math.min(H - 4, Y(vm)));
      g.beginPath(); g.arc(X(f.t), yy, ok ? 3.4 : 2.6, 0, 7); g.fill();
    }
    g.fillStyle = css('--ink'); g.fillRect(Math.round(nowX), 0, 2, H);
    g.fillStyle = css('--soft');
    for (m = lo; m <= hi; m++) { var p = ((m % 12) + 12) % 12; if (p === 0 || p === 5 || p === 9 || rowH >= 13) g.fillText(noteName(m), 4, Y(m)); }
  };
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // Fin de prise : juge ce qui reste, calcule bonus et total, renvoie le bilan
  Karaoke.prototype.stop = function () {
    if (!this.ctx) return null;
    this.running = false; cancelAnimationFrame(this.raf);
    var t = this.now(), self = this, tol = this.niv;
    this.targets.forEach(function (s) {
      if (s.res || s.t > t) return;
      s.res = judge(s, self.frames, tol);
      self.points += 8000 * s.w * s.res.score / self.wsum;
    });
    var done = this.targets.filter(function (s) { return s.res; });
    if (!done.length) return null;
    var complete = done.length === this.targets.length;
    var bonus = this.song.bonus.map(function (b) {
      var set = self.targets.filter(function (s) { return s.tags && s.tags.indexOf(b.tag) >= 0; });
      var ok = set.length > 0 && set.every(function (s) { return s.res; });
      if (ok) {
        if (b.mode === 'all') ok = set.every(function (s) { return s.res.score >= b.min; });
        else { var sm = 0, w = 0; set.forEach(function (s) { sm += s.res.score * s.dur; w += s.dur; }); ok = sm / w >= b.min; }
      }
      return { nom: b.nom, desc: b.desc, pts: b.pts, ok: ok };
    });
    var att = done.filter(function (s) { return s.res.attack; }), fr = att.filter(function (s) { return s.res.attack === 'franche'; }).length;
    bonus.push({ nom: 'Attaques franches', desc: 'au moins 3 attaques sur 4 sans glisser par en dessous (' + fr + ' sur ' + att.length + ')', pts: 300, ok: att.length >= 8 && fr / att.length >= 0.75 });
    bonus.push({ nom: 'Série', desc: 'plus longue série de syllabes « bien » ou mieux : ' + this.best, pts: this.best * 15, ok: this.best >= 3 });
    var bpts = bonus.reduce(function (a, b) { return a + (b.ok ? b.pts : 0); }, 0);
    var coef = this.song.coef * this.niv.coef;
    var total = Math.round((this.points + bpts) * coef);
    var counts = {}; done.forEach(function (s) { counts[s.res.label] = (counts[s.res.label] || 0) + 1; });
    var cents = done.filter(function (s) { return s.res.cents === s.res.cents; }).map(function (s) { return Math.abs(s.res.cents); });
    var key = 'karaoke:' + this.song.cle + ':' + this.niv.id, record = 0;
    try { record = +localStorage.getItem(key) || 0; if (complete && total > record) localStorage.setItem(key, total); } catch (e) { }
    return {
      avatar: this.avatar, total: total, base: Math.round(this.points), bonus: bonus, coef: coef,
      record: record, nouveau: complete && total > record, complete: complete, counts: counts, n: done.length, of: this.targets.length,
      medCents: cents.length ? Math.round(median(cents)) : null, pct25: cents.length ? Math.round(100 * cents.filter(function (c) { return c <= 25; }).length / cents.length) : null,
      lines: this.lines.filter(function (ln) { return ln.some(function (s) { return s.res; }); })
    };
  };

  Karaoke.render = function (r, song, niv) {
    if (!r) return '<p class="status">Pas assez de chant pour donner un score.</p>';
    var E = etape(r.total);
    var h = '<div class="k-res-av">' + avatarSVG(r.avatar || 'merle', E.n) + '<div><b>Étape ' + E.n + '/10 : ' + E.nom + '</b>' + (E.suivant ? '<br><span class="hint">Étape suivante à ' + E.suivant.toLocaleString('fr-BE') + ' points</span>' : '<br><span class="hint">Sommet atteint.</span>') + '</div></div>';
    h += '<div class="k-total"><span class="k-big-num">' + r.total.toLocaleString('fr-BE') + '</span><span>points</span></div>';
    h += '<p class="k-rang">' + (r.nouveau ? '<b>Nouveau record !</b>' : r.record ? 'Ton record : ' + r.record.toLocaleString('fr-BE') : '') + '</p>';
    h += '<p class="hint">' + song.titre + ' · niveau ' + niv.nom + ' · ' + (song.guide ? 'avec guide' : 'sans filet') + (r.complete ? '' : ' · prise incomplète (' + r.n + ' syllabes sur ' + r.of + '), pas de record') + '</p>';
    h += '<table><tbody><tr><td>Chant (hauteur et tenue)</td><td class="n">' + r.base + '</td></tr>';
    r.bonus.forEach(function (b) { h += '<tr class="' + (b.ok ? '' : 'k-miss') + '"><td>' + (b.ok ? '★ ' : '☆ ') + '<b>' + b.nom + '</b> <span class="hint">' + b.desc + '</span></td><td class="n">' + (b.ok ? '+' + b.pts : '—') + '</td></tr>'; });
    h += '<tr><td>Coefficient (plan, piste, niveau)</td><td class="n">× ' + r.coef.toFixed(2).replace('.', ',') + '</td></tr></tbody></table>';
    if (r.medCents !== null) h += '<p class="status">Écart médian : <b>' + r.medCents + ' c</b> · syllabes à ±25 c : <b>' + r.pct25 + ' %</b>.</p>';
    h += '<p class="status">' + ['Parfait', 'Bien', 'Presque', 'Bof', 'Raté'].filter(function (k) { return r.counts[k]; }).map(function (k) { return k + ' ' + r.counts[k]; }).join(' · ') + '</p>';
    h += '<details><summary>Phrase par phrase, syllabe par syllabe</summary><div class="k-recap">';
    r.lines.forEach(function (ln) {
      var P = ln.avg != null ? pick(PHRASES, ln.avg) : null;
      h += '<p>' + (P ? '<span class="k-tag ' + P[2] + '">' + P[1] + '</span> ' : '');
      ln.forEach(function (s) {
        if (s.m == null) return;
        var lab = s.res ? s.res.label : '—', cls = s.res ? s.res.cls : '';
        var det = s.res ? (s.res.cents === s.res.cents ? (s.res.cents > 0 ? '+' : '') + Math.round(s.res.cents) + ' c' : '') + ' · tenue ' + Math.round(s.res.tenue * 100) + ' %' + (s.res.attack === 'dessous' ? ' · attaque par en dessous' : '') + (s.res.sens ? ' · ' + s.res.sens : '') : '';
        h += '<span class="k-syl ' + cls + '" title="' + lab + ' ' + det + '">' + (s.txt || noteName(s.m)).replace(/-$/, '') + '<small>' + noteName(s.m) + ' · ' + lab + '</small><small>' + det + '</small></span>';
      });
      h += '</p>';
    });
    h += '</div></details>';
    return h;
  };

  // ---- Classement à l'ancienne : table Supabase partagée, sinon réserve sur cet appareil ----
  var SB = 'https://hifqtzxhmboxbruraiab.supabase.co/rest/v1/harmo_karaoke', CLE = 'sb_publishable_HdA4ThMx_yDk7212nJ_sIg_J18wCNYK';
  var HDR = { apikey: CLE, Authorization: 'Bearer ' + CLE, 'Content-Type': 'application/json' };
  var LOC = 'karaoke:scores';
  function locGet() { try { return JSON.parse(localStorage.getItem(LOC) || '[]'); } catch (e) { return []; } }
  function locAdd(r) { var a = locGet(); a.push(r); try { localStorage.setItem(LOC, JSON.stringify(a.slice(-300))); } catch (e) { } }
  var Board = {
    partage: null,
    lire: function () {
      return fetch(SB + '?select=pseudo,avatar,chanson,plan,piste,niveau,score,ecart_median,cree&order=score.desc&limit=500', { headers: HDR })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (rows) { Board.partage = true; return rows; })
        .catch(function () { Board.partage = false; return locGet(); });
    },
    ajouter: function (row) {
      row.cree = new Date().toISOString();
      return fetch(SB, { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, HDR), body: JSON.stringify(row) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); Board.partage = true; })
        .catch(function () { Board.partage = false; locAdd(row); });
    },
    html: function (rows, chanson, titres, moi) {
      function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      function nm(n) { return (NIVEAUX.filter(function (x) { return x.id === n; })[0] || { nom: n }).nom; }
      function ligne(i, who, pts, info, hl) {
        var av = avOf[who] || 'merle';
        return '<li class="' + (hl ? 'k-me' : '') + '"><span class="k-rk">' + (i + 1) + '</span>' + avatarSVG(av, etape(pts).n) + '<span class="k-who">' + esc(who) + '</span><span class="k-dots"></span><span class="k-pts">' + pts.toLocaleString('fr-BE') + '</span>' + (info ? '<span class="k-inf">' + esc(info) + '</span>' : '') + '</li>';
      }
      var avOf = {}; rows.slice().reverse().forEach(function (r) { if (r.avatar) avOf[r.pseudo] = r.avatar; });
      var h = '', mine = rows.filter(function (r) { return r.chanson === chanson; }).slice(0, 10);
      h += '<div class="k-board"><h3>' + esc(titres[chanson] || chanson) + '</h3><ol>';
      mine.forEach(function (r, i) { h += ligne(i, r.pseudo, r.score, (titres[r.chanson + ':' + r.plan] || r.plan) + ' · ' + nm(r.niveau) + (r.piste === 'sans' ? ' · sans filet' : r.piste === 'lent' ? ' · lent' : ''), moi && r.pseudo === moi); });
      if (!mine.length) h += '<li class="k-empty">Personne encore. À toi !</li>';
      h += '</ol></div>';
      // général : pour chaque chanteur, somme de ses meilleurs scores par chanson et plan
      var best = {};
      rows.forEach(function (r) { var k = r.pseudo + '\u0001' + r.chanson + '\u0001' + r.plan; if (!best[k] || best[k] < r.score) best[k] = r.score; });
      var tot = {}, nb = {};
      Object.keys(best).forEach(function (k) { var p = k.split('\u0001')[0]; tot[p] = (tot[p] || 0) + best[k]; nb[p] = (nb[p] || 0) + 1; });
      var gen = Object.keys(tot).sort(function (a, b) { return tot[b] - tot[a]; }).slice(0, 10);
      h += '<div class="k-board"><h3>Général</h3><ol>';
      gen.forEach(function (p, i) { h += ligne(i, p, tot[p], nb[p] + (nb[p] > 1 ? ' plans' : ' plan'), moi && p === moi); });
      if (!gen.length) h += '<li class="k-empty">Vide pour l\'instant.</li>';
      h += '</ol><p class="hint">Somme des meilleurs scores de chacun, par chanson et par plan.</p></div>';
      if (Board.partage === false) h += '<p class="hint">Classement de cet appareil seulement : le classement partagé n\'est pas encore ouvert.</p>';
      return h;
    }
  };
  Karaoke.Board = Board;

  window.Karaoke = Karaoke;
})();
