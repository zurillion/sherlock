# La finestra dei comandi

24 dicembre 2026. La pagina disegnava una propria versione delle cinque
righe in basso. Ora segue l'originale: l'editor `$D8AD–$D9C1` e il canale
basso `$C1FD–$C2B8`. Il codice è in `src/command-window.mjs`; il motore non
è cambiato, perché `normalizeInput` completava già la riga allo stesso modo.

## Che cosa era diverso

| Situazione | Originale | Prima, nella pagina |
|---|---|---|
| Invio | aggiunge il punto finale | riga come digitata |
| Chiusura delle virgolette | punto prima di `"`, subito | niente |
| Invio con virgolette aperte | aggiunge `."` e poi `.` | niente |
| Domanda (`WHICH DOOR ?`) | un cursore solo: ` WHICH DOOR ?> YOUR.` | domanda e risposta su righe separate, ciascuna con `> ` |
| Messaggi | rientro di uno spazio, senza `> ` | `> ` davanti a ogni riga |
| Righe lunghe | a capo ogni 36 colonne, anche a metà parola | 34 colonne, con `> ` ripetuto |
| Segni non accettati (`? ! ; ' (`…) | il tasto non fa nulla | scritti e poi ignorati |
| Invio a vuoto | riga `> .`; una domanda viene ripetuta | ignorato |
| `@` su riga vuota | ripete senza Invio e cancella il prompt; durante una domanda non fa nulla | serviva Invio, restava scritto |
| Frecce su una riga intatta | N, S, E, W, Invio compreso | niente |
| `_` | cancella tutta la riga | scritto |
| Cursore `+` durante la risposta | resta, a inizio riga | spariva |

DELETE arriva all'editor con lo stesso codice della freccia a sinistra.
Su una riga in cui non si è ancora scritto nulla muove quindi Holmes a
ovest. Appena si preme un altro tasto torna a cancellare, anche se poi la
riga resta vuota.

## Le due viste

La **Compatibilità ZX Spectrum** riproduce tutto quanto sopra. La **vista
normale** mostra mentre si scrive maiuscole, punti e segni rifiutati; la
domanda in sospeso sta davanti al campo e la risposta finisce sulla sua
riga. Lì restano comodità moderne: ↑ e ↓ scorrono la cronologia, `@` vuole
Invio, Invio a vuoto vale solo per rispondere a una domanda. Le virgolette
tipografiche inserite da macOS e iOS diventano virgolette semplici.

### Maiuscole+Invio cede il turno

Nell’originale il tempo passa anche se nessuno scrive. L’editor legge la tastiera
3000 volte (`$A536`, circa un minuto vero); se non arriva nessun tasto toglie il
prompt e il programma di Holmes prosegue da `$9948` con un’attesa sua. Il costo è
quello di `WAIT`: nel gioco passano **cinque minuti**, con gli altri personaggi che
vanno avanti.

Con la riga vuota **Maiuscole+Invio** segue la stessa strada subito, senza aspettare il
minuto vero, ma nel gioco passa **un minuto solo**. La durata è una nostra scelta,
`IDLE_MINUTES` in `src/command-history.mjs`; tutto il resto è dell’originale. Non è
un `WAIT` scritto al posto di chi gioca: nessuna riga viene letta, perciò

- una domanda in sospeso (`WHICH DOOR ?`) resta in attesa della risposta;
- `@` ripete ancora l’ultimo comando dato;
- entra nel conto dei tentativi falliti che l’originale tiene (`$CEB8`): quando il conto
  arriva a dieci si paga un minuto in più. Premendo solo il tasto non succede, 24 volte
  di fila costano 24 minuti; può succedere dopo righe respinte, per esempio nove
  parole sconosciute, e allora i minuti sono due;
- la cronologia lo segna come turno ceduto, e la trascrizione non mostra comandi.

Se nella riga c’è già del testo, Maiuscole+Invio vale come Invio. È una nostra
scelta: chi chiude le virgolette e preme subito Invio ha spesso Maiuscole ancora
giù. Allo scadere del minuto, invece, l’originale cancella la riga cominciata.

Vale nella vista normale, nella Compatibilità ZX Spectrum e nelle pagine illustrate, con
tutti e due i motori: `Game.idle()` in quello JavaScript, `run(null)` nel ponte, che
accorcia il conto da 3000 letture a una e lascia fare il resto al programma. Nello
Spectrum fedele basta non toccare i tasti. Le prove, in
`test/idle-turn.test.mjs`, confrontano i due motori dopo ogni turno e
mostrano che una lettura o 3000 lasciano la memoria identica. Lo fanno con un minuto e
con i cinque dell’originale.

