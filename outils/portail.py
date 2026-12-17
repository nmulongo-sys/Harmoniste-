#!/usr/bin/env python3
"""Fabrique les deux portails (duo/ et choeur/) à partir du gabarit outils/portail.html.

Toute amélioration se fait dans le gabarit ; ce script n'apporte que ce qui distingue
les deux groupes : membres, tables, chansons, habillage.  Lancer : python3 outils/portail.py
"""
import json, pathlib
ICI = pathlib.Path(__file__).parent; RACINE = ICI.parent
GABARIT = (ICI / "portail.html").read_text(encoding="utf8")
DRIVE = "https://drive.google.com/drive/folders/1OkiZoa_T-mktV7_hL3APA01NusK93MGv"
POLICES_DUO = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700;1,6..96,500;1,6..96,700&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">'''
POLICES_CHOEUR = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=UnifrakturCook:wght@700&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">'''

# Le vitrail : quatre lancettes, une par voix, et des clins d'œil sans un mot.
def _vitrail():
    T = lambda x, y, d: f'<g transform="translate({x} {y})">{d}</g>'
    note = '<path d="M-8 8V-8L8 -11V5"/><ellipse cx="-11" cy="8" rx="4" ry="3" class="p"/><ellipse cx="5" cy="5" rx="4" ry="3" class="p"/>'
    talon = '<path d="M-15 -7C-7 -5 -1 3 13 5L16 9H1L-7 1L-9 9H-12Z"/>'
    italie = '<rect x="-12" y="-8" width="8" height="16" fill="#3d9b6c"/><rect x="-4" y="-8" width="8" height="16" fill="#f4ead2"/><rect x="4" y="-8" width="8" height="16" fill="#c8414b"/>'
    coquille = '<path d="M0 12L-13 -4A14 14 0 0 1 13 -4Z"/><path d="M0 12L-8 -10M0 12V-13M0 12L8 -10"/>'
    feuille = '<path d="M-10 9C-11 -8 5 -13 12 -10C13 2 3 13 -10 9ZM-10 9L6 -6"/>'
    ouie = '<path d="M5 -12C-4 -12 -1 -2 0 0C1 2 4 12 -5 12M-4 0H4"/><circle cx="7" cy="-9" r="1.8" class="p"/><circle cx="-7" cy="9" r="1.8" class="p"/>'
    balance = '<path d="M0 -12V10M-7 10H7M-12 -8H12M-12 -8L-16 2H-8ZM12 -8L8 2H16Z"/>'
    guitare = '<circle cx="0" cy="5" r="8"/><circle cx="0" cy="5" r="2.5"/><path d="M-2 -3V-14H2V-3"/>'
    portee = '<path d="M-13 -4H13M-13 2H13M-13 8H13"/><ellipse cx="-5" cy="5" rx="3" ry="2.3" class="p"/><ellipse cx="6" cy="-1" rx="3" ry="2.3" class="p"/>'
    lancettes = [("#c8414b", [note, talon, italie]), ("#3d9b6c", [coquille, feuille, ouie]), ("#3f6fd1", [balance, guitare, italie]), ("#d9a441", [ouie, guitare, portee])]
    s = '<svg class="vitrail" viewBox="0 0 320 292" aria-hidden="true"><g fill="none" stroke="#150e09" stroke-width="3" stroke-linejoin="round">'
    for i, (coul, motifs) in enumerate(lancettes):
        x = 22 + i * 72
        s += f'<g class="verre v{i}"><path d="M{x} 284V124Q{x} 92 {x + 31} 70Q{x + 62} 92 {x + 62} 124V284Z" fill="{coul}"/><path d="M{x} 164H{x + 62}M{x} 226H{x + 62}"/>'
        s += f'<g class="motif">{T(x + 31, 126, motifs[0])}{T(x + 31, 196, motifs[1])}{T(x + 31, 256, motifs[2])}</g></g>'
    s += '<g class="verre v4"><circle cx="160" cy="34" r="27" fill="#2a1d15"/><path d="M160 7V61M133 34H187M141 15L179 53M179 15L141 53" stroke-width="2"/><circle cx="160" cy="34" r="12" fill="#f1cf7a"/><path d="M160 25V44M153 31H167" stroke="#6b4423" stroke-width="3.4" stroke-linecap="round"/></g></g></svg>'
    return s

