/* Hallelujah à trois, fa (capo 5) : données du mode karaoké de « Chanter par-dessus ».
   Temps en croches : une croche = 1/3 s à ♩. = 60 (pistes 1 à 5, 11, 14, 16), 5/12 s à ♩. = 48 (pistes lentes).
   Les pistes commencent par une mesure de clics ; le premier « I've » tombe sur la croche 35.
   Temps relevés sur les pistes elles-mêmes (tutti moins « sans Jean », guides montée et défi). */
(function () {
  var base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  var DO2 = 36, SOL2 = 43, LA2 = 45, SIB2 = 46, DO3 = 48, RE3 = 50, MI3 = 52, FA2 = 41, FA3 = 53, SOL3 = 55, LA3 = 57, DO4 = 60;
  void DO2;

  // Couplet (octave sous Pierre) : [croche, durée, syllabe, note, fin de ligne]
  var COUPLET = [
    [35,1,"I've",DO3],[36,2,'heard',DO3],[38,1,'there',DO3],[39,2,'was',DO3],[41,1,'a',DO3],[42,1,'se-',RE3],[43,1,'cret',RE3],[44,3,'chord,',RE3,1],
    [47,1,'That',DO3],[48,1,'Da-',DO3],[49,1,'vid',DO3],[50,2,'played',DO3],[52,1,'and',DO3],[53,1,'it',DO3],[54,2,'pleased',RE3],[56,1,'the',RE3],[57,2,'Lord,',RE3,1],
    [59,1,'But',RE3],[60,1,'you',RE3],[61,3,"don't",RE3],[64,1,'real-',RE3],[65,1,'ly',RE3],[66,2,'care',RE3],[68,1,'for',DO3],[69,1,'mu-',DO3],[70,2,'sic,',SOL2],[72,1,'do',DO3],[73,4,'you?',DO3,1]
  ];
  // Montée : rythme de Florence ; note = ligne de Jean une octave sous elle (variante « montée »)
  var MONTEE = [
    [83,1,'It',DO3],[84,1,'goes',DO3],[85,1,'like',DO3],[86,3,'this,',DO3],[89,1,'the',DO3],[90,2,'fourth,',RE3],[92,1,'the',RE3],[93,2,'fifth,',MI3,1],
    [95,1,'the',FA3],[96,1,'mi-',FA3],[97,1,'nor',FA3],[98,3,'fall,',FA3],[101,1,'the',FA3],[102,1,'ma-',FA3],[103,1,'jor',FA3],[104,3,'lift,',SOL3,1],
    [107,2,'the',SOL3],[109,2,'baf-',SOL3],[111,2,'fled',SOL3],[113,1,'king',SOL3],[114,2,'com-',LA3,0,'sommet'],[116,2,'po-',LA3,0,'sommet'],[118,1,'sing',LA3,1],
    [119,3,'Hal-',SOL3],[122,1,'le-',FA3],[123,1,'lu-',FA3],[124,3,'jah',FA3,1]
  ];
  // Refrain : octave, puis sixte, puis fin « défi » (tierces puis la3)
  var REFRAIN = [
    [129,2,'Hal-',[LA2,DO3]],[131,1,'le-',[DO3,MI3]],[132,3,'lu-',[RE3,FA3]],[135,3,'jah,',[RE3,FA3]],
    [141,2,'Hal-',[RE3,FA3]],[143,1,'le-',[DO3,MI3]],[144,3,'lu-',[LA2,DO3]],[147,3,'jah,',[LA2,DO3],1],
    [153,2,'Hal-',[LA2,DO3]],[155,1,'le-',[DO3,MI3]],[156,3,'lu-',[RE3,FA3]],[159,3,'jah,',[RE3,FA3]],
    [165,2,'Hal-',[RE3,FA3]],[167,1,'le-',[DO3,MI3]],[168,4,'lu–',[LA2,DO3,FA3]],[172,1,'–',[SIB2,RE3,SOL3]],[173,1,'–',[LA2,DO3,FA3]],[174,4,'–',[SOL2,DO3,MI3]],[178,5,'jah',[FA2,FA2,LA3],1]
  ];

  // Pierre (mélodie, une octave au-dessus de la ligne de base de Jean) et Florence (la montée)
  function coupletAutre(plan, n) {
    var off = n * 156, out = [], secs = [], vers = n === 0, P = plan === 'pierre';
    function grey(s) { out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '♪', m: null, nl: !!s[4], tags: [] }); }
    secs.push({ e: off + 30, fond: 'couplet', txt: 'Couplet ' + (n + 1) + (P ? ' · la mélodie, avec Jean à l\'octave' + (vers ? '' : ' · paroles : partition p. 4') : ' · les garçons chantent, tu comptes') });
    COUPLET.forEach(function (s, i) {
      if (P) out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3] + 12, nl: !!s[4], tags: ['couplet'].concat(i === 0 ? ['entree'] : []) });
      else grey(s);
    });
    secs.push({ e: off + 80, fond: 'montee', txt: P ? 'Montée : Florence chante, tu comptes 4 mesures' : 'Montée : à toi, seule ! Pars sur le do des garçons' });
    MONTEE.forEach(function (s, i) {
      if (P) grey(s);
      else out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3] + 12, nl: !!s[4], tags: ['montee'].concat(s[5] ? [s[5]] : []).concat(i === 0 ? ['entree'] : []).concat(i === MONTEE.length - 1 ? ['final'] : []), gold: s[5] === 'sommet' || i === MONTEE.length - 1 });
    });
    secs.push({ e: off + 126, fond: 'refrain', txt: P ? 'Refrain · la mélodie' : 'Refrain : les garçons, tu tiens ton « jah »' });
    REFRAIN.forEach(function (s, i) {
      if (!P) { grey([s[0], s[1], s[2], null, s[4]]); return; }
      var tags = ['refrain'];
      if (i === 0 || i === 8) tags.push('entree');
      if (s[3][0] === RE3 && (s[2] === 'lu-' || s[2] === 'jah,')) tags.push('sommet');
      if (i === REFRAIN.length - 1) tags.push('final');
      out.push({ e: off + s[0], d: s[1], txt: s[2], m: s[3][0] + 12, nl: !!s[4], tags: tags, gold: i === REFRAIN.length - 1 });
    });
    return { syl: out, secs: secs };
  }

  function couplet(plan, n) {
    // n = 0, 1, 2 ; plan = octave | sixte | defi | montee (Jean), pierre, florence
    if (plan === 'pierre' || plan === 'florence') return coupletAutre(plan, n);
    var off = n * 156, out = [], secs = [];
    var sx = plan === 'octave' ? 0 : 1, fin = (plan === 'defi' || plan === 'montee') ? 2 : sx;
    var vers = n === 0;
    secs.push({ e: off + 30, fond: 'couplet', txt: 'Couplet ' + (n + 1) + ' · octave sous Pierre' + (vers ? '' : ' · paroles : partition p. 4') });
    COUPLET.forEach(function (s, i) {
      out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3], nl: !!s[4], tags: ['couplet'].concat(i === 0 ? ['entree'] : []) });
    });
    if (plan === 'montee') {
      secs.push({ e: off + 80, fond: 'montee', txt: 'Montée : avec Florence, une octave dessous' });
      MONTEE.forEach(function (s) {
        out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3], nl: !!s[4], tags: ['montee'].concat(s[5] ? [s[5]] : []), gold: s[5] === 'sommet' });
      });
    } else {
      secs.push({ e: off + 80, fond: 'montee', txt: plan === 'defi' ? 'Montée : tu tiens « ooo » sur do4, en voix de tête' : 'Montée : Florence chante, tu comptes 4 mesures' });
      MONTEE.forEach(function (s) {
        out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '♪', m: null, nl: !!s[4], tags: [] });
      });
      if (plan === 'defi') out.push({ e: off + 83, d: 36, txt: 'ooo', m: DO4, tags: ['ooo'], gold: true, nolyr: true });
    }
    secs.push({ e: off + 126, fond: 'refrain', txt: 'Refrain · ' + (sx ? 'sixte sous Pierre' : 'octave sous Pierre') });
    REFRAIN.forEach(function (s, i) {
      var m = s[3][s[3].length === 3 ? fin : sx];
      var tags = ['refrain'];
      if (i === 0 || i === 8) tags.push('entree');
      if (i === REFRAIN.length - 1) tags.push('final');
      out.push({ e: off + s[0], d: s[1], txt: s[2], m: m, nl: !!s[4], tags: tags, gold: i === REFRAIN.length - 1 });
    });
    if (fin === 2) secs.push({ e: off + 166, fond: 'refrain', txt: 'Fin : tierces sous Pierre, puis la3 au-dessus' });
    return { syl: out, secs: secs };
  }

  var PLANS = {
    pierre: {
      nom: 'Pierre, la mélodie', coef: 1.0, guide: 'biab/biab-guide-pierre.mp3', sans: 'biab/biab-sans-pierre.mp3', lent: null,
      bonus: [
        { nom: 'Relais réussis', desc: 'chaque « I\'ve » et chaque « Hal-le » d\'entrée attaqué juste', tag: 'entree', mode: 'all', min: 0.6, pts: 400 },
        { nom: 'Ré4 léger', desc: 'les « lu-jah » hauts sur ré4, justes', tag: 'sommet', mode: 'avg', min: 0.65, pts: 400 },
        { nom: 'Fa3 franc', desc: 'le « jah » final sur fa3, sans glisser', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    florence: {
      nom: 'Florence, la montée', coef: 1.15, guide: 'biab/biab-guide-florence.mp3', sans: 'biab/biab-sans-florence.mp3', lent: null,
      bonus: [
        { nom: 'Relais pris', desc: '« It goes » parti juste sur le do4 des garçons', tag: 'entree', mode: 'all', min: 0.6, pts: 400 },
        { nom: 'Sommet la4', desc: '« com-po- » sur la4, juste', tag: 'sommet', mode: 'all', min: 0.55, pts: 400 },
        { nom: 'Jah tenu', desc: 'le « jah » sur fa4, tenu pendant l\'entrée des garçons', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    octave: {
      nom: 'Octave', coef: 1.0, guide: 'biab/biab-guide-jean.mp3', sans: 'biab/biab-sans-jean.mp3', lent: null,
      bonus: [
        { nom: 'Relais réussis', desc: 'chaque « I\'ve » et chaque « Hal-le » d\'entrée attaqué juste', tag: 'entree', mode: 'all', min: 0.6, pts: 400 },
        { nom: 'Couplet au cordeau', desc: 'couplets justes et tenus', tag: 'couplet', mode: 'avg', min: 0.7, pts: 300 },
        { nom: 'Fin posée', desc: 'le « jah » final sur fa2, tenu', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    sixte: {
      nom: 'Sixte', coef: 1.1, guide: '11-sixte-guide-jean.mp3', sans: 'biab/biab-sans-jean.mp3', lent: '13-sixte-guide-jean-lent.mp3',
      bonus: [
        { nom: 'Sixte tenue', desc: 'refrains à la sixte, justes et tenus', tag: 'refrain', mode: 'avg', min: 0.65, pts: 500 },
        { nom: 'Relais réussis', desc: 'chaque entrée attaquée juste', tag: 'entree', mode: 'all', min: 0.6, pts: 300 },
        { nom: 'Fin posée', desc: 'le « jah » final sur fa2', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    defi: {
      nom: 'Défi', coef: 1.3, guide: '14-defi-guide-jean.mp3', sans: 'biab/biab-sans-jean.mp3', lent: '15-defi-guide-jean-lent.mp3',
      bonus: [
        { nom: 'Do4 de tête', desc: '« ooo » tenu sur do4 pendant la montée', tag: 'ooo', mode: 'avg', min: 0.6, pts: 600 },
        { nom: 'La3 final', desc: 'le « jah » final sur la3, au-dessus de Pierre', tag: 'final', mode: 'avg', min: 0.55, pts: 400 },
        { nom: 'Sixte tenue', desc: 'refrains à la sixte', tag: 'refrain', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    montee: {
      nom: 'Montée', coef: 1.2, guide: '16-montee-guide-jean.mp3', sans: 'biab/biab-sans-jean.mp3', lent: '17-montee-guide-jean-lent.mp3',
      bonus: [
        { nom: 'Sommet la3', desc: '« com-po- » sur la3, juste', tag: 'sommet', mode: 'all', min: 0.55, pts: 500 },
        { nom: 'Montée complète', desc: 'la montée entière, de do3 à la3', tag: 'montee', mode: 'avg', min: 0.6, pts: 400 },
        { nom: 'La3 final', desc: 'le « jah » final sur la3', tag: 'final', mode: 'avg', min: 0.55, pts: 300 }
      ]
    }
  };

  function build(plan, opts) {
    var p = PLANS[plan], lent = !!opts.lent && !!p.lent, E = lent ? 5 / 12 : 1 / 3, n = lent ? 1 : 3, syl = [], secs = [];
    for (var i = 0; i < n; i++) { var c = couplet(plan, i); syl = syl.concat(c.syl); secs = secs.concat(c.secs); }
    var last = n * 156 - 156;
    secs.push({ e: last + 166, fond: 'fin', txt: 'Dernier « Hallelujah »' });
    secs.sort(function (a, b) { return a.e - b.e; });
    syl.forEach(function (s) { s.t = s.e * E; s.dur = s.d * E; });
    secs.forEach(function (s) { s.t = s.e * E; });
    var piste = lent ? p.lent : (opts.guide ? p.guide : p.sans);
    var coef = p.coef * (lent ? 0.9 : 1) * (!lent && !opts.guide ? 1.15 : 1);
    return {
      titre: 'Hallelujah à trois · ' + p.nom + (lent ? ' · lent' : ''), url: base + piste, piste: piste,
      syl: syl, secs: secs, fonds: ['intro', 'couplet', 'montee', 'refrain', 'fin', 'victoire'].reduce(function (o, k, i) { o[k] = base + 'karaoke-fonds/' + (i + 1) + '-' + k + '.jpg'; return o; }, {}), bonus: p.bonus, coef: coef, beat: 3 * E, lent: lent, guide: lent || !!opts.guide,
      cle: 'hallelujah-trio:' + plan + (lent ? ':lent' : opts.guide ? ':guide' : ':sans')
    };
  }

  (window.KARAOKE_CHANSONS = window.KARAOKE_CHANSONS || []).push({
    id: 'hallelujah-trio', titre: 'Hallelujah à trois (fa, capo 5)',
    plans: [
      { id: 'florence', nom: 'Florence : la montée', lent: false, qui: 'florence' },
      { id: 'pierre', nom: 'Pierre : la mélodie', lent: false, qui: 'pierre' },
      { id: 'octave', nom: 'Jean : octave sous Pierre (de base)', lent: false, qui: 'jean' },
      { id: 'sixte', nom: 'Jean : sixte au refrain', lent: true, qui: 'jean' },
      { id: 'montee', nom: 'Jean : montée avec les paroles', lent: true, qui: 'jean' },
      { id: 'defi', nom: 'Jean : défi, do4 de tête et la3 final', lent: true, qui: 'jean' }
    ],
    build: build
  });
})();
