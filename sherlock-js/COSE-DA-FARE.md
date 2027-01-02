# Cose da fare

Aggiornato il 2 gennaio 2027. È l’unico elenco delle cose da fare: gli altri documenti rimandano qui.
Dove siamo arrivati è in [Stato](STATO-E-PROSSIMI-PASSI.md). Quando una voce è finita si spunta; quando un
lavoro ne fa nascere una nuova, si aggiunge.

## 1. In corso

- [x] **Plastico di Baker Street** (5–9), ricavato dalle immagini, che c’erano già.
- [x] **Plastico di King’s Cross**: strada, stazione e quattro binari (18–23), ricavato dalle immagini, che c’erano già.
- [x] **Cab della polizia in King’s Cross Road** (18), visto da fuori: ci arriva se Holmes lo ordina all’agente.
- [x] **Il tempo che passa da solo**, come opzione spenta all’inizio, in alto con le altre: dopo un minuto senza
  toccare niente passano cinque minuti di gioco, come nell’originale
  ([La finestra dei comandi](FINESTRA-COMANDI.md#il-tempo-passa-da-solo)).
- [x] **La soluzione raccontata** ([dal taccuino di Holmes](SOLUZIONE-RACCONTATA.md)), verificata sui due motori.

## 2. L’interfaccia

Idee di chi gioca, dal 27 dicembre 2026. Vanno progettate insieme, perché toccano le stesse parti della pagina.

**L’obiettivo**, detto da chi gioca il 29 dicembre 2026: poter giocare tutta l’avventura quasi senza toccare la parte
testuale, e forse nemmeno la tastiera.

- [x] **Una partita intera col solo mouse**: si può vincere con i clic e con le voci dei menu, senza scrivere niente. Il percorso
  è in `test/fixtures/mouse-victory.txt`, 566 comandi, e `test/mouse-victory.test.mjs` lo rigioca controllando che ognuno sia offerto
  da un clic o da un menu.
- [ ] **Che cosa chiede ancora la tastiera**:
  - [ ] le domande del gioco, come `WHICH CABBIE ?`: le risposte possibili potrebbero essere pulsanti;
  - [ ] le frasi libere, cioè tutto ciò che si può dire e che nei menu non c’è.
- [ ] **Selettore di difficoltà a più strati**, «a cipolla»: ogni livello accende un gruppo di aiuti in più rispetto a quello
  prima. In alternativa al selettore, un **pannello su misura** dove gli aiuti si accendono e si spengono uno per uno.
  - Da decidere insieme: quali strati, e che cosa mettere in ciascuno. Candidati: clic sulle immagini, menu, suggerimenti
    dell’indagine, fumetti, Tab, TURBO, tempo che passa da solo, plastico, mappa, «no spoiler», «porte separate».
- [ ] **Vedere l’inventario**: che cosa Holmes ha con sé, a colpo d’occhio. Oggi si legge con `INVENTORY`, che costa un minuto di
  gioco, o nel menu del pulsante destro su Holmes.
- [ ] **Ridisegnare l’interfaccia**: togliere le scritte inutili o dannose e capire come usare bene tutti i pannelli.
- [ ] **Riordinare le opzioni**, in modo più razionale e facile da capire. Un gruppo raccoglie gli aspetti che si
  allontanano dall’originale o lo migliorano, ciascuno selezionabile: per esempio TURBO, Tab che completa le parole,
  Maiuscole+Invio, il tempo che passa da solo e, quando ci saranno, le «porte separate».
- [ ] **Modalità «no spoiler»**:
  - [ ] i plastici non sono accessibili;
  - [ ] la mappa c’è, ma ogni locazione appare solo dopo che è stata visitata;
  - [ ] la posizione dei personaggi non si vede;
  - [ ] non si vede nessun’altra informazione sullo stato interno del gioco.
- [ ] **Senza «no spoiler», scegliere voce per voce** che cosa vedere e che cosa no.
- [x] **Attendere con un pulsante**, idea di chi gioca, del 1º gennaio 2027: clessidra, «1 min» e «5 min» prima dell’orologio. Nella
  barra sotto l’immagine per ora non va altro: il resto si decide quando si ridisegna l’interfaccia.
- [x] **Le uscite che non si vedono**, segnalate da chi gioca il 1º gennaio 2027: in biblioteca (94), nella camera di Mrs Jones (101), sul suo
  pianerottolo (100) e nel cortile di Basil (60) la vista è cambiata, e la porta o la scala ora si vedono e si cliccano. Anche i
  cartelli di chi se ne va alle nostre spalle puntano dalla parte giusta.
- [x] **Il suggerimento sulla fumeria**, segnalato da chi gioca il 1º gennaio 2027: «MAJOR FFOULKES VISIT OPIUM DEN» compare solo dopo che
  Holmes è stato nella fumeria.
- [x] **Le domande suggerite troppo presto**, segnalate da chi gioca il 2 gennaio 2027: il menu offriva a Daphne il maggiore e Tricia dall’inizio, e a
  ciascuno solo ciò che sa. Ora una domanda compare quando si scopre il nome, e si può fare a chiunque potrebbe sapere
  ([I suggerimenti dell’indagine](illustrated/README.md#i-suggerimenti-dellindagine)). Anche nella soluzione raccontata Holmes chiede del
  maggiore solo dopo averlo incontrato.
- [x] **La lente davanti a Watson**, segnalata da chi gioca il 1º gennaio 2027 nella camera di Basil: chi è più lontano ora è disegnato prima, e lì Watson si è
  spostato dal pianoforte.
- [x] **Chi se ne va, e dove**, idea di chi gioca, del 1º gennaio 2027: un cartello con nome e direzione sull’uscita presa
  ([Chi se ne va](illustrated/README.md#chi-se-ne-va)).
- [x] **Fumetti di chi non si vede**, difetto trovato da chi gioca il 1º gennaio 2027: al ponte, alla fine del giro di Lestrade,
  Straker parla nel minuto in cui se ne va. L’immagine era già quella senza di lui. Ora ci resta finché parla.
- [x] **Il fumetto di chi è nel cab**, difetto trovato da chi gioca il 2 gennaio 2027: il maggiore saliva, e per dire al cocchiere dove andare tornava in piedi
  sulla strada. Ora il fumetto esce dalla carrozza, che parte quando ha finito. Vale per chiunque parli da una carrozza
  ([I fumetti](illustrated/README.md#i-fumetti)).
- [x] **Chi è nel cab con Holmes**, difetto trovato da chi gioca il 2 gennaio 2027: senza Watson, Lestrade stava in mezzo e più indietro. Ora gli siede accanto.
- [x] **La fine della partita**, idea di chi gioca, del 2 gennaio 2027: chi dice le ultime parole resta nell’immagine, ovunque sia Holmes, e poi compare
  «GAME OVER» o «Congratulazioni!» con i pulsanti per riprovare o caricare una partita ([La fine della partita](illustrated/README.md#la-fine-della-partita)).
  - [x] **Chi spara e chi cade**, chiesto da chi gioca il 2 gennaio 2027: il maggiore ucciso da Lestrade, Holmes ucciso da Basil nei suoi tre aspetti,
    e Watson in ginocchio accanto a lui ([le figure](illustrated/characters.md#chi-spara-e-chi-cade-nei-finali)).
  - [x] Nell’ingresso e nella biblioteca di Camden Street il corpo non si vedeva: il pavimento è troppo corto. Ora Holmes è caduto a sedere, contro lo
    stipite o contro la poltrona. Disegno approvato da chi gioca il 2 gennaio 2027.
- [x] **Il buio senza lampada**, difetto trovato da chi gioca il 1º gennaio 2027: di sera Baker Street è buia, e senza lampada non si entrava a
  prenderla. Ora la versione illustrata comincia con la notte moderna, in cui si vede dappertutto
  ([I luoghi bui di notte](LUOGHI-BUI.md#le-due-notti)).
- [x] **La notte fedele, e il selettore fra le due**, idea di chi gioca, fatta il 2 gennaio 2027: la regola dell’originale, ma che si veda. Case al buio,
  strade piene di nebbia, e il cerchio di luce della lampada, in mano a Holmes o a Watson, o delle lanterne di un cab. Si sceglie con «Notte», e il menu
  «Debug, luce» la mostra ([la notte fedele](LUOGHI-BUI.md#la-fedele)). Nebbia, pose e colori sono nostri: da giudicare.
  - [x] Al buio le altre persone sono sagome scure, di cui si vede solo la forma: idea di chi gioca, fatta il 2 gennaio 2027. Prima non si vedevano.
  - [ ] Nei modelli 3D la notte è una sola, la moderna.
  - [ ] Se la lampada ce l’ha un personaggio che non è Holmes né Watson, si vede la luce ma non la lampada.
- [x] **Watson nel teletrasporto**, chiesto da chi gioca e fatto il 2 gennaio 2027: nell’atlante, «Porta anche Watson» sposta anche lui, con ciò che
  ha in mano, nel luogo su cui si clicca. All’inizio è spenta. Vale per la riscrittura, per la versione illustrata e per l’originale con il ponte.
- [x] **Uscite cliccabili, quelle sicure**: 150 su 199, con le persone che scrivono il loro nome dov’è il cursore
  ([Cliccare nelle immagini](illustrated/README.md#cliccare-nelle-immagini)).
- [x] **Freccia in basso per l’uscita alle spalle**, idea di chi gioca: altre 40 uscite, dove fuori dal quadro ce n’è una sola.
- [x] **Cab cliccabili**, idea di chi gioca: un clic fa salire Holmes (`CLIMB INTO CAB`), anche sul cab della polizia.
- [x] **Treni cliccabili, e scendere con un clic**, idee di chi gioca: il treno fermo al nostro binario dà `CLIMB INTO TRAIN`;
  da dentro, la porta del treno e i finestrini del cab danno `CLIMB OUT`, solo da fermi.
- [x] **Uscite cliccabili, le ultime 8**: quelle nascoste o troppo di sbieco (60 N, 67 S, 73 W, 94 N, 100 DOWN, 101 E) e le due
  fuori dal quadro nello stesso sentiero (79 NW e 79 SW) hanno una freccia. Sono 198 su 199: 69 N porta dove porta già la
  scala, che si può cliccare.
- [x] **Fumetti**, esperimento, idea di chi gioca: un’opzione spenta all’inizio. Quando un personaggio parla le sue parole
  compaiono sopra la testa, e si va avanti con un clic ([I fumetti](illustrated/README.md#i-fumetti)).
  - [x] I pensieri di Holmes, idea di chi gioca, del 29 dicembre 2026: ciò che scopre da solo (esaminare, contare i soldi,
    guardare attraverso una porta, l’inventario) e i comandi rifiutati, con i pallini al posto della punta.
  - [x] **Holmes con la lente**, idea di chi gioca, del 29 dicembre 2026: mentre esamina qualcosa va accanto alla cosa,
    in prospettiva e girato verso di lei, e si china con la lente d’ingrandimento finché c’è il fumetto. Vale per tutti i luoghi
    e tutte le cose che si vedono. La lente sta sempre nella mano destra.
  - [ ] Da decidere: gli avvenimenti senza parole, come Watson che rianima il poliziotto, potrebbero avere una didascalia.
  - [ ] Decidere, dopo averli usati, se restano così.
- [x] **Oggetti cliccabili**, idea di chi gioca: si illuminano col loro nome sopra, e il clic lo scrive nel comando.
- [x] **Menu del pulsante destro**, idea di chi gioca, del 28 dicembre 2026: su persone, oggetti, uscite, cab e treni compaiono i
  comandi adatti; `SAY TO …` apre un fumetto su Holmes dove scrivere; sulla strada c’è `HAIL CAB`
  ([Il menu del pulsante destro](illustrated/README.md#il-menu-del-pulsante-destro)).
  - [x] **Domande e affermazioni dell’indagine**, chieste il 29 dicembre 2026: che cosa domandare a ciascuno, che cosa sostenere con
    Lestrade e con Watson, dove farsi portare in cab. È l’opzione «Suggerimenti», spenta all’inizio
    ([I suggerimenti dell’indagine](illustrated/README.md#i-suggerimenti-dellindagine)).
  - [x] **Portman, Camden e Sidmouth Street** nell’elenco del vetturino solo dopo averle scoperte. Le altre sette ci sono sempre.
  - [x] **Elenco delle destinazioni** (per esempio Leatherhead: `GO TO KINGS CROSS ROAD`): deciso il 29 dicembre 2026 di non farlo.
    Al suo posto c’è il [foglio degli orari](illustrated/README.md#il-foglio-degli-orari) che stava nella scatola del gioco.
  - [x] **`WAIT UNTIL …`** nel menu di Holmes, sempre: aspettare un’ora precisa serve per vincere.
- [x] **L’altra banchina quando c’è un treno**, difetto trovato da chi gioca: ora si illumina e si clicca lo stesso.

## 3. Le immagini

- [x] **Anello di Daphne**: deciso il 27 dicembre di non disegnarlo. Il gioco non ne parla.
- [x] **La finestra sopra il portone del 221B**: ora è quella del pianerottolo, senza le tende verdi di Holmes
  ([pianta](illustrated/locations/baker-street.md#la-pianta-e-il-modellino)).
- [x] **Tende di Portman Street e di Baker Street**: ora stanno dietro i listelli dei vetri, come si vedono da fuori.
- [x] **Il corpo nella biblioteca dei Jones**, difetto trovato da chi gioca: Holmes lo copriva e guardava dall’altra parte. Ora
  nessuno gli sta davanti e tutti guardano il divano.
- [x] **Tende davanti a un indizio**, difetto trovato da chi gioca il 2 gennaio 2027: di notte le tende chiuse coprivano la finestra della camera di
  Basil a Leatherhead, che non si poteva più indicare né cliccare. Lo stesso succedeva in Camden Street, alla finestra da cui si entra. Ora le tende di
  queste due finestre restano legate. Controllati oggetti, porte e finestre di tutti i 104 luoghi in ogni luce: nessun altro resta coperto.
- [x] **Persone davanti agli indizi**, difetto trovato da chi gioca nella camera di Basil: Holmes copriva la finestra, e si poteva
  cliccare solo sui listelli. Ora è libera e si clicca tutta, vetri compresi. Controllati Holmes, Watson e Lestrade in tutte le
  stanze con oggetti: spostati anche per i vestiti insanguinati, il cassetto di Mr Brown, la libreria dei Jones e il passaggio
  nella siepe, che ora si clicca per intero.
- [x] **Tastiera del pianoforte di Basil**, difetto trovato da chi gioca, del 29 dicembre 2026: tasti troppo lunghi e neri invisibili.
  Rifatta a misura vera, sul modello di due Broadwood del Metropolitan Museum. Corretto anche il pianino di Sidmouth Street.
- [ ] **Revisione dei personaggi**, cominciata il 31 dicembre 2026 da chi gioca.
  - [x] **Il naso di Holmes**: aquilino, scelto fra quattro proposte. Rifatto anche il viso di tre quarti, sul modello di
    quello di profilo; vale anche per il cinese e per il vecchio. Il 1º gennaio 2027 corretta l’attaccatura, difetto trovato
    da chi gioca: di tre quarti il dorso nasce dal sopracciglio sinistro di Holmes, non più dal destro.
  - [x] **Il bastone di Holmes cambiava mano**, difetto trovato da chi gioca, del 29 dicembre 2026: Holmes che guarda a sinistra
    è il disegno di Holmes che guarda a destra, riflesso. Ora sta sempre nella sinistra, così la destra è libera. In treno e
    da vecchio le mani sul bastone sono due, e con la lente era già a sinistra.
  - [x] **Le maniche coprivano i baveri**, difetto trovato da chi gioca il 1º gennaio 2027 guardando Holmes in vestaglia. La
    manica cominciava con un’estremità tonda disegnata sopra il petto. Ora è cucita alla spalla. Corretti anche Watson,
    Lestrade, Straker, Basil, il maggiore, i due agenti, il cinese, il vecchio, i cabbie, la cameriera e la cuoca.
  - [x] **Mani e polsini**, revisione chiesta da chi gioca il 1º gennaio 2027: dita di numero sbagliato, pose aperte che nessuno
    terrebbe, polsini vuoti, la sigaretta di Basil al contrario. Rifatte tutte, nelle 75 pose del catalogo e in quelle con la
    lente, con uno scheletro in tre dimensioni (`illustrated/art/hands.mjs`) e una misura diversa per ogni personaggio.
  - [x] **Che cos’altro cambia mano**: bastoni, fede, fascia degli agenti, fiore, abbottonature, attrezzi e numeri ora restano dal loro
    lato anche nelle figure girate ([le fonti](illustrated/ACCURATEZZA-STORICA.md#che-cosa-sta-a-destra-e-che-cosa-a-sinistra)).
  - [x] **Il giornale di Watson**: sottobraccio la mano lo regge da sotto; quando lo legge i pollici stanno dietro il foglio.
  - [x] **Il corpo in biblioteca**, segnalato da chi gioca il 1º gennaio 2027: rifatti la testa, di spalle, e tutto il resto dal collo in giù.
  - [x] **Le cravatte**, segnalate da chi gioca il 1º gennaio 2027: finivano sul petto. Ora entrano nel panciotto.
  - [x] **Gli agenti con i corpi in braccio**, chiesto da chi gioca il 1º gennaio 2027: dalle tre del lunedì, con l’elmetto in testa.
  - [x] **L’agente tramortito, in più parti**, chiesto da chi gioca il 1º gennaio 2027: una scena che va avanti col mouse. L’agente a terra, Straker che si
    china e lo rianima, l’agente in piedi che racconta. Una scena simile per il colpo del maggiore
    ([come funziona](illustrated/README.md#le-scene-in-più-parti)).
- [ ] **Comparse** nei luoghi pubblici che sembrano vuoti: strade, stazioni, binari. Idea di chi gioca, del 27 dicembre
  2026: passanti (uomini, donne, bambini), animali, addetti. Potrebbero cambiare a caso ogni volta che si rientra nella
  locazione, e variare nel corso della giornata: ore di punta, notte e così via.
  - Da decidere insieme, prima di disegnare: come distinguerle dai personaggi del gioco, che il testo nomina e a cui si
    può parlare; quante e quali a ogni ora, luogo per luogo. Il loro caso va tenuto separato da quello del gioco, perché le
    partite non cambino.
- [x] **Altre ore del giorno**, idea di chi gioca: alba, pomeriggio e sera, oltre alla mattina e alla notte. Le ore sono
  quelle del gioco ([Le ore](illustrated/README.md#le-ore)).
  - [x] Anche nei plastici, con lo stesso sole delle immagini e con le ombre.
- [ ] **Pioggia notturna**, idea di chi gioca, del 28 dicembre 2026. Per più avanti, insieme ai rumori ambientali, e come
  opzione che si può spegnere: nel gioco la pioggia non c’è.
  - Solo di notte, dalle 20 alle 5, per esempio fra lunedì e martedì. Di giorno il testo la smentirebbe: dalle 6 alle 19 in
    cab «the sun shines through the windows onto your face», e nel salotto di Holmes il sole entra la mattina e svanisce
    la sera.
  - Da disegnare: cielo coperto al posto di luna e stelle, anche dalle finestre; terreno bagnato con i riflessi dei
    lampioni; gocce sui vetri; pioggia in movimento; chi sta fuori, come i poliziotti ai cancelli.
- [x] **Mrs Jones con i capelli sciolti dopo la confessione**: disegnata il 26 dicembre, approvata il 27.
- [x] **Tutti i luoghi del gioco**: 104 immagini, ognuna in cinque luci.
- [x] **Tutti i personaggi**, con il [catalogo](illustrated/characters.html).

## 4. Il suono

Idee di chi gioca, del 27 dicembre 2026. Oggi la versione illustrata è muta.

- [ ] **Colonna sonora**, partendo dalla musica della versione per Commodore 64, nel formato SID.
  - Da vedere prima: come suonarla nella pagina, e di chi sono i diritti, perché il sito è pubblico.
- [ ] **Rumori ambientali e di fondo**, luogo per luogo.
- [ ] **Rumori per eventi particolari**, per esempio un colpo di pistola.

## 5. Il gioco

- [ ] **Opzione «porte separate»**, più in là. Spenta all’inizio: senza, il gioco resta fedele all’originale. Le cause sono
  spiegate in [Porte condivise](PORTE-E-NOTIFICHE.md). Corregge tre cose:
  - [ ] ogni edificio ha le sue porte: aprirne una non ne apre altre altrove;
  - [ ] in casa Brown `SIDE DOOR` e `BEDROOM DOOR` rispondono al loro nome;
  - [ ] la porta fra il salotto e la cucina di Tricia si può aprire e chiudere da lì.
- [ ] **Due cab in viaggio insieme**, un difetto dell’originale, trovato il 29 dicembre 2026 e per ora conservato. Se un cab con
  un altro passeggero parte mentre Holmes è già in viaggio nel suo, la destinazione di quel cab va persa: Lestrade finisce per
  sempre in un treno, Basil nell’ingresso di Baker Street, e la partita non si può più vincere. Con Lestrade succede
  uguale nel programma del 1984 ([Trasporti](TRASPORTI.md)). Per evitarlo basta partire prima o dopo di loro.
  Chi gioca ha deciso, il 29 dicembre 2026, che va corretto; prima però vuole capire perché succede.
  - [ ] **Studiare la causa nel codice del 1984**: quale variabile viene riusata, o quale valore finisce al posto di un altro.
    Seguire nell’emulatore la partenza del secondo cab, istruzione per istruzione, fino al byte sbagliato, e raccontarlo in un
    documento. C’è già una traccia da verificare ([Trasporti](TRASPORTI.md)).
  - [ ] **Correggerlo**, e decidere come: con un’opzione, come le porte, o sempre.
- [ ] **L’agente svenuto che parla.** Trovato il 1º gennaio 2027. Chi arriva al cancello di Mrs Jones per la prima volta dopo il colpo del maggiore si sente
  dire dall’agente a terra `I am sorry sir but I have my orders, no one is to get by.` Provato nel nostro motore con tre partite. Da verificare
  nell’emulatore se succede anche nel programma del 1984.
- [ ] **SAVE, LOAD, PAUSE, PRINT e NOPRINT dopo AND.** È l’unico dei sei casi limite che si può riprodurre senza
  imitare un guasto. Capita di rado.

## 6. Le verifiche

- [ ] **La serie completa delle prove su GitHub.** Da quando è a richiesta, dal 25 dicembre, non è mai partita.
- [ ] **Aspetto del testo sullo schermo.** Il confronto delle 875 prove riguarda parole, regole e stato del mondo.
  Spazi, a capo e scorrimento sono verificati solo su alcuni percorsi. Si può usare lo stesso metodo affiancato,
  confrontando le righe mostrate.
- [ ] **Statistiche del generatore sostitutivo** (`results/substitute-random`): da rimisurare, sono precedenti alle
  ultime correzioni delle regole.
- [ ] **Altre partite affiancate** con semi e comandi diversi. L’ultima misura ha trovato ancora due difetti. È un
  lavoro ripetibile, senza una fine precisa.
- [ ] **File TAP**: mai provato su un altro emulatore o su uno Spectrum vero.

## 7. La conoscenza dell’originale

- [ ] **Mappa della memoria**: restano 975 byte sconosciuti in 48 zone (la più grande `$9B0A`–`$9B7E`, 117 byte) e 305
  documentati solo in parte. Solo 51 dei 975 sono zeri.
- [ ] **Il minuto del finale anticipato.** Nel percorso di vittoria quel finale può arrivare qualche comando prima o
  dopo nei due motori; la causa non è stata cercata. [Dossier](BIVI-PERCORSO-VITTORIA.md).

## Chiuso senza farlo

- **Identità byte per byte del generatore casuale.** Sullo Spectrum vero la partita dipende dai tempi dei tasti, quindi
  quell’identità non ha un bersaglio reale. Decadono anche le tre voci che la inseguivano: Portman Street oltre giovedì
  alle 13:00, i frame degli annunci di altri veicoli e finestre, altre interazioni e seed nel profilo «Esatto».
- **Gli altri cinque casi limite**: lì l’originale si guasta, si blocca o risponde per un accidente di memoria. Restano
  dichiarati, non imitati.
- **I cinque testi mai comparsi** (il sesto è uscito il 2 gennaio 2027): presenti in entrambi i motori, nessuna strada trovata per farli uscire.
- **Copia del mondo a ogni minuto** (`driver.clock` in `game.mjs`): circa metà del tempo di un’attesa; serve a mostrarla
  e interromperla.
