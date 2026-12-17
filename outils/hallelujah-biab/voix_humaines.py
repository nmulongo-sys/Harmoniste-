"""Voix guides « humaines » pour Hallelujah à trois (fa majeur, 12/8, ♩.=60).

Remplace le cor, la clarinette et le basson de Band-in-a-Box par une voix
de synthèse plus chantée : voyelle (formants), vibrato qui arrive après
l'attaque, legato avec petit glissé entre notes liées, souffle léger,
nuances par phrase (crescendo vers le sommet, fin de phrase qui retombe).
Le calage reste exact : aucune note n'est déplacée de plus de 8 ms.

Usage : python3 outils/hallelujah-biab/voix_humaines.py SORTIE_DIR
Produit voix-<rôle>.wav (mono, 44,1 kHz) à partir de voix-*.mid.
"""
import sys, os, numpy as np, mido, wave

SR = 44100
DUREE = 176.0
ICI = os.path.dirname(os.path.abspath(__file__))

# voyelle et couleur par rôle : formants (Hz, largeur, gain dB)
ROLES = {
    'pierre':   dict(midi='voix-pierre.mid',   formants=[(450, 80, 0), (800, 90, -4), (2700, 160, -22), (3200, 200, -28)], seed=1, vib=5.3),
    'florence': dict(midi='voix-florence.mid', formants=[(600, 90, 0), (1050, 110, -5), (2800, 170, -18), (3300, 200, -24)], seed=2, vib=5.8),
    'jean':     dict(midi='voix-octave.mid',   formants=[(380, 70, 0), (720, 90, -6), (2500, 160, -26), (3000, 200, -32)], seed=3, vib=5.0),
}

def notes(chemin):
    m = mido.MidiFile(chemin)
    tpb = m.ticks_per_beat
    tempo = 500000; t = 0.0; on = {}; out = []
    for msg in mido.merge_tracks(m.tracks):
        t += mido.tick2second(msg.time, tpb, tempo)
        if msg.type == 'set_tempo':
            tempo = msg.tempo
        elif msg.type == 'note_on' and msg.velocity > 0:
            on[msg.note] = (t, msg.velocity)
        elif msg.type in ('note_off', 'note_on') and msg.note in on:
            s, v = on.pop(msg.note)
            out.append([s, t - s, msg.note, v])
    return sorted(out)

def phrases(ns):
    """Découpe en phrases (silence > 0,4 s) et donne une nuance à chaque note."""
    groupes, cur = [], [ns[0]]
    for a, b in zip(ns, ns[1:]):
        if b[0] - (a[0] + a[1]) > 0.4:
            groupes.append(cur); cur = []
        cur.append(b)
    groupes.append(cur)
    for g in groupes:
        hauts = np.array([n[2] for n in g], float)
        top = int(np.argmax(hauts))
        for i, n in enumerate(g):
            # crescendo jusqu'au sommet de la phrase, puis retombée
            if i <= top:
                k = 0.78 + 0.22 * (i / max(top, 1))
            else:
                k = 1.0 - 0.3 * (i - top) / max(len(g) - 1 - top, 1)
            k *= 1 + 0.025 * (hauts[i] - hauts.mean())
            n.append(k)
            n.append(i == len(g) - 1)
    return groupes

def gain_formants(f, formants):
    g = np.zeros_like(f)
    for fc, bw, db in formants:
        g += 10 ** (db / 20) / (1 + ((f - fc) / bw) ** 2)
    return g + 0.002

def rendre(role):
    cfg = ROLES[role]
    rng = np.random.default_rng(cfg['seed'])
    ns = notes(os.path.join(ICI, cfg['midi']))
    N = int(DUREE * SR)
    hz = np.zeros(N); amp = np.zeros(N)
    ctrl = 64  # courbes calculées toutes les 64 échantillons puis interpolées
    tc = np.arange(0, N, ctrl) / SR
    f0c = np.full(tc.size, np.nan); ac = np.zeros(tc.size); vibc = np.zeros(tc.size)
    for g in phrases(ns):
        for j, (s, d, note, vel, nuance, fin) in enumerate(g):
            s += rng.normal(0, 0.004); s = max(s, 0)
            f = 440 * 2 ** ((note - 69) / 12) * 2 ** (rng.normal(0, 4) / 1200)
            lie = j + 1 < len(g) and g[j + 1][0] - (g[j][0] + d) < 0.06
            e = s + d + (0.05 if lie else 0.0)
            i0, i1 = np.searchsorted(tc, [s, e])
            tt = tc[i0:i1] - s
            # glissé depuis la note précédente si liée
            if j > 0 and s - (g[j - 1][0] + g[j - 1][1]) < 0.06:
                fp = 440 * 2 ** ((g[j - 1][2] - 69) / 12)
                w = np.clip(tt / 0.07, 0, 1); w = w * w * (3 - 2 * w)
                fcur = fp * (f / fp) ** w
                att = np.ones_like(tt)
            else:
                fcur = f * 2 ** (-25 * np.exp(-tt / 0.05) / 1200)  # attaque un peu par en dessous
                att = 1 - np.exp(-tt / 0.06)
            rel = np.clip((e - tc[i0:i1]) / (0.12 if fin else 0.05), 0, 1)
            env = att * rel
            if fin and d > 0.6:
                env *= np.linspace(1, 0.55, tt.size)  # la fin de phrase retombe
            elif d > 0.6:
                env *= 1 + 0.08 * np.sin(np.pi * np.clip(tt / d, 0, 1))  # petite messa di voce
            f0c[i0:i1] = fcur
            ac[i0:i1] = np.maximum(ac[i0:i1], env * nuance * (vel / 90))
            vibc[i0:i1] = np.clip((tt - 0.25) / 0.35, 0, 1)
    vide = np.isnan(f0c)
    idx = np.where(~vide, np.arange(f0c.size), 0); np.maximum.accumulate(idx, out=idx)
    f0c = np.where(vide, f0c[idx], f0c); f0c = np.nan_to_num(f0c, nan=220)
    t = np.arange(N) / SR
    f0 = np.interp(t, tc, f0c)
    a = np.interp(t, tc, ac)
    vib = np.interp(t, tc, vibc)
    rate = cfg['vib'] * (1 + 0.04 * np.sin(2 * np.pi * 0.23 * t))
    derive = np.interp(t, tc, rng.normal(0, 3, tc.size))
    derive = np.convolve(derive, np.ones(2205) / 2205, mode='same')  # dérive lente ±quelques cents
    f0 = f0 * 2 ** ((32 * vib * np.sin(2 * np.pi * np.cumsum(rate) / SR) + derive) / 1200)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    y = np.zeros(N)
    f0d = f0[::ctrl]
    for h in range(1, 40):
        fh = f0d * h
        gh = gain_formants(fh, cfg['formants']) * (fh < 5000) / h ** 0.6
        if not gh.any():
            break
        y += np.interp(t, t[::ctrl], gh) * np.sin(h * ph)
    souffle = rng.normal(0, 1, N)
    souffle = np.convolve(souffle, np.hanning(9) / 4, mode='same') - np.convolve(souffle, np.ones(60) / 60, mode='same')
    y = (y + 0.05 * souffle * np.abs(y).mean() * 8) * a * (1 + 0.04 * vib * np.sin(2 * np.pi * np.cumsum(rate) / SR + 0.5))
    return y / np.abs(y).max() * 0.8

def ecrire(chemin, y):
    with wave.open(chemin, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(out, exist_ok=True)
    for r in (sys.argv[2:] or ROLES):
        ecrire(os.path.join(out, 'voix-%s.wav' % r), rendre(r))
        print('ok', r)
