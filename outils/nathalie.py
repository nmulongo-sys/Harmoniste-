#!/usr/bin/env python3
"""Construit nathalie/index.html : le carnet du duo Nathalie + Noël (projet à part du groupe).

Principe : la tonalité se transpose, la largeur d'une voix non. Pour chaque chanson on compare
l'ambitus de la mélodie aux fenêtres où les deux voix tiennent ensemble, formule par formule
(tierces, sixtes, octave), et on en déduit où poser la note la plus grave de la mélodie.

La feuille de style est reprise de duos/index.html pour rester dans le ton des autres carnets.

Usage : python3 outils/nathalie.py     (depuis la racine du dépôt)
"""
import html, os
from urllib.parse import quote

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)

# Tessitures (MIDI, do4 = 60 = do du milieu).
NATH_POITRINE = (48, 75)   # do3 – mi♭5, bilan vocal avec sa prof (do grave à confirmer)
NATH_TETE = 81             # la5
JEAN_CONFORT = (38, 57)    # ré2 – la3
JEAN_EXTREMES = (36, 60)   # do2 – do4

NOMS = ["do", "do♯", "ré", "mi♭", "mi", "fa", "fa♯", "sol", "la♭", "la", "si♭", "si"]
def note(m): return f"{NOMS[m % 12]}{m // 12 - 1}"

# Fenêtre de la mélodie (chantée par Nathalie) pour que Noël, en dessous, reste dans son confort.
def fenetre(ecart_min, ecart_max):
    bas = max(NATH_POITRINE[0], JEAN_CONFORT[0] + ecart_max)
    haut = min(NATH_POITRINE[1], JEAN_CONFORT[1] + ecart_min)
    return bas, haut
F_TIERCE = fenetre(3, 4)     # do3 – do4
F_SIXTE = fenetre(8, 9)      # do3 – fa4
F_OCTAVE = fenetre(12, 12)   # ré3 – la4

def depart(f, amb):
    """Où poser la note la plus grave de la mélodie pour qu'elle tienne dans la fenêtre f."""
    a, b = f[0], f[1] - amb
    return note(a) if a == b else f"{note(a)} et {note(b)}"

def verdict(amb):
    if amb <= F_TIERCE[1] - F_TIERCE[0]:
        d = depart(F_TIERCE, amb)
        ou = f"sur {d}" if " et " not in d else f"entre {d}"
        return "g", (f"≈ {amb} demi-tons. Tout est possible, tierces comprises : "
                     f"posez la note la plus grave de la mélodie {ou}")
    if amb <= F_SIXTE[1] - F_SIXTE[0]:
        d = depart(F_SIXTE, amb)
        ou = f"sur {d}" if " et " not in d else f"entre {d}"
        return "o", (f"≈ {amb} demi-tons. Sixtes ou octave d'un bout à l'autre, tierces par endroits : "
                     f"note la plus grave de la mélodie {ou}")
    if amb <= F_OCTAVE[1] - F_OCTAVE[0]:
        d = depart(F_OCTAVE, amb)
        ou = f"sur {d}" if " et " not in d else f"entre {d}"
        return "o", (f"≈ {amb} demi-tons. À l'octave ou en voix alternées : "
                     f"note la plus grave de la mélodie {ou}")
    return "r", f"≈ {amb} demi-tons, trop large pour chanter ensemble partout : à se partager par sections"

PASTILLE = {"g": "🟢", "o": "🟠", "r": "🔴"}
DOTS = {1: "2 ou 3 accords ouverts", 2: "accords ouverts courants", 3: "un barré, ou du picking simple",
        4: "plusieurs barrés, accords à 7e", 5: "grille jazz ou bossa"}

