"""Fichiers MIDI avec paroles pour Synthesizer V (essai de voix guides chantées).

Reprend voix-pierre.mid, voix-florence.mid et voix-octave.mid (même calage :
une croche = 240 ticks = 1/3 s, premier « I've » croche 35) et accroche une
syllabe à chaque note. Paroles du 1er couplet et des refrains ; ailleurs « ah ».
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
    return '-' if s in ('-', '') else s.rstrip('-').lower()

PAROLES = {}
for e, s in bloc('COUPLET') + bloc('MONTEE'):
    PAROLES[e] = propre(s)
for v in range(3):
    for e, s in bloc('REFRAIN'):
        PAROLES[e + 156 * v] = propre(s)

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
