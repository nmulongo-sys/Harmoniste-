"""Fichiers MIDI avec paroles pour Synthesizer V (essai de voix guides chantées).

Reprend voix-pierre.mid, voix-florence.mid et voix-octave.mid (même calage :
une croche = 240 ticks = 1/3 s, premier « I've » croche 35) et accroche une
syllabe à chaque note (mot entier puis « + »). Paroles du 1er couplet et des refrains ; ailleurs « ah ».
Usage : python3 outils/hallelujah-biab/synthv/fabriquer.py
"""
import os, re, mido
ICI = os.path.dirname(os.path.abspath(__file__))
BIAB = os.path.dirname(ICI)
src = open(os.path.join(BIAB, '..', '..', 'seances', 'hallelujah-trio', 'karaoke.js'), encoding='utf-8').read()

def bloc(nom):
    corps = re.search(r'var %s = \[(.*?)\n  \];' % nom, src, re.S).group(1)
    return [(int(a), b or c) for a, b, c in re.findall(r"\[(\d+),\d+,(?:'([^']*)'|\"([^\"]*)\")", corps)]

def propre(s):
    s = s.replace('–', '-').strip(',.?')
    return '-' if s in ('-', '') else s.lower()

def mots(liste):
    """Synthesizer V lit chaque note comme un mot entier : on met le mot complet
    sur sa 1re syllabe et « + » sur les suivantes (« - » = même voyelle tenue)."""
    out, i = {}, 0
    while i < len(liste):
        e, s = liste[i]; s = propre(s)
        if s == '-':
            out[e] = '-'; i += 1; continue
        morceaux = [(e, s)]
        while morceaux[-1][1].endswith('-') and i + 1 < len(liste):
            i += 1; e2, s2 = liste[i][0], propre(liste[i][1])
            if s2 == '-':
                out[e2] = '-'  # vocalise sur la syllabe en cours
                continue
            morceaux.append((e2, s2))
        out[morceaux[0][0]] = ''.join(m.rstrip('-') for _, m in morceaux)
        for e2, _ in morceaux[1:]:
            out[e2] = '+'
        i += 1
    return out

PAROLES = {}
PAROLES.update(mots(bloc('COUPLET')))
PAROLES.update(mots(bloc('MONTEE')))
for v in range(3):
    for e, s in mots(bloc('REFRAIN')).items():
        PAROLES[e + 156 * v] = s

for nom in ('pierre', 'florence', 'octave'):
    m = mido.MidiFile(os.path.join(BIAB, 'voix-%s.mid' % nom))
    piste = mido.MidiTrack(); t = 0; abs_msgs = []
    for msg in m.tracks[0]:
        t += msg.time; abs_msgs.append((t, msg))
    out = []
    for t, msg in abs_msgs:
        if msg.type == 'note_on' and msg.velocity > 0:
            croche = round(t / 240)
            out.append((t, mido.MetaMessage('lyrics', text=PAROLES.get(croche, 'ah'))))
        out.append((t, msg))
    prev = 0
    for t, msg in out:
        piste.append(msg.copy(time=t - prev)); prev = t
    nm = mido.MidiFile(ticks_per_beat=m.ticks_per_beat); nm.tracks.append(piste)
    nm.save(os.path.join(ICI, 'hallelujah-%s-paroles.mid' % ('jean' if nom == 'octave' else nom)))
    print(nom, sum(1 for _, x in out if x.type == 'lyrics'), 'syllabes')
