# Copertura per situazione

Dossier del 24 dicembre 2026. Confronta il programma originale con il motore
autonomo comando per comando, in situazioni generate a caso e in giri sistematici.

## La domanda

Le [statistiche del generatore](STATISTICHE-GENERATORE.md) e la misura del
[generatore sostitutivo](GENERATORE-SOSTITUTIVO.md) dicono che ogni decisione
casuale ha mostrato tutti i suoi esiti *in almeno una situazione*. Non dicono
se la stessa azione, in un altro punto del mondo, dia nel gioco ricostruito un
esito che il gioco vero non darebbe. Questa è la domanda che conta per chi gioca.

## Che cosa è una situazione

Una situazione è **lo stato del mondo in cui arriva un comando**: ora, stanza,
posizione e stato di ogni oggetto e personaggio, fatti noti, richieste e
citazioni in sospeso, parole ancora in uso (pronomi, risposte a una domanda),
più i valori casuali che usciranno durante il comando.

Le situazioni non si possono elencare: sono troppe. Si può però eliminare il
caso come fonte di differenza e chiedere, in ognuna di quelle visitate, che i
due programmi facciano **esattamente** la stessa cosa.

## Il metodo

`tools/lockstep.mjs` tiene aperte due partite, una sull’originale (lo Z80 di
`original/`) e una sul motore di `src/`, e dà a entrambe gli stessi comandi.
All’uscita di `$D2AD` il byte dell’originale è sostituito con quello che il
generatore del motore autonomo dà alla stessa estrazione. Dopo di che ogni
differenza è una differenza di regole, non di fortuna.

Dopo ogni comando si confrontano:

- il testo mostrato;
- le estrazioni: chi, con quale ampiezza, quale risultato, in quale ordine;
- l’orologio, la stanza e i comandi falliti;
- i 24 personaggi: attività, programma, attese;
- le 110 entità: contenitore, stanze, attributi, stato, proprietà;
- i fatti noti, i contatori, i segnali, i contesti, le richieste e le
  citazioni in sospeso.

Non si confrontano, e va detto:

- spazi e a capo, che sono affidati alle prove dello schermo;
- gli avvisi della pagina, che non sono testo del gioco;
- l’ultima parola di un testo senza punto finale, finché l’originale la
  tiene nella memoria di transito senza stamparla: si confronta quando esce,
  o si verifica che nessuno dei due la stampi.

`tools/fuzz-lockstep.mjs` inventa i comandi guardando il mondo: oggetti
presenti e assenti, verbi adatti e inadatti, ordini ai personaggi, domande,
frasi multiple, e — a richiesta — parole in ordine casuale (`--odd`) o ordini
fittissimi a chi è presente e a sé stessi (`--orders`). Può partire
dall’inizio o da un punto qualsiasi di un percorso noto.

Il caso però fa di rado la domanda giusta. Perciò ci sono anche giri
sistematici, `tools/sweep-lockstep.mjs`:

- `rooms`: ogni stanza, esaminando ogni parola della sua descrizione;
- `objects` e `held`: ogni oggetto, dov’è e in mano a Holmes, con dodici
  verbi;
- `pairs`: ogni oggetto con un secondo oggetto o con Watson (PUT IN, PUT ON,
  TAKE FROM, TAKE OUT OF, GIVE), fatto da Holmes e ordinato a Watson;
- `people`: ogni personaggio, interrogato su ogni altra entità;
- `beside`: Holmes a fianco di un personaggio, ovunque vada, finché la
  storia finisce;
- `theories`: Lestrade ascolta le teorie del caso, con prove diverse in mano.

`tools/rare-lockstep.mjs` contiene infine le scene che nessun percorso e
nessun caso raggiungono. Nei giri sistematici e nelle scene rare Holmes, gli
altri e le prove sono **messi al loro posto a mano**, nei due mondi insieme:
sono situazioni costruite, non partite naturali. Il confronto è lo stesso.

## Esito

Prima di questo lavoro, **nessuna** di 50 partite casuali arrivava in fondo
uguale. Ora la misura registrata in
[`results/lockstep/summary.json`](results/lockstep/summary.json) dà:

