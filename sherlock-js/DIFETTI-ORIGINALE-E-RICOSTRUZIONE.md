# Difetti dell’originale e comportamento della ricostruzione

Dossier del 24 dicembre 2026. Raccoglie, caso per caso, che cosa fa il gioco
originale e che cosa fa la ricostruzione. Le misure da cui viene sono in
[Copertura per situazione](COPERTURA-PER-SITUAZIONE.md).

Le risposte in inglese sono state ottenute giocando i comandi sui due motori,
salvo dove è scritto il contrario. «Prima» è la ricostruzione al commit
`8592129`, precedente al confronto affiancato.

## 1. Differenze corrette

Qui era sbagliata la ricostruzione. Ora risponde come l’originale.

| Caso | Originale e ricostruzione oggi | Ricostruzione prima |
|---|---|---|
| Verbo inadatto: `COUNT CHRONICLE` | `I SEE NO CHRONICLE THAT YOU CAN COUNT` | «Funzione non ancora ricostruita» |
| Frase multipla: `TAKE CHRONICLE AND LAMP. DROP` | rifiuta il giornale, prende la lampada, poi `DROP WHAT ?` | si fermava al primo rifiuto |
| Ordine a sé stessi: `SAY TO ME "FOLLOW WATSON AND LOOK"` | Holmes si siede accanto a Watson; il LOOK arriva dopo | `YOU CANNOT TALK THE YOU` |
| Due ordini a Watson: `"GET MONEY AND WAIT"`, poi `"TAKE ALL"` | esegue prima il più recente, poi riprende l’altro | li eseguiva in ordine di arrivo |
| INVENTORY con una cassaforte aperta in mano | dopo l’elenco: «In the wall safe there is some letters.» Se è chiusa il contenuto non è nominato | non lo elencava mai |
| Quattro volte `SAY TO WATSON "TAKE ALL EXCEPT MONEY AND WAIT AND LOOK"` | al quarto invio `OUT OF MEMORY`, partita persa | si continuava a giocare |

L’elenco completo delle regole è nella
[copertura per situazione](COPERTURA-PER-SITUAZIONE.md).

## 2. Difetti dell’originale

**Nessun difetto del programma originale è stato corretto.** Quelli con un
esito definito sono riprodotti, perché fanno parte del gioco. Quelli in cui il
programma si blocca, si guasta o dipende da byte che qui non esistono sono
dichiarati: un avviso prende il posto di una risposta inventata.

I nomi moderni servono a orientarsi. Su uno Spectrum non sono falle di
sicurezza: c’è un solo programma, senza dati altrui da proteggere, e chi
scrive i comandi è già padrone della macchina. Non è stato cercato né provato
alcun modo di sfruttarli.

| Difetto | Come si chiamerebbe oggi | Dove | Ricostruzione |
|---|---|---|---|
| Treno in tasca | sottrazione sotto zero (integer underflow) | capacità residua, `$DEFD` | riprodotto |
| Porta nascosta | lettura oltre la fine di un elenco (out-of-bounds read) | `$D46C` | riprodotto |
| Parole del comando rilette dopo un contesto chiuso | lettura da un riferimento mancante | `$CFCF` | riprodotto |
| Memoria degli ordini esaurita | esaurimento di risorse, ma controllato | `$C1D8` → `$A0EB` | riprodotto |
| `SIDE DOOR` e `BEDROOM DOOR` non riconosciute | errore nei dati: parola con la classe sbagliata | dizionario, `$657D` e `$5E8D` | riprodotto |
| Porta della cucina di Tricia assente | errore nei dati: due stanze mancano dall’elenco | record della `plain door` (50) | riprodotto |
| `AND … AND` senza verbo | scrittura fuori dai limiti | `$AE1F` | avviso |
| Virgolette cercate fuori dalla riga | lettura e scrittura di un byte fuori dai limiti | `$B085`, `$B095` | prosegue; può differire |
| `HELLO ALL` | ciclo infinito | ciclo di ALL | saluta una volta e avvisa |
| Soldi letti come una parola | confusione di tipo (type confusion) | `$D405` | avviso |
| Seguire dove non c’è posto | dati eseguiti come istruzioni | `$DEE4`, `$CB6E` | avviso |

