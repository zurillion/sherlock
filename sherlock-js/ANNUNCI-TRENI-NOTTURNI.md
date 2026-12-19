# Annunci notturni dei treni a Victoria

19 dicembre 2026. Seguito di [Prolungamento della variante con LOOK
aggiuntivo](PROLUNGAMENTO-LOOK-AGGIUNTIVO.md).

## Risultato

Dal SAVE autonomo 3203 il JS coincide con l’originale su **tutti i 4.143
passi** della variante con LOOK aggiuntivo prolungata, fino al finale
**$6A33** di giovedì alle 10:00. Sono 2.161 estrazioni casuali confrontate
campo per campo, con immagine, contatore e finestra prima di ogni
estrazione, e due Salva/Carica (dopo il LOOK delle 20:31 e dopo quello delle
06:00). Non resta alcun rifiuto `not_translated`.

## Il limite delle 01:39

Al passo 3639 il giardiniere legge $5D26=10 e $5D2C=6 con il contatore
delle righe a 15. Entrambi i byte vengono dall’annuncio «A steam train
enters.» delle 01:29. Il JS li cancellava, sia all’arrivo sia alla partenza
successiva del treno.

## Chi scrive cosa

Sonda naturale: `tools/probe-train-announcement-frames.py`. Riparte dal
checkpoint originale 3203 e registra, per ogni tick dalle 20:12 alla fine, le
scritture sullo stack in $5D10–$5D3F e il glifo attivo. Nessuna transizione
risulta inspiegata. File: `results/train-announcement/night-frames.json.gz`.

Nella notte i treni entrano 83 volte e partono 82 volte, con il contatore
che passa per tutti i valori da 0 a 15. Ogni arrivo lascia **gli stessi 36
byte** in $5D1C–$5D3F, ogni partenza gli stessi 18 byte in $5D2E–$5D3F.
Nessuna partenza scrive sotto $5D2E. Fuori dagli annunci, in quella fascia
scrivono soltanto i LOOK digitati e il testo del finale.

La catena dell’arrivo, registrata a ogni ingresso in $C388:

| Parola | Chiamante | Frame C388 | Byte che sopravvivono |
|---|---|---|---|
| «A», «steam» | A887 via A824 | 5D28 | 5D1C–5D27, dalla «m» di «steam» |
| spazio dopo «steam» | A887, DE=58EB | 5D34 | 5D28–5D29 |
| «train» | A5ED | 5D36 | 5D2A–5D2F, dalla «n» |
| «enters.» | A643 | 5D3C | 5D30–5D33, dal punto |
| pulizia della riga | C316 → C374 | 5D40 | 5D34–5D3F, ultima colonna |

La notifica è $CAAF → $CAD0 → $CBC2 (SP=5D66) → $CBEA → $CC07, che stampa il
testo compresso $68ED. È lo stesso percorso «rule arrival» che il JS già
usava per il prefisso di «Inspector Lestrade enters.». Qui l’entità che si
muove è il treno stesso.

Partenza, testo $7611 su riga larga fresca: «the» a 5D3A (5D2E–5D33),
«station.» a 5D40 (5D34–5D37, salvati da $C39D/$C39C perché il punto non è a
cavallo di due byte), pulizia della riga a 5D44 (5D38–5D3F).

Ogni campo segue l’ABI di $C388 già dimostrata nei dossier GLIFI-*, a
partire da frame−12:
- AF e BC dell’ultima scansione ($C3B8/$C3B7);
- HL, l’indirizzo video ($C398);
- DE, il descrittore ($C38A): $5C0B, oppure $5A20 nella pulizia della riga;
- BC del chiamante, cioè shift della colonna e lunghezza residua 1 ($C389);
- AF del chiamante, cioè i flag di CP 0D e il codice del carattere ($C388).

$5D26 è il flag F della «m» (0A); $5D2C è lo shift della «n» (6).

## Prova controllata

`tools/probe-train-announcement-controls.py`:
1. Riporta l’originale al primo arrivo notturno (tick 3620).
2. All’ingresso in $CBC2 salva memoria e registri.
3. Riesegue l’annuncio una volta per ogni contatore A019 da 0 a 15; il 15 attraversa il MORE.
4. A ogni ripetizione ripristina la macchina salvata e si ferma al ritorno in $CAD0.
5. Il setup è dichiarato e gli opcode restano invariati. Il simulatore preleva l’opcode di m[pc] dopo l’osservatore, quindi il ritorno a $CBC2 prende in prestito il suo primo opcode per un solo prelievo.

Risultato (`results/train-announcement/announcement-controls.json.gz`): nei
16 casi la sequenza dei frame di $C388 è identica (5D28, 5D34, 5D36, 5D42,
5D3C, e 36 chiamate di pulizia a 5D40), e così i 36 byte. La conferma è
indipendente dal contatore e quindi dalla vicinanza al MORE.

Ulteriore conferma esterna: nei 210 LOOK controllati del dossier precedente
un treno entra durante il minuto del LOOK in due stanze, il binario 2 di
Kings Cross (treno 39) e il binario 1 di Paddington (treno 38), con e senza
la riga di Watson. Lì l’originale scrive $5D2A con $C3B8 e il JS proietta gli
stessi byte.

## Correzione nel JS

- `random-display.mjs`:
  - `savedGlyphFrame` deriva i dodici byte di un frame di $C388 dal carattere e dalla sua colonna;
  - `ruleArrivalVehicle` e `trainDeparture` lo applicano alle parole dell’annuncio;
  - `upperCallerFlags` estrae il calcolo dei flag di CP 0D già usato da `glyphResidue`.
- `npc-runtime.mjs`: un treno che si muove da solo e arriva attraverso $CBEA riceve `rule_arrival_vehicle`. Per il testo 7611 su riga larga fresca, con il contatore sotto 15, $5D1C–$5D2D restano conservati e $5D2E–$5D3F vengono proiettati.
- `game.mjs`: l’annuncio d’arrivo viene proiettato solo su riga larga fresca con immagine, in qualunque posizione del contatore.
- `endings.mjs`: il testo del finale e lo scorrimento delle diciotto righe passano per frame non proiettati (a Victoria $C33A), quindi il finale revoca lo scratch.

Altri veicoli e finestre strette non sono stati tracciati e restano esclusi.

## Verifica

`tools/verify-train-announcement.mjs --replay`
(`results/train-announcement/verification.json`):
- i 16 casi controllati hanno 0 differenze;
- gli 83 arrivi e le 82 partenze naturali hanno 0 differenze;
- nella riproduzione dal SAVE 3203 al finale, dopo l’ultimo passo di ciascuno degli 828 tick confrontabili, i 29.310 valori di cella posseduti in $5D1C–$5D3F coincidono tutti.

`tools/verify-extra-look-prolongation.mjs`: `all_equal`, 4.143 passi, 2.161
estrazioni, finale $6A33.

## Atlante

Nuovo listato `results/train-announcement/train-announcement.asm` (78
istruzioni, 122 byte verificati per riassemblaggio). Nessun intervallo
nuovo: la copertura resta 40.035 documentati, 305 parziali, 1.260
sconosciuti. Approfonditi $CBEA–$CC06 e $CC07–$CC0A (notifica d’arrivo) e i
salvataggi di $C388, $C3B7 e $C3B8.

## Test

`test/extra-look-prolongation.test.mjs`:
- le letture delle 01:39;
- i casi controllati e naturali dei treni;
- i due arrivi dentro i LOOK controllati;
- il confronto rigoroso dal SAVE 3203 al finale $6A33, con due Salva/Carica e lo scratch revocato a fine partita.