# (titre, artiste, année, ambitus estimé en demi-tons, guitare 1-5, idée d'arrangement)
CARNET = [
 ("blues", "Question-réponse", "Blues",
  "Douze mesures, trois accords, et on se répond plus qu'on ne chante ensemble : chacun reste dans sa zone.",
  ["Une phrase chacun", "Noël double la basse à la voix", "Refrain à l'octave"],
  [("Hit the Road Jack", "Ray Charles", 1961, 12, 2, "Le dialogue est déjà écrit : Nathalie congédie, Noël plaide. Quatre accords qui tournent en boucle."),
   ("Fever", "Peggy Lee", 1958, 10, 1, "Noël chante la ligne de basse, Nathalie pose la mélodie par-dessus. Claquements de doigts, presque pas de guitare."),
   ("Sweet Home Chicago", "Robert Johnson", 1936, 12, 2, "Le blues en douze mesures type : un couplet chacun, le refrain à deux à l'octave."),
   ("Kansas City", "Wilbert Harrison", 1959, 12, 2, "Shuffle tranquille. Noël mène, Nathalie répond en fin de phrase puis prend un couplet."),
   ("Stormy Monday", "T-Bone Walker", 1947, 12, 3, "Blues lent : de la place pour respirer, se relayer à chaque couplet et finir ensemble."),
   ("Ain't No Sunshine", "Bill Withers", 1971, 12, 1, "Mélodie grave et étroite : Noël la chante, Nathalie la tierce au-dessus sur les reprises.")]),
 ("jazz", "Ballades et médiums", "Standards de jazz",
  "Des mélodies qui tiennent dans une octave ou à peine plus, à prendre lentement. Nathalie à l'air, Noël en dessous.",
  ["Sixte en dessous", "Octave sur les fins de phrase", "Un couplet seul chacun"],
  [("Summertime", "George Gershwin", 1935, 12, 2, "Berceuse en mineur : Nathalie chante l'air, Noël tient des notes longues en dessous."),
   ("Dream a Little Dream of Me", "Ella Fitzgerald & Louis Armstrong", 1950, 14, 3, "La version de référence est déjà un duo voix de femme et voix grave : un couplet chacun, le pont à deux."),
   ("Blue Moon", "Rodgers & Hart", 1934, 12, 2, "Quatre accords en boucle. Noël fait la basse chantée à la manière doo-wop, Nathalie la mélodie."),
   ("Moon River", "Henry Mancini", 1961, 13, 3, "Valse lente. Unisson à l'octave au début, sixtes sur la dernière reprise."),
   ("Fly Me to the Moon", "Frank Sinatra", 1964, 14, 4, "Médium swing : la mélodie descend par marches, facile à doubler à la sixte."),
   ("Les Feuilles mortes", "Kosma & Prévert", 1945, 14, 3, "Autumn Leaves : couplet en français pour l'un, en anglais pour l'autre, refrain à deux.")]),
 ("duos", "Écrits pour deux", "Duos voix grave et voix de femme",
  "Des chansons pensées pour un homme au registre bas et une femme : les couplets alternent, chacun dans sa tonalité de confort.",
  ["Couplets alternés", "Refrain à deux", "Noël reste sous la3"],
  [("Jackson", "Johnny Cash & June Carter", 1967, 12, 1, "Trois accords et une dispute joyeuse : chacun ses répliques, refrain en tierces."),
   ("Summer Wine", "Nancy Sinatra & Lee Hazlewood", 1967, 12, 2, "Le modèle exact de votre duo : couplets parlés-chantés très graves pour Noël, refrain clair pour Nathalie."),
   ("Something Stupid", "Frank & Nancy Sinatra", 1967, 12, 3, "Deux voix parallèles du premier au dernier mot, Noël à la sixte en dessous."),
   ("Baby, It's Cold Outside", "Ella Fitzgerald & Louis Jordan", 1949, 14, 4, "Dialogue en phrases qui se chevauchent : beaucoup de jeu, peu de notes tenues."),
   ("Where the Wild Roses Grow", "Nick Cave & Kylie Minogue", 1995, 12, 2, "Ballade sombre : lui raconte dans le grave, elle répond, le refrain revient à Nathalie seule."),
   ("Stand by Me", "Ben E. King", 1961, 12, 2, "Noël chante la ligne de basse célèbre en intro, puis l'air ; Nathalie entre à la tierce au-dessus.")]),
 ("pop", "Trois ou quatre accords", "Pop et folk anglophones",
  "Des airs que tout le monde connaît, faciles à la guitare, où la deuxième voix n'entre qu'au refrain.",
  ["Couplet seul, refrain à deux", "Tierce au-dessus de Noël", "Octave si ça monte"],
  [("Knockin' on Heaven's Door", "Bob Dylan", 1973, 9, 1, "Mélodie de quelques notes : c'est la seule du carnet où l'unisson réel tient pour vous deux."),
   ("Lean on Me", "Bill Withers", 1972, 12, 1, "La mélodie monte et descend par degrés : idéale pour apprendre à tenir une tierce parallèle."),
   ("Jolene", "Dolly Parton", 1973, 12, 1, "Nathalie mène, Noël double le prénom du refrain à l'octave en dessous."),
   ("Fields of Gold", "Sting", 1993, 12, 2, "Ballade posée. Noël prend les couplets dans le grave, Nathalie le rejoint sur chaque fin de strophe."),
   ("Killing Me Softly with His Song", "Roberta Flack", 1973, 13, 3, "Refrain à deux a cappella pour commencer, puis Nathalie seule sur les couplets."),
   ("Make You Feel My Love", "Adele", 2008, 14, 3, "Un couplet chacun, le pont à deux à l'octave. La grille descend toute seule sous les doigts."),
   ("Mad World", "Gary Jules", 2001, 12, 1, "Mélodie répétitive et lente : Nathalie chante l'air, Noël tient des notes longues dans le grave, une par accord."),
   ("The Sound of Silence", "Simon & Garfunkel", 1964, 15, 2, "Le modèle du duo harmonisé. Les tierces de l'original sont trop serrées pour vous : gardez la ligne du bas, à la sixte."),
   ("Scarborough Fair / Canticle", "Simon & Garfunkel", 1966, 14, 2, "Nathalie chante l'air, Noël glisse le contre-chant en décalé, comme dans l'original."),
   ("Wicked Game", "Chris Isaak", 1989, 19, 1, "Trois accords en boucle. Sans les envolées aiguës de l'original, la mélodie retombe à une octave et tout devient possible."),
   ("Everybody Hurts", "R.E.M.", 1992, 14, 3, "Arpège régulier, mélodie posée : Noël entre à l'octave sur les refrains, puis en sixtes sur le final.")]),
 ("francais", "Seconde voix grave", "Chanson française",
  "Nathalie garde la mélodie, Noël construit une vraie seconde ligne en dessous : sixtes, notes communes, mouvements contraires.",
  ["Sixte en dessous", "Notes tenues sur l'accord", "Tierces seulement dans le grave"],
  [("Le vent nous portera", "Noir Désir", 2001, 10, 1, "Une boucle de quelques accords : le terrain d'essai idéal pour chercher plusieurs secondes voix sans penser à la guitare."),
   ("La Tendresse", "Bourvil", 1963, 12, 2, "Intime, sans besoin de puissance. Tierces et sixtes parallèles, phrase après phrase."),
   ("Le Sud", "Nino Ferrer", 1975, 14, 2, "Tempo tranquille et beaucoup d'espace : Noël double les fins de phrase, puis tout le refrain à la sixte."),
   ("Si maman si", "France Gall", 1977, 14, 3, "Couplet à Nathalie seule, Noël entre sur le refrain. La partition est déjà dans le projet Harmoniste."),
   ("Les Passantes", "Georges Brassens", 1972, 12, 3, "Mélodie régulière en valse lente : une strophe chacun, la dernière à deux."),
   ("Il y a", "Vanessa Paradis", 2011, 12, 2, "Mélodie étroite et murmurée : Noël à l'octave en dessous, presque parlé."),
   ("La Javanaise", "Serge Gainsbourg", 1963, 12, 4, "Valse jazz : la voix tient facilement, c'est la grille de guitare qui demande du travail."),
   ("Les Mots bleus", "Christophe", 1974, 15, 2, "Couplets graves pour Noël, refrain à Nathalie : le refrain monte trop pour une seconde voix serrée."),
   ("Jardin d'hiver", "Henri Salvador", 2000, 12, 5, "Bossa feutrée parfaite pour vos timbres, mais grille de guitare exigeante : à garder pour plus tard.")]),
 ("bresil", "Douceur et balancement", "Brésil",
  "Des mélodies chantantes à mi-voix, où la seconde voix peut suivre en sixtes ou répondre en écho.",
  ["Sixtes parallèles", "Écho en fin de phrase", "Sans forcer"],
  [("Peixe Vivo", "Traditionnel brésilien", "trad.", 9, 1, "Ronde très simple, trois accords : idéale pour caler tierces et sixtes avant d'attaquer le reste."),
   ("O Leãozinho", "Caetano Veloso", 1977, 12, 3, "Mélodie douce, guitare en arpèges : la seconde voix peut être très chantante, à la sixte."),
   ("Cajuína", "Caetano Veloso", 1979, 12, 4, "Baião lent. Nathalie mène, Noël répond sur les reprises ; la grille demande quelques accords enrichis.")]),
]
COULEUR = {"blues": "--pb", "jazz": "--fp", "duos": "--fj", "pop": "--pj", "francais": "--fb", "bresil": "--bj"}

