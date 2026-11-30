#!/usr/bin/env python3
"""Ajoute l'indicateur de difficulté vocale aux carnets (duos, trios, quatuors) et aux pages jam / mardi.

Principe : la tonalité se transpose, la largeur d'une voix non. On compare donc l'ambitus de la
mélodie (outils/ambitus.txt) à la largeur de la tessiture de chaque chanteur de la formation.
Relançable sans risque : le script retire ses anciens ajouts avant d'écrire les nouveaux.

Usage : python3 outils/voix.py     (depuis la racine du dépôt)
"""
import re, html, json, os

# Tessitures mesurées (MIDI). Jean : zone de confort.
TESS = {"Florence": (58, 70), "Pierre": (51, 64), "Biagio": (43, 66), "Jean": (38, 57)}
LARGEUR = {p: b - a for p, (a, b) in TESS.items()}
ORDRE = ["Florence", "Pierre", "Biagio", "Jean"]
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI)

def lire_ambitus():
    d = {}
    for l in open(os.path.join(ICI, "ambitus.txt"), encoding="utf8"):
        l = l.rstrip("\n")
        if not l or l.startswith("#"): continue
        x = l.split("|")
        d[x[0] + "|" + x[1]] = (int(x[2]), x[3] if len(x) > 3 else "")
    return d

def liste(noms):
    return noms[0] if len(noms) == 1 else ", ".join(noms[:-1]) + " et " + noms[-1]

def verdict(amb, membres):
    """-> (niveau 'g'|'o'|'r', texte)."""
    ok = [p for p in membres if amb <= LARGEUR[p]]
    trop = [p for p in membres if amb > LARGEUR[p]]
    dep = ", ".join(f"{p} +{amb - LARGEUR[p]}" for p in trop)
    if not trop:
        return "g", f"dans la tessiture de chacun (≈ {amb} demi-tons)"
    if ok:
        return "o", (f"≈ {amb} demi-tons. Mélodie entière : {liste(ok)}. "
                     f"Dépassement : {dep} demi-tons (refrain seul ou notes adaptées)")
    return "r", (f"≈ {amb} demi-tons, plus large que chaque voix ({dep}). "
                 f"À se partager par sections ou à adapter")

CSS = """
/* VX:CSS */
.vx{margin:6px 0 2px; font-size:13.5px; line-height:1.35; padding:6px 9px; border-radius:8px; border-left:4px solid; background:var(--bg)}
.vx b{font-weight:700}
.vx.g{border-color:#2f9e44}.vx.o{border-color:#e8890c}.vx.r{border-color:#d6336c}
.vx-leg{background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin:12px 0 4px; font-size:14px}
.vx-leg h2{font-size:13px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--mute); margin:0 0 8px}
.vx-leg p{margin:6px 0 0; color:var(--mute); font-size:13px}
.vx-leg ul{margin:0; padding:0; list-style:none}
/* /VX:CSS */
"""
PASTILLE = {"g": "🟢", "o": "🟠", "r": "🔴"}
LEGENDE = """<!--VX:LEG--><div class="vx-leg">
    <h2>Difficulté pour la voix</h2>
    <ul><li>🟢 la mélodie tient dans la tessiture de chacun</li><li>🟠 au moins une voix peut la chanter en entier, une autre dépasse</li><li>🔴 trop large pour chaque voix : à partager ou à adapter</li></ul>
    <p>On compare l'ambitus de la mélodie à la largeur de chaque voix : Florence 12 demi-tons, Pierre 13, Biagio 23, Jean 19. La tonalité se transpose, la largeur non. Les ambitus sont des estimations (à 2 demi-tons près), pas des relevés sur partition.</p>
  </div><!--/VX:LEG-->"""

def nettoyer(s):
    s = re.sub(r"<!--VX-->.*?<!--/VX-->", "", s, flags=re.S)
    s = re.sub(r"\n?<!--VX:LEG-->.*?<!--/VX:LEG-->", "", s, flags=re.S)
    s = re.sub(r"\n/\* VX:CSS \*/.*?/\* /VX:CSS \*/\n", "", s, flags=re.S)
    return s

