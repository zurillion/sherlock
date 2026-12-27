# Porte condivise e notifiche da altre stanze

26 ottobre 2026. Correzione del caso segnalato restando nella stanza di Holmes
con `WAIT UNTIL 11` e poi `WAIT UNTIL 11PM`, seed 1.

## Chi agiva

| Ora | Attore | Locazione reale | Azione |
|---|---|---|---|
| 11:58am | Straker | 068 dining room | apre |
| 12:01pm | Straker | 065 large kitchen | chiude |
| 12:06pm | Straker | 065 large kitchen | apre |
| 12:09pm | Straker | 068 dining room | chiude |
| 12:59pm | Lestrade | 099 dining room | apre |
| 01:02pm | Lestrade | 098 kitchen | chiude |
| 01:03pm | Lestrade | 098 kitchen | apre |
| 01:06pm | Lestrade | 099 dining room | chiude |

Holmes resta nella locazione 008 in tutta la prova. Nessuno di questi attori
sta arrivando nella sua stanza.

## Causa e condizione originale

L’entità 50, `plain door`, è un record unico a `$90CC`, con dieci locazioni:
65, 68, 98, 99, 34, 36, 8, 9, 57, 59. Porte di edifici diversi riusano
quindi l’identificatore. L’appartenenza di 008 alla lista non basta a
concludere che ogni azione sull’entità sia visibile da Holmes.

Il ramo CAAF controlla prima se l’attore è visibile. Per un oggetto presente
in più locazioni verifica la presenza della stanza del giocatore e passa
a CAF0, sostituendo temporaneamente l’attore con FF, «Someone». Ma non
è ancora una stampa: **CB01 chiama D471 e CB06 chiama CA76 soltanto se
la ricerca non restituisce FF**. D471 cerca, nelle uscite della stanza
dell’attore, una destinazione uguale alla stanza di Holmes.

La versione JS aveva ricostruito la presenza dell’entità e il soggetto
anonimo, omettendo quest’ultima ricerca. Questo faceva comparire in Baker
Street le aperture e chiusure di porte lontane. Ora `showAction` richiede
anche l’uscita dalla stanza dell’attore verso quella del giocatore.

Le notifiche anonime realmente locali restano: il precedente test con
Straker che chiude la porta della sala da pranzo mentre Holmes si trova
nella stanza adiacente continua a coincidere con l’originale. Non vengono
separate artificialmente le entità-porta né modificati gli eventi degli NPC.

## Prova differenziale

`tools/probe-shared-door.py` esegue i due comandi nell’originale offline,
con tutti i 24 slot attori, e registra gli otto passaggi in CAF0. Prima
si era visto che questo ramo veniva raggiunto negli stessi minuti anche
nell’originale; osservare il ramo non prova che il messaggio sia stampato.
Il confronto delle bitmap e la verifica di CB01 hanno stabilito che
l’originale rimane silenzioso per questi otto eventi.

`test/shared-door.test.mjs` confronta a ogni confine di minuto successivo
a uno degli otto eventi lo stato completo ricostruito, incluse le bitmap
superiore e inferiore, attori, entità, fatti, arena e stato casuale.
Controlla gli autori effettivi e l’assenza di messaggi «Someone». Prima
della correzione falliva alla bitmap superiore delle 11:59; dopo passa.
Questa prova dichiara il seed e il protocollo della fixture, non certifica
l’intero gioco o tutte le possibili condizioni di visibilità.

```sh
python3 tools/probe-shared-door.py --output test/fixtures/shared-door-reference.json
node --test test/shared-door.test.mjs test/fact-boundary.test.mjs
```

Il listing originale di CAAF/CAF0 e D471 è già in
`../sherlock-analisi/ai/results/random-input-code.asm`.

## Lo stato resta comune: la porta di Baker Street

Il silenzio riguarda solo il messaggio. Aperta o chiusa è un bit del record, e
il record è uno: la `front door` (entità 19) è insieme l’ingresso di Baker Street
(5/6), di casa Jones (93/96) e della casa di Cobden Lane (51/56). Chi aspetta in
Baker Street la trova quindi aperta o chiusa da altri, e la versione illustrata
lo fa vedere.

Verifica del 25 dicembre 2026: Holmes e Watson escono, la porta resta aperta,
`WAIT UNTIL 11PM`, seed 1. Watson non si muove mai dalla 005.

| La porta | Ora | Chi, a casa Jones |
|---|---|---|
| si chiude | 12:35pm | Straker |
| si apre, si chiude | 1:23pm, 1:26pm | Lestrade |
| si apre, si chiude | 1:33pm, 1:36pm | Lestrade |
| si apre, si chiude | 1:59pm, 2:02pm | Lestrade |
| si apre, si chiude | 2:17pm, 2:20pm | maggiore ffoulkes |

Nel programma originale, letto a ogni minuto con il ponte Z80, lo stesso bit
cambia agli stessi minuti; solo l’ultima coppia dipende dal caso (2:13 e 2:16).
E non è solo apparenza: alle 12:40 `NORTH` risponde `YOU CANNOT GO NORTH.` in
entrambi i motori. È un comportamento dell’originale, conservato.

## Tutte le porte condivise

Dai dati del gioco: per ognuna, i luoghi che unisce. Chi ne apre o chiude una la
apre o la chiude in tutti.