def avis(src):
    """Reprend le bloc de votes du carnet de duos et le branche sur la table du duo (duo_avis)."""
    a = src.index("<!-- AVIS:DEBUT -->"); b = src.index("<!-- AVIS:FIN -->") + len("<!-- AVIS:FIN -->")
    bloc = src[a:b]
    for avant, apres in [
        ("/rest/v1/harmo_avis", "/rest/v1/duo_avis"),
        ('const membres = h2.textContent.split("+").map(s => s.trim()).filter(Boolean);', 'const membres = ["Nathalie", "Jean"];'),
        ("tout le monde est chaud", "chauds tous les deux"),
        # La clé enregistrée reste « Jean » (votes existants, alerte des 🔥) ; seul l'affichage dit « Noël ».
        ('g.innerHTML = `<span class="av-n">${p}</span>`;', 'g.innerHTML = `<span class="av-n">${p === "Jean" ? "Noël" : p}</span>`;'),
        ('b.setAttribute("aria-label", `${p} : ', 'b.setAttribute("aria-label", `${p === "Jean" ? "Noël" : p} : '),
        ("Impossible de charger les avis du groupe.", "Impossible de charger vos avis."),
    ]:
        assert avant in bloc, avant
        bloc = bloc.replace(avant, apres)
    return bloc