def carnet(nom, amb, tous=False):
    p = os.path.join(RACINE, nom, "index.html"); s = nettoyer(open(p, encoding="utf8").read())
    compte = {"g": 0, "o": 0, "r": 0}; manquants = []
    def section(m):
        tete, corps = m.group(1), m.group(2)
        h2 = re.search(r'<h2 class="duo">(.*?)</h2>', corps)
        membres = ORDRE if tous else [x.strip() for x in html.unescape(h2.group(1)).split("+")]
        def chanson(c):
            cle = html.unescape(c.group(1)) + "|" + html.unescape(c.group(2)).split(" · ")[0]
            if cle not in amb: manquants.append(cle); return c.group(0)
            a, note = amb[cle]
            if not a: return c.group(0)
            niv, txt = verdict(a, membres); compte[niv] += 1
            extra = f" {html.escape(note)}" if note else ""
            return (c.group(0) + f'<!--VX--><div class="vx {niv}">{PASTILLE[niv]} <b>Voix :</b> '
                    f'{html.escape(txt)}.{extra}</div><!--/VX-->')
        corps = re.sub(r'<div class="t">(.*?)</div><div class="m">(.*?)</div><div class="h">.*?</div>', chanson, corps)
        return tete + corps + "</section>"
    s = re.sub(r'(<section id="[^"]+"[^>]*>)(.*?)</section>', section, s, flags=re.S)
    s = s.replace("</style>", CSS + "</style>", 1)
    s = s.replace("  <nav aria-label", LEGENDE + "\n\n  <nav aria-label", 1)
    assert "VX:LEG" in s and "VX:CSS" in s, nom
    open(p, "w", encoding="utf8").write(s)
    return compte, manquants

JS = """/* VX:JS */
const LARG = %s;
function voix(s) {
  if (!s.a) return "";
  const m = s.chauds.length >= 2 ? PEOPLE.filter(p => s.chauds.includes(p)).sort((x, y) => LARG[x] - LARG[y]) : s.f[0];
  const trop = m.filter(p => s.a > LARG[p]), ok = m.filter(p => s.a <= LARG[p]);
  const dep = trop.map(p => `${p} +${s.a - LARG[p]}`).join(", ");
  const niv = !trop.length ? "g" : ok.length ? "o" : "r";
  const txt = !trop.length ? `dans la tessiture de ${m.join(", ")} (≈ ${s.a} demi-tons)`
    : ok.length ? `≈ ${s.a} demi-tons. Mélodie entière : ${ok.join(", ")}. Dépassement : ${dep} demi-tons`
    : `≈ ${s.a} demi-tons, plus large que chaque voix (${dep}). À partager ou à adapter`;
  return `<div class="vx ${niv}">${{ g: "🟢", o: "🟠", r: "🔴" }[niv]} <b>Voix :</b> ${esc(txt)}.${s.vn ? " " + esc(s.vn) : ""}</div>`;
}
/* /VX:JS */
"""

def jam(nom, amb):
    p = os.path.join(RACINE, nom, "index.html"); s = open(p, encoding="utf8").read()
    s = re.sub(r"\n/\* VX:CSS \*/.*?/\* /VX:CSS \*/\n", "", s, flags=re.S)
    s = re.sub(r"/\* VX:JS \*/.*?/\* /VX:JS \*/\n", "", s, flags=re.S)
    s = s.replace("${voix(s)}", "").replace(VX_LEG_JAM, "")
    m = re.search(r"const SONGS = (\[.*?\]);\n", s, flags=re.S); songs = json.loads(m.group(1))
    for x in songs:
        x.pop("a", None); x.pop("vn", None)
        if x["k"] in amb and amb[x["k"]][0]:
            x["a"] = amb[x["k"]][0]
            if amb[x["k"]][1]: x["vn"] = amb[x["k"]][1]
    s = s[:m.start(1)] + json.dumps(songs, ensure_ascii=False, separators=(",", ":")) + s[m.end(1):]
    s = s.replace("</style>", CSS + "</style>", 1)
    s = s.replace("function ligne(s, i, opts = {}) {", JS % json.dumps(LARGEUR, ensure_ascii=False) + "function ligne(s, i, opts = {}) {", 1)
    ancre = '${who}${tags.join("")}</div>\n'
    assert ancre in s, nom
    s = s.replace(ancre, ancre + "    ${voix(s)}", 1) if "${voix(s)}" not in s else s
    assert "</footer>" in s
    s = s.replace("  </footer>", VX_LEG_JAM + "  </footer>", 1)
    open(p, "w", encoding="utf8").write(s)
    return sum(1 for x in songs if "a" in x), len(songs)

VX_LEG_JAM = """    <p><strong>Difficulté pour la voix</strong> : 🟢 la mélodie tient dans la tessiture de chacun · 🟠 une voix peut la chanter en entier, une autre dépasse · 🔴 trop large pour chaque voix. On compare l'ambitus (estimé, à 2 demi-tons près) à la largeur de chaque voix : Florence 12 demi-tons, Pierre 13, Biagio 23, Jean 19.</p>
"""

if __name__ == "__main__":
    amb = lire_ambitus()
    for nom, tous in (("duos", False), ("trios", False), ("quatuors", True)):
        c, manq = carnet(nom, amb, tous)
        print(f"{nom} : 🟢 {c['g']}  🟠 {c['o']}  🔴 {c['r']}" + (f"  — sans ambitus : {manq}" if manq else ""))
    for nom in ("jam", "mardi"):
        print(nom, ": %d chansons sur %d avec ambitus" % jam(nom, amb))
