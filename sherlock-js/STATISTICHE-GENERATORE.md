# Statistiche del generatore casuale originale

Aggiornamento 23 dicembre 2026: aggiunto il riconteggio per casi distinti.

## Scopo

Prima di sostituire il generatore nel motore autonomo (strada C) serve
sapere come si comporta quello vero. La domanda non è «quali numeri escono
con un dato seed», ma: **che cosa vede il gioco**, in ogni punto in cui
chiede un numero, e con quale frequenza. E soprattutto: **ogni decisione
casuale del gioco è stata vista prendere tutti i suoi esiti?**

Il modello messo a confronto è il più semplice possibile: **tutta
l’aritmetica di `$D2AD` resta com’è; solo il byte mescolato, che
l’originale ricava dalla RAM, diventa un byte uniforme**.

## Come è stato misurato

`tools/probe-random-statistics.mjs` fa girare il programma originale sul
ponte JavaScript e, a ogni estrazione, annota chi ha chiamato, l’ampiezza
chiesta, il byte mescolato, il numero di tentativi e il risultato. Per le
due istruzioni dei programmi dei personaggi annota anche quale istruzione
era in esecuzione, letta da `$9FD9`. Tiene solo i conteggi.
`tools/build-random-statistics.mjs` li unisce, li confronta col modello e
con l’elenco delle istruzioni casuali esportato in `data/game.json`; il
risultato è `results/random-statistics/summary.json`.

| | |
|---|---:|
| Copioni di comandi | 19 |
| Serie (copione, grafica, variante) | 31 |
| Seed per ogni serie | tutti i 128 che la macchina vera può dare (0–127) |
| Partite | 3.968 |
| Comandi eseguiti | 453.449 |
| Estrazioni | 7.717.851 |

I copioni sono quelli già in `results/` (via della vittoria, Brown fino a
giovedì, Leatherhead, finali alternativi, oggetti, travestimenti…) più
cinque nuovi in `results/random-statistics/`:

- `greetings.txt`: lo stesso saluto ripetuto;
- `statements.txt`: affermazioni fatte a Watson;
- `watson-hypothesis.txt`: l’unica affermazione che raggiunge `$BA92`;
- `watson-reading-present.txt` e `watson-reading-away.txt`: Watson e il
  giornale, con Holmes che resta o che esce subito. Queste due serie
  contano anche le estrazioni del turno d’avvio (`--opening`), che il
  ponte esegue prima del primo comando.

La via della vittoria è stata ripetuta anche con 1…10 `LOOK` in testa
(`--lead`), per spostare tutte le estrazioni successive.

Per rifare tutto: per ogni serie, `node tools/probe-random-statistics.mjs
--corpus <file> --seeds 0-127 [--graphics off] [--opening] [--lead N]
--out <parte>.json`, poi `node tools/build-random-statistics.mjs <parti>…
--write`. Con otto processi servono circa due ore.

## Chi chiama il generatore

`$D2AD` ha un solo chiamante, `$D2A4`, che ne prende il valore assoluto:
**il segno non arriva mai al gioco**. `$D2A4` è chiamata da quattro punti e
da `$D29D`, la «percentuale» (assoluto di ampiezza 99, più 1), chiamata da
altri sei. In tutto **dieci punti**, trovati cercando i tre indirizzi in
tutta la memoria. **Tutti e dieci sono stati raggiunti.**

| Punto | Che cosa decide | Ampiezze | Estrazioni |
|---|---|---:|---:|
| `$F19A` | percentuale ≤ soglia: regola dei programmi dei personaggi | 99 | 3.004.617 |
| `$E686` | percentuale < 50: richiamo spontaneo dei ricordi | 99 | 2.936.136 |
| `$E695` | percentuale: solo il valore 1 richiama il primo ricordo | 99 | 1.166.319 |
| `$A6DC` | scelta tra due alternative di testo | 1 | 277.605 |
| `$E552` | durata: base + estrazione, nei programmi dei personaggi | 0, 2, 3, 4, 5, 10, 20 | 263.586 |
| `$9D08` | ricarica di un contatore: 30 + estrazione | 15 | 43.562 |
| `$BB1D` | percentuale < 25: affermazioni a Watson | 99 | 10.193 |
| `$BA9D` | percentuale < 70: affermazione non nota a Watson | 99 | 5.376 |
| `$9F03` | un parametro: `$F8` + estrazione | 30 | 5.337 |
| `$BA92` | percentuale < 50: l’unica condizione d’ipotesi senza bit 5 | 99 | 5.120 |

