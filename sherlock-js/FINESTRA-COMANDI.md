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
il tempo (`$A536–$A552`, contatore `$A03B`). Nella pagina il tempo passa solo
con i comandi, per scelta. Lo Spectrum fedele lo fa già. L'originale nel
ponte accetta al massimo 70 caratteri per riga, il gioco 128.
