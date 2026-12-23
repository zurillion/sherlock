# La durata di Basil a `$EEAA`

23 dicembre 2026

## La domanda

Alle 22:00 il programma di Basil Phipps esegue l’istruzione `$EEAA`:
aspetta 55 minuti più un numero estratto da 0 a 20. Nella prima misura
dell’originale ([statistiche](STATISTICHE-GENERATORE.md)) erano usciti
18 valori su 21 in 393 estrazioni: mancavano 13, 15 e 19. Il motore
autonomo con il generatore sostitutivo li dà tutti e 21. Se l’originale
non potesse darli, nel gioco ricostruito Basil aspetterebbe 68, 70 o 74
minuti che là non esistono.

## La risposta

**L’originale li dà.** Tutti i 21 valori escono nel programma originale,
compresi 13, 15 e 19. Non c’è differenza tra i due motori su questa
durata.

| Valore | Minuti di attesa | Estrazioni | Estrazioni distinte |
|---:|---:|---:|---:|
| 13 | 68 | 31 | 15 |
| 15 | 70 | 39 | 9 |
| 19 | 74 | 10 | 9 |

## Perché prima mancavano

Le 393 estrazioni non erano 393 casi. Due estrazioni sono la stessa se
partono dallo stesso byte di stato (`$A037`) e leggono gli stessi byte di
memoria: danno per forza lo stesso valore. Contate così, le 393
estrazioni erano 78.

- `brown-prolonged-route` e `brown-thursday-route`: 53 estrazioni
  ciascuna, 7 distinte, le stesse sette nelle due serie.
- `victoria-full-route` con e senza grafica: 96 estrazioni ciascuna, 35
  distinte, le stesse nelle due serie.
- `victoria-full-route` con un `LOOK` in testa: 95 estrazioni, 36
  distinte.

Con 78 casi, a valori che hanno il 3,1% di probabilità ciascuno (otto
byte su 256) capita di non uscire.

## Come l’ho misurato

Serviva che la stessa sera arrivasse con una storia diversa di estrazioni
e uno schermo diverso. Ho preso i primi 239 comandi del percorso di
vittoria, che finiscono con `WAIT UNTIL 10:05PM`, e ho inserito prima
dell’ultimo da 1 a 24 comandi innocui (`LOOK` e `INVENTORY` alternati).
Ogni variante è stata giocata sui 35 semi che nella serie di base danno
estrazioni distinte: 840 partite, 840 estrazioni.

Insieme alle serie di base: 2.120 partite, 1.233 estrazioni, 401
distinte, 21 valori su 21. In tutte le 1.233 il valore coincide con
l’aritmetica di `$D2AD` applicata al byte mescolato.

Due tentativi non hanno prodotto varietà e non sono nei dati: cambiare
l’orario dell’attesa intermedia nella serie di Brown (960 partite, 2
estrazioni distinte) e inserire comandi in quella stessa serie (384
partite, 18 distinte). Nella serie di Brown lo stato del generatore
converge su pochissimi casi.

Strumenti: `tools/probe-basil-duration.mjs` (opzioni `--until`,
`--insert`, `--seed-list`), `tools/build-basil-duration.mjs`. Esito in
`results/basil-duration/summary.json`, che per ogni valore riporta la
prima partita in cui è uscito.

## Test

`test/basil-duration.test.mjs`: controlla il riepilogo e rigioca dal vivo
sul programma originale una partita per ciascuno dei tre valori (semi 53,
42 e 4), verificando comando, byte di stato, byte mescolato e valore.

## Cosa resta aperto

- La distribuzione vera delle durate nell’originale non è misurata:
  le estrazioni restano dipendenti tra loro. È dimostrato che ogni valore
  è possibile, non con quale frequenza.
- Lo stesso difetto di conteggio vale per le altre misure fatte
  sull’originale: «N estrazioni» non sono N casi indipendenti.

## Mappa della memoria

Nessun intervallo nuovo o cambiato.