GROUPES = {
  "duo": dict(
    titre="Nathalie & Noël, le duo", fonts=POLICES_DUO, nav0="Scène", qui="Qui entre en scène ?", heure="18:00", style="",
    chapo_agenda="Rendez-vous chaque mardi après les cours. Dis si tu viens, change l'heure, ajoute une date.",
    hero='''  <div class="affiche" id="affiche">
    <div class="photo"></div>
    <h1><span>Nathalie</span><span class="et">&amp;</span><span class="b">Noël</span></h1>
    <div class="bill"><b id="bill-quand">Mardi, 18 h</b><span id="bill-dans"></span></div>
  </div>''',
    liens=f'<p class="ligne"><a class="btn" href="{DRIVE}" target="_blank" rel="noopener">Dossier des partitions</a><a class="btn" href="../nathalie/">Carnet complet du duo</a></p>',
    ensemble='''    <p>À l'octave ou en alternance : la mélodie de Nathalie tient entre <b>ré3 et la4</b>.</p>
    <p>En sixtes : entre <b>do3 et fa4</b>. En tierces : entre <b>do3 et do4</b>.</p>
    <p class="dim" style="margin:0">Noël chante en dessous et reste dans son confort (ré2–la3).</p>''',
    remap=[],
    cfg=dict(t="duo", avis="duo_avis", seau="duo-enregistrements", loc="duo-", heure="18:00", tous="Les deux", tousNom="Noël et Nathalie", grave="Jean", dossier=DRIVE,
      membres=[dict(k="Nathalie", n="Nathalie", l="F", c="#e6a3ae", cp="#f6cdd3", fem=True, tess=dict(confort=[48, 75], extremes=[48, 81]), note="Voix de poitrine ; en voix de tête jusqu'à la5. Do grave à confirmer."),
               dict(k="Jean", n="Noël", l="N", c="#d89a46", cp="#f1d3a4", tess=dict(confort=[38, 57], extremes=[36, 60]), tete=60, note="Paroles de ré2 à la3 (Hallelujah chanté juste jusqu'à la3 le 17/12), passage si3 ; voix de tête articulée do4–mi4 (pointe fa4), do4 très stable.")],
      items=["Échauffement fait", "Paroles sues : Ain't No Sunshine", "Paroles sues : Wild Roses", "Ma ligne chantée avec le métronome", "Accords enchaînés au tempo", "Ce que je veux essayer mardi est noté aux valves"]),
    chansons="duo_chansons.js"),
  "choeur": dict(
    titre="Les petits chanteurs à la croix de bois", fonts=POLICES_CHOEUR, nav0="Chœur", qui="Qui entre dans le chœur ?", heure="19:45",
    chapo_agenda="Répétition le mardi à 19 h 45, en général. Dis si tu viens, change l'heure, ajoute une date.",
    hero='  <div class="affiche nef" id="affiche">\n    <div class="photo"></div>\n    ' + _vitrail() + '''
    <h1 class="gothique"><span>Les petits chanteurs</span><span class="sousT">à la croix de bois</span></h1>
    <div class="bill"><b id="bill-quand">Mardi, 19 h 45</b><span id="bill-dans"></span></div>
  </div>''',
    liens='<p class="ligne"><a class="btn" href="../duos/">Carnet des duos</a><a class="btn" href="../trios/">Carnet des trios</a></p>',
    ensemble='''    <p>Quatre voix étagées : Florence en haut, Pierre et Biagio au milieu, Noël en bas.</p>
    <p class="dim" style="margin:0">L'Harmoniste compare deux voix à la fois : choisis qui chante la mélodie et qui l'accompagne.</p>''',
    style='''
:root{--nuit:#1a120c;--velours:#271b12;--rideau:#3a2616;--laiton:#d9a441;--ambre:#f1cf7a;--ivoire:#f4ead2;--fumee:#b5a58e;--trait:rgba(217,164,65,.28);--rose:#e2707a;--titre:"Cormorant Garamond","Bodoni Moda",Georgia,serif}
h2{font-size:34px;font-weight:600} h3{font-size:23px;font-weight:600}
.nef{min-height:90svh;background:radial-gradient(80% 46% at 50% 26%,rgba(241,207,122,.2),transparent 72%),var(--nuit)}
.nef::before{display:none}
.nef.photo-ok .vitrail{display:none} .nef .photo{background-position:center 12%}
.nef::after{background:linear-gradient(180deg,rgba(26,18,12,0) 0%,rgba(26,18,12,0) 44%,rgba(26,18,12,.82) 66%,var(--nuit) 88%)}
.vitrail{position:absolute;left:50%;top:4%;width:min(94%,430px);transform:translateX(-50%);filter:drop-shadow(0 0 28px rgba(241,207,122,.3))}
.vitrail .verre{animation:allume 1.1s ease-out both} .vitrail .v1{animation-delay:.18s} .vitrail .v2{animation-delay:.36s} .vitrail .v3{animation-delay:.54s} .vitrail .v4{animation-delay:.8s}
.vitrail .motif{stroke:#f4ead2;stroke-width:2;stroke-linecap:round} .vitrail .motif .p{fill:#f4ead2;stroke:none} .vitrail .motif rect{stroke:#150e09;stroke-width:1.2}
@keyframes allume{from{opacity:.1}to{opacity:1}}
.affiche h1.gothique{font-family:"UnifrakturCook","Cormorant Garamond",serif;font-style:normal;font-weight:700;font-size:clamp(38px,12vw,66px);line-height:1;letter-spacing:0}
.affiche h1.gothique .sousT{font-family:var(--titre);font-style:italic;font-weight:500;font-size:.52em;color:var(--ambre);margin-top:.22em}
#qui h2{font-size:38px}
@media (prefers-reduced-motion:reduce){.vitrail .verre{animation:none}}
''',
    remap=[("#120b10", "#1a120c"), ("#22131a", "#271b12"), ("#3b151e", "#3a2616"), ("rgba(18,11,16", "rgba(26,18,12"), ("rgba(59,21,30", "rgba(58,38,22"),
           ("#d89a46", "#d9a441"), ("#f0c27a", "#f1cf7a"), ("rgba(216,154,70", "rgba(217,164,65"), ("#a497aa", "#b5a58e"), ("#f5e8c7", "#f4ead2")],
    cfg=dict(t="choeur", avis="harmo_avis", seau="choeur-enregistrements", loc="choeur-", heure="19:45", tous="Tous", tousNom="Tous les quatre", grave="Jean", dossier=None,
      membres=[dict(k="Florence", n="Florence", l="F", c="#e2707a", cp="#f3c3c7", fem=True, tess=dict(confort=[58, 70], extremes=[58, 70]), note="Une seule mesure pour l'instant : refais le test pour l'affiner."),
               dict(k="Pierre", n="Pierre", l="P", c="#5fbf8f", cp="#c4e6d3", tess=dict(confort=[51, 64], extremes=[51, 64]), tete=62, note="Une seule mesure pour l'instant : refais le test pour l'affiner."),
               dict(k="Biagio", n="Biagio", l="B", c="#6f9fe8", cp="#c9daf6", tess=dict(confort=[43, 66], extremes=[43, 66]), note="Une seule mesure pour l'instant : refais le test pour l'affiner."),
               dict(k="Jean", n="Noël", l="N", c="#e0aa48", cp="#f1d9a8", tess=dict(confort=[38, 57], extremes=[36, 60]), tete=60, note="Paroles de ré2 à la3 (Hallelujah chanté juste jusqu'à la3 le 17/12), passage si3 ; voix de tête articulée do4–mi4 (pointe fa4), do4 très stable.")],
      items=["Échauffement fait", "Paroles sues : La Seine", "Paroles sues : Hallelujah", "Ma ligne chantée avec le métronome", "Accords enchaînés au tempo", "Ce que je veux essayer mardi est noté aux valves"]),
    chansons="choeur_chansons.js"),
}

def fabriquer(nom, g):
    cfg = json.dumps(g["cfg"], ensure_ascii=False)[:-1] + ", chansons: " + (ICI / g["chansons"]).read_text(encoding="utf8").strip() + "}"
    page = GABARIT
    for a, b in g["remap"]: page = page.replace(a, b)
    for cle, val in [("TITRE", g["titre"].replace("&", "&amp;")), ("FONTS", g["fonts"]), ("STYLE", g["style"]), ("HERO", g["hero"]), ("LIENS", g["liens"]), ("CHAPO_AGENDA", g["chapo_agenda"]),
                     ("HEURE", g["heure"]), ("ENSEMBLE", g["ensemble"]), ("QUI", g["qui"]), ("NAV0", g["nav0"]), ("CFG", cfg)]:
        assert "{{" + cle + "}}" in page, cle; page = page.replace("{{" + cle + "}}", val)
    assert "{{" not in page.split("<script>")[0], "jeton oublié"
    (RACINE / nom).mkdir(exist_ok=True); (RACINE / nom / "index.html").write_text(page, encoding="utf8"); print(f"{nom}/index.html : {len(page) // 1024} ko")

if __name__ == "__main__":
    for nom, g in GROUPES.items(): fabriquer(nom, g)
