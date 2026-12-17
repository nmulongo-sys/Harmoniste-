# Hallelujah à trois : pistes Band-in-a-Box par rôle

Tonalité **fa majeur** (accords réels ; à la guitare : capo 5, formes de do). Mesure **12/8**, **♩. = 60** (noire = 90 dans un fichier MIDI).
Une croche = 1/3 s. Une mesure = 4 s.

## Structure (doit rester exactement celle-ci : le karaoké est calé dessus)

| Mesures | Partie | Accords (un par demi-mesure quand il y en a deux) |
|---|---|---|
| 1 | Décompte : 4 clics (un par temps pointé), sans musique | — |
| 2–3 | Intro | F Dm · F Dm |
| 4–7 | Couplet | F Dm · F Dm · Bb C · F C |
| 8–11 | Montée | F Bb C (3 accords) · Dm Bb · C Am · Dm |
| 12–16 | Refrain | Bb · Dm · Bb · F C · F C |
| 17–42 | Couplets 2 et 3 | mêmes 13 mesures, deux fois |
| 43–44 | Fin | F tenu, puis silence |

Durée totale : 176 s. Le premier « I've » tombe sur la dernière croche de la mesure 3 (11,67 s).

## Fichiers MIDI des voix (même grille, décompte compris)

- `voix-florence.mid` : Florence, la montée (do4–la4)
- `voix-pierre.mid` : Pierre, la mélodie (couplet et refrain)
- `voix-octave.mid`, `voix-sixte.mid`, `voix-montee.mid`, `voix-defi.mid` : Jean, ses quatre plans

## Pistes à produire (mp3, 44,1 kHz)

Accompagnement : guitare en arpèges, basse sur le 1 et le 7 (style ballade 12/8).
Voix des autres en retrait (instruments : clarinette = Florence, cor = Pierre, basson = Jean).

- `biab-sans-florence.mp3` : accompagnement + Pierre + Jean octave
- `biab-sans-pierre.mp3` : accompagnement + Florence + Jean octave
- `biab-sans-jean.mp3` : accompagnement + Florence + Pierre
- `biab-guide-<rôle>.mp3` : même chose, avec la ligne du rôle bien en avant

## Pistes produites (17/12/2026)

Style Band-in-a-Box : `_HAUNTS` « Haunts Creeping 12-8 Country » (RealTracks : guitare acoustique 12 cordes, basse électrique, balais), tempo 60, tonalité fa, fin 41 + fin de 2 mesures générée.
Embellissement (demandé par Jean) : guitare acoustique en arpèges « Fingerpicking Hank Sw 085 » sur Utility#2 (devant la 12 cordes, baissée à 55 %),
et soliste « Sax alto JazzBalladPhil Sw 085 » sur Utility#3, gardé seulement là où personne ne chante : intro (4,0 → 11,4 s) et fin (165,5 → 176 s), avec fondus. **Retiré des mix le 17/12** (Jean n'aimait pas ce son) : les 7 mp3 sont remixés à partir des pistes séparées, sans sax ; la piste `pistes/sax-alto-soliste.mp3` reste disponible.
La pedal steel du style est rendue mais **exclue des mix** (trop « hantée ») ; batterie (balais) à 30 % après le décompte.
Morceau : `hallelujah-fa.MGU` (grille + voix : cor = Pierre sur Melody, clarinette = Florence sur Soloist, basson = Jean octave sur Utility#1). `hallelujah-fa.SGU` = grille seule.
Les voix ont été converties en 4/4 pour BiaB (noire pointée → noire, décompte retiré) : `pour-biab/*-4-4.mid`.

BiaB rend un décompte de 2 mesures et place les voix MIDI à partir du début du fichier : les mix ont été recalés au mixage
(on retire la 1re mesure de décompte, voix décalées de +4 s). Résultat conforme à la structure ci-dessus :
1 mesure de décompte (4 clics à 0, 1, 2, 3 s), groupe dès 4,0 s, 176,00 s exactement.
Première note : Pierre et Jean 11,67 s, Florence 27,67 s (dans tous les fichiers où ils jouent).

- `seances/hallelujah-trio/biab/biab-*.mp3` : les 7 mix (mp3 192 kb/s, 44,1 kHz). Voix « en retrait » à −6 dB sous l'accompagnement, rôle guidé à +3 dB.
- `seances/hallelujah-trio/biab/pistes/*.mp3` : chaque piste seule, déjà recalée (le sax y est entier, non découpé) (wav de 50 Mo convertis en mp3).