### Il tempo passa da solo

È un’opzione, **spenta** finché non la si accende: «Il tempo passa da solo», fra le opzioni in alto, e «Il tempo
passa» nella pagina illustrata a schermo intero. Le pagine ricordano la stessa scelta. Il codice è in
`src/idle-clock.mjs`.

Accesa, fa quello che l’originale fa sempre: dopo **un minuto vero** senza toccare niente il turno passa da solo e
nel gioco trascorrono **cinque minuti**, con il suo `You wait.`; poi si ricomincia a contare, finché qualcuno non
tocca qualcosa. Il turno è quello dell’originale, lo stesso di Maiuscole+Invio con la sua durata vera invece del
minuto solo. La cronologia lo distingue: «Un minuto senza toccare niente: il tempo è passato da solo».

Le differenze dall’originale sono scelte nostre:

- il minuto è contato dalla pagina, in secondi, e non in 3000 letture della tastiera;
- oltre ai tasti fanno ripartire il conto i clic, la rotella e chi gira il plastico;
- il conto si ferma, e riparte da zero, quando si usa un’altra finestra o un’altra scheda, mentre un comando è in
  corso, con una finestra di dialogo aperta, se c’è ancora testo da leggere («More») e a partita finita. Così il
  gioco non va avanti per ore da solo;
- una riga cominciata resta dov’è. Nella Compatibilità ZX Spectrum viene invece cancellata, come nell’originale.

Vale con il motore JavaScript e con l’originale nel ponte. Lo Spectrum fedele lo fa per conto suo e non ha
l’opzione. Le prove sono in `test/idle-clock.test.mjs`.

### Tab completa le parole

È un’opzione, accesa finché non la si toglie: «Tab completa le parole», fra le
opzioni in alto, e «Tab completa» nella pagina illustrata a schermo intero. Le
pagine ricordano la stessa scelta. Il codice è in `src/completion.mjs`; il motore riceve
una riga di testo come sempre e non sa che è stata completata.

- Le parole sono quelle del **dizionario del gioco** che il parser capisce, 381. Quelle
  che il gioco usa solo per rispondere (HOLMES, EVIDENCE) non vengono proposte,
  perché darebbero `I DO NOT KNOW THE WORD`.
- Tab aggiunge le lettere **certe**: `EXAM` → `EXAMINE`, `LES` → `LESTRADE`. Se
  le parole possibili sono più di una si ferma dove si dividono: `SOU` → `SOUTH`,
  che può ancora diventare SOUTHEAST; `WATS` → `WATSON`, anche se esiste WATSONS. Se
  non c’è una lettera certa non scrive niente.
- `TURBO` vale solo a inizio riga e solo nel motore JavaScript.
- Con l’opzione accesa Tab non lascia mai la riga dei comandi, nemmeno se è vuota o se
  non c’è niente da aggiungere. Per uscirne con la tastiera c’è Maiuscole+Tab; a
  opzione spenta Tab passa, come sempre, al comando successivo della pagina.

Vale nella vista normale, nella Compatibilità ZX Spectrum e nelle pagine illustrate, con
il motore JavaScript e con l’originale nel ponte. Non c’è nello Spectrum fedele,
dove ogni tasto va al programma del 1984. È una comodità nostra, l’originale non l’aveva.
Le prove sono in `test/completion.test.mjs`.

I messaggi dei due motori portano `lower_text`, i caratteri inviati al
canale basso. Una domanda è un messaggio senza CR finale. La trascrizione
scaricata riporta i comandi completati.

## Verifica

`test/command-window.test.mjs` legge le cinque righe dalla memoria video del
programma originale, cella per cella, e le confronta con quelle della pagina
**prima di ogni tasto** e dopo ogni risposta: diciannove righe, cancellazioni
attraverso virgolette e a capo, le quattro frecce, `_`, `@`. Dodici comandi
nel motore autonomo danno le stesse righe dell'originale e della proiezione
`world.display.lower`.

## Che cosa resta diverso

Dopo circa un minuto senza tasti l'originale cancella la riga e fa passare
il tempo (`$A536–$A552`, contatore `$A03B`). Nella pagina succede solo se si accende
«Il tempo passa da solo»; altrimenti il tempo passa con i comandi. Lo Spectrum fedele lo fa già. L'originale nel
ponte accetta al massimo 70 caratteri per riga, il gioco 128.