A questi si aggiunge un caso che non è un difetto: i controlli della sessione
dentro una frase già iniziata (caso 4 qui sotto).

### Riprodotti

- **Treno in tasca.** La capacità residua è 64 meno il peso portato, su 8 bit.
  Con un peso di 65 il risultato è 255 e niente pesa troppo:
  `TAKE STEAM TRAIN` funziona. Quando il treno riparte cambia stanza e
  sparisce dall’inventario.
- **Porta nascosta.** Non è tra le uscite della stanza 13. Da dentro la ricerca
  finisce oltre l’elenco, nel record della stanza seguente: guardarci
  attraverso mostra un’altra stanza.
- **Frase a chi non c’è.** `SAY TO` rivolto a un assente è rifiutato, ma la
  citazione resta in coda. La frase successiva consuma quella, non la propria:
  a seconda di dove cade nella riga, l’interlocutore tace o riceve l’ordine
  sbagliato. Ripetere la stessa frase di solito la fa arrivare. Il meccanismo è
  in [Linguaggio complesso](LINGUAGGIO-COMPLESSO.md#citazioni-e-pronomi);
  l’effetto sull’indagine, provato sui due motori il 2 gennaio 2027, è che
  Lestrade può non sentire la prova decisiva.
- **Parole rilette.** Quando si chiude l’ultimo contesto di un personaggio, il
  programma ricarica le parole di lavoro dal record precedente anche se non è
  suo, o dalle teste delle liste se non ce n’è nessuno.
- **Due porte senza nome.** Il dizionario dà `SIDE` e `BEDROOM` come nomi, non
  come qualificatori: `OPEN SIDE DOOR` cerca un «side» e non lo trova. Vedi
  [Porte condivise](PORTE-E-NOTIFICHE.md#due-porte-che-non-si-possono-nominare).
- **Cucina di Tricia.** La porta è descritta, ma il suo record non elenca quelle
  due stanze: da lì non si apre né si chiude, nemmeno con ALL. Vedi
  [Porte condivise](PORTE-E-NOTIFICHE.md#la-cucina-di-tricia-non-si-apre-da-lì).
- **Memoria esaurita.** Gli ordini in attesa hanno 752 byte. Quando finiscono
  il programma se ne accorge, scrive il messaggio della ROM, aspetta un tasto
  e chiede un nastro.

### I sei casi limite

Con gli avvisi dei casi 1, 4, 5 e 6 il comando è annullato, il tempo non passa
e si continua a giocare.

1. **Frase senza verbo tra due AND**, per esempio `AND BOOK UNTIL AND`.
   - Originale: la copia delle parole omesse procede un passo oltre la prima
     frase e scrive sulle variabili `$A000`–`$A009`. Nella prova ha descritto
     per errore il binario di Aldergate, poi `DON'T BE SILLY`.
   - Ricostruzione: avviso.
2. **Virgolette di chiusura cercate fuori dalla riga.** Succede anche giocando
   normalmente, dopo un ordine rimasto a metà.
   - Originale: cerca in tutta la memoria, si ferma al primo byte che somiglia
     a una virgoletta, anche un pixel, e ci scrive `C0`.
   - Ricostruzione: cerca solo nella riga e prosegue senza avvisare. Di solito
     la risposta è la stessa. Nella partita 8516 l’originale chiude con
     `WHAT ?`, la ricostruzione con
     `I SEE NO WATSONS ARMCHAIR THAT YOU CAN TALK TO`.
3. **`HELLO ALL`.**
   - Originale: saluta senza fine e non legge più la tastiera.
   - Ricostruzione: risponde `HI.` una volta, avvisa e continua.
4. **SAVE, LOAD, PAUSE, PRINT, NOPRINT dopo AND.**
   - Originale: con `LOOK AND SAVE` salva prima, poi descrive la stanza due
     volte. Gli altri quattro non sono stati visti girare nell’originale.
   - Ricostruzione: avviso. `LOOK. SAVE`, con il punto, funziona.
5. **I soldi in una risposta di Watson** («some connection between … and …»).
   Descritto dal codice e dalle partite di confronto; non riottenuto nelle
   prove rifatte per questo documento.
   - Originale: con certe somme legge l’importo come una parola del dizionario.
     Stampa lettere a caso o non finisce più.
   - Ricostruzione: avviso.
6. **Seguire qualcuno dove non c’è posto**: `FOLLOW WATSON` se nella sua
   poltrona c’è già un oggetto.
   - Originale: il controllo del posto non prepara il messaggio di rifiuto e
     lascia l’indirizzo di una variabile, che il programma chiama come una
     routine. Nei casi visti torna al caricamento da nastro: partita persa.
   - Ricostruzione: avviso.

## 3. Il minuto che passa da solo

È una differenza nota e voluta, non soltanto un punto non confrontato.

- Originale: dopo circa un minuto senza tasti cancella la riga, scrive
  «You wait.» e fa scorrere il tempo finché non si preme un tasto
  (`$A536`–`$A552`).
- Ricostruzione: nella pagina il tempo passa solo con i comandi, se non si
  accende l’opzione «Il tempo passa da solo», spenta all’inizio
  ([La finestra dei comandi](FINESTRA-COMANDI.md#il-tempo-passa-da-solo)). Lo Spectrum
  fedele, che esegue il programma originale, si comporta come l’originale.

## 4. I cinque testi mai comparsi

Sono presenti in entrambi, ma non è stato trovato un modo di farli uscire.

Erano sei. Il 2 gennaio 2027 è uscito, sui due motori, «Thats fine Holmes but
what does it prove» (`$727E`): Lestrade lo dice davanti alla fumeria se gli si
racconta dov’era il maggiore senza avergli mai detto prima che è innocente.

| Testo | Indirizzo | Perché |
|---|---|---|
| «…you do not have enough» | `$683F` | un controllo precedente rifiuta già l’azione |
| «… what ?», riferito al secondo oggetto | `$687C` | come sopra |
| «… is not carrying …» | `$68B7` | come sopra |
| «That is well and good, but I do not see how it proves that…» | `$72BD` | la teoria risulta sempre completa |
| «Strangely there are no signs of rings or jewellery on either hand.» | `$7C77` | nessun riferimento trovato nel programma |

## 5. Le statistiche del generatore

L’originale ricava i numeri casuali dallo stato della macchina. La
ricostruzione usa un generatore sostitutivo con probabilità simili: gli stessi
eventi possono capitare, non nello stesso ordine. Le frequenze sono state
misurate prima delle correzioni e potrebbero essere cambiate un po’. L’unica
rifatta, la seconda estrazione dei ricordi di Watson, passa da 39,4% a 39,7%.
Il confronto affiancato non ne risente: lì i due giochi ricevono gli stessi
numeri.

## 6. Come sono stati trovati

Sperimentalmente, senza partire da un elenco di difetti noti:

1. i due motori ricevono gli stessi comandi e gli stessi numeri casuali;
2. alla prima differenza si cerca nel codice macchina l’istruzione che la causa;
3. la regola trovata si rifà nella ricostruzione, o si dichiara, e si rigioca.

La lettura del codice ha poi spiegato perché ogni caso succede. Per questo
lavoro non sono state consultate fonti esterne sui difetti del gioco. L’unica
fonte esterna di gioco citata nei dossier è la scheda di aiuto del 1985, usata
per il [percorso di vittoria](PERCORSO-VITTORIA.md).

Non è stato controllato se qualcuno abbia già descritto questi difetti altrove:
non si può quindi dire che siano scoperte inedite. Né l’elenco è completo:
contiene ciò che le situazioni provate hanno fatto emergere.
