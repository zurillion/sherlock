# I bivi nel percorso di vittoria

Dossier del 23 dicembre 2026. Riguarda la serie
`results/victory-route/victoria-full-route.txt` (350 comandi), giocata sul
programma originale e sul motore autonomo con il generatore sostitutivo.
`through-leatherhead-train.txt` ne è l’inizio (i primi 183 comandi sono
identici), quindi vale lo stesso primo bivio.

## Risultato

La serie ha quattro esiti. Li decidono **tre fatti casuali**, gli stessi
nei due motori, in tutte le 128 partite di ciascuno e senza eccezioni.

| Esito | Cosa lo decide | Originale | Motore ricostruito |
|---|---|---:|---:|
| Fine al comando 131–135, testo `$6A26` | il maggiore parte tardi | 32 | 46 |
| Nessun finale, la pistola non si trova | Lestrade si allontana dal torrente | 19 | 6 |
| Nessun finale, pistola trovata | il cab riparte da Parliament Street | 1 | 2 |
| Vittoria al comando 350, testo `$6AF3` | nessuno dei tre | 76 | 74 |

Nessun comando è stato rifiutato dal motore ricostruito e nessuna partita
si è interrotta.

## Primo bivio: la partenza del maggiore

È la stessa regola `$F0AA` del [bivio di Brown](BIVIO-BROWN.md): dalle 23
il maggiore Ffoulkes estrae contro la soglia 20 una volta per turno,
finché passa, e ogni fallimento lo fa arrivare alla fumeria un minuto più
tardi. Qui Holmes resta nella fumeria fino alle 23:55, quindi c’è più
margine.

| Estrazioni a `$F0AA` | Esito |
|---:|---|
| 1, 2 o 3 | il maggiore confessa davanti a Holmes, la partita prosegue |
| 4 o più | Holmes esce prima; verso l’una Lestrade chiude il caso (`$6A26`) |

Con un byte uniforme la soglia 20 passa nel 30,5% dei casi: quattro o più
estrazioni capitano nel 33,6% delle partite, cioè 43 ± 5 su 128.
L’originale ne ha 32, il motore ricostruito 46.

## Secondo bivio: Lestrade al torrente

Al comando 169 Holmes esamina il torrente (`CLOSELY EXAMINE STREAM`,
martedì alle 9:23). La pistola salta fuori solo se Lestrade è lì: è lui
che scivola e la trova. Il programma di Lestrade, da `$E99A`, finché non
sono le 10 e la roccia con la pistola non è stata trovata ripete ogni
turno quattro prove di fila, ciascuna con soglia 10:

| Istruzione | Se passa |
|---|---|
| `$E9A7` | esamina il ponte |
| `$E9B5` | esamina il torrente |
| `$E9C3` | va a nord-est, cioè se ne va |
| `$E9CF` | prova ad andare a ovest |

Il giro si ferma alla prima prova che passa. Lestrade arriva al torrente
poco prima delle 9:18: conta il **primo giro**.

- Se nel primo giro passa `$E9C3`, Lestrade non c’è al momento dell’esame:
  niente pistola, e più avanti Holmes non lo trova sul treno
  («I SEE NO LESTRADE THAT YOU CAN TALK TO», comando 181).
- In tutti gli altri casi la pistola viene trovata al comando 169.

Con un byte uniforme la soglia 10 passa nel 14,8% dei casi, quindi `$E9C3`
passa nel primo giro nel 10,8% delle partite che ci arrivano.

| | Partite che ci arrivano | Lestrade se ne va | Attese |
|---|---:|---:|---:|
| Originale | 96 | 19 | 10 ± 3 |
| Motore ricostruito | 82 | 6 | 9 ± 3 |

L’originale è a quasi tre scarti, ma le sue partite non sono indipendenti
(semi diversi danno la stessa sequenza), quindi il campione vero è più
piccolo.

## Terzo bivio: il cab di Parliament Street