NAV = {"jazz": "Jazz", "duos": "Duos écrits", "pop": "Pop et folk", "francais": "Chanson française"}

# Un conseil de travail par chanson (clé : titre).
CONSEIL = {
 "Hit the Road Jack": "Commencez sans guitare, en claquant des doigts : le dialogue doit tenir tout seul.",
 "Fever": "Noël : apprends d'abord la ligne de basse seule, sur « doum », avant d'ajouter les paroles.",
 "Sweet Home Chicago": "Calez d'abord la grille de douze mesures à la guitare seule ; la voix se pose ensuite facilement.",
 "Kansas City": "Même grille que Sweet Home Chicago : travaillez les deux à la suite.",
 "Stormy Monday": "Très lent : comptez les mesures à voix haute au début pour ne pas presser.",
 "Ain't No Sunshine": "Le long passage répété du milieu se partage à deux, en alternance, pour reprendre son souffle.",
 "Summertime": "Noël : ne change de note que quand l'accord change. C'est la meilleure école de la note tenue.",
 "Dream a Little Dream of Me": "Le pont change de couleur : travaillez-le à part, à la guitare d'abord.",
 "Blue Moon": "Noël : une syllabe par accord (« boum », « dou ») suffit pour la basse chantée.",
 "Moon River": "Comptez à trois temps en vous balançant : la valse doit rester souple.",
 "Fly Me to the Moon": "Apprenez la grille par cœur avant de chanter, et commencez en bossa lente plutôt qu'en swing.",
 "Les Feuilles mortes": "Même famille de grille que Fly Me to the Moon : à travailler juste après.",
 "Jackson": "Jouez la comédie : c'est le ton qui fait la chanson, plus que la justesse parfaite.",
 "Summer Wine": "Noël : reste presque parlé dans le grave, sans chercher à projeter.",
 "Something Stupid": "Travaillez chacun votre ligne seul avec l'enregistrement avant de les assembler.",
 "Baby, It's Cold Outside": "Parlez d'abord le texte en rythme à deux ; ne chantez qu'ensuite.",
 "Where the Wild Roses Grow": "Décidez à l'avance qui prend quel couplet et notez-le sur la feuille de paroles.",
 "Stand by Me": "Même boucle de quatre accords que Blue Moon : enchaînez les deux.",
 "Knockin' on Heaven's Door": "Votre morceau d'échauffement : à l'unisson d'abord, puis Noël descend à l'octave.",
 "Lean on Me": "Chantez le couplet sur les noms des notes pour sentir la tierce, puis remettez les paroles.",
 "Jolene": "Un capodastre aide à amener la mélodie dans le médium de Nathalie.",
 "Fields of Gold": "En fin de strophe, visez une note commune tenue plutôt qu'une tierce.",
 "Killing Me Softly with His Song": "Le refrain a cappella expose tout : travaillez-le au ralenti, note de départ donnée à la guitare.",
 "Make You Feel My Love": "Guitare en accords plaqués, un par mesure, pour laisser toute la place aux voix.",
 "Mad World": "Noël : trouve la fondamentale de chaque accord et tiens-la ; n'ajoute des mouvements qu'ensuite.",
 "The Sound of Silence": "Apprenez la ligne du bas avec l'enregistrement : elle s'y entend bien.",
 "Scarborough Fair / Canticle": "Commencez sans le contre-chant, à l'octave ; ajoutez-le quand l'air est solide.",
 "Wicked Game": "Remplacez les sauts aigus par la même phrase à l'octave du bas, et gardez le tempo lent.",
 "Everybody Hurts": "L'arpège est régulier : travaillez-le au métronome avant de chanter dessus.",
 "Le vent nous portera": "Enregistrez la boucle de guitare et cherchez chacun une seconde voix par-dessus.",
 "La Tendresse": "Chantez doucement du début à la fin : dès que l'un force, l'accord des voix se défait.",
 "Le Sud": "Gardez le refrain pour la fin du travail : c'est lui qui monte le plus.",
 "Si maman si": "Travaillez le refrain à deux d'abord, c'est là que la seconde voix compte.",
 "Les Passantes": "Beaucoup de texte : lisez-le à voix haute en rythme avant de le chanter.",
 "Il y a": "Restez dans le murmure : la chanson ne supporte pas la puissance.",
 "La Javanaise": "Simplifiez la grille au début (accords de base, sans les 7e), puis enrichissez.",
 "Les Mots bleus": "Fixez la tonalité sur le refrain de Nathalie, puis vérifiez que les couplets restent chantables pour Noël.",
 "Jardin d'hiver": "Chantez-la d'abord sur un accompagnement enregistré, le temps que la guitare suive.",
 "Peixe Vivo": "Apprenez-la d'oreille, phrase par phrase, en vous répondant.",
 "O Leãozinho": "Travaillez la prononciation du portugais en parlant le texte lentement.",
 "Cajuína": "Tapez le rythme du baião dans les mains avant de prendre la guitare.",
}