| Prove | Numero | Comandi | Differenze | Fermate dichiarate |
|---|---:|---:|---:|---:|
| Percorsi noti per intero, alcuni con più seed | 40 | 6.751 | 0 | 0 |
| Casuali, da un punto qualsiasi di un percorso | 66 | 4.844 | 0 | 0 |
| Ordini fittissimi, dopo un percorso | 110 | 9.068 | 0 | 0 |
| Casuali a storia inoltrata | 84 | 18.753 | 0 | 1 |
| Casuali dall’inizio | 120 | 3.965 | 0 | 1 |
| Parole in ordine casuale | 120 | 4.619 | 0 | 2 |
| Giri di stanze, oggetti e personaggi, in cinque momenti | 150 | 30.025 | 0 | 0 |
| A fianco di ogni personaggio | 57 | 27.753 | 0 | 0 |
| Teorie esposte a Lestrade | 120 | 1.680 | 0 | 0 |
| Scene rare | 8 | 1.268 | 0 | 0 |
| **Totale** | **875** | **108.726** | **0** | **4** |

I comandi comprendono quelli dei percorsi che portano sul posto. Le quattro
fermate sono partite uguali fino a uno dei casi dichiarati più sotto: due
volte le variabili sovrascritte, due le virgolette fuori dalla riga. La misura
non è stata fatta in un colpo solo: sette prove dei giri del giovedì di Brown
hanno mostrato l’ultimo difetto, che è stato corretto, e sono state rigiocate.
Le altre valgono com’erano, perché la correzione agisce solo dove prima
nasceva quella differenza.

Dei 235 indirizzi della tabella dei testi ne sono comparsi 214. Gli altri 21:

