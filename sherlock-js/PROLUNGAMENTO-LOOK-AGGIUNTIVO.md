# Prolungamento della variante con LOOK aggiuntivo

18 dicembre 2026. Seguito di [Produttore di $CB29](PRODUTTORE-CB29-FATTI-EB19.md).

## Esito reale nell’originale

Il vecchio corpus terminava alle 20:13 di mercoledì al binario 1 di
Victoria, senza finale. In questa variante, al tick 3581, il test $EB19 di
Lestrade sul possesso dei piani risulta **falso**. Al binario ci sono solo
Watson e il treno: né Lestrade né Basil arrivano, e la vittoria $6AF3
delle altre storie non avviene.

Il prolungamento usa solo comandi naturali, restando al binario:

```
LOOK
WAIT UNTIL 8:30PM
LOOK
WAIT UNTIL 11:00PM
LOOK
WAIT UNTIL 6:00AM
LOOK
WAIT UNTIL 10:30AM
```

Il treno entra ed esce ogni pochi minuti per tutta la notte. Giovedì alle
**10:00** la partita termina con il finale **$6A33**: i piani di Mr Brown
sono stati venduti a una potenza straniera e Holmes e Lestrade sono
screditati. Sono 831 nuovi passi (indici 3312–4142).

Sonda: `tools/probe-extra-look-prolongation.py`. Riparte dal checkpoint
originale 3203, **riregistra i passi 3204–3311 e verifica che coincidano
campo per campo con il corpus esistente**, poi registra il prolungamento.
File: `results/extra-look-prolongation/prolongation-seed1.json.gz`.
Profilo: seed 1, grafica nativa, 24 attori, LOOK iniziale gratuito, input
maiuscolo, MORE immediato, nessun teletrasporto.

## Primo limite superato: $5D24 e $5D2A alle 20:34

Il JS coincideva fino al passo 3332. Al 3333 il giardiniere legge
$5D24=127 e $5D2A=73. Lo scrittore originale (`tools/probe-extra-look-next-writers.py`,
nessuna transizione inspiegata) è il LOOK delle 20:31, che termina con
«Watson is carrying the daily chronicle.».

La decodifica dell’ultimo sostantivo lascia sullo stack l’intera catena:

| Byte | Valore | Scrittore | Significato |
|---|---|---|---|
| 5D22–23 | 5F6A | A990 PUSH DE | record del sostantivo, 5DBF + offset |
| 5D24–25 | A97F | CALL A990 da A97C | ritorno nel ciclo di decodifica |
| 5D26–27 | 5DBF | A95B PUSH BC | base del dizionario |
| 5D28–29 | A8FE | CALL A95B da A8FB | ritorno nel selettore |
| 5D2A–2B | 5C49 | A9C0 PUSH HL | puntatore all’ultima lettera della coda |

La lettera iniziale esce prima, ad $A8EA. Il ciclo $A91C stampa poi la coda
decodificata a partire da $5C42. Sull’ultima lettera HL vale quindi
$5C42 + lunghezza − 2 ($5C49 per «chronicle»).

Il JS conosceva già i primi quattro byte, ma solo nel binario 2 di
Leatherhead (descrizione 7F57), l’unico caso dimostrato fino ad allora.

**Prove controllate** (`tools/probe-carried-noun-decode-controls.py`): dallo
stato originale delle 20:30 Holmes viene spostato in ciascuna delle stanze
1–105, con o senza Watson e il chronicle che porta. Si esegue un LOOK con
tutti gli attori. Setup dichiarato, opcode invariati. Nei **33 casi** in cui
l’output termina con il chronicle, in stanze illustrate e non, i dieci byte
sono identici, così come $A022/23 = $51AB. Gli altri casi hanno altro testo
dopo l’elenco (buio, treno, dialoghi) e un altro ultimo scrittore.

**Correzione**: in `text.mjs` la condizione non dipende più dalla stanza o
dall’immagine; restano LOOK, grafica nativa, Holmes non contenuto, chronicle
ultimo oggetto e nulla dopo. In `random-display.mjs` il frame completo viene
derivato dal record, dalla base del dizionario, dai ritorni e dalla
lunghezza della parola. Il gemello JS (`tools/verify-carried-noun-decode-controls.mjs`)
ripete i 210 casi. I byte posseduti, 314, coincidono tutti. In 11 dei 33 casi
il JS lascia i byte ignoti per le sue guardie su scorrimento e MORE: è
conservativo, non sbagliato. La stanza 11 (Scotland Yard) viene rifiutata
con rollback perché Lestrade inizia un dialogo non tradotto.

## Nuovo limite: $5D26 giovedì alle 01:39

Il JS coincide dal SAVE 3203 fino al passo **3638, giovedì 01:38**, con un
SAVE/LOAD dopo il LOOK delle 20:31. Sono 327 passi oltre la fine del vecchio
corpus. Al passo 3639 il giardiniere legge $5D26=10 e $5D2C=6, con il
contatore delle righe a 15.

Scrittori originali (`tools/probe-extra-look-next-writers-5d26.py`,
`results/extra-look-prolongation/next-writers-5d26.json`, nessuna transizione
inspiegata): tick 3930, 01:29, attore 37 (treno), «A steam train enters.»,
contatore 13.

- $5D26 = F (0A) salvato da C388 sulla «m» di «steam», frame 5D28.
- $5D2C = C (06) salvato da C3B7 sulla «n» di «train», frame 5D36.

Nel JS questi byte vengono cancellati quando `counter+2>=15`, vicino al
MORE. Il prossimo lavoro è il contratto dei glifi dell’annuncio del treno
in arrivo vicino alla soglia del MORE, con prove controllate su contatore,
colonne e finestre come nei dossier GLIFI-*.

## Atlante

Nuovo listato `results/extra-look-prolongation/carried-noun-decode.asm`
(128 istruzioni, 209 byte verificati). Nessun intervallo nuovo: la copertura
resta 40.035 / 305 / 1.260. Approfonditi $A8E0–$A92E, $A95B–$A9B4 e
$A9B7–$A9DE.

## Test

`test/extra-look-prolongation.test.mjs`: integrità del prolungamento e
finale $6A33, i 210 casi controllati sul motore e il confronto rigoroso dal
SAVE 3203 fino al nuovo limite, compreso il rifiuto atteso su $5D26.

## Seguito

Il limite $5D26 è risolto: [Annunci notturni dei treni](ANNUNCI-TRENI-NOTTURNI.md).
Il JS coincide ora fino al finale $6A33.