## Risultati sul generatore

### 1. Il byte non è uniforme, ma di poco

Tutti i 256 valori escono. Il più raro esce il 94% delle volte attese, il
più frequente il 107%. Con milioni di campioni la differenza è certa, ma
è piccola.

Da dove vengono i byte letti: ROM 27%, codice e dati alti del programma
37%, parte bassa 16%, mondo salvato 11%, schermo 7%, variabili di sistema
e stack 1%.

### 2. Estrazioni consecutive non sono indipendenti

La differenza tra un byte e il successivo non è uniforme: la più frequente
esce 2,2 volte l’atteso, la più rara 0,66. È l’effetto del cursore che avanza
di 256 in 256 su memoria strutturata. Due byte consecutivi uguali non
escono mai, per costruzione.

### 3. I tentativi ripetuti sono più di sei volte più frequenti

Il generatore riprova quando il nuovo byte è uguale al precedente. Con un
byte uniforme succederebbe nello 0,4% dei casi; nell’originale succede nel
2,6%, fino a 28 tentativi di fila, perché incontra zone di zeri. Il gioco
non lo vede: cambia solo di quanto avanza il cursore.

### 4. Gli esiti che il gioco vede coincidono col modello

Per ogni punto di chiamata e ampiezza, la massima differenza tra la quota
osservata di un esito e quella del modello, in punti percentuali:

| Punto, ampiezza | Estrazioni | Esiti possibili | Esiti visti | Differenza massima |
|---|---:|---:|---:|---:|
| `$F19A`, 99 | 3.004.617 | 100 | 100 | 0,09 |
| `$E686`, 99 | 2.936.136 | 100 | 100 | 0,06 |
| `$E695`, 99 | 1.166.319 | 100 | 100 | 0,11 |
| `$A6DC`, 1 | 277.605 | 2 | 2 | 0,33 |
| `$E552`, 2 | 20.108 | 3 | 3 | 1,4 |
| `$E552`, 3 | 22.202 | 4 | 4 | 3,2 |
| `$E552`, 4 | 24.050 | 5 | 5 | 2,8 |
| `$E552`, 5 | 2.176 | 6 | 6 | 4,3 |
| `$E552`, 10 | 3.720 | 11 | 11 | 3,7 |
| `$E552`, 20 | 393 | 21 | **18** | 9,0 |
| `$9D08`, 15 | 43.562 | 16 | 16 | 0,82 |
| `$BB1D`, 99 | 10.193 | 100 | 100 | 0,38 |
| `$BA9D`, 99 | 5.376 | 100 | 100 | 0,41 |
| `$9F03`, 30 | 5.337 | 31 | 31 | 1,8 |
| `$BA92`, 99 | 5.120 | 100 | 100 | 0,45 |

Nessun esito è uscito che il modello non preveda: non può, perché
l’aritmetica è la stessa.

Le soglie della regola `$F19A` (percentuale ≤ soglia):

| Soglia | Estrazioni | Superata | Modello |
|---:|---:|---:|---:|
| 10 | 1.158.705 | 14,9% | 14,8% |
| 20 | 249.636 | 30,1% | 30,5% |
| 30 | 38.504 | 44,8% | 45,3% |
| 33 | 52.409 | 48,8% | 47,7% |
| 40 | 660.683 | 53,3% | 53,1% |
| 50 | 583.693 | 61,4% | 60,9% |
| 60 | 115.281 | 69,0% | 68,8% |
| 80 | 145.706 | 84,4% | 84,4% |

### 5. La «percentuale» non è una percentuale

Il byte viene dimezzato finché supera 198, poi gli si toglie 99 e si
prende il valore assoluto. I valori bassi escono quindi più spesso: una
regola con soglia 50 passa nel 61% dei casi, non nel 50%; con soglia 10
nel 15%. È un comportamento dell’originale e il modello lo conserva,
perché conserva l’aritmetica. Un generatore «pulito» da 1 a 100 lo
cambierebbe.

## Copertura decisione per decisione

### Scelte di testo: 5 su 5

