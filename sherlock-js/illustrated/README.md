# Versione illustrata

Schermo diviso: sopra l’immagine della locazione, sotto il testo. Le regole del
gioco sono quelle di `src/`; qui ci sono le immagini e la pagina che le mostra.

- **Giocare con la mappa a fianco**: `npm start`, poi **Nuovo · JavaScript
  illustrato** nel menu Motore della pagina generale (`/?engine=illustrated`).
- **Giocare a schermo intero**: `/illustrated/`.
- **Guardare solo le immagini**: `/illustrated/gallery.html`. «Tutte insieme» le mostra in una
  pagina sola, nella luce che si sceglie (`?scene=all&light=evening`). Da un’immagine si passa alla precedente e alla
  successiva con i pulsanti sotto o con i tasti ← e →; con ↑ e ↓ si cambia l’ora, dall’alba alla notte. Dopo l’ultima
  si ricomincia dalla prima.
- **Guardare i personaggi**: `/illustrated/characters.html`. Tutti in fila, con le altezze a confronto, e poi
  uno per uno con ogni posa; da ogni posa si passa al luogo in cui si vede (`?who=basil`).
  Holmes e Basil hanno due modi di tenere il bastone: nel gioco `picture.mjs` ne sceglie uno per ciascuno a ogni
  arrivo, quello raro una volta su cinque (`SHAFT`), senza toccare il generatore casuale della partita; nella
  galleria si sceglie a mano (`cane=shaft`).
