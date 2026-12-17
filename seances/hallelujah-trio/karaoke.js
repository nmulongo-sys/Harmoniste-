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

  function couplet(plan, n) {
    // n = 0, 1, 2 ; plan = octave | sixte | defi | montee
    var off = n * 156, out = [], secs = [];
    var sx = plan === 'octave' ? 0 : 1, fin = (plan === 'defi' || plan === 'montee') ? 2 : sx;
    var vers = n === 0;
    secs.push({ e: off + 30, txt: 'Couplet ' + (n + 1) + ' · octave sous Pierre' + (vers ? '' : ' · paroles : partition p. 4') });
    COUPLET.forEach(function (s, i) {
      out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3], nl: !!s[4], tags: ['couplet'].concat(i === 0 ? ['entree'] : []) });
    });
    if (plan === 'montee') {
      secs.push({ e: off + 80, txt: 'Montée : avec Florence, une octave dessous' });
      MONTEE.forEach(function (s) {
        out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '', m: s[3], nl: !!s[4], tags: ['montee'].concat(s[5] ? [s[5]] : []), gold: s[5] === 'sommet' });
      });
    } else {
      secs.push({ e: off + 80, txt: plan === 'defi' ? 'Montée : tu tiens « ooo » sur do4, en voix de tête' : 'Montée : Florence chante, tu comptes 4 mesures' });
      MONTEE.forEach(function (s) {
        out.push({ e: off + s[0], d: s[1], txt: vers ? s[2] : '♪', m: null, nl: !!s[4], tags: [] });
      });
      if (plan === 'defi') out.push({ e: off + 83, d: 36, txt: 'ooo', m: DO4, tags: ['ooo'], gold: true, nolyr: true });
    }
    secs.push({ e: off + 126, txt: 'Refrain · ' + (sx ? 'sixte sous Pierre' : 'octave sous Pierre') });
    REFRAIN.forEach(function (s, i) {
      var m = s[3][s[3].length === 3 ? fin : sx];
      var tags = ['refrain'];
      if (i === 0 || i === 8) tags.push('entree');
      if (i === REFRAIN.length - 1) tags.push('final');
      out.push({ e: off + s[0], d: s[1], txt: s[2], m: m, nl: !!s[4], tags: tags, gold: i === REFRAIN.length - 1 });
    });
    if (fin === 2) secs.push({ e: off + 166, txt: 'Fin : tierces sous Pierre, puis la3 au-dessus' });
    return { syl: out, secs: secs };
  }

  var PLANS = {
    octave: {
      nom: 'Octave', coef: 1.0, guide: '2-tutti-trois-voix.mp3', lent: null,
      bonus: [
        { nom: 'Relais réussis', desc: 'chaque « I\'ve » et chaque « Hal-le » d\'entrée attaqué juste', tag: 'entree', mode: 'all', min: 0.6, pts: 400 },
        { nom: 'Couplet au cordeau', desc: 'couplets justes et tenus', tag: 'couplet', mode: 'avg', min: 0.7, pts: 300 },
        { nom: 'Fin posée', desc: 'le « jah » final sur fa2, tenu', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    sixte: {
      nom: 'Sixte', coef: 1.1, guide: '11-sixte-guide-jean.mp3', lent: '13-sixte-guide-jean-lent.mp3',
      bonus: [
        { nom: 'Sixte tenue', desc: 'refrains à la sixte, justes et tenus', tag: 'refrain', mode: 'avg', min: 0.65, pts: 500 },
        { nom: 'Relais réussis', desc: 'chaque entrée attaquée juste', tag: 'entree', mode: 'all', min: 0.6, pts: 300 },
        { nom: 'Fin posée', desc: 'le « jah » final sur fa2', tag: 'final', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    defi: {
      nom: 'Défi', coef: 1.3, guide: '14-defi-guide-jean.mp3', lent: '15-defi-guide-jean-lent.mp3',
      bonus: [
        { nom: 'Do4 de tête', desc: '« ooo » tenu sur do4 pendant la montée', tag: 'ooo', mode: 'avg', min: 0.6, pts: 600 },
        { nom: 'La3 final', desc: 'le « jah » final sur la3, au-dessus de Pierre', tag: 'final', mode: 'avg', min: 0.55, pts: 400 },
        { nom: 'Sixte tenue', desc: 'refrains à la sixte', tag: 'refrain', mode: 'avg', min: 0.6, pts: 300 }
      ]
    },
    montee: {
      nom: 'Montée', coef: 1.2, guide: '16-montee-guide-jean.mp3', lent: '17-montee-guide-jean-lent.mp3',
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
    syl.forEach(function (s) { s.t = s.e * E; s.dur = s.d * E; });
    secs.forEach(function (s) { s.t = s.e * E; });
    var piste = lent ? p.lent : (opts.guide ? p.guide : '5-sans-jean.mp3');
    var coef = p.coef * (lent ? 0.9 : 1) * (!lent && !opts.guide ? 1.15 : 1);
    return {
      titre: 'Hallelujah à trois · ' + p.nom + (lent ? ' · lent' : ''), url: base + piste, piste: piste,
      syl: syl, secs: secs, bonus: p.bonus, coef: coef, beat: 3 * E, lent: lent, guide: lent || !!opts.guide,
      cle: 'hallelujah-trio:' + plan + (lent ? ':lent' : opts.guide ? ':guide' : ':sans')
    };
  }

  (window.KARAOKE_CHANSONS = window.KARAOKE_CHANSONS || []).push({
    id: 'hallelujah-trio', titre: 'Hallelujah à trois (fa, capo 5), voix de Jean',
    plans: [
      { id: 'octave', nom: 'Octave sous Pierre (de base)', lent: false },
      { id: 'sixte', nom: 'Sixte au refrain', lent: true },
      { id: 'montee', nom: 'Montée avec les paroles', lent: true },
      { id: 'defi', nom: 'Défi : do4 en voix de tête, fin sur la3', lent: true }
    ],
    build: build
  });
})();