In tutti i testi del gioco ci sono cinque punti di scelta casuale, ognuno
con due alternative. Tutti e cinque sono stati raggiunti ed entrambe le
alternative sono uscite, vicino a metà e metà (la più frequente, a
`$67F9`: 100.314 contro 99.261).

### Regole a probabilità dei personaggi: 17 su 17

Sono tutte le istruzioni dei programmi che usano la regola a `$F198`.
Ognuna è stata vista sia passare sia fallire.

| Istruzione | Chi la esegue | Soglia | Passata | Fallita |
|---|---|---|---:|---:|
| `$E9A7` | inspector lestrade | 10 | 787 | 3.670 |
| `$E9B5` | inspector lestrade | 10 | 479 | 3.191 |
| `$E9C3` | inspector lestrade | 10 | 435 | 2.756 |
| `$E9CF` | inspector lestrade | 10 | 318 | 2.438 |
| `$ED4F` | gardener | 50 | 10.943 | 6.426 |
| `$ED6A` | gardener | 33 | 25.589 | 26.820 |
| `$ED71` | gardener | 50 | 16.868 | 9.952 |
| `$EDE1` | cook, gardener | 20, 40, 60 (operando indiretto) | 452.569 | 391.693 |
| `$EDF0` | cook, gardener | 20, 30, 80 (operando indiretto) | 192.145 | 165.324 |
| `$EDFC` | cook | 50 | 203.550 | 127.301 |
| `$EE03` | cook | 50 | 123.847 | 79.703 |
| `$F01C` | daphne strachan | 10 | 169.642 | 971.862 |
| `$F02A` | daphne strachan | 10 | 487 | 2.640 |
| `$F034` | daphne strachan | 50 | 1.976 | 1.151 |
| `$F03B` | daphne strachan | 50 | 1.280 | 696 |
| `$F0AA` | major percival ffoulkes | 20 | 1.280 | 2.810 |
| `$F0EE` | major percival ffoulkes | 20 | 1.280 | 2.709 |

Due istruzioni hanno l’operando 252: la soglia non è scritta nel programma
ma arriva da fuori. Si sono viste 20, 40 e 60 per la prima e 20, 30 e 80
per la seconda. Sono tutte: [dossier](SOGLIE-INDIRETTE.md).

### Durate casuali dei personaggi: 11 su 12

Sono tutte le istruzioni che creano un contatore (`$E52F`). Con operando
`FF` l’ampiezza osservata è 0: un solo valore.

| Istruzione | Chi la esegue | Durata | Estrazioni | Valori visti |
|---|---|---|---:|---|
| `$E456` | chief constable straker, inspector lestrade, major percival ffoulkes, mrs jones, watson | 10 + 0…0 | 190.151 | 1 su 1 |
| `$E732` | watson | 13 + 0…4 | 256 | 5 su 5 |
| `$E745` | watson | 15 + 0…10 | 3.144 | 11 su 11 |
| `$E751` | watson | 15 + 0…10 | 576 | 11 su 11 |
| `$EEAA` | basil phipps | 55 + 0…20 | 393 | 18 su 21 — mancano 13, 15, 19 (trovati poi: [dossier](DURATA-BASIL.md)) |
| `$EF34` | basil phipps | 16 + 0…0 | 393 | 1 su 1 |
| `$F004` | german agent | 16 + 0…0 | 393 | 1 su 1 |
| `$F080` | major percival ffoulkes | 20 + 0…5 | 2.176 | 6 su 6 |
| `$F2BA` | cabbie | 4 + 0…4 | 23.794 | 5 su 5 |
| `$F2D3` | cabbie | 5 + 0…3 | 22.202 | 4 su 4 |
| `$F2FF` | cabbie | 5 + 0…2 | 16.827 | 3 su 3 |
| `$F334` | cabbie | 5 + 0…2 | 3.281 | 3 su 3 |

### Affermazioni a Watson: 3 su 3

`$BA9D` e `$BB1D` si raggiungono con qualunque affermazione. `$BA92` si
raggiunge solo quando l’affermazione coincide con una condizione della
tabella delle ipotesi (`$9965`) che ha il bit 5 spento, e nella tabella ce
n’è una sola con un verbo: **«Major Ffoulkes visited the opium den»**.
Con quella frase `$BA92` è stata chiamata 5.120 volte.

### Gli altri punti

`$9D08`, `$9F03`, `$E686` e `$E695` non appartengono a regole: girano a
ogni turno o in un solo contesto. Tutti i loro esiti possibili sono usciti.

