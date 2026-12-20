# Stack basso a Portman Street (seed 137, senza grafica)

Aggiornamento 19 dicembre 2026.

## Il percorso prolungato

La partita degli indizi dei Brown con seed 137 si fermava martedì
alle 11:36, dopo EXAMINE ROCK. Il profilo è lo stesso del corpus
precedente: LOOK iniziale gratuito, 24 attori, grafica nativa spenta
dopo l’avvio ($A011=0), tasti maiuscoli e MORE immediato.

[Il nuovo percorso](results/seed-and-saves/brown-prolonged-route.txt)
aggiunge 14 comandi:

- W, NE, N, NE, N, E, N, N;
- sei attese fino a mercoledì alle 22:00.

I movimenti non portano alla stazione. Quattro direzioni sono rifiuti
legittimi del gioco (YOU CANNOT GO …). Le altre portano Holmes dalla
Lounge di Tricia a Portman Street, dove aspetta. Sono comunque input
regolari, quindi la storia resta valida.

Il [corpus dello Spectrum](results/seed-and-saves/brown-prolonged-native.json.gz)
ha 567 checkpoint. Non c’è un finale fino a mercoledì alle 22:00.

## Il limite delle 16:50

Martedì alle 16:50 (tick 1964) l’attore 9 estrae con width 99 e
legge $5D14=7 e $5D1A=2. Il motore JS conosceva $5D14, ma non $5D1A.

La sonda dell’originale ricostruisce l’ultimo scrittore di ciascuna
cella. Entrambi i byte vengono dal comando N delle 11:37, che stampa:

> You are in Tricias Lounge. You can see some bloodstained clothes,
> a wall safe and Mrs Jones.

Il qualificatore «Mrs» passa dal chiamante del canale superiore $C2BA.

- Tre PUSH portano SP da $5D2C a $5D26.
- CALL $C388 a $C2EE fa entrare ogni glifo con SP=$5D24.
- Per la «s» finale (colonna 16, x=114, shift 2), $C3B7 salva BC=$0102
  in $5D1A/$5D1B.
- $C38B/$C398 salvano HL=$502E in $5D1C/$5D1D.

Poi lo spazio scrive a $5D30 e «Jones.» a $5D50: nessuno dei due
scende sotto $5D24. Da quel momento fino alle 16:50 nessun’altra
istruzione scrive $5D1A.

## Produttore, durata e invalidazione

### Produttore

Il motore JS assegnava già a «Mrs» il ruolo `root-object-prefix`
con frame $5D24 e la colonna giusta. Però `glyphResidue` revocava
$5D1A–$5D1D per ogni ruolo che non dichiarava i flag noti.

Questi quattro byte non dipendono dal chiamante:

- BC dell’ultima scansione vale (shift, 1);
- HL è l’indirizzo video del glifo.

Entrambi seguono solo la colonna.

La nuova regola `rootObjectScan` in `random-display.mjs` li ammette
alle condizioni seguenti:

- ruolo `root-object-prefix`;
- frame $5D24;
- glifo non spazio;
- descrittore $5C0B;
- nessuna finestra grafica.

### Durata

Tra le 11:37 e le 16:50 il motore JS revocava la cella in tre tipi
di messaggio. Ognuno ha ora un contratto dimostrato.

1. **Movimento con descrizione breve di una sola frase.** «You go
   north.» seguito da «You are in Tricias Entrance Hall.» o «You are in
   Portman Street.» non scrive mai sotto $5D2A. La scrittura più bassa
   è il PUSH DE di $A990, con SP=$5D2C, durante la decodifica del nome.

   In `game.mjs` la regola `briefRoom` deve rispettare tutte queste
   condizioni:

   - movimento direzionale del giocatore, senza argomenti;
   - ritorno in una stanza già vista;
   - nessuna finestra grafica;
   - stanza senza testo descrittivo;
   - la scena si riduce alla frase «You are in/at/on ROOM.» con la
     sola traccia `raw-text-buffer`.

   Se le condizioni valgono, il movimento conserva $5D1A–$5D29 e la
   scena invalida solo da $5D2A (`brief_room_floor`).

   Uscite visibili, passaggi («To the …»), liste e prime visite
   scendono più in basso, fino a $5D1C, $5D12 e $5D0A. Quei casi
   continuano a revocare le celle.
2. **«Mrs Jones enters.»** (14:04). Il frame $5D2C di CBC2 per
   un nome proprio con qualificatore resta a $5D20 o sopra, come nel
   contratto già dimostrato con finestra grafica.