Al comando 229 (martedì alle 13:56) Holmes torna in Parliament Street per
prendere il cab che vi aspetta. Il cab aspetta un cliente per una durata
estratta (`$F2BA`, 4 più un valore da 0 a 4) e poi riparte. In una
partita dell’originale (seme 62) e in due del motore ricostruito (semi 5 e
117) riparte proprio in quel turno: i comandi successivi falliscono e la
serie non arriva alla vittoria.

**Aggiornamento 24 dicembre 2026: la regola è trovata.** Il cab riparte
al comando 229 quando succedono insieme due cose:

1. una nuova attesa del cliente (`$F2BA`) comincia **alle 13:51**,
   nell’ultimo turno del comando 226;
2. l’estrazione di quell’attesa vale **0**, cioè l’attesa è la più corta
   possibile: quattro turni.

Perché proprio lì. Finché Mrs Jones è nel cab, il vetturino che comincia
un’attesa trova subito qualcuno a bordo (`$F2C2`) e passa alla fase
«dove andiamo?» (`$F2D3`), che non lo fa mai ripartire. Mrs Jones viene
portata via al comando 227. Un’attesa cominciata nell’ultimo turno del 226
è la prima che trova il cab vuoto: viene scalata ai comandi 227, 228 e due
volte al 229 (che dura due minuti). Quattro scatti: basta solo l’attesa di
quattro. Un’attesa cominciata più tardi non fa in tempo a scadere; una
cominciata prima trova ancora Mrs Jones.

| | Originale | Motore ricostruito |
|---|---:|---:|
| Partite arrivate al comando 229 | 96 | 82 |
| Attesa cominciata alle 13:51 | 7 | 9 |
| … con estrazione 0: il cab riparte | 1 | 2 |
| … con estrazione 1–4: il cab resta | 6 | 7 |
| Attesa cominciata in un altro minuto: il cab resta | 89 | 73 |
| Eccezioni alla regola | 0 | 0 |

Il minuto in cui comincia l’attesa dipende dalla somma delle attese
precedenti del vetturino (tre estrazioni dal comando 216), quindi le
estrazioni in gioco sono più d’una; ma l’esito si legge tutto dall’ultima.

## Cosa dice e cosa non dice

- **Dice** che i due motori reagiscono nello stesso modo alle stesse
  decisioni: stesse regole, stesse soglie, stessi effetti sulla partita,
  compresi i casi rari.
- **Non dice** che le frequenze coincidano oltre il caso: con 128 partite
  gli scarti sono larghi, e quelle dell’originale non sono indipendenti.
- **Non è una proprietà del gioco** ma di questa serie di comandi: un’altra
  serie, con altri orari, sposta le soglie (per Brown bastava una
  estrazione in più per perdere).

## Cosa resta aperto

- **Minuto del finale anticipato.** L’originale chiude al comando 131 (31
  partite) o 134 (una); il motore ricostruito al 131 (39), 132, 133 o 135
  (sette in tutto). Dipende da altre estrazioni, non cercate.
- **La serie non è robusta.** Un giocatore vero aspetterebbe Lestrade o un
  altro cab: i tre bivi misurano la serie registrata, non la difficoltà
  del gioco.

## Come rifarlo

```bash
node tools/probe-victory-forks.mjs --engine original --seeds 0-127 --out parti/originale.json
```

```bash
node tools/probe-victory-forks.mjs --engine rebuilt --seeds 0-127 --out parti/ricostruito.json
```

```bash
node tools/build-victory-forks.mjs parti
```

- Il riepilogo è `results/victory-forks/summary.json`, una riga per partita.
- `test/victory-forks.test.mjs` controlla le tre regole su tutte le 256
  righe e rigioca dal vivo una partita per esito sull’originale e una
  vittoria sul motore ricostruito (circa un minuto e mezzo).

L’atlante della memoria non cambia: non ho aggiunto intervalli. Le
istruzioni citate sono lette dai programmi dei personaggi in
`data/game.json`.