## Riconteggio per casi distinti (23 dicembre 2026)

Le tabelle sopra contano le estrazioni. Ma l’originale si ripete: due
estrazioni che partono dallo stesso byte di stato, leggono gli stessi due
indirizzi e mescolano lo stesso byte sono **la stessa estrazione**, e molte
partite la condividono. Contarle tutte fa sembrare i campioni più numerosi
di quanto sono; è l’errore che aveva fatto credere impossibili tre durate
di Basil ([dossier](DURATA-BASIL.md)).

Le 31 serie sono state rifatte uguali (`--cases`), annotando per ogni
estrazione la decisione e il caso: byte di stato prima, i due indirizzi
letti dall’ultimo tentativo, numero di tentativi, byte mescolato.
`tools/build-random-cases.mjs` li unisce in
`results/random-statistics/cases.json`. La rimisura dà le stesse
estrazioni della prima, serie per serie.

| | |
|---|---:|
| Estrazioni | 7.717.851 |
| Casi distinti | 1.372.678 |
| Estrazioni per caso, in media | 5,6 |
| Il caso più ripetuto | 216 volte |

### Che cosa cambia

**Niente nelle conclusioni di copertura, e i confronti col modello
migliorano.** Tutti gli esiti che risultavano visti poggiano su più casi
distinti, e l’unico buco resta quello già noto e poi chiuso (`$EEAA`).

| Punto, ampiezza | Estrazioni | Casi distinti | Esiti visti | Casi dell’esito più raro | Differenza massima dal modello: estrazioni | casi |
|---|---:|---:|---:|---:|---:|---:|
| `$F19A`, 99 | 3.004.617 | 531.270 | 100 su 100 | 3.921 | 0,09 | 0,07 |
| `$E686`, 99 | 2.936.136 | 481.189 | 100 su 100 | 3.647 | 0,06 | 0,03 |
| `$E695`, 99 | 1.166.319 | 190.918 | 100 su 100 | 1.426 | 0,11 | 0,07 |
| `$A6DC`, 1 | 277.605 | 77.923 | 2 su 2 | 38.829 | 0,33 | 0,17 |
| `$E552`, 2 | 20.108 | 4.873 | 3 su 3 | 1.142 | 1,4 | 1,6 |
| `$E552`, 3 | 22.202 | 5.280 | 4 su 4 | 1.271 | 3,2 | 1,0 |
| `$E552`, 4 | 24.050 | 5.647 | 5 su 5 | 688 | 2,8 | 1,1 |
| `$E552`, 5 | 2.176 | 608 | 6 su 6 | 65 | 4,3 | 1,8 |
| `$E552`, 10 | 3.720 | 1.454 | 11 su 11 | 65 | 3,7 | 1,8 |
| `$E552`, 20 | 393 | **78** | 18 su 21 | 0 | 9,0 | 7,9 |
| `$9D08`, 15 | 43.562 | 11.352 | 16 su 16 | 641 | 0,82 | 0,60 |
| `$BB1D`, 99 | 10.193 | 8.814 | 100 su 100 | 54 | 0,38 | 0,35 |
| `$BA9D`, 99 | 5.376 | 4.578 | 100 su 100 | 21 | 0,41 | 0,40 |
| `$9F03`, 30 | 5.337 | 1.046 | 31 su 31 | 25 | 1,8 | 1,5 |
| `$BA92`, 99 | 5.120 | 3.972 | 100 su 100 | 18 | 0,45 | 0,35 |

Le differenze di 3–4 punti sulle durate (`$E552`) erano quindi in buona
parte ripetizioni: contando i casi scendono sotto i 2 punti.

Le soglie di `$F19A`, quota di passaggi:

| Soglia | Casi distinti | Sulle estrazioni | Sui casi | Modello |
|---:|---:|---:|---:|---:|
| 10 | 157.120 | 14,9% | 14,9% | 14,8% |
| 20 | 51.839 | 30,1% | 30,3% | 30,5% |
| 30 | 7.647 | 44,8% | 45,6% | 45,3% |
| 33 | 11.736 | 48,8% | 48,4% | 47,7% |
| 40 | 136.498 | 53,3% | 53,7% | 53,1% |
| 50 | 114.913 | 61,4% | 61,4% | 60,9% |
| 60 | 22.542 | 69,0% | 68,7% | 68,8% |
| 80 | 28.975 | 84,4% | 84,2% | 84,4% |