- **I modellini**: `/illustrated/model-3d.html`, le aree disegnate in tre dimensioni, con le locazioni al loro
  posto. Servono a preparare le immagini, e seguono la partita aperta con i personaggi e gli oggetti dove
  sono in quel momento. Vedi [I modellini](#i-modellini).

## Come la pagina sceglie l’immagine

`stage.mjs` legge lo stato del gioco e decide che cosa mostrare; `picture.mjs` lo
disegna. Li usano due pagine, e nessuna cambia le regole:

- `page.mjs` prepara il pannello sinistro della pagina generale e le consegna
  l’immagine (`globalThis.sherlockStage`); comandi, mappa, salvataggi e partita
  sono quelli di `src/app.mjs`. Lo schermo «Compatibilità ZX Spectrum» qui non
  c’è: se era acceso, tornando al motore JavaScript va riacceso;
- `play.mjs` è la pagina a schermo intero, con il suo testo.

Tutte e due raccontano la partita al plastico: nella pagina generale con **Grafo | Plastico** sopra
l’atlante, in quella a schermo intero con il pulsante «Plastico», che lo apre in un’altra finestra.
La finestra resta collegata anche quando la pagina del gioco viene ricaricata.
`area/live.mjs` manda a chi ascolta, nello stesso browser, l’ora e il posto di personaggi, oggetti e
treni; non cambia nessuna regola e niente esce dal browser. Il motore JavaScript senza immagini e
l’originale Z80 non sono collegati.

### I modellini

Ogni area sconnessa dalle altre ha il suo: il gioco non dice quanto è lontana una dall’altra. Per ora ci sono
[Leatherhead](locations/leatherhead-area.md), [Baker Street](locations/baker-street.md#la-casa), [Portman Street](locations/portman-street.md),
[Camden Street](locations/camden-street.md), [Sidmouth Street](locations/sidmouth-street.md),
[Parliament Street](locations/parliament-street.md), [Slater Street](locations/slater-street.md),
[King’s Cross](locations/kings-cross.md#la-pianta-e-il-modellino), [Aldersgate](locations/aldersgate.md), [Paddington](locations/paddington.md), [Victoria](locations/victoria.md) e [Old Mill Road](locations/old-mill-road.md), in una pagina sola.
Baker Street e King’s Cross sono state disegnate prima dei modellini: lì è la pianta che segue le immagini. Ora ogni luogo del gioco ha il suo.

- **«Segui Holmes»** tiene la vista dove è lui, e quando cambia area cambia anche il modellino. Se è in un posto che
  non ha ancora un modellino, resta quello di prima e una riga dice dove si trova.
- **Il menu «Area»** ne sceglie uno a mano. Se Holmes non è lì, «Segui Holmes» si spegne: altrimenti il suo prossimo
  passo porterebbe via il modellino. Riaccendendolo si torna da lui. Lo stesso succede scegliendo, nell’elenco dei
  personaggi, qualcuno che è in un’altra area.
- **Indirizzi**: `?area=baker`, `?area=portman`, `?area=camden`, `?area=sidmouth`, `?area=parliament`, `?area=slater`, `?area=aldersgate`, `?area=paddington`, `?area=victoria`, `?area=oldmill`, `?area=leatherhead`, con `room=47`, `view=eye`, `light=evening` (una delle cinque luci), `follow=no`. I vecchi
  indirizzi `leatherhead-3d.html` e `portman-3d.html` portano qui.
- **La luce** è quella dell’ora della partita, una delle [cinque](#le-ore), con lo stesso sole delle immagini; il menu «Luce»
  ne mostra un’altra, finché nel gioco non cambia. I colori sono in `area/lights.mjs`. Le ombre seguono il sole: all’alba e
  alla sera sono lunghe più di sette volte l’altezza delle cose. Con «Guarda da qui» si vedono il cielo, il sole o la luna.
- **Quando si prepara**: nella pagina del gioco il plastico si carica da solo, nascosto, appena la prima immagine è pronta, e
  parte dall’area dove si trova Holmes. Le altre aree le costruisce intanto `area/mason.mjs`, in un processo a parte che non
  rallenta la partita; `area/pack.mjs` mette i volumi nella forma che serve alla scheda grafica. Finché è nascosto, il
  plastico non segue ogni mossa: si aggiorna quando ricompare.
- **Aggiungerne uno**: la pianta in un file suo, elencata in `area/plans.mjs` (per Londra basta dare case, strade e punti di
  vista a `area/city.mjs`, e i volumi a `area/town-solids.mjs`); volumi, parole, inquadrature e pulsanti
  in `area/areas.mjs`; dove si può stare e quali oggetti ci sono in `area/cast.mjs`. Il menu si riempie da solo.
  `test/leatherhead-live.test.mjs` controlla che ogni area sia completa e che nessuna uscita del gioco le unisca;
  `test/london-areas.test.mjs` che porte e direzioni siano quelle del gioco, in ogni area di Londra.

- **Cedere il turno**: Maiuscole+Invio a riga vuota fa passare un minuto di gioco senza scrivere niente. Con «Il tempo passa
  da solo», spenta all’inizio, succede anche senza chiederlo: vedi [La finestra dei comandi](../FINESTRA-COMANDI.md#il-tempo-passa-da-solo).
- **Attendere**: accanto all’orologio, sotto l’immagine, una clessidra e due pulsanti, «1 min» e «5 min». Danno al gioco i comandi
  che si potrebbero scrivere: `WAIT`, che dura cinque minuti, e per uno solo `WAIT UNTIL` con il minuto dopo. La riga che si stava
  scrivendo resta. Il codice è in `waiting.mjs`.
- **Scrivere**: con l’opzione «Tab completa le parole» il tasto Tab finisce la parola che si sta scrivendo, vedi
  [La finestra dei comandi](../FINESTRA-COMANDI.md).
- **Cliccare**: su un’uscita, un cab, un treno, una persona o un oggetto, vedi [Cliccare nelle immagini](#cliccare-nelle-immagini). Col
  pulsante destro si apre un menu di comandi, vedi [Il menu del pulsante destro](#il-menu-del-pulsante-destro).
- **Luogo**: la scena con lo stesso numero di stanza in `images/scenes.json`. Se
  non c’è, un cartello col nome del luogo: il gioco continua lo stesso.
- **Luce**: cinque, con gli orari delle fasce che il gioco usa già nei suoi testi (`World.timeClass`): alba dalle 6,
  mattina dalle 7, pomeriggio dalle 13, sera dalle 19, notte dalle 20 alle 6. Solo di notte, per le regole dell’originale, è buio.
  Nella pagina generale il menu «Debug, luce», sotto le opzioni in alto, mostra tutti i luoghi nella luce che si sceglie:
  cambia solo l’immagine, non l’ora né le regole, e la scelta resta finché la scheda è aperta. «Notte» è quella scelta fra le due. Vedi [Le ore](#le-ore).
- **Oggetti**: visibili finché nessuno li porta o li indossa.
- **Porte e orologi**: seguono lo stato delle porte e l’ora del gioco. La porta
  d’ingresso di Baker Street può aprirsi e chiudersi da sola: nel gioco è la
  stessa di altre due case, vedi [Porte condivise](../PORTE-E-NOTIFICHE.md).
- **Le due notti**: nell’originale di notte, senza lampada, 68 luoghi su 105 sono bui. Con «Notte: moderna» si vede sempre, ed è una nostra
  differenza; con «Notte: fedele» la regola è quella dell’originale, con case al buio, strade nella nebbia e il cerchio di luce della lampada o dei cab. La
  scelta vale per l’immagine e per il gioco insieme. Tutto è spiegato in [I luoghi bui di notte](../LUOGHI-BUI.md#le-due-notti).

- **Personaggi**: tutti quelli del gioco. Holmes, con l’identità del momento, Watson, Lestrade, Straker, Daphne Strachan,
  Tricia Fender, Basil Phipps, il maggiore Ffoulkes, i tre domestici dei Brown e l’agente tedesco: in piedi, seduti in un cab o in un treno; Holmes e Watson anche in una poltrona,
  uno in braccio all’altro se la dividono; Basil e Daphne anche nel loro letto, quando il gioco li trasforma in
  *sleeping basil phipps* e *sleeping daphne strachan*; Daphne anche sul divano, la sera in vestaglia, e in lacrime
  quando il testo lo dice (`hear` in `picture.mjs`). I due agenti di Leatherhead, 11 e 12, stanno nei cancelli che
  sorvegliano; l’11 si vede a terra dopo il colpo del maggiore, e poi con la testa fasciata. Tricia si vede dove Holmes la porta; quando confessa, il gioco mette al suo posto
  Mrs Jones, e l’immagine cambia con lui. Il giardiniere in casa tiene il cappello in mano. I due corpi
  sono oggetti: spariscono quando gli agenti li portano via. Al buio si intravede solo
  Holmes, e degli altri c’è la sagoma. Vedi [I personaggi](characters.md).

- **Case di Leatherhead**: le 25 stanze di casa Brown, della casa di Basil e di casa Jones. Una porta aperta
  mostra la stanza accanto; ciò che sta in un cassetto, in una cassaforte o sotto un lenzuolo si vede quando
  lo si può vedere nel gioco. Vedi [Dentro le tre case](locations/leatherhead-houses.md).
- **Leatherhead all’aperto**: vicoli, cancelli, i nove sentieri del giardino dei Brown, il ponte e il ruscello. Con le
  stazioni e la strada sono disegnate tutte le locazioni della zona. Vedi
  [Vicoli, cancelli, giardino e ruscello](locations/leatherhead-garden.md).
- **Treni**: ai quattro binari di King’s Cross e ai due di Leatherhead si vedono finché prendono passeggeri,
  a questo binario e a quello di fronte. Un WAIT passa i suoi minuti in un attimo:
  un treno che arriva e riparte in uno solo resta comunque in vista tre secondi, poi
  si dissolve. Può quindi essere già partito, come dice il testo. Con TURBO, che salta
  molti minuti alla volta, può non vedersi. Vedi [King’s Cross](locations/kings-cross.md)
  e [Leatherhead](locations/leatherhead.md).
- **Dentro i treni**: appena Holmes sale vede lo scompartimento, quello della
  metropolitana o quello del treno per Leatherhead: decide il treno, non il binario. Dietro i vetri c’è una
  stazione finché è fermo, poi la galleria, la campagna o lo scalo merci. Vedi [Dentro i treni](locations/trains.md).
- **Cab**: i due hansom del gioco, ciascuno col suo cabbie. In Baker Street e in King’s
  Cross Road il primo
  che arriva sta davanti, il secondo dietro; se uno riparte l’altro resta dov’è.
  Appena Holmes sale si vede l’interno, in qualunque strada: fermo, o in viaggio
  nella stanza 1. Chi sale con Holmes gli sta accanto, e se c’è anche Watson si stringe fra i due. Vedi [L’hansom cab](locations/hansom-cab.md).
- **Cab della polizia**: il mercoledì aspetta in Main Street e porta a Old Mill Road. Dentro ci sono quattro posti, faccia a faccia; dal finestrino
  si vedono il paese, la campagna o il mulino. Se Holmes lo ordina all’agente, arriva anche a King’s Cross Road. Vedi [Old Mill Road](locations/old-mill-road.md).

Gli oggetti senza un livello e ciò che Holmes ha in mano
compaiono solo nel testo. Lo stesso vale per chi è dentro un cab che Holmes vede da
fuori e per chi è sul treno mentre lui è sul binario.

I file salvati sono gli stessi ovunque. La partita che resta nella scheda dopo un
ricaricamento è in comune fra motore JavaScript e versione illustrata della
pagina generale; quella a schermo intero ne ha una sua.

## Cliccare nelle immagini

Il mouse è un altro modo di scrivere: il gioco riceve lo stesso testo, e le regole non sanno nulla del clic. È
un’aggiunta nostra, l’originale non ce l’ha. Le decisioni sono in `pointing.mjs`, comune alle due pagine. Passando
sopra a ciò che si può cliccare, il contorno si illumina e un cartellino dice che cosa succederà. Quello di una persona,
di un cab o di un treno resta fermo lì sopra.

- **Uscite**: un clic su una porta, una scala, una strada, un sentiero o il binario di fronte dà il comando per andarci
  (`NORTH`, `UP`…). Se la porta è chiusa il primo clic la apre (`OPEN YOUR DOOR`) e il secondo la attraversa. Il
  cartellino dice solo la direzione, mai dove si arriva. Una riga lasciata a metà resta com’era, col cursore al suo posto.
- **Persone**: un clic scrive il loro nome dov’è il cursore, con lo stesso nome che usa il gioco in quel momento
  (`TRICIA FENDER` diventa `MRS JONES`). Aggiunge gli spazi che mancano e nessun altro, finisce un nome cominciato
  (`SAY TO WAT` → `SAY TO WATSON`), prende il posto di ciò che è selezionato e segue le maiuscole della riga. Holmes è
  `ME`; quando è travestito il gioco non lo riconosce più così, e il clic scrive `CHINA MAN` o `OLD MAN`. Si possono
  cliccare anche i cocchieri e l’agente a cassetta. Se una persona sta davanti a una porta, vince la persona.
- **Oggetti**: un clic scrive il loro nome, come per le persone (`EXAMINE |` diventa `EXAMINE OIL LAMP`). Rispondono quelli del
  gioco che sono disegnati e che in quel momento il gioco vede da qui: `state.visible` decide, non il disegno. Quindi un
  biglietto ancora da trovare o una cassaforte chiusa non rivelano niente, ciò che si intravede in un’altra stanza non
  risponde, e i mobili che il gioco non conosce nemmeno. Il nome sta sopra l’oggetto; sull’acqua del torrente, che prende
  mezzo quadro, segue il mouse. Un oggetto nascosto da un altro non risponde; quelli piccoli, come un biglietto, rispondono
  anche da poco lontano. Il giornale in mano a Watson è un oggetto e vince su di lui: il gioco non lo lascia esaminare
  finché lo tiene, ma si può chiedere (`SAY TO WATSON "GIVE ME DAILY CHRONICLE"`). Il biglietto nel camino di Basil
  si chiama `BURNING NOTE`, nome che il gioco scrive ma non capisce: il clic scrive `NOTE`, che funziona. Nei disegni
  si riconoscono da `data-object`, `data-gate` e `data-thing`.
- **Cab**: un clic sulla carrozza o sul cavallo dà `CLIMB INTO CAB`, e Holmes sale; sul cocchiere scrive il nome, come sulle
  altre persone. Vale anche per il cab della polizia: il comando è lo stesso, tranne quando accanto c’è un hansom, e allora
  serve `CLIMB INTO POLICE CAB`. Con due hansom nella stessa strada il gioco fa salire sempre sul primo del suo elenco e non
  ha parole per scegliere l’altro: per questo si illumina quello, anche passando sul secondo.
- **Treno**: un clic su quello fermo al nostro binario dà `CLIMB INTO TRAIN`, finché il gioco accetta passeggeri: mentre
  riparte, e l’immagine lo mostra ancora per poco, non risponde più. Il vapore e la luce dei fanali non sono il treno.
- **L’altra banchina**: si illumina e si clicca anche quando c’è un treno, perché il gioco lascia passare lo stesso. Se il
  treno è al nostro binario risponde la parte che resta scoperta; se è a quello di fronte, un clic su di lui porta là.
- **Scendere**: da dentro, un clic dà `CLIMB OUT`: nei treni e nel cab della polizia sulla porta, nell’hansom, che ai lati
  non ne ha, su uno dei due finestrini. Solo da fermi: in viaggio il gioco risponde `YOU CANNOT CLIMB OUT`, e
  non si illumina niente. I contorni vengono dalle stesse misure con cui sono disegnati gli interni (`out` in `exits.json`).
- **Quali uscite**: solo quelle sicure. `area/exits.mjs` non misura i disegni: prende porte, scale e sentieri dalla pianta
  della loro area e li guarda dall’occhio dell’immagine, come fa il disegno. La stessa misura di `check.mjs` dice che cosa
  si vede davvero: un’uscita nascosta o troppo di sbieco non si illumina, e per lei c’è la freccia. I
  contorni stanno in `images/exits.json`, li scrive `node illustrated/build.mjs exits`, e una prova li ricalcola.
- **Le uscite che non si vedono**: passando in basso al centro compare una freccia. Vale per l’uscita alle spalle di chi
  guarda o di lato, e per quella che starebbe nel quadro ma è nascosta da un muro o da un mobile. Il clic fa come per le
  altre: apre la porta, anche se non si vede, poi la attraversa. La freccia è disegnata come se fosse sul pavimento e punta
  dove sta l’uscita secondo la pianta (`behind` in `exits.json`, in gradi). Quando è accesa vince su chi le sta sotto. Dove le
  uscite che non si vedono sono due (73 e 79) le frecce sono due, una accanto all’altra: quella puntata si accende,
  l’altra resta velata, e il cartellino dice la direzione.
- **Quante**: si arriva con un clic dovunque porti un’uscita del gioco. Su 199 ne manca una, il NORTH del corridoio a
  pianterreno dei Brown (69): porta dove porta già la scala, che si può cliccare.
- **Che cosa non si svela**: la libreria e la siepe si possono cliccare solo quando il passaggio è aperto. In una stanza
  buia non si clicca nessuna uscita e nessun oggetto, e da dentro un cab o un treno si può solo scendere. Finché sono chiuse, la
  libreria e la siepe danno solo il loro nome, che il gioco scrive già descrivendo il luogo.
- **Due porte senza nome**: `BEDROOM DOOR` e `SIDE DOOR` sono nomi che il gioco scrive ma non capisce
  ([perché](../PORTE-E-NOTIFICHE.md#due-porte-che-non-si-possono-nominare)). Dove c’è una porta
  sola il clic usa `OPEN DOOR`; nel corridoio e nello studio dei Brown risponde come quando lo si scrive (`I SEE NO
  BEDROOM THAT YOU CAN OPEN`): lì si apre con `OPEN ALL`. Nella camera dei Brown (73) la porta laterale non si vede e il gioco
  non ne riconosce il nome: la sua freccia dà direttamente `OPEN ALL`, che apre anche l’altra.

## Il menu del pulsante destro

Idea di chi gioca. Il pulsante destro su una persona, un oggetto, un’uscita, un cab, un treno o la strada apre un menu con i
comandi adatti; sul telefono si tiene premuto il dito. Ogni voce è un comando che si potrebbe scrivere, e il gioco riceve
quel testo: il menu non aggiunge regole. È un’aggiunta nostra, in `menu.mjs`, comune alle due pagine.

- **Persone**: `SAY TO WATSON "HELLO."`, `"FOLLOW ME."` (a Watson anche `"WAIT HERE."`), `FOLLOW WATSON`, e `SAY TO WATSON …`, che apre
  un fumetto su Holmes dove si scrive che cosa dire. Invio lo dice, Esc o la crocetta lo chiudono; Tab completa le parole e
  un clic su una persona o su un oggetto ne scrive il nome lì dentro. Per i due poliziotti `FOLLOW` non c’è: hanno lo stesso
  nome, e il gioco chiede sempre quale. Chi dorme o è tramortito è una cosa per il gioco, e ha il menu delle cose.
- **Cocchieri**: `PAY 6D. TO CABBIE` compare solo dopo che ha chiesto i soldi a Holmes, con la cifra che ha chiesto, e sparisce
  quando è pagato. Lo stato del gioco conserva il debito ma non a chi è stato chiesto: lo dice il testo (`creditor`). Da
  dentro il suo cab fermo c’è `SAY TO CABBIE "GO TO …"`, un fumetto già cominciato. Con due cocchieri nella stessa strada il
  gioco non capisce di chi si parla (`WHICH CABBIE ?`, `DON'T BE SILLY.`): resta così.
- **Oggetti**: `TAKE`, `EXAMINE`, `EXAMINE CLOSELY`, e secondo l’oggetto `SIT IN`, `OPEN` o `CLOSE`, `WEAR`, `COUNT`, `DROP`. Le voci vengono dalle
  regole che il gioco ha per quell’oggetto; `TAKE` non c’è per ciò che pesa più di quanto Holmes possa portare. Ciò che è in
  mano a un’altra persona si chiede: `SAY TO WATSON "GIVE ME THE DAILY CHRONICLE."`. Al buio, nella notte fedele, non si esamina niente.
- **Holmes**: `INVENTORY`, `WAIT`, `WAIT UNTIL …` con i prossimi quattro quarti d’ora e poi le ore, fino a mezza giornata, come alzarsi o scendere, il travestimento da togliere, e le cose che ha con sé, che nessuna
  immagine mostra: ognuna apre un altro menu.
- **Uscite, cab e treni**: ciò che fa il pulsante sinistro, e in più `LOOK THROUGH`, `CLOSE` ed `EXAMINE` quando servono.
- **La strada**: `HAIL CAB`, nelle dieci strade dove il gioco fa passare i cab (`data.cab.streets`) e finché non ce n’è già uno.
  Lì anche il pulsante sinistro apre il menu, perché la strada non ha altro da fare. Non si illumina, perché prende mezzo
  quadro: cambia solo il cursore. I contorni vengono dalla pianta, come quelli delle uscite (`street` in `exits.json`).
- **Che cosa non dice**: niente che l’immagine e il testo non dicano già. Una porta chiusa a chiave ha `OPEN` come le altre,
  e il menu non suggerisce le domande dell’indagine, se non si accende l’opzione qui sotto.
- **Tastiera**: frecce, Invio ed Esc; freccia a destra e a sinistra per i menu dentro il menu. Un clic fuori lo chiude e non
  fa altro.

`test/menu.test.mjs` prova nel gioco ogni comando di ogni menu, luogo per luogo.

### I suggerimenti dell’indagine

Idea di chi gioca: un’opzione delle due pagine («Suggerimenti»), spenta all’inizio e ricordata dal browser, perché arrivare da soli
alle domande giuste è parte del gioco. Il codice è in `inquiry.mjs`. Aggiunge al menu:

- **Domande**, `SAY TO … "TELL ME ABOUT …"`: compaiono quando Holmes scopre di che cosa chiedere, e si possono fare a chiunque
  potrebbe saperlo. Chi sa davvero lo si trova chiedendo.
- **Affermazioni**, `SAY TO … WHAT YOU THINK …`: le dodici tesi che Lestrade sa giudicare. A Watson si possono dire anche altre otto
  osservazioni, scelte da noi con parole che il gioco conosce: non contano per risolvere il caso.
- **Strade**, `SAY TO CABBIE "GO TO …"` e `"FURIOUSLY GO TO …"`: le strade dove il cab può andare, senza scriverne il nome. Sette ci
  sono sempre. Portman Street, Camden Street e Sidmouth Street compaiono quando si scoprono.

Quattro scelte nostre:

- **Una domanda si scopre, e non dice a chi farla.** Regola chiesta da chi gioca il 2 gennaio 2027. Prima il menu offriva a ciascuno
  soltanto ciò a cui sa rispondere, e subito: bastava aprirlo per sapere che Daphne conosce il maggiore e Tricia. Ora:

  | Domanda | Quando compare | A chi si può fare | Chi sa rispondere |
  | --- | --- | --- | --- |
  | `WHAT HAPPENED`, `YOUR ALIBI` | subito | Daphne, Basil, giardiniere, cuoca, cameriera, il maggiore, Tricia, Mrs Jones | tutti, tranne Tricia; il maggiore solo sull’alibi |
  | `YOUR ADDRESS` | subito | Daphne, Basil, il maggiore, Tricia | Basil e il maggiore |
  | `CASE` | subito | Straker, Lestrade, i due agenti | Straker |
  | `BASIL PHIPPS` | letto il suo nome, o incontrato | tutti i precedenti, e l’agente tedesco | la cuoca |
  | `MAJOR PERCIVAL FFOULKES` | letto il suo nome, o incontrato | tutti i precedenti | Daphne e il giardiniere |
  | `TRICIA FENDER` | letto il suo nome, o incontrata | tutti i precedenti | Daphne e Mrs Jones |
  | `BLOODSTAINED CLOTHES` | quando i vestiti sono lì da mostrare | tutti i precedenti | Tricia, cioè Mrs Jones |

  Chi non sa risponde `I am sorry I cannot help you with that.`, che è la frase del gioco. Nessuno si interroga su sé stesso. Il nome di Tricia
  è scritto in tre posti: l’etichetta dei vestiti, il biglietto nel doppio fondo del cassetto di Mr Brown e le lettere di ricatto. Quello del
  maggiore compare quando lui arriva; il biglietto dice solo `P. F.`. Gli argomenti sono gli otto per cui la tabella del gioco
  (`data.conversationTopics`) ha una risposta: su ogni altra cosa direbbero tutti di non sapere. Watson non c’è, perché sa quello che sa Holmes. Le
  persone nominate restano con la partita, come le strade. Chi gioca può sempre scrivere qualunque domanda.

- **Un indirizzo privato si scopre.** Vale dopo che il testo ha nominato la strada, o dopo esserci stati. Nel gioco lo dicono solo
  tre risposte: Daphne su Tricia (Portman Street), Basil sul suo indirizzo (Camden Street) e il maggiore sul suo (Sidmouth
  Street). Basil e Daphne si trovano dai Brown già lunedì mattina. Il maggiore arriva dai Jones lunedì verso le 13:30 e riparte
  verso le 14:30: così in nove partite con semi diversi. Chi conosce già il nome può scriverlo, e il vetturino ci va lo stesso.
  Le strade nominate restano con la partita, nella sua cronologia (`src/command-history.mjs`): passano per i salvataggi, per la
  scheda ricaricata e da una pagina all’altra. Una partita salvata prima di questa modifica conosce solo quelle visitate.

- **Le tesi compaiono con gli indizi.** Ognuna c’è solo dopo che Holmes ha saputo delle persone ed esaminato le cose di cui parla. Le iniziali
  `P. F.` del biglietto non bastano per accusare il maggiore: prima bisogna sapere chi è. Che
  frequenti la fumeria si può dire solo dopo esserci stati: è un’ipotesi, che lui conferma di notte. Aspettare la sua
  confessione di solito sarebbe tardi, perché Lestrade sta già arrivando.
- **Giuste e sbagliate stanno insieme.** Il menu non dice quali sono vere: lo dice Lestrade.

Con l’opzione accesa si può vincere senza scrivere niente. Lo prova `test/mouse-victory.test.mjs`, che rigioca una partita di 566
comandi (`test/fixtures/mouse-victory.txt`) controllando che ognuno sia offerto da un clic o da un menu.

## Il foglio degli orari

Nella scatola del gioco, col manuale, c’era un foglio con gli orari dei treni e le strade delle stazioni. Era il modo per sapere
che a Leatherhead si va da Kings Cross Road. Il pulsante «Orari» («Orari dei treni» nella pagina generale) lo apre sopra la pagina;
Esc, la croce o un clic fuori lo chiudono. C’è sempre, qualunque opzione sia accesa: non è un suggerimento. Mentre lo si legge il
tempo non passa da solo. Il codice è in `timetable.mjs`.

- **Il contenuto è quello stampato**, preso dalla trascrizione del manuale (`Sherlock manual.txt`): la linea di Leatherhead, la
  metropolitana e le strade delle quattro stazioni. Abbiamo completato le righe interrotte e corretto tre refusi evidenti: due
  partenze uguali all’arrivo e un `:46` al posto di `:41`. Il disegno del foglio è nostro.
- **I treni passano prima.** Nel gioco ogni treno arriva e parte due minuti prima dell’ora stampata, uno solo alla partenza da
  Paddington. È così anche nell’originale, provato nell’emulatore il lunedì mattina. Il foglio conserva gli orari stampati e una
  nota in fondo avverte.
- **Che cosa non dice.** Dove sta Scotland Yard, da quale binario si parte, e che la metropolitana gira anche nell’altro senso. Nel
  manuale non c’è, e si scopre giocando.

`test/timetable.test.mjs` confronta il foglio col manuale e con i treni del motore, minuto per minuto.

## I fumetti

È un esperimento, idea di chi gioca: un’opzione delle due pagine («Fumetti»), spenta all’inizio e ricordata dal browser.
Quando un personaggio parla, le sue parole compaiono in un fumetto sopra la testa, e la pagina aspetta. Un clic in
qualunque punto, Invio o la barra spaziatrice vanno avanti; Esc salta quelli che restano. In basso a destra c’è scritto
*continue ▸*, anche sull’ultimo. Se il discorso è lungo si divide in più fumetti, alla fine di una frase quando si può. Se
parlano in più persone i fumetti vengono uno dopo l’altro, nell’ordine del gioco. Poi torna la riga dei comandi, o
l’attesa riprende. Il codice è in `balloons.mjs`.

- **Il gioco non ne sa nulla.** Le parole vengono dal testo che ha già scritto, e quel testo resta intero al suo posto. Le
  regole, il caso e l’orologio non cambiano: durante un fumetto il tempo del gioco è fermo.
- **Chi parla** si ricava dalla frase: la prima persona nominata prima delle virgolette, con un verbo come *says* o
  *remarks*. Con un pronome («As he comes to he says») vale la prima persona del capoverso. È una nostra lettura del testo, non
  un dato del gioco: controllata su tutte le frasi del programma e su 150 testi raccolti giocando.
- **I pensieri di Holmes**, idea di chi gioca, del 29 dicembre 2026: ciò che Holmes scopre da solo, e che l’immagine non mostra,
  compare in corsivo sopra di lui, con tre pallini al posto della punta. Sono le risposte a `EXAMINE`, `EXAMINE CLOSELY`,
  `LOOK THROUGH`, `COUNT` e `INVENTORY`, compresi i biglietti che legge, e i comandi che il gioco capisce ma rifiuta, come
  `YOU CANNOT GO NORTH.` Le parole sono quelle del gioco: si toglie solo la frase che ripete il comando e il «You see»
  iniziale («The window. A very small piece of cloth is caught on the window frame.»). Se intanto qualcuno parla, come
  Lestrade al ruscello, il pensiero racconta quello che fa e le sue parole restano nel suo fumetto.
- **Holmes con la lente**, idea di chi gioca, del 29 dicembre 2026: finché c’è il pensiero di `EXAMINE` o `EXAMINE CLOSELY`,
  Holmes è accanto alla cosa, chino su di lei con la lente d’ingrandimento. Poi torna dov’era.
  - **Dove va**: davvero accanto alla cosa, dovunque sia nella stanza, nella strada o nel parco. Lì è grande quanto si è a quella distanza,
    è girato verso la cosa e tiene la lente sopra di lei. Un mobile più vicino a noi gli passa davanti, come a chiunque.
  - **Come si china** dipende da quanto è in alto la cosa: quasi dritto per una finestra, piegato per un tavolo o una serratura,
    con un ginocchio a terra per ciò che sta in basso, come il corpo sul divano. Il ruscello lo guarda dalla riva, il cab accanto
    alla carrozza e non al cavallo, il treno fermo al binario accanto alla locomotiva.
  - **I posti** li trova `art/spots.mjs` sulla pianta, quando si disegna la scena: sul pavimento, fuori dai mobili, dai muri e
    dall’acqua, dove il viso e la lente si vedono e la cosa resta scoperta il più possibile. Ne scrive fino a cinque per ogni cosa,
    come segni che non si vedono (`<g data-spot="102" data-put="x y scala verso posa costo"/>`), ognuno fra i pezzi già dipinti e
    quelli che gli stanno davanti. La pagina (`lens.mjs`) sceglie fra questi con le persone che ci sono in quel momento, così
    Watson non lo nasconde. Nelle poche scene che non passano da `art/pile.mjs`, come Baker Street e le strade, i posti li dà la scena.
  - **Ciò che ha con sé**, come i soldi o un biglietto, lo tiene davanti alla lente senza spostarsi. Ciò che sta in un mobile aperto e
    non si vede lo cerca nel mobile; ciò che un altro ha in mano lo guarda accanto a lui.
  - **Quando non si sposta**: di una porta alle nostre spalle non c’è niente da guardare, e resta in piedi com’è, solo col pensiero. Sono la
    porta a est della cucina dei Brown, quella semplice di Baker Street e del ripostiglio, la porta d’ingresso vista dal corridoio
    di sotto, la scala della camera di Basil e il cancello del suo cortile. Così anche da seduto, in cab e in treno.
  - La lente è sempre nella mano destra, anche quando è girato a sinistra: per questo ogni posa ha due disegni. Le pose sono
    in `art/lens.mjs`, i file in `images/lens/` (`node illustrated/build.mjs lens`), e la pagina li carica solo quando servono (`lens.mjs`).
- **Che cosa non è un fumetto**: la descrizione dei luoghi, ciò che dice Holmes, quello che si vede già (aprire, prendere,
  camminare), gli avvenimenti senza parole e gli errori di scrittura del comando. Un biglietto letto ad alta voce da un altro
  resta dentro il discorso di chi lo legge.
- **Dove sta**: sopra la testa se c’è posto, altrimenti di fianco e largo quanto lo spazio che c’è, spostato per non coprire le altre facce. Se chi parla non è
  nell’immagine (è buio) il fumetto sta in basso, senza punta, con il nome. Chi parla da dentro una carrozza che si vede da fuori ha il fumetto che esce dalla carrozza, col suo nome perché lui non si vede:
  ogni disegno di carrozza dice dov’è il suo posto (`data-seat`). Se la carrozza parte in quel turno resta finché lui parla, e nessuno torna in piedi sulla strada. Dai treni si sente solo la voce. Chi parla e poi se ne va nello
  stesso turno parla nell’immagine di prima. Se invece Holmes arriva proprio mentre l’altro se ne va, come Straker al ponte alla fine del
  giro di Lestrade, l’immagine lo mostra finché parla (`stillHere` in `stage.mjs`), poi lo toglie. Dei due agenti e dei due cocchieri con lo stesso nome conta quello che si vede.
- **Con TURBO non ci sono**: serve a far passare in fretta ciò che non interessa seguire.

## Le scene in più parti

Due fatti del lunedì, al cancello di Mrs Jones, il gioco li racconta in una riga sola, e nell’immagine se ne vedeva soltanto la fine. Ora, se Holmes
è lì, succedono in tre parti, e si va avanti con un clic, Invio o la barra spaziatrice; Esc salta. Idea di chi gioca, del 1º gennaio 2027.

- **Il colpo**, verso le due e venti: il maggiore col bastone alzato, il colpo, l’agente a terra con il maggiore in piedi dietro di lui.
- **Il soccorso**, verso le tre: l’agente a terra, Straker in ginocchio che gli fa bere del brandy, l’agente in piedi e Straker al suo posto.
- **Chi arriva prima o dopo** vede l’agente com’è in quel momento: a terra, oppure già in piedi con la testa fasciata.
- **Le parole** in alto a sinistra sono quelle del gioco, divise fra le parti; ciò che dice l’agente, con i fumetti accesi, è nel suo fumetto.
  Le scene ci sono anche con i fumetti spenti. Con TURBO no.
- **Nel gioco non cambia nulla**: `acts.mjs` le riconosce nel testo già scritto, e durante la scena l’orologio è fermo. Le figure sono in `art/relief.mjs`.

## La fine della partita

Il gioco scrive le ultime parole e si ferma. Nella pagina spariva anche chi le aveva dette, e niente diceva che era finita. Ora, dopo l’ultimo
fumetto, compare un cartello. Idea di chi gioca, del 2 gennaio 2027.

- **Sconfitta**: «GAME OVER», «Hai fallito», e due pulsanti, «Riprova» e «Carica una partita». **Vittoria**: «Congratulazioni!», «Hai risolto il
  caso», «Gioca ancora» e «Carica una partita». I pulsanti fanno ciò che fanno quelli che la pagina aveva già. Con `QUIT` la scritta è «Hai abbandonato il caso».
- **Quale delle due**: una sola conclusione dell’originale è una vittoria (`$6AF3`). Tutte le altre finiscono con «Perhaps you should try again»,
  anche quella in cui il caso è risolto ma i piani sono già venduti.
- **Chi entra**: due testi dicono che qualcuno arriva dove si trova Holmes, in qualunque luogo sia, anche in un cab in corsa: Lestrade nella notte fra
  lunedì e martedì, verso l’una (`$6A26`), e Basil nelle sue due case (`$759C`). Il programma lo scrive e non sposta nessuno. Qui entra davvero nell’immagine, e ci resta.
  Per questo Lestrade ha un posto anche nelle cinque stanze di Baker Street, e Basil nella sua biblioteca.
- **Chi cade**: in quattro testi qualcuno spara, e da quel momento l’immagine lo mostra. Chi è stato colpito è a terra, chi ha sparato ha ancora
  l’arma in mano. Chiesto da chi gioca il 2 gennaio 2027.

| Testo | Che cosa succede | Dove |
| --- | --- | --- |
| `$69BF` | Lestrade spara al maggiore | Slater Street (12) |
| `$75D2`, `$759C` | Basil spara a Holmes | La casa di Camden Street (33–39) e la biblioteca di Leatherhead (58) |
| `$6B79` | Basil spara a Holmes | Victoria, il primo binario (30) |

Holmes cade vestito com’è: da sé, da cinese o da vecchio. Se Watson è lì, gli si inginocchia accanto. Il gioco non lo dice: è nostro.
Nell’ingresso (33) e nella biblioteca (38) di Camden Street il pavimento in vista è troppo corto per un uomo disteso. Lì Holmes è caduto a sedere: la
schiena è contro lo stipite dell’arco, o contro la poltrona blu. Il bordo dell’immagine taglia le gambe.
I posti sono in `ENDS` e `FALLEN`, nei file dei luoghi; le figure in `art/shot.mjs`, `art/slumped.mjs` e `art/guns.mjs`.

- **Dove sta il cartello**: dove copre meno le facce. Ricaricando la pagina c’è ancora, e c’è anche con i fumetti spenti e dopo TURBO.
- **Nel gioco non cambia nulla**: `ending.mjs` guarda solo con quale testo il motore ha chiuso la partita.

## Chi se ne va

L’immagine mostra il luogo com’è alla fine del turno, e chi è uscito semplicemente non c’è più. Un cartello con il suo nome e la
direzione sta sopra l’uscita che ha preso, con una freccia che la indica: `CHIEF CONSTABLE STRAKER · WEST`. Idea di chi gioca.

- **Da dove viene**: dalle frasi del gioco (*goes north*, *goes through the large oak door*, *climbs into the steam train*), e da
  nient’altro. Per una porta la direzione si prende dall’uscita a cui appartiene. Quello che dice un personaggio non conta, e
  nemmeno chi è uscito dal luogo che Holmes ha appena lasciato.
- **Quanto resta**: fino al comando dopo. Durante un’attesa si accumulano, e chi torna perde il suo.
- **Dove sta**: sulla porta o sul sentiero, in un posto dove non copre le persone; se l’uscita è alle spalle di chi guarda, in
  basso. Chi prende la stessa strada nello stesso turno ha un cartello solo. Con i fumetti accesi arriva dopo l’ultimo.
- Il codice è in `departures.mjs`; il gioco non ne sa nulla.

## Come nasce un’immagine

Le fonti di tutte le immagini, che cosa è documentato e che cosa è inventato, sono raccolte in
[Accuratezza storica](ACCURATEZZA-STORICA.md): si aggiorna nello stesso commit di ogni disegno nuovo.

1. **Descrizione** in `locations/<luogo>.md`: punto di vista, architettura,
   arredi, luci, uscite, oggetti separati. È la fonte: se si cambia idea, si
   cambia prima lei.
2. **Disegno** in `art/<luogo>.mjs`: la scena costruita in metri, con una
   prospettiva vera, usando gli strumenti di `art/kit.mjs`. I treni hanno strumenti loro in
   `art/stock.mjs`: ogni pezzo dichiara lo spazio che occupa e il programma ricava chi
   copre chi; se due pezzi si coprono a vicenda, la prova automatica lo dice. Le stanze di Leatherhead
   fanno lo stesso con `art/pile.mjs`: `art/interior.mjs` legge muri, porte e finestre dal plastico,
   `art/furniture.mjs` ha i mobili, `art/brown.mjs`, `art/basil.mjs` e `art/jones.mjs` arredano le case. Per i
   luoghi all’aperto `art/country.mjs` legge dal plastico terreno, case, piante e arredi.
3. **Immagini** con `node illustrated/build.mjs`: in `images/` l’SVG della mattina, intero, e per ogni altra ora un elenco di
   ciò che cambia ([Le ore](#le-ore)); poi i contorni delle uscite.
4. **Controllo**: `npm start`, poi `/illustrated/gallery.html` e, per le figure, `/illustrated/characters.html`.

Le figure seguono la stessa strada: descrizione in `characters.md`, teste in
`art/heads.mjs`, corpi e abiti in `art/bodies.mjs`, il vecchio tutto in `art/old-man.mjs`, Basil e il maggiore in
`art/suspects.mjs`, Daphne in `art/daphne.mjs`, Tricia Fender in `art/tricia.mjs`, i due agenti in `art/constables.mjs`,
i domestici in `art/servants.mjs`, l’agente tedesco in `art/german.mjs`;
le mani in `art/hands.mjs`, scarpe, maniche e colori comuni in `art/parts.mjs`. Sono misurate in centimetri, con gli
strumenti di `art/figure.mjs`. Holmes che guarda con la lente è in `art/lens.mjs`, con le teste di profilo di `art/profiles.mjs`, e i posti dove va in `art/spots.mjs`. `art/cast.mjs` le mette in una scena nel punto che la
scena sceglie, con la grandezza che dà la prospettiva. `art/portraits.mjs` prende le stesse figure per il
catalogo, una per posa: `node illustrated/build.mjs characters` le scrive in `images/characters/`.

Gli SVG e gli elenchi delle ore non si modificano a mano: si rigenerano.

## Le ore

Il disegno di un luogo è uno solo; `art/light.mjs` dice che cosa cambia con l’ora.

| Luce | Ore | Il sole | Lampade |
| --- | --- | --- | --- |
| Alba | 6 | Basso, a est; cielo rosa e lilla, un velo di nebbia sui prati e sull’acqua | Spente |
| Mattina | 7–12 | Alto, a sudest | Spente |
| Pomeriggio | 13–18 | Alto, a sudovest; luce dorata | Spente |
| Sera | 19 | Basso, a ovest; cielo arancio e viola | Accese |
| Notte | 20–5 | La luna | Accese |
| Notte fedele | 20–5 | Niente luna: nebbia fitta all’aperto | Spente nelle case, un chiarore in strada |

- **Le fasce sono del gioco**, i colori sono nostri. Il gioco non dice in che mese siamo, e le sue ore di luce sono le
  stesse tutto l’anno.
- **Mattina e notte sono i due disegni di partenza.** Ogni colore è scritto per loro, a coppie, e `hue` ne ricava le altre
  tre ore. Ciò che non si può ricavare, come un cielo o un orologio, ha un valore per ora (`at`).
- **Il sole si sposta davvero**: ombre, facciate chiare e macchie sul pavimento vengono dalla sua direzione. All’alba e alla
  sera entra così basso che nelle case di campagna disegna la finestra sulla parete di fronte; a Londra lo fermano i tetti.
- **I file** in `images/`: di ogni luogo la mattina è intera (`-morning.svg`); `-dawn.json`, `-afternoon.json`, `-evening.json` e
  `-night.json` dicono solo che cosa è diverso. `hours.mjs` li scrive e ne rifà l’immagine, lettera per lettera, anche nel
  browser. Un’ora in più pesa in media un quindicesimo di un’immagine: cinque luci occupano 197 MB, due intere ne occupavano 311.
- **Una versione sola**: gli elenchi valgono per la loro mattina. Per questo `picture.mjs` chiede tutte le immagini con la
  versione del sito con cui è stato pubblicato.
- **I modellini** hanno le stesse cinque luci: `area/lights.mjs` prende da qui il sole, le lampade e la nebbia.

## Stile

Il riferimento è la pubblicità Melbourne House del gioco: incisione ottocentesca
a tratto nero sopra colori piatti e pieni.

- **Tratto**: inchiostro quasi nero `#17100d`. Le ombre sono tratteggi, non
  sfumature. Le linee seguono la prospettiva della superficie.
- **Colore**: pochi toni pieni per scena. Dalla pubblicità vengono il crema delle
  cornici, il cremisi della mantella, il bruno a onde, il blu cobalto sfumato.
- **Motivi**: onde, punti e quadrettature come carta da parati, tessuti e
  pavimenti.
- **Cornice**: crema con un filetto nero interno, come i riquadri della
  pubblicità. Appartiene alla pagina, non all’immagine.
- **Formato**: 1600 × 720.

## Regole per tutte le scene

- **Nessun personaggio nello sfondo.** I personaggi sono livelli separati, nascosti
  finché il gioco non dice che sono lì: `data-who` (l’entità), `data-at`
  (`standing`, la poltrona, il letto, `cab` o `train`), `data-pose` (`alone`, `under`, `lap`, `asleep`, e per i finali `shot`, `armed`, `kneeling`), `data-paper`.
- **Gli oggetti del gioco sono livelli separati** (`data-object`, con il numero
  dell’entità): lampada, travestimenti, poltrone. Le porte che si aprono hanno
  un livello per stato (`data-gate`, `data-state`).
  Ciò che il gioco conosce e che resta sempre al suo posto, o in mano a chi lo tiene, ha solo un’etichetta (`data-thing`):
  camino, fondo del cassetto, torrente, giornale.
- **La stanza vista da una porta** è un gruppo `data-in`, con il suo numero: i suoi oggetti ci sono se
  sono in quella stanza. Nelle case la notte ha due luci, `data-dark`: `no` con le lampade accese, `yes`
  come quando il gioco dice che è buio. Serviva prima della notte fedele, che ha immagini sue (`-gloom.json`).
- **La luce della notte fedele** è in gruppi `data-light`, nascosti: il numero di chi ha la lampada, oppure `floor` se è a terra, dove c’è anche
  la lampada. `showLamp` in `picture.mjs` accende quello giusto. Chi la tiene in mano ha la posa `lamp`, e la sua figura sta in `images/lamp.json`.
- **Chi è al buio è una sagoma**: in `stage.mjs` ha `dim`, e `showCast` gli mette un filtro (`SHAPE` in `picture.mjs`) che fa di ogni colore uno solo, toglie
  l’ombra a terra e lascia un filo di chiarore sul contorno. Non servono altri disegni. Di chi dorme il filtro prende solo ciò che ha `data-body`, perché le
  coperte restano com’erano.
- **I cab sono livelli** (`data-cab`, il numero dell’entità; `data-slot`: `front`,
  `back`, `inside`), con la luce dei loro fanali. Quello che scorre fuori dai
  finestrini, qui e nei treni, è `data-ride`: `still`, `moving` o, per il treno di campagna,
  `shunting`.
- **I treni sono livelli** (`data-train`: `near`, `far`), con la luce dei loro fanali e
  dei finestrini.
- **Quello che è dipinto nello sfondo non è un oggetto del gioco**: se non si
  può prendere né nominare, può stare nello sfondo; se si può, è un livello.
- **Una luce, una mappa.** Il disegno è lo stesso a ogni ora: cambiano la mappa
  di luce moltiplicata sopra, il cielo, la direzione del sole e ciò che splende ([Le ore](#le-ore)). La luce copre anche
  oggetti e personaggi.
- **Coerenza di un edificio**: i materiali della casa sono definiti una volta
  sola, all’inizio della descrizione, e valgono per tutte le sue stanze.
- **Ogni oggetto si deve poter costruire.** I mobili si disegnano dai loro pezzi
  veri (`Scene.loft`), dal più lontano al più vicino: ciò che sta su qualcosa vi
  poggia, ciò che è appeso ha il suo gancio, niente si attraversa. Ciò che è tondo
  (`Scene.turned`) mostra il cerchio di sopra o di sotto secondo l’altezza
  dell’occhio.
- **Controllo obbligatorio di struttura e prospettiva.** Prima di pubblicare
  un’immagine si passa `node illustrated/check.mjs [scena]`: ridipinge la scena con le
  distanze vere ed elenca ciò che copre qualcosa di più vicino all’occhio e gli
  spigoli che si vedono attraverso una superficie. `--under` elenca anche le facce
  di sotto visibili, per scoprire ciò che galleggia. La prova automatica rifiuta
  una scena con un difetto di oltre 20 caselle da 4 × 4 pixel. Poi si guarda l’immagine da vicino, perché il
  controllo non sa se le parti hanno senso: un camino sta a cavallo del
  colmo, con il piede sulle tegole (`stack`), un tetto a capanna mostra solo i lati
  che l’occhio può vedere (`gabled`), le travi arrivano ai muri, ciò che pende
  pende da una trave.
- **La pianta del gioco comanda.** Le uscite stanno sulla parete giusta; quelle
  alle spalle di chi guarda si dichiarano nella descrizione.
- **Nessuno copre ciò che conta.** Nessun personaggio sta davanti a un corpo, o a chi è sdraiato. Nella biblioteca dei Jones
  tutti guardano il divano: `TOWARDS` in `interior.mjs` dice che cosa si guarda in una stanza. Altrimenti si guardano fra loro.
