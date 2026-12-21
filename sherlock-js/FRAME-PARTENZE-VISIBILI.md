# Frame delle partenze visibili: i limiti `$5D2E`–`$5D35` di giovedì

Aggiornamento 21 dicembre 2026.

## Il percorso fino a giovedì

[Il percorso di giovedì](results/seed-and-saves/brown-thursday-route.txt)
prolunga quello di Portman Street (seed 137, LOOK iniziale gratuito, 24
attori, grafica spenta dopo l’avvio, tasti maiuscoli, MORE immediato) con tre
attese: fino alle 03:00, alle 08:00 e alle 13:00 di giovedì. Holmes resta a
Portman Street. Il [corpus dello Spectrum](results/seed-and-saves/brown-thursday-native.json.gz)
ha 663 checkpoint e nessun finale fino a giovedì alle 13:00.

## I limiti

Il JS coincideva sui primi 595 checkpoint. Giovedì alle 02:50 (tick 4006)
la cuoca (attore 9) estrae leggendo `$5D2E`=0, che il JS non conosceva.
Ricostruito quel byte, il confronto si fermava di nuovo su celle vicine,
sempre lette da cuoca, giardiniere e Mrs Jones:

| Ora | Attore | Cella | Valore |
|---|---|---|---|
| Thu 02:50 | 9 | `$5D2E` | 0 |
| Thu 07:10 | 8 | `$5D31` | 1 |
| Thu 08:30 | 9 | `$5D2C`, `$5D32` | 0, `$2B` |
| Thu 10:00 | 3 | `$5D2D` | 0 |
| Thu 11:20 | 8 | `$5D2E`, `$5D34` | 0, `$0B` |
| Thu 12:50 | 8 | `$5D2F`, `$5D35` | 0, `$5C` |

## Il produttore

La sonda `tools/probe-relocation-scan.py` ripete il percorso nell’originale
senza patch. Registra ogni ingresso in `$C388` (carattere, SP, indirizzo
video, contatore `$A019`, scrittura più bassa dello stack dal glifo
precedente, celle `$5D2C..$5D39`) e attribuisce ogni modifica di quelle celle
all’istruzione che la fa, compresi i PUSH dello stesso valore.

Tutte le nove letture hanno lo stesso ultimo scrittore: martedì alle 14:06
(tick 1807), la frase

> Mrs Jones goes south.

stampata su riga nuova. Nessun’altra istruzione tocca quelle celle fino a
giovedì alle 12:50.

`$C388` entra con SP uguale al frame e salva sotto di esso dodici byte
(vedi il [listato](results/relocation-scan/relocation-scan.asm)):

| Cella | Istruzione | Contenuto |
|---|---|---|
| frame−12/−11 | `$C3B8` (o `$C39D` con shift 0) | AF dell’ultima scansione: flag e riga 8 del font |
| frame−10/−9 | `$C3B7` | BC della scansione: (shift, 1) |
| frame−8/−7 | `$C398` | HL: indirizzo video del glifo |
| frame−6/−5 | `$C38A` | DE: descrittore del testo |

Nella partenza:

- la `s` finale del cognome entra con SP=`$5D38` e lascia AF in `$5D2C/$5D2D`;
- la `s` finale di «goes» (colonna 13) entra con SP=`$5D3A`: AF in
  `$5D2E/$5D2F` (0, 0), BC in `$5D30/$5D31` (5, 1), HL video `$502B` in
  `$5D32/$5D33`, il descrittore del buffer di parola `$5C0B` in
  `$5D34/$5D35`;
- la direzione e il punto non scrivono sotto `$5D36`.

## Perimetro

Le partenze del corpus sono quattro:

| Ora | Frase | Frame cognome / verbo | JS |
|---|---|---|---|
| Mon 10:32 | Inspector Lestrade goes south. | `$5D38` / `$5D3A` | coincide |
| Mon 10:37 | Chief Constable Straker goes west. | `$5D3C` / `$5D3E` | fuori perimetro |
| Tue 12:00 | Major Percival Ffoulkes goes north. | `$5D38` / `$5D3A` | fuori perimetro |
| Tue 14:06 | Mrs Jones goes south. | `$5D38` / `$5D3A` | coincide |

Il JS associa i frame `$5D38`/`$5D3A` solo ai nomi propri di due parole
(`TextEngine.directionalMovement`). Per Lestrade e Mrs Jones i dieci byte
`$5D2C..$5D35` ricavati da glifo e colonna coincidono con l’originale, sia
subito dopo il verbo sia a fine frase. I nomi di tre parole restano fuori:
Straker usa frame più profondi di quattro byte, e il JS non vi associa alcun
frame.

**Controllo.** La partenza di Lestrade avviene durante il comando I. Ripetendo
quel comando dallo stesso prompt con `$A019` forzato a 0..14, i dieci byte
restano identici in tutti i 15 casi. Lo stesso vale per i 15 casi del comando
S di Straker, che resta comunque fuori perimetro.

## Integrazione

`RandomDisplay.savedGlyphFrame` e `glyphResidue` calcolavano già tutti i
dodici campi del frame. Il filtro finale ne pubblicava solo alcuni: per il
cognome `$5D2D`, per il verbo `$5D30/$5D31`. Ora il frame del cognome possiede
`$5D2C/$5D2D` e quello del verbo `$5D2E..$5D35`. Gli altri chiamanti non
cambiano: `$5D2C..$5D35` restano senza proprietario e ogni nuova scena
continua a revocarle.

## Risultato

Il confronto rigoroso copre ora **tutti i 663 checkpoint, fino a giovedì alle
13:00**: 11.267 estrazioni e 24.376 letture, senza finale. La suite passa.

## File

- Sonda: `tools/probe-relocation-scan.py` → `results/relocation-scan/evidence.json.gz`
- Verifica: `tools/verify-relocation-scan.mjs` → `results/relocation-scan/verification.json`
- Estratto: `tools/build-relocation-scan-listing.py` → `results/relocation-scan/relocation-scan.asm`
  (60 istruzioni, 76 byte, riassemblati)
- Corpus: `results/seed-and-saves/brown-thursday-route.txt`, `-manifest.json`,
  `-native.json.gz` (generato con `tools/probe-murder-ending.py --seed 137`)
- Test: `test/relocation-scan.test.mjs`
- Atlante: solo affinamenti a `$C388` e `$C3B8`, nessun intervallo nuovo; i
  conteggi restano 40.035 / 305 / 1.260.