def niveau_voix(amb):
    """1 = toutes les formules, 2 = sixtes ou octave, 3 = octave ou voix alternées."""
    return 1 if amb <= F_TIERCE[1] - F_TIERCE[0] else 2 if amb <= F_SIXTE[1] - F_SIXTE[0] else 3

# Les trois paliers du carnet, d'après guitare (1-5) + voix (1-3).
PALIERS = [
 ("commencer", "--bj", "Guitare et voix faciles", "Pour commencer", lambda t: t <= 3,
  "Peu d'accords et une mélodie qui tient dans une octave : toute l'attention va à l'écoute de l'autre."),
 ("ensuite", "--pj", "Un cran au-dessus", "Ensuite", lambda t: t == 4,
  "Soit un barré ou un arpège à la guitare, soit une mélodie plus large qui impose sixtes et octaves."),
 ("plus-tard", "--fb", "Guitare ou voix exigeante", "Pour plus tard", lambda t: t >= 5,
  "Grilles riches ou mélodies larges : à garder pour le moment où les premières tournent toutes seules."),
]

def pct(m): return round((m - 36) / 48 * 100, 2)

def construire():
    src = open(os.path.join(RACINE, "duos", "index.html"), encoding="utf8").read()
    a = src.index("<style>"); b = src.index("/* /VX:CSS */") + len("/* /VX:CSS */")
    css = src[a:b] + """
.r-track{background:
  linear-gradient(90deg, var(--line) 1px, transparent 1px) 25% 0/100% 100% no-repeat,
  linear-gradient(90deg, var(--line) 1px, transparent 1px) 50% 0/100% 100% no-repeat,
  linear-gradient(90deg, var(--line) 1px, transparent 1px) 75% 0/100% 100% no-repeat}
.gt{font-size:13px; color:var(--mute); margin-top:4px}
.gt span{letter-spacing:1px; color:var(--a)}
.dots{letter-spacing:1px}
</style>"""
    e = html.escape
    total = sum(len(c[5]) for c in CARNET)
    o = []
    o.append(f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Duos Nathalie &amp; Noël</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,650;1,9..144,500&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
{css}
</head>
<body>
<div class="wrap" id="haut">
  <header>
    <div class="eyebrow">Nathalie · Noël</div>
    <h1>Duos Nathalie &amp; Noël</h1>
    <p class="lede">{total} chansons pour une voix de femme grave et une basse : blues, jazz, pop anglophone, chanson française et Brésil, rangées de la plus simple à la plus difficile pour la guitare et pour la voix. Chacune a sa piste d'arrangement et un conseil de travail.</p>
  </header>

  <div class="ranges" aria-label="Tessitures des deux voix">
    <h2>Vos deux tessitures</h2>
    <div class="r-row"><div class="r-name">Nathalie</div><div class="r-track"><div class="r-bar ext" style="left:{pct(NATH_POITRINE[0])}%;width:{pct(NATH_TETE) - pct(NATH_POITRINE[0])}%"></div><div class="r-bar" style="left:{pct(NATH_POITRINE[0])}%;width:{pct(NATH_POITRINE[1]) - pct(NATH_POITRINE[0])}%"></div></div></div>
    <div class="r-row"><div class="r-name">Noël</div><div class="r-track"><div class="r-bar ext" style="left:{pct(JEAN_EXTREMES[0])}%;width:{pct(JEAN_EXTREMES[1]) - pct(JEAN_EXTREMES[0])}%"></div><div class="r-bar" style="left:{pct(JEAN_CONFORT[0])}%;width:{round(pct(JEAN_CONFORT[1]) - pct(JEAN_CONFORT[0]), 2)}%"></div></div></div>
    <div class="r-axis"><span style="left:0">do2</span><span style="left:25%">do3</span><span style="left:50%">do4</span><span style="left:75%">do5</span><span style="left:100%">do6</span></div>
    <p class="r-note">Nathalie {note(NATH_POITRINE[0])}–{note(NATH_POITRINE[1])} en voix de poitrine, jusqu'à {note(NATH_TETE)} en voix de tête (bilan vocal, do grave à confirmer) · Noël {note(JEAN_CONFORT[0])}–{note(JEAN_CONFORT[1])} en confort ({note(JEAN_EXTREMES[0])}–{note(JEAN_EXTREMES[1])} en poussant). Le do4 est le do du milieu du piano.</p>
  </div>

  <div class="vx-leg">
    <h2>Comment chanter à deux</h2>
    <ul><li><b>À l'octave</b> : mélodie de Nathalie entre {note(F_OCTAVE[0])} et {note(F_OCTAVE[1])}, Noël la même une octave plus bas.</li><li><b>En sixtes</b> : mélodie entre {note(F_SIXTE[0])} et {note(F_SIXTE[1])}, Noël six notes en dessous.</li><li><b>En tierces</b> : mélodie entre {note(F_TIERCE[0])} et {note(F_TIERCE[1])} seulement. Ou l'inverse : Noël chante l'air, Nathalie la tierce au-dessus.</li><li><b>À l'unisson réel</b> : entre {note(NATH_POITRINE[0])} et {note(JEAN_CONFORT[1])}, donc presque jamais.</li></ul>
    <p>Noël reste dans sa zone de confort dans tous ces calculs.</p>
  </div>

  <div class="vx-leg">
    <h2>Les deux indicateurs</h2>
    <ul><li>🟢 mélodie d'une octave au plus : toutes les formules marchent</li><li>🟠 mélodie plus large : sixtes ou octave, tierces par endroits</li><li>🔴 trop large : à se partager par sections</li></ul>
    <ul style="margin-top:8px">{"".join(f'<li><span class="dots">{"●" * n}{"○" * (5 - n)}</span> {t}</li>' for n, t in DOTS.items())}</ul>
    <p>Le classement additionne les deux : points de guitare (1 à 5) et de voix (🟢 1, 🟠 2 ou 3).</p>
    <p>Chaque fiche dit où poser la note la plus grave de la mélodie : c'est elle qui fixe la tonalité. Les ambitus sont des estimations (à 2 demi-tons près), pas des relevés sur partition.</p>
  </div>

  <nav aria-label="Aller à un palier">
{"".join(f'    <a href="#{c[0]}" style="--a:var({c[1]})">{e(c[3])}</a>' + chr(10) for c in PALIERS)}  </nav>

  <main>""")
    tout = []
    for ident, kicker, titre, texte, chips, chansons in CARNET:
        for t, art, an, amb, g, idee in chansons:
            tout.append((g + niveau_voix(amb), g, amb, t, art, an, idee, titre))
    tout.sort(key=lambda x: (x[0], x[1], x[2], x[3]))
    n = 0
    for ident, coul, kicker, titre, test, texte in PALIERS:
        lot = [x for x in tout if test(x[0])]
        o.append(f"""<section id="{ident}" style="--a:var({coul})">
  <div class="duo-head">
    <div class="duo-kicker">{e(kicker)}</div>
    <h2 class="duo">{e(titre)}</h2>
    <p class="duo-text">{e(texte)}</p>
  </div>
  <h3>Du plus simple au plus difficile <span>{len(lot)} titres</span></h3>
  <ol>""")
        for _, g, amb, t, art, an, idee, rep in lot:
            n += 1
            niv, txt = verdict(amb)
            q = quote(f"{t} {art}")
            o.append(f"""<li><div class="n">{n}</div><div><div class="t">{e(t)}</div><div class="m">{e(art)} · {an} · {e(rep)}</div><div class="gt">Guitare <span>{"●" * g}{"○" * (5 - g)}</span> {DOTS[g]}</div><div class="vx {niv}">{PASTILLE[niv]} <b>Voix :</b> {e(txt)}.</div><div class="h"><b>Piste :</b> {e(idee)}</div><div class="h"><b>Conseil :</b> {e(CONSEIL[t])}</div><a class="yt" href="https://www.youtube.com/results?search_query={q}" target="_blank" rel="noopener">▶ Écouter sur YouTube</a></div></li>""")
        o.append("""  </ol>
  <a class="top" href="#haut">↑ Retour en haut</a>
</section>""")
    o.append("""  </main>

  <footer>
    <p>Les tonalités d'origine ne conviendront presque jamais telles quelles : transposez (ou posez un capodastre) pour que la mélodie tombe dans la zone indiquée.</p>
    <p>Les années indiquent la version de référence. Vos 🔥 et 👎 sont enregistrés pour vous deux seulement, à part de ceux du groupe.</p>
  </footer>
</div>
""" + avis(src) + """
</body>
</html>
""")
    os.makedirs(os.path.join(RACINE, "nathalie"), exist_ok=True)
    open(os.path.join(RACINE, "nathalie", "index.html"), "w", encoding="utf8").write("\n".join(o))
    print(f"nathalie/index.html : {total} chansons")

if __name__ == "__main__":
    construire()