3. **«Mrs Jones closes tricias front door.»** (14:06). La porta
   propria di tre parole di CA76 resta anch’essa a $5D20 o sopra. Vale
   lo stesso per «Tricia Fender opens tricias front door.» alle 08:02.

Per questi ultimi due casi, in `npc-runtime.mjs`, il contratto del
solo byte basso vale ora anche su riga fresca a piena larghezza senza
finestra grafica (`freshText`). I contratti delle celle superiori non
sono stati estesi. La prova controllata già esistente,
[arrival-low-abi.json](results/list-stack-1c/arrival-low-abi.json),
conferma la regola: a colonna 0 tutte le 42 entrate conservano
$5D1A–$5D1D, anche con nomi qualificati come «Mrs Jones» o «Basil
Phipps». I controesempi cominciano dalla colonna 21, quando il nome va
a capo. Il test di `list-stack-1c` che escludeva Basil Phipps su riga
fresca senza finestra grafica ora si attende $5D1A–$5D1D conservati
e $5D1E revocato.

### Invalidazione

Ogni altro messaggio non proiettato continua a revocare da $5D1A, come
prima.

## Prove

La sonda [probe-portman-low-stack.py](tools/probe-portman-low-stack.py)
gira solo offline. Produce
[evidence.json.gz](results/portman-low-stack/evidence.json.gz).

- **Percorso naturale completo.** Copre 3.533 tra comandi e
  prosecuzioni. Di ogni glifo registra SP di ingresso, HL, BC e la
  scrittura più bassa avvenuta dal glifo precedente.
  - Tutti i 319 glifi non spazio entrati con SP=$5D24 lasciano in
    $5D1A–$5D1D shift, 1 e l’indirizzo video.
  - Le 11 frasi brevi seguite da «Watson enters.» hanno la scrittura
    più bassa a $5D2A.
- **Controlli.** Per i tre N delle 11:37, 11:39 e 11:41 lo stato del
  prompt viene ricaricato e il comando rieseguito con $A019=0..14.
  - In tutti i 45 casi $5D1A–$5D1D vale 2, 1, 46, 80.
  - Entrance Hall e Portman Street non scrivono sotto $5D2A e lasciano
    invariati $5D1A–$5D29.

Il [listato annotato](results/portman-low-stack/portman-low-stack.asm)
copre $C2BA–$C2F7 e $A969–$A990: 53 istruzioni, 102 byte riassemblati
([verifica](results/portman-low-stack/listing-verification.json)).

Il gemello JS è [verify-portman-low-stack.mjs](tools/verify-portman-low-stack.mjs).
Il [rapporto](results/portman-low-stack/verification.json) e il
[test](test/portman-low-stack.test.mjs) confermano:

- **528 checkpoint su 567** coincidevano con questo lavoro, fino a
  mercoledì alle 16:00 (8.177 estrazioni e 17.700 letture); dopo la
  regola delle partenze ne coincidevano 550, fino alle 19:20; dopo
  quella dell'IY entrante ([OPEN/CLOSE](IY-ENTRANTE-OPEN-CLOSE.md)) il
  rapporto rigenerato li conta **tutti e 567**, fino alle 22:00
  (9.039 estrazioni e 19.568 letture);
- con le altre prove già presenti: arena dei record, bitmap, pacchetti
  della pagina, e ripresa dopo Salva/Carica a ogni comando.

## Limite successivo: $A022 alle 16:10 di mercoledì

Al checkpoint 528 (tick 3371) l’attore 3 (Watson) legge $A022=26, il
byte basso del riferimento all’ultima parola del dizionario. Il motore
JS non lo conosce, quindi il comando viene annullato con
`not_translated`. Il motore JS non conosce il messaggio che lo ha
pubblicato. Il prossimo passo è cercarne il produttore con lo stesso
metodo.

**Superato.** Il produttore è «Mrs Jones goes south.» alle 14:07 di
martedì: la parola SOUTH del modello, `$081A`. Con questa regola il
confronto arriva a 550 checkpoint, fino a mercoledì alle 19:20, e il
rapporto qui sopra è stato rigenerato. Vedi
[Riferimento delle partenze](RIFERIMENTO-PARTENZE-A022.md).

Dopo il limite, l’originale legge anche $5D24/$5D25 e $5D2B, scritti
da «Mrs Jones goes south.» alle 14:07, e $5D12, scritto dallo spazio
dopo «Lounge.» alle 11:37.