Le decisioni con meno casi:

| Decisione | Estrazioni | Casi distinti | Casi dell’esito più raro |
|---|---:|---:|---:|
| scelta di testo `$6F84` | 57 | 46 | 20 |
| durata `$EEAA` (Basil) | 393 | 78 | 0 (poi trovati) |
| durata `$E732` (Watson, 13 + 0…4) | 256 | 128 | 8 |
| durata `$E751` (Watson) | 576 | 438 | 21 |
| regola `$F03B` (Daphne) | 1.976 | 408 | 169 |
| regola `$E9CF` (Lestrade) | 2.756 | 510 | 74 |

Tutte le 17 regole a probabilità hanno almeno 74 casi distinti per
ciascun esito; tutte le durate, tolta `$EEAA`, almeno 8 per ciascun valore.

### Quanto si ripetono le serie

- La serie **senza grafica** non aggiunge nessun caso a quella con grafica
  (vittoria e saluti): sono le stesse estrazioni.
- **Brown prolungata** non ha un solo caso che non sia anche in Brown fino a
  giovedì; **Leatherhead** nessuno che non sia nella via della vittoria.
- Le varianti con i `LOOK` in testa sono invece quasi tutte nuove: con un
  `LOOK` 297.734 casi su 371.478 non compaiono in nessun’altra serie.

Spostare i comandi produce casi nuovi; cambiare seed o grafica quasi no.
Chi vuole più varietà deve variare i comandi.

## Che cosa resta scoperto

1. **La durata di Basil a `$EEAA`** (55 + 0…20): in 393 estrazioni sono
   usciti 18 valori su 21; mancano 13, 15 e 19, ognuno atteso circa 12
   volte. Le varianti con i `LOOK` in testa non arrivano a quel punto e
   non hanno aggiunto campioni. Non è dimostrato che l’originale non possa
   darli: qui la memoria letta varia poco da una partita all’altra. La
   differenza è di minuti di attesa, non di tipo di comportamento.
2. **Le soglie indirette** di `$EDE1` e `$EDF0`: chiuse, le sei viste
   sono tutte ([dossier](SOGLIE-INDIRETTE.md)).
3. **La copertura è delle decisioni casuali, non delle situazioni.** Ogni
   regola ha dato tutti i suoi esiti in almeno una situazione; non in
   ogni stato del mondo in cui può trovarsi. Il confronto per situazione è
   nel [dossier dedicato](COPERTURA-PER-SITUAZIONE.md).
4. **Le partite non sono indipendenti.** Stessi comandi con seed diversi
   leggono in gran parte la stessa memoria, e la serie senza grafica dà le
   stesse estrazioni di quella con grafica: 7,7 milioni di estrazioni sono
   1,37 milioni di casi (vedi il riconteggio). Anche i casi distinti non
   sono indipendenti tra loro: i confronti vanno letti come misure di
   grandezza, non come prove formali.

## Conseguenze per la strada C

- Il modello «aritmetica di `$D2AD` + byte uniforme» riproduce le frequenze
  degli esiti entro circa un punto percentuale dove i campioni sono molti.
- Va tenuto il divieto di due byte uguali di fila: fa parte dell’algoritmo.
- La dipendenza tra estrazioni consecutive non viene riprodotta. Può
  contare solo dove due estrazioni di fila decidono insieme un esito
  (`$E686` seguita da `$E695`); misurata, non si vede
  ([dossier](RICORDI-SPONTANEI.md)).
- Nel motore autonomo il punto d’innesto esiste già: `src/random.mjs`
  contiene l’aritmetica e chiede i byte a un fornitore esterno.
- L’elenco delle decisioni casuali è chiuso: 5 scelte di testo, 17 regole
  a probabilità, 12 durate, 3 test di Watson, 4 punti di turno. È la lista
  di controllo per il motore ricostruito.

## Mappa della memoria

Intervallo nuovo: `$9FD9–$9FDA`, l’indirizzo dell’istruzione di programma
in esecuzione (`results/random-statistics/program-pointer.asm`). Nessun
intervallo esistente è cambiato. Byte documentati 40.198 → 40.200,
sconosciuti 1.097 → 1.095, segmenti 1.264 → 1.266, fonti 175 → 176.