| Entità | Nome | Luoghi |
|---|---|---|
| 19 | front door | 5/6 Baker Street, 51/56 Basil a Leatherhead, 93/96 Jones |
| 20 | stairway | 6/7 Baker Street, 41/43 Sidmouth Street, 56/61 Basil a Leatherhead, 96/100 Jones |
| 45 | large oak door | 33/35 Basil a Londra, 63/64 Brown |
| 48 | heavy oak door | 40/41 e 43/44 Sidmouth Street, 64/67 Brown |
| 49 | diningroom door | 34/37 Basil a Londra, 67/68 Brown, 96/99 Jones |
| 50 | plain door | 8/9 Baker Street, 34/36 Basil a Londra, 47/48 Tricia, 57/59 Basil a Leatherhead, 65/68 Brown, 98/99 Jones |
| 51 | ornate door | 47/49 Tricia, 70/73 Brown |
| 55 | thick heavy door | 34/38 Basil a Londra, 41/42 Sidmouth Street, 46/47 Tricia, 70/71 Brown |
| 69 | sittingroom door | 56/57 Basil a Leatherhead, 96/97 Jones |
| 74 | back door | 36/39 Basil a Londra, 59/60 Basil a Leatherhead |

## La cucina di Tricia non si apre da lì

La `plain door` unisce anche 47 e 48, ma l’elenco dei luoghi in cui l’entità 50 è
presente non li comprende: nel record ci sono 65, 68, 98, 99, 34, 36, 8, 9, 57 e 59. L’uscita
la usa e la descrizione la nomina, ma per il gioco in quelle due stanze la porta non c’è. Nel
salotto di Tricia `OPEN PLAIN DOOR` risponde quindi `I SEE NO PLAIN DOOR THAT YOU CAN OPEN`, e
`OPEN ALL` apre le altre due porte e la cassaforte, ma non quella. `SOUTH` funziona solo se la
stessa porta è già aperta per un altro motivo: per esempio perché Holmes ha aperto lo sgabuzzino
di Baker Street prima di uscire. Dalla cucina è lo stesso: se la porta è chiusa non si esce.
L’immagine mostra la porta aperta o chiusa come dice il gioco.

È l’unica porta del gioco che manca dalle stanze in cui serve. Originale e ricostruzione danno
le stesse risposte. Controprova sul programma originale in memoria: scrivendo 47 e 48 al posto di
57 e 59 nel record della porta, `OPEN PLAIN DOOR` la apre. Vedi `test/unnamed-doors.test.mjs`.

## Due porte che non si possono nominare

In casa Brown la `side door` (56, fra lo studio e la camera padronale) e la `bedroom door`
(53, fra il corridoio e la camera degli ospiti) non rispondono al loro nome. Trovata da chi
gioca il 27 dicembre 2026.

| Dove | Comando | Risposta, originale e ricostruzione |
|---|---|---|
| studio, 72 | `OPEN SIDE DOOR` | `I SEE NO SIDE THAT YOU CAN OPEN` |
| studio, 72 | `OPEN DOOR` | `WHICH DOOR ?` |
| studio, 72 | `OPEN ALL`, `CLOSE ALL` | apre o chiude le due porte e il cassetto |
| corridoio, 70 | `OPEN BEDROOM DOOR` | `I SEE NO BEDROOM THAT YOU CAN OPEN` |
| camera degli ospiti, 75 | `OPEN DOOR` | la apre: è l’unica porta |

La causa è nel dizionario. Ogni parola vi compare una volta, con una sola classe: `$60` per i
qualificatori (`WOODEN`, `ORNATE`, `FRONT`), `$50` per i nomi. `SIDE` (`$657D`) e `BEDROOM`
(`$5E8D`) sono nomi, come servono in `EAST SIDE` e `BASILS BEDROOM`, ma queste due porte li
usano come qualificatori: sono le sole entità del gioco a farlo. Quando il parser incontra un
nome chiude il gruppo (`$AC7C`), quindi `DOOR` resta fuori e il gioco cerca una cosa che si
chiami «side». La risposta infatti non dice `SIDE DOOR`. Scrivere il nome della porta non passa
dalla classe, e `ALL` non passa dai nomi: per questo la descrizione è giusta e `OPEN ALL` funziona.

Controprova sul programma originale in memoria: cambiando in `$6F` il byte `$5F` di ognuna delle
due parole, `OPEN SIDE DOOR` e `OPEN BEDROOM DOOR` aprono le porte. La ricostruzione conserva il
difetto; lo controlla `test/unnamed-doors.test.mjs`.

## Basil nella cassaforte

Non è una porta condivisa, ma è una stranezza da ricordare, trovata da chi gioca
quarant’anni fa. Di notte Basil Phipps diventa un oggetto, `sleeping basil phipps`, e
Holmes può raccoglierlo. Vuotata la cassaforte di Tricia, `PUT SLEEPING BASIL PHIPPS ON
WALL SAFE` lo mette dentro e `CLOSE WALL SAFE` lo chiude: da lì `BASIL` non si vede più.
Verificato nella ricostruzione il 27 dicembre 2026 e conservato.

Queste stranezze restano come sono. Un’opzione «porte separate», spenta all’inizio, correggerà
le porte condivise, le due porte senza nome e quella della cucina di Tricia: è annotata in
[Cose da fare](COSE-DA-FARE.md). Basil nella cassaforte non ne fa parte.