- 15 non sono testi, ma segnaposto usati per comporre `WHAT`;
- `$683F`, `$687C` e `$68B7`: un controllo precedente rifiuta sempre prima;
- `$727E` e `$72BD`: in queste partite le teorie di Lestrade risultano sempre
  complete (il primo è poi uscito: vedi [Difetti](DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md#4-i-cinque-testi-mai-comparsi));
- `$7C77`: nessun riferimento trovato nel programma.

Per gli altri cinque non è stata trovata nessuna strada che li stampi.

## Le regole che mancavano

Ogni riga era un’azione con un esito diverso dal gioco vero.

**Scelta dell’oggetto e rifiuti** (ora in `src/resolution.mjs`)

- L’originale prova ogni candidato con lo stesso controllo che poi protegge
  l’esecuzione (`$B191` con `$C929`/`$C9BF`): un nome è ambiguo, inutile o
  accettato solo rispetto a quell’azione. Prima il motore aveva regole
  separate per ogni verbo.
- Le parole dei rifiuti nascono da due famiglie di messaggi
  (`$B5D3`–`$B863` e `$CB43`). Il primo bit che non va dà la parola: LOCKED,
  FULL, ON, OPEN, oppure UNLOCKED, EMPTY, OFF, CLOSED, DEAD.
- Un’azione rifiutata all’esecuzione conta subito come fallita ma la riga
  continua (`$C4D1`); solo un nome non risolto cancella il resto (`$D85B`).
- Il buio di un rifiuto è giudicato con gli occhi di Holmes, anche quando
  il giocatore è travestito e Holmes è altrove (`$CB4A`).
- ALL riprende dall’ultimo oggetto nel mondo come l’ha lasciato il passo
  precedente; ALL con un verbo senza oggetti non finisce mai.

**Lettura della frase** (`src/parser.mjs`)

- L’ordine delle regole di `$AAB2`–`$AF66` è trascritto per intero: con
  parole in ordine strano decide se esce `WHAT ?`, una frase ripetuta o
  niente.
- Se la nuova frase ha un verbo suo, la riga torna indietro fino ad AND
  (`$ACFB`). Le parole omesse sono prestate a ritroso solo a riga finita
  (`$AE1F`).
- `SAY TO` ripetuto da ALL ricorda comunque l’ultimo interlocutore (`$B1C6`):
  da lì viene il nome quando Watson riceve un `TALK` e basta.
- La chiusura di una citazione è cercata senza guardare dove finisce la
  riga (`$B085`); una citazione rimasta in sospeso è consumata dalla
  conversazione successiva. Se la lettura fallisce, le virgolette tornano
  al loro posto per ultime (`$B8A6`).
- Virgolette rimesse sul punto finale allungano la riga: la lettura
  continua oltre, anche più volte di seguito.
- QUIT dentro una riga chiude la partita prima della frase già iniziata.

**Personaggi e ordini**

- Il turno del giocatore comincia da ciò che il giocatore ha chiesto a sé
  stesso (`SAY TO ME`).
- Una frase per volta: un ordine gratuito o rifiutato lascia il resto alla
  ricerca successiva (`$B983`).
- La ricerca riparte sempre dalla richiesta più nuova (`$B91F`): un ordine
  a metà aspetta quelli arrivati dopo e passa davanti a quelli di prima.
- Un personaggio occupato rifiuta una volta **per ogni oggetto** che arriva al
  controllo (`$CBA7`): «Sorry, I cannot do that now.» può uscire più volte di
  seguito. Dopo il rifiuto prosegue, nello stesso turno, con quello che
  faceva; con ALL il rifiuto chiude ALL e si passa alla frase seguente.
- La frase e la richiesta finita sono liberate prima di eseguire l’azione
  (`$B980`, `$B9F5`): conta per chi, eseguendo, ne crea altre.
- Un ordine dato a sé stessi conserva la forma di una richiesta (`$CCC2`):
  con `SAY TO ME "FOLLOW WATSON AND LOOK"` il LOOK arriva ai turni dopo,
  mentre si segue.
- Un ordine di viaggio rimette il cocchiere a cassetta anche quando il
  viaggio è rifiutato (`$9B50`).
- Se nessuna formula di Lestrade va bene, continua con l’ultima terna letta
  (`$BB73`).
- La porta nascosta non è tra le uscite della stanza da cui si esce
  (`$D46C`): da dentro la attraversa solo chi non è più grande di Straker, e
  guardarci attraverso mostra un’altra stanza.
- Un treno che arriva senza essere visto scrive comunque nel contesto di
  Holmes (`$CBC2`, `$D026`): un FOLLOW in corso può cambiare bersaglio.
- **La memoria degli ordini può finire.** Sono 752 byte: bastano quattro
  `SAY TO WATSON "TAKE ALL EXCEPT MONEY AND WAIT AND LOOK"` di fila. L’originale
  scrive `Out of memory` (il testo è della ROM), aspetta un tasto e chiede un
  nastro: partita persa (`$C1D8` → `$A0EB`). Ora succede anche qui.
- Se un personaggio si vede o no si decide una volta, all’inizio del suo
  turno (`$CC5A`).
- Se il programma di un altro tiene aperto un contesto di Holmes, le parole del
  comando restano lì e non passano alla sua riga (`$D008`, `$D026`): valeva già
  per i movimenti, ora anche per gli oggetti con un programma proprio.
- Solo chi ha un programma può ricevere una richiesta (`$DDAA`).
- **Un treno si può raccogliere.** La capacità residua è 64 meno il carico, su
  8 bit: con un carico di 65 esatti (per esempio il travestimento da cinese,
  i vestiti insanguinati e un biglietto) diventa 255, e niente pesa troppo.
  Quando il treno riparte cambia solo stanza (`$E4F0`): resta di Holmes.
- `YOU` nelle affermazioni è un termine valido (`$D04F`).

**Testi**

- Il biglietto che brucia ha una regola sua per TAKE: la frase nomina
  comunque da dove viene, «out of the oil lamp».
- INVENTORY prosegue con ciò che sta dentro o addosso alle cose portate
  (`$D55B`): «In the wall safe there are…».
- Se le teorie provate sono più d’una, Lestrade dice «One thing at a time
  Holmes» senza punto, e il resto continua in minuscolo (`$BBF0`).
- LOOK in carrozza nomina la compagnia anche dove la strada non ha
  descrizione.
- Da dentro un contenitore si elenca anche ciò che è nella stanza (`$D17C`).
  Una carrozza che arriva descrive il posto nuovo guardando però ancora con
  la stanza lasciata (`$A00A`): le altre carrozze ferme lì non vengono
  nominate. Un treno no: ha già cambiato stanza.
- Una somma di denaro, o «You are carrying nothing», chiude la riga senza
  punto: ciò che segue continua in minuscolo, a meno che intanto qualcuno
  abbia agito fuori scena.
- Chi porta qualcosa è nominato con l’articolo indeterminativo: «A local
  police man is carrying a body.»
- L’ultima parola di un testo senza punto esce con il testo dopo, o si
  perde se intanto si scrive fuori scena. Se il testo dopo comincia a metà
  parola, davanti ne resta un pezzo: «Ook», «Nvent» (`$5C0B`).
- HELLO lascia aperta la finestra dei comandi (`$9A90`): i testi che seguono,
  fino al prossimo annuncio, escono lì, in maiuscolo.
- «In», «on», «behind», «under» e «tied to» dipendono solo dalle proprietà
  del contenitore (`$D5C9`).
- Al buio, guardare altrove dà «It is too dark to see much else.»

## Che cosa resta dichiarato

La spiegazione caso per caso, con le risposte dei due giochi, è in
[Difetti dell’originale](DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md).

In questi casi l’originale si guasta, si blocca o dipende da byte che qui non
esistono. Nei casi 1, 3, 4, 5 e 6 il motore autonomo si ferma e lo dice, invece
di inventare; nel caso 2 prosegue come spiegato:

1. **`AND … AND` senza frase prima** (es. `AND BOOK UNTIL AND`): l’originale
   scrive sopra le proprie variabili.
2. **Virgolette cercate fuori dalla riga.** Capita anche giocando
   normalmente, se un ordine precedente è rimasto a metà: l’originale
   attraversa la memoria e si ferma al primo byte che somiglia a una
   virgoletta. Di solito è in ROM, un pixel dello schermo o `$5CD5`, un resto
   del caricatore BASIC che nessuno rilegge: l’esito è lo stesso e il
   confronto prosegue. In due situazioni si ferma: quando il byte è nel resto
   della memoria (l’originale lo sovrascrive) e quando, dopo una virgoletta
   trovata sullo schermo, la risposta è davvero diversa.
3. **`HELLO ALL`**: l’originale saluta per sempre e non legge più la
   tastiera.
4. **SAVE, LOAD, PAUSE, PRINT, NOPRINT dopo AND**, dentro una frase già
   iniziata.
5. **I soldi in una risposta di Watson** («some connection between … and
   …»): l’originale legge la somma posseduta come se fosse una parola del
   dizionario (`$D405`) e stampa lettere a caso; con certe somme non smette
   più.
6. **Entrare dove non c’è più posto**, come succede con `FOLLOW WATSON` se
   lui è seduto in poltrona e lì c’è già un oggetto. Il controllo `$DEE4`
   non lascia un messaggio ma l’indirizzo di una variabile, e `$CB6E` la
   esegue come se fosse codice: nei casi visti il programma torna al nastro.

Resta fuori dal confronto anche il minuto che passa da solo quando non si
scrive nulla: qui i comandi arrivano sempre subito.

## Che cosa dimostra e che cosa no

Dimostra che nelle situazioni visitate non c’è un’azione con un esito
diverso. Non è una prova per tutte le situazioni possibili: è una rete a
maglie fitte, gettata in parte a caso e in parte con metodo. Ogni partita
nuova è una prova nuova; se ne trova una diversa, il comando e il numero di
partita bastano a rifarla. L’ultima misura lo ha mostrato: ha trovato ancora
due regole, il biglietto tolto dalla lampada e il contesto tenuto aperto.

Le statistiche del [generatore sostitutivo](GENERATORE-SOSTITUTIVO.md) sono
state misurate prima di queste correzioni e non rifatte. I richiami
spontanei sì: cambia solo la quota delle seconde estrazioni, da 39,4% a
39,7% ([dossier](RICORDI-SPONTANEI.md)).

## Per rifare

- Un copione: `node tools/lockstep.mjs <comandi.txt> --seeds 0-3`.
- Partite nuove: `node tools/fuzz-lockstep.mjs --games 5000-5009 --turns 40
  --odd 0`.
- Un giro sistematico: `node tools/sweep-lockstep.mjs --what people --part 0
  --parts 6 --seed 3 --after <percorso.txt> --lead 270`.
- Le scene rare: `node tools/rare-lockstep.mjs`.
- La misura: sei parti insieme, `node tools/measure-lockstep.mjs --part 0…5
  --dir <cartella>`, poi `--merge --dir <cartella>`. Dopo una correzione
  `--redo` rigioca soltanto le prove risultate diverse.
- La prova permanente: `test/lockstep.test.mjs`.

## Mappa della memoria

Istruzioni ora lette e documentate, prima sconosciute (120 byte):
`$B65F`–`$B677`, `$B6D6`–`$B6D9`, `$B863`–`$B865`, `$C471`–`$C492`,
`$CB79`–`$CBA6`, `$CBBB`–`$CBC1`, `$D1DB`. Il listato verificato è in
[`results/lockstep/refusals.asm`](results/lockstep/refusals.asm).

Approfonditi, già noti: `$9A90`, `$A0EB`, `$A9DF`, `$AB37`, `$ACFB`, `$AD4D`,
`$AE1F`, `$B095`, `$B17E`, `$B91F`, `$B980`, `$B9B1`, `$B9F5`, `$BB73`, `$C1D8`,
`$CB4A`, `$CB6E`, `$CBA7`, `$CBEA`, `$CCC2`, `$D026`, `$D17C`, `$D46C`, `$D5C9`,
`$DEFD`, e inoltre `$B1C6`, `$B2D5`, `$BBF0`, `$D55B`, `$E4A6`, `$E4F0`.
