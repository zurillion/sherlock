# Storico dello stato, fino al 24 dicembre 2026

> Documento storico. Raccoglie, in ordine di scrittura, le note di avanzamento
> tenute durante la ricostruzione. «Aperto», «prossimo passo» e i conteggi
> valgono per la data della nota. Lo stato attuale e le cose da fare sono in
> [STATO-E-PROSSIMI-PASSI.md](STATO-E-PROSSIMI-PASSI.md).

Aggiornamento 21 dicembre 2026.

Con grafica nativa, il motore JavaScript e lo Spectrum coincidono
dall’accensione alla vittoria **$6AF3** a Victoria per i seed 0, 1 e 137.
Ciascuna partita ha 3.219 checkpoint e termina mercoledì alle 20:12.
Entrando al binario due minuti prima nello Spectrum si ottiene **$6B79**
allo stesso orario. Anche questa diramazione coincide da un salvataggio
nell’atrio.
[Percorso completo e perimetro della verifica](PERCORSO-VITTORIA.md).

La vendita tardiva $6ABD termina giovedì alle 10:00 in entrambi
i motori, con le due deduzioni sugli omicidi accettate.
[Rapporto della vendita tardiva](results/final-solution/late-sale-verification.json).

La variante con LOOK aggiuntivo coincide su **tutti i 3.312 passi del
corpus**, fino a E nella stanza 30, mercoledì alle 20:13, con otto
Salva/Carica. L’ultimo limite, $CB29 alle 19:41, è il record del fatto
$9997 lasciato in IX dal test di Lestrade $EB19 e ripubblicato dalle
attese $E5AA. [Produttore di $CB29](PRODUTTORE-CB29-FATTI-EB19.md).

Restando a Victoria, la stessa variante coincide ora **fino al finale
$6A33** di giovedì alle 10:00 (piani venduti): 4.143 passi dal SAVE 3203,
2.161 estrazioni, due Salva/Carica. Gli ultimi limiti erano il frame di
decodifica del chronicle portato e gli annunci notturni del treno.
[Prolungamento](PROLUNGAMENTO-LOOK-AGGIUNTIVO.md),
[Annunci dei treni](ANNUNCI-TRENI-NOTTURNI.md).

Con il seed 137 e la grafica spenta, la partita degli indizi dei Brown
prosegue a Portman Street fino a mercoledì alle 22:00. Coincidono
**tutti i 567 checkpoint**, fino a mercoledì alle 22:00, con 9.039
estrazioni e 19.568 letture. Il limite delle 16:50 di martedì era lo
shift della «s» di «Mrs», salvato in $5D1A alle 11:37: ora sono
dimostrati il produttore e i tre messaggi che lo conservano.
[Stack basso a Portman Street](STACK-BASSO-PORTMAN-STREET.md).
Il limite delle 16:10 di mercoledì era $A022: lo pubblica «Mrs Jones
goes south.» alle 14:07 di martedì, con la parola SOUTH del modello
della direzione. Le partenze fuori scena non lo toccano.
[Riferimento delle partenze](RIFERIMENTO-PARTENZE-A022.md).
Il limite delle 19:21 di mercoledì era $CB2A: l'OPEN del giardiniere
ripubblica l'IY entrante $E5D8.
[IY entrante nei corpi OPEN/CLOSE](IY-ENTRANTE-OPEN-CLOSE.md).
Prolungando le attese fino a giovedì alle 13:00, coincidono **tutti i
663 checkpoint**, con 11.267 estrazioni e 24.376 letture, senza finale.
Gli ultimi limiti, giovedì dalle 02:50, erano $5D2C–$5D35: il frame del
glifo $C388 lasciato martedì alle 14:06 da «Mrs Jones goes south.».
[Frame delle partenze visibili](FRAME-PARTENZE-VISIBILI.md).

Con il seed 137 e la **grafica spenta**, anche il percorso della
vittoria coincide su **tutti i 3.218 checkpoint, fino a $6AF3** di
mercoledì alle 20:12. Quasi tutti i quindici limiti erano produttori
già dimostrati con la grafica accesa e condizionati alla grafica: ogni
condizione è stata tolta dopo una sonda dell’originale senza grafica.
Sono nuove tre regole: i byte grezzi dei soggetti comuni nel buffer
$5C0B, i qualificatori dei nomi propri come radici minuscole e
l’iteratore di una richiesta singola fallita, che B969 non scrive.
[Vittoria senza grafica](VITTORIA-SENZA-GRAFICA.md).

## Nuova direzione: emulatore e generatore sostitutivo

Dal 21 dicembre 2026 il progetto non insegue più l’identità byte per byte
del generatore casuale nel motore autonomo. Sullo Spectrum vero la partita
dipende dai tempi dei tasti e il seme viene dal registro R: quell’identità
non ha un bersaglio reale. Il codice che ricostruisce schermo e residui di
stack resta come profilo «esatto» e come documentazione eseguibile, ma non
viene più esteso.

Le strade ora sono due. La prima è fatta a metà: il **programma originale
gira in un emulatore Z80 scritto in JavaScript** (`original/`), con lo
stesso protocollo dell’oracolo. Rigioca cinque corpus senza alcuna
differenza, compresa la vittoria $6AF3 in circa 10 secondi. È una voce del
selettore «Motore» della pagina e gira tutto nel browser. SAVE e LOAD
usano le routine di nastro del gioco e file TAP. C’è anche lo **Spectrum
fedele** (`spectrum.html`): tastiera vera, 50 Hz, schermo dalla memoria
video. Lì il seme reale risulta sempre tra 0 e 127.

**Statistiche del generatore** (`STATISTICHE-GENERATORE.md`, 22 dicembre
2026): 3.968 partite sul ponte, 7,72 milioni di estrazioni, tutti i 128
seed reali. Il generatore ha dieci punti di chiamata, tutti raggiunti. Gli
esiti che il gioco vede coincidono, entro circa un punto percentuale, con
l’aritmetica di `$D2AD` alimentata da un byte uniforme: è il modello per
la strada C. Copertura decisione per decisione: 5 scelte di testo su 5,
17 regole a probabilità su 17 con entrambi gli esiti, 11 durate su 12
complete, 3 test di Watson su 3. La durata di Basil a `$EEAA`
(18 valori su 21 in quella misura) è stata poi completata: [dossier](DURATA-BASIL.md). Atlante: nuovo `$9FD9–$9FDA`, puntatore
dell’istruzione di programma; nessun intervallo esistente cambiato.
[Emulatore Z80](EMULATORE-Z80.md).
La seconda è fatta: il **generatore sostitutivo** nel motore autonomo
(`GENERATORE-SOSTITUTIVO.md`, 22 dicembre 2026). Tiene l’aritmetica di
`$D2AD` e prende il byte da un generatore proprio, senza leggere memoria.
È il predefinito della pagina (menu «Caso»); nel codice il predefinito
resta `'exact'`. Su 2.432 partite e 3,57 milioni di estrazioni nessun
comando è rifiutato; le decisioni raggiunte sono le stesse
dell’originale: 17 regole a probabilità su 17 con entrambi gli esiti e le
stesse soglie, 12 durate su 12 complete, 5 scelte di testo su 5, 3 test di
Watson su 3. Nelle serie senza finale anticipato le estrazioni per
partita coincidono entro il 6%, ed entro il 2% dove la partita ne conta
più di cento.

**Finestra dei comandi** (24 dicembre 2026): le cinque righe in basso della
pagina seguono ora l’editor e il canale basso dell’originale, tasto per
tasto: punti automatici, domande con la risposta sulla stessa riga, a capo a
36 colonne, frecce, `@` e `_`. [Dossier](FINESTRA-COMANDI.md).

## Lavoro ancora aperto

**Questioni aperte del generatore** (segnate il 22 dicembre 2026):

- **Durata di Basil a `$EEAA`** (55 + 0…20): **chiusa il 23 dicembre
  2026.** L’originale dà tutti i 21 valori, compresi 13, 15 e 19: mancavano
  perché le 393 estrazioni della prima misura erano 78 casi ripetuti.
  [Dossier](DURATA-BASIL.md).
- **Le altre misure contavano estrazioni, non casi: ricontate il 23
  dicembre 2026.** Le 3.968 partite rifatte danno le stesse 7.717.851
  estrazioni, che sono 1.372.678 casi distinti (5,6 estrazioni per caso).
  Nessuna conclusione di copertura cambia: ogni esito visto poggia su più
  casi distinti (minimo 8, una durata di Watson) e sui casi le differenze
  dal modello scendono. Seed e grafica non producono casi nuovi, i comandi
  spostati sì. [Riconteggio](STATISTICHE-GENERATORE.md).
- **Soglie indirette di `$EDE1` e `$EDF0`**: **chiusa il 23 dicembre
  2026.** L’operando 252 è il secondo argomento dell’istruzione che chiama
  la sottoregola; le chiamate sono 30 e danno solo 20, 40, 60 e 20, 30, 80.
  Su 256 partite dell’originale tutte e 30 sono state raggiunte, mai con
  un’altra soglia. [Dossier](SOGLIE-INDIRETTE.md).
- **Copertura per situazione**: **misurata il 24 dicembre 2026.** I due
  motori giocano affiancati partite generate a caso, con le stesse
  estrazioni; ogni differenza è una differenza di regole. All’inizio nessuna
  di 50 partite era uguale; dopo le correzioni 875 prove (108.726
  comandi, comprese le situazioni costruite) non mostrano differenze.
  Restano dichiarati sei casi in cui l’originale si guasta o si blocca.
  Non è una prova per ogni situazione possibile: ogni partita nuova è una
  prova nuova. [Dossier](COPERTURA-PER-SITUAZIONE.md),
  [difetti dell’originale caso per caso](DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md).
- **Dipendenza tra `$E686` e `$E695`**: **chiusa il 24 dicembre 2026.**
  Le due estrazioni decidono un solo esito: Watson richiama il primo
  ricordo quando la prima percentuale è almeno 50 e la seconda vale 1.
  Nell’originale la seconda vale 1 nello 0,80% dei casi distinti (modello
  0,78%) e dopo tutti i 102 byte che fanno passare la prima; i due motori
  stampano il richiamo con la stessa regola (57 e 82 volte su 384 partite).
  [Dossier](RICORDI-SPONTANEI.md).
- **Finali nelle serie di Brown: chiuso il 23 dicembre 2026.** Il bivio
  è una sola estrazione, la prima di `$F0AA` (soglia 20) nel programma
  notturno del maggiore: vale in 128 partite su 128 per ciascun motore.
  [Dossier](BIVIO-BROWN.md). Il minuto di differenza nell’arrivo del
  maggiore è spiegato (24 dicembre 2026): trova già aperta la «heavy oak
  door», che è lo stesso oggetto della porta di Leatherhead; succede in
  entrambi i motori.
- **Bivi del percorso di vittoria: chiuso il 23 dicembre 2026.** Quattro
  esiti decisi da tre fatti casuali (partenza del maggiore, Lestrade al
  torrente, cab di Parliament Street), uguali nei due motori in 128
  partite su 128. [Dossier](BIVI-PERCORSO-VITTORIA.md). Il cab riparte
  al comando 229 solo se un’attesa del cliente comincia alle 13:51 (primo
  turno col cab vuoto) e la sua estrazione vale 0: regola senza eccezioni
  nei due motori (24 dicembre 2026).
- **Velocità del motore autonomo**: dal commit `62345a5` (24 ottobre) ogni
  passo di ogni personaggio ricaricava e risalvava per intero lo stato dei
  programmi e l’archivio dei record. Ora lo stato dei programmi è l’oggetto
  salvato stesso e i record restano caricati fra un passo e l’altro
  (`NpcRuntime.attach`): un `WAIT` è passato da 58 a 17 ms, la serie Brown
  di 120 comandi da 9,5 a 2,6 secondi, la suite completa a circa 10 minuti.
  Quindici partite registrate prima e dopo coincidono in testi, estrazioni
  e stato completo a ogni comando. Resta la copia del mondo a ogni minuto
  di gioco (`driver.clock` in `game.mjs`), circa metà del tempo rimasto:
  serve a mostrare e interrompere le attese, non l’ho toccata. Le quattro
  serie lunghe della copertura sono state rimisurate con tutti i 128 semi
  (23 dicembre 2026).
- **TAP** mai provato su un altro emulatore o su hardware vero.

1. **Oltre giovedì alle 13:00 a Portman Street.** Il corpus del
   seed 137 senza grafica coincide fino alla fine, senza finale.
   Le sole attese non producono altro testo: per trovare il prossimo
   ingresso servono comandi diversi o un percorso verso un finale.
   Le partenze con nomi di tre parole (frame di Straker $5D3C/$5D3E)
   restano senza frame nel JS.
   Senza grafica restano legate alla grafica la copula del cab di
   polizia ($5D2C → $5D22) e «country» in $5D28: nessun percorso le
   legge ancora. I soggetti comuni delle partenze hanno il buffer ma
   non i frame di $C388.
2. **Altri veicoli e finestre per gli annunci.** Il frame dell’arrivo
   $CBEA è dimostrato per i treni su riga larga fresca con immagine. Cab,
   finestre strette e righe già iniziate restano esclusi. IY dopo $EB19
   resta ignoto: il predicato $DDB8/$CBA7 non è proiettato.
3. **Altre interazioni e seed.** Ampliare le storie delle deduzioni
   e dei finali. Il comportamento di NEW, Riavvia e LOAD è
   [documentato](COMANDI-E-CALENDARIO.md#riavvio-e-caricamento-sullo-spectrum).

Con grafica nativa, il ramo con ingresso anticipato a Victoria
coincide fino al finale mortale $6B79 alle 20:12 di mercoledì.
[Varianti e perimetro](VARIANTI-GRAFICA-NATIVA.md).

Con grafica nativa, i sei punti Salva/Carica sono verificati anche
per i seed 0 e 1, con 3.207 checkpoint di prosecuzione per seed.
[Perimetro e risultati](SALVATAGGI-GRAFICA-NATIVA.md).

La mappa riporta 40.035 byte documentati, 305 parziali e 1.260
ancora sconosciuti, su 41.600 byte di memoria del gioco.


## Finale nella camera di Basil

Aggiornamento 12 novembre 2026.

Il ramo Brown ora raggiunge il finale naturale **$75D2**, mercoledì
alle 06:07, nella camera di Basil. Il percorso parte dal seed 1 con
tutti gli attori e passa per Camden Street. La diramazione passiva
dello stesso ramo coincide su tutti i 1.223 checkpoint,
dall’avvio fino al lunedì successivo alle 10:00. A quell’ora
la partita prosegue in entrambi i motori.
Il finale $759C è verificato anche dal controllo $EFC7. Scatta
martedì alle 23:41, mentre Holmes è nell’ingresso di Camden
e Basil è in camera.

[Dossier, comandi e nuovi blocchi](BROWN-FINALE-BASIL.md).

## Seed alternativi e ripresa della partita

Tre partite partono dai saluti a Watson, lo fanno seguire Holmes
fino a Baker Street e prendono un cab per King’s Cross.
Arrivano tutte lunedì alle 09:04. La diversa sequenza di
estrazioni è confrontata per ciascun seed con la propria
partita originale, anche a ogni minuto dopo Salva/Carica.

| Seed | Checkpoint | Estrazioni dopo l’avvio | Letture |
| ---: | ---: | ---: | ---: |
| 0 | 32 | 179 | 376 |
| 137 | 33 | 175 | 384 |
| 255 | 33 | 177 | 370 |

Il test riproduce il profilo con tutti i 24 attori, primo LOOK
gratuito e grafica nativa disattivata dopo il prompt. Include
arena dei record, bitmap superiore e inferiore, pacchetti
della pagina e stato dopo la ripresa. Il corpus nativo serve
solo al confronto offline.

[Comandi](results/seed-and-saves/watson-cab-route.txt) ·
[Corpus dello Spectrum](results/seed-and-saves/watson-cab-native.json.gz) ·
[Test](test/natural-seeds.test.mjs)

Con il seed 137, la sequenza più lunga copre l’arrivo a Leatherhead,
l’ingresso nella casa dei Brown e gli indizi. Coincide fino a martedì
alle 11:36 su 338 checkpoint, con 4.045 estrazioni e 8.650 letture
dopo l’apertura. La partita prosegue a quel punto. Usa lo stesso
profilo e confronto Salva/Carica dei percorsi brevi.

Il cursore del parser in $A02B–$A02C resta oltre il punto finale di
`WAIT UNTIL` anche quando l’attesa è eseguita in una sola chiamata.
L’attesa interattiva e quella sincrona salvano lo stesso stato.
Per gli annunci d’arrivo, il ramo del prefisso «Inspector» richiede
che il record contenga un qualificatore. Il controllo ABI degli
arrivi usa il testo originale stampato quando il probe toglie
i qualificatori dal soggetto.

[Comandi fino agli indizi di Brown](results/seed-and-saves/brown-clues-route.txt) ·
[Rapporto seed 137](results/seed-and-saves/brown-clues-verification.json) ·
[Corpus dello Spectrum](results/seed-and-saves/brown-clues-native.json.gz)

Con il seed 255, la sequenza per Victoria porta al finale $6A26
martedì alle 01:02. La verifica copre 803 checkpoint, inclusi il
turno in cui Strachan si siede e la conferma del finale. I riferimenti
lessicali dei modelli DOMAIN ora restano quelli dell’azione già scelta.
[Percorso e spiegazione](PERCORSO-VITTORIA.md#la-stessa-sequenza-con-seed-255).

## Prime stanze con la grafica nativa

Due partite dello Spectrum con seed 1 e tutti gli attori sono state
confrontate dopo ogni comando fino al primo LOOK a Baker Street. Nella
seconda partita viene azzerato $A011 dopo l’avvio. Aprire la porta e
andare a ovest conserva la stessa bitmap. Con D, nell’ingresso al
piano di sotto (006), il profilo originale passa a 18 colonne e
il contatore di paginazione vale 6 invece di 5. OPEN DOOR riattiva
le 36 colonne. S e LOOK ridisegnano l’immagine di Baker Street
(005) e tornano alle 18 colonne. L’hash della bitmap resta
diverso a partire da D.

Nei primi sette comandi coincidono gli indirizzi e i valori letti
dal generatore, il suo accumulatore e il suo cursore. Il confronto
è stato esteso al tragitto in cab fino a King’s Cross e a un’attesa
fino a lunedì alle 12:00. Su 615 estrazioni coincidono tutte le
1.298 letture. Restando al binario con WAIT UNTIL 11PM, il finale
$693A interrompe l’attesa lunedì alle 14:57 in entrambi i profili.
L’intera tratta copre 400 checkpoint, 1.129 estrazioni e 2.366
letture coincidenti.

Nella sequenza per Victoria, dopo 65 estrazioni e 132 letture
coincidenti, il primo scarto arriva con D, entrando nella stanza
006. La lettura avviene al tick 24 (lunedì alle 08:23) durante
il turno di Strachan. Il prompt ritorna alle 08:25.

- All’ingresso in $A277 i byte $4500 e $4506 sono $10 e $48 in
  entrambi i profili. Sono nella riga pixel 5, da x=0 e x=48.
- Se c’è un’immagine, $A296 accoda 18 ritorni a capo e azzera
  $A019 a ciascun giro. La copia $C33C cancella entrambi i byte;
  il valore è già zero all’ingresso di $C129, prima di $F3C2.
  Nel profilo senza grafica, lo scroll della descrizione ordinaria
  lascia invece $11 e $04 al momento dell’estrazione. La traccia
  attribuisce tutti i cambi di questi due byte a $C33C.
- $D2CB e $D2D0 leggono la coppia con offset 5. Con grafica,
  dodici coppie a zero lasciano invariato l’accumulatore. Il primo
  tentativo valido usa $5100 e $5106. $F1A1 confronta 81 con
  la soglia 10 e il predicato fallisce. Senza grafica, accetta
  subito la coppia $4500/$4506, restituisce 3 e il predicato riesce.
  Il motore JavaScript attuale coincide con questo secondo profilo.

Il motore autonomo offre il profilo **Grafica nativa (sperimentale)**.
Per provarlo, selezionare la casella accanto al seed e premere
**Riavvia**. La preferenza di visualizzazione delle immagini
resta indipendente. Nel profilo nativo, Salva/Carica include
i pixel e gli attributi che alimentano il generatore.

Il buffer superiore applica i 18 CR di $A296, i glifi da 8×8
con passo di sette pixel, lo scroll da 16 o 32 byte per riga
pixel e la copia degli attributi durante lo scroll largo. Il
riquadro usa i dati statici delle 14 immagini ricostruite
offline dalle primitive, con verifica SHA-256 contro il
confronto grafico precedente. Lo stesso buffer serve alla
lettura di $D2CB/$D2D0.

Il confronto con grafica nativa attiva copre 81 comandi, fino
al ponte di Leatherhead lunedì alle 11:42. Sono uguali i
pixel superiori, gli attributi e i contatori video al prompt
e a ogni estrazione, oltre a tutte le 525 estrazioni e 1.114
letture. Sono compresi il LOOK a Baker Street, il cab, il
treno e la prosecuzione dal salvataggio nell’atrio fino
a King’s Cross Road.

Sul treno alle 12:23, il ritorno a capo stretto lascia DE=$5020
in C38A. Lo scroll largo passa per C361 e lascia invece $5A20.
Watson legge il byte alto in $5CEF alle 12:27. Dopo la correzione
il percorso oltre il ponte coincide su 226 checkpoint, fino
alle 15:08. Alle 15:09 Watson legge $5CF1. L’ultima variazione osservata a $5CF1 è
C39D al tick 329, che salva l’ultima riga del glifo. L’arrivo
del cab a Slater Street alle 14:37 aveva revocato quel byte nel modello.
Sul gioco originale, l’ingresso in A277 è a $5D5A e il minimo è
$5D2E. L’arrivo ordinario del cab conserva quindi lo stack basso.
Alle 17:34 il giardiniere legge $5D0C. L’ultima variazione
osservata risale al tick 398, durante l’arrivo a Slater Street.
L’articolo del passaggio scarica la parola «is» con frame $5D20.
La s riempie la riga e C374 la fa scorrere. Nell’ultimo spazio
della nuova riga (colonna 17, shift 1, HL=$502F), C3B8 salva F=$00
con SP=$5D0E prima di PUSH AF. Il modello calcola ora quel flag
durante il ritorno a capo e coincide su 755 checkpoint fino alle
23:57. Alle 23:58 il comando I a Slater Street lascia una bitmap
diversa già alla prima estrazione, con lo stesso contatore (4)
e la stessa larghezza (36 colonne).
[Traccia di $5D0C](results/seed-and-saves/cab-narrow-clear-5d0c.json).
[Scorrimento stretto](results/seed-and-saves/narrow-scroll-stack.json) ·
[Persistenza di $5CF1](results/seed-and-saves/cab-graphics-stack-preservation.json).

Con seed 137, una partita distinta ha evidenziato una revoca troppo
ampia dopo un disegno diretto. Nell’atrio e a Baker Street, i frame
di A277 non scendono sotto $5D32 per il movimento e $5D36 per LOOK.
La verifica indipendente di tutte le immagini misura al massimo
40 byte sotto l’ingresso F3C2. Il modello revoca da $5D20 nei
chiamanti diretti e conserva $5D00. Il primo consumo rilevante
arriva nell’attesa in cab delle 08:29, quando Strachan legge $36 da
$5D00. Il confronto da quel punto prosegue fino al finale $693A.

I residui del fill e il fondo di una nuova immagine con
pixel o attributi preesistenti in condizioni diverse dal
fondo standard richiedono ulteriori prove. Il motore
revoca i residui di stack potenzialmente sovrascritti e
segnala una lettura ancora sconosciuta invece di attribuirle
un valore. Le immagini continuano ad avere un’opzione
di presentazione separata.

[Misure iniziali e ramo di King’s Cross](results/seed-and-saves/native-graphics-first-rooms.json) ·
[Prima estrazione divergente e writer](results/seed-and-saves/native-graphics-first-read.json).

Per ripetere il probe dalla cartella del motore:

```sh
python3 tools/probe-native-graphics-first-read.py /tmp/sherlock-first-video-read.json
python3 tools/probe-native-picture-window.py /tmp/sherlock-picture-window.json
node --test test/native-picture-window.test.mjs
```

## Finale $693A con grafica nativa

Il percorso di King’s Cross, con le immagini di Baker Street e
il viaggio in cab, arriva al finale $693A lunedì alle 14:57.
Con seed 1 e 137, il confronto verifica 400 checkpoint per
partita, compresi i minuti di WAIT UNTIL e la bitmap superiore
al finale. Il seed 1 confronta 1.129 estrazioni e 2.366 letture.
Il seed 137 confronta 1.154 estrazioni e 2.404 letture. In
entrambi i casi, il test riparte anche da un salvataggio
JavaScript dopo l’immagine dell’atrio e segue lo stesso esito
fino al blocco del prompt.

[Comandi della partita](results/seed-and-saves/native-picture-ending-route.txt) ·
[Corpus originale compresso](test/fixtures/native-picture-endings.json.gz)

Per ripetere l’acquisizione con un altro seed:

```sh
python3 tools/probe-native-picture-window.py /tmp/sherlock-native-ending.json \
  --route results/seed-and-saves/native-picture-ending-route.txt --seed 137
```

## Ridisegno delle stanze e MORE con la grafica attiva

Un percorso di 14 comandi disegna nove volte le immagini
dell’atrio e di Baker Street, anche con LOOK consecutivi e
rientri nelle due stanze. `LOOK. I. I. I. I. I. I. I. I`
raggiunge C306 con la finestra ancora a 18 colonne e A019
pari a 15. Il test confronta l’hash di bitmap e attributi
prima della pausa, poi la ripresa a 36 colonne. Coincidono
75 estrazioni, 184 letture e il seguito dopo Salva/Carica.

[Comandi del confronto](results/seed-and-saves/native-picture-stress-route.txt) ·
[Traccia nativa](test/fixtures/native-picture-stress.json)

## Storico precedente

Aggiornamento 12 novembre 2026.
[Il contatore di scansione del glifo in $5D29](SCANSIONE-GLIFO-5D29.md).

Superato **$5D29**. Il giardiniere legge 1 mercoledì alle 17:48
(tick 3469). Holmes ha scritto il byte martedì alle 11:32 (tick 1653),
quando C3B7 ha salvato BC=$0104 per lo spazio dopo plain, frame 5D32.
B parte da 8 e l'ultimo PUSH precede DJNZ con B=1. Il ramo allineato
salva B in C39C. L'offset C del byte adiacente resta indipendente.
Raccordo a A074/tick 3378 con hash della traccia precedente e verifica
dei dieci byte. Zero nuove scritture o transizioni non classificate
su 5D20–5D29 fino alla lettura.

Riutilizzate le ABI originali. Nei 720 casi del passaggio coincidono
tutti i 290 valori noti. 110 arrivi propri su 720 sovrascrivono 29
durante lo scorrimento. I 300 controlli su riga fresca e i 129
rifiuti semplici lo preservano. Il motore richiede riga fresca, nome
che entra, buffer vuoto, spacing zero e margine prima del MORE.

**539 checkpoint verificati fino a mercoledì 19:10**, con 8685
estrazioni, 18524 letture, 24 attori, arena di 752 byte, bitmap
e futuro dopo LOAD. Il riferimento originale di 562 checkpoint è
riutilizzato. La baseline 6A33 resta confermata fino a giovedì
10:00, inclusi pausa e blocco terminale. 6ABD e gli altri finali
aperti restano da verificare.

**Prossimo limite $5D2A**, tick 3560 alle 19:19 nel modello.
Il checkpoint 539 originale, alle 19:20, mostra la cuoca che legge
51. La traccia 20–29 esclude questo indirizzo. Ampliare la finestra
di indirizzi per osservare le scritture di 2A.

Tutti i 1905 test della suite sono passati.
[Report di verifica](results/passage-scan-count-29-verification.json).

Aggiornati il workspace 5D29, il glifo C388–C3E3, lo scroll
C316–C387, il passaggio D60B–D670, gli arrivi CBC2–CC0A e i
rifiuti C1FD–C23F. Verificate 395 istruzioni e 715 byte.
Restano 39364 documentati, 428 parziali e 1808 ignoti su 41600.

Aggiornamento 12 novembre 2026.
[Offset del glifo in $5D22 e $5D28](OFFSET-GLIFO-5D22-5D28.md).

Superati **$5D22 e $5D28**, letti dalla cuoca mercoledì alle 16:16 (tick 3377).
Entrambi derivano da `(2 + 7 * colonna) & 7`. Holmes li scrive martedì alle
11:32 (tick 1653). C389 salva C del chiamante mentre stampa la n di plain,
frame 5D26, colonna 21, valore 5. C3B7 salva C della scansione dello spazio,
frame 5D32, colonna 22, valore 4. C39C copre anche l'offset zero.
La traccia ha 3960 scritture classificate. I 3020 eventi su 20–27
coincidono con il dossier precedente. Le proprietà dei due campi sono
indipendenti. Arrivi propri eleggibili preservano 22, mentre 110 su 720
sovrascrivono 28. Per 28 si conserva solo con riga fresca e margine
prima del MORE. I 129 rifiuti eleggibili preservano entrambi.

**530 checkpoint verificati, fino a mercoledì 17:40**. Il confronto copre
8456 estrazioni, 18036 letture, tutti i 24 attori, 752 byte dell'arena,
bitmap e futuro dopo LOAD. Il riferimento originale include 562
checkpoint fino a mercoledì 23:00 e i primi 521 coincidono con quelli già
acquisiti. Baseline 6A33 ripetuta con 521 checkpoint fino a giovedì
10:00, inclusi pausa e blocco terminali.

**Prossimo limite $5D29**, tick 3469 alle 17:48 nel modello. Primo
checkpoint originale escluso 530 alle 17:50, lettura del valore 1
da parte del giardiniere. Estendere la traccia da 3377 alla lettura.
6ABD e altri finali ancora aperti. La sequenza conserva i viaggi
falliti e la prova Brown mancante.

Superati 1904 test distinti. Vedi
[report di verifica](results/passage-caller-c-22-verification.json).

Atlante aggiornato per il glifo C388–C3E3, lo scroll C316–C387, il
passaggio D60B–D670, gli arrivi CBC2–CC0A, i rifiuti C1FD–C23F e i due
indirizzi del workspace. Riassemblati 395 istruzioni e 715 byte.
Classificazione invariata con 39364 documentati, 428 parziali e 1808
ignoti su 41600. Le sezioni seguenti conservano lo storico.

Aggiornamento 11 novembre 2026: [DESCRITTORE-ALTO-E-FONT-5D21-5D27.md](DESCRITTORE-ALTO-E-FONT-5D21-5D27.md).
Superati **$5D21 e $5D27**, operandi del giardiniere8 a3288/mercoledì14:47.
21 è D del descrittore effettivo salvato daC38A/frame26;27 è A,byte del font
prima delle rotazioni,salvato daC3B8/frame32 durante lo spazio. Writer Holmes0,
1653/martedì11:32.3020store identici alla traccia precedente,zero non classificati;
nessuna nuova scrittura finoalla lettura3288. Calcolare descriptor>>>8 e glyph[7],
non costanti92/0 e non inferenze dai vicini20/26. Proprietà indipendenti;
oldSAVE assente resta ignoto. Arrivi27 solo conriga fresca/budgetcounter prima
MORE;20dei720arrivi propri controllati lo sovrascrivono facendo wrap.
ABI originali riutilizzate conSHA,1296glifi perbyte,144varianti descrittore,
720passaggi/290match posseduti perbyte,1512arrivi,300riga fresca,138errori/129semplici.
Certificato: **520checkpoint0–519 fino a mercoledì16:10**,
8221draw/17516read,8223runtime incluse2boot;24attori,arena752,bitmap e futuroLOAD
anche ogni minuto.511vecchi checkpoint originali identici;continuazione183righe.
**Prossimo $5D22**: JS fermo3377/mercoledì16:16;checkpoint520 escluso,
originale16:18,cuoca9 legge5. Traccia writer termina3288:estenderla,
non attribuire la lettura a un precedente store di22 o alvalore osservato.
Baseline6A33 ripetuta521checkpoint finoThu10:00,10345draw/22058read,10347incl.boot;
6ABD ealtri finali ancoraaperti,viaggi falliti eprova Brown mancante conservati.
Mappa:approfonditiC388–C3E3,C316–C387,C2BA–C305,D60B–D670,CBC2–CC0A,
C1FD–C23F,A815–A82E,A887–A8B8,D3D5–D447 eworkspace21/27.
395istruzioni/715byte riassemblati;zero nuovi byte sottratti algrigio,
39364documentati/428parziali/1808ignoti su41600. Le sezioni sotto sono storico.
Test definitivi:1891preesistenti più8nuovi,**1899/1899PASS**,zero errori o skip.
Report:results/passage-descriptor-high-21-verification.json.

Aggiornamento 11 novembre 2026: [DESCRITTORE-E-SPAZIO-5D20-5D26.md](DESCRITTORE-E-SPAZIO-5D20-5D26.md).
Superati **$5D20 e $5D26**, due operandi della cuoca9 al tick3195/mercoledì13:14.
Writer20:C38A/PUSH DE,n di plain,frame5D26,DE5C0B;writer26:C3B8/PUSH AF,
spazio successivo,frame5D32,colonna22,descriptor526E,AF0000. EntrambiHolmes0,
tick1653/martedì11:32. Traccia3020store su20–27,zero transizioni non classificate:
197per20/21,277per22/23,452per24/25,584per26/27. CalcolareE dal parametro eF
scan daINC H/shift,non assegnare0B/0.1296ABI riutilizzate per ciascun indirizzo
più144varianti originali del descrittore. Nuove720geometrie:290match posseduti
per campo. Nuovi1512arrivi/720propri eleggibili:20tutti preservati,26alterato
in20casi di wrap.300nuovi controlli riga fresca,counter0..14,preservano26;
nelruntime solo260setup counter+2<15,riga nuova,buffer vuoto,spazio normalizzato0,
nome cheentra. Restrizione di proprietà prima diMORE,non cambio di gameplay.
Nuove138pipeline/129rifiuti semplici preservano entrambi. LOOK/remote/container,
callerqueued/isolated/relocate,nomi successivi eclear non proiettati restanoignoti.
21 e27 indipendenti;oldSAVE assente restaunknown finoanuova scrittura provata.
Certificato: **510checkpoint0–509 fino a mercoledì14:40**,
7985draw/17010read,7987runtime incluse2boot;24attori,arena752,bitmap ai
checkpoint e futuroLOAD anche a ogni minuto.501checkpoint originali precedenti
identici e interamente positivi;nuova continuazione173 da Brown11:36,con
campioni2928/3014/3104/3197 conservati. Nessuno stato originale importato nelJS.
**Prossimo $5D21**: JS fermo tick3288/mercoledì14:47;checkpoint510 escluso,
originale14:49,legge92 per giardiniere8. La traccia20–27 termina3195:
non prova il writer della nuova lettura3288,non inferireD dal vicino20/valore92.
Suitefinale **1891/1891PASS**. Baseline6A33 ripetuta521checkpoint finoThu10:00,
10345draw/22058read,10347runtime incluse2boot,pausa efreeze terminali;oracolo
finale riutilizzato conSHA.6ABD ealtri finali aperti;storia conserva viaggi
falliti eprova Brown non recuperata. Report:results/passage-descriptor-20-verification.json.
Mappa approfondita **A815–A82E,A887–A8B8,D3D5–D447**,oltreC2BA–C305,
C316–C387,C388–C3E3,D60B–D670,CBC2–CC0A,C1FD–C23F eworkspace20/26.
395istruzioni/715byte riassemblati. Zero byte grigi nuovi o cambi classificazione:
39364documentati/428parziali/1808ignoti su41600. Le sezioni sotto sono storico.


Aggiornamento 3 novembre 2026: [CARATTERE-SALVATO-E-5D25.md](CARATTERE-SALVATO-E-5D25.md).
Superato **$5D25**: nel frame C388/SP5D26 il PUSH AF aC388 conserva A,
il codice del carattere emesso. Writer naturale Holmes0,n di plain,AF6E0A,
tick1653/martedì11:32;giardiniere8 legge110 al3102/mercoledì11:41.
Traccia estesa fino alla lettura successiva:904store su24/25(452 per byte),
zero transizioni non classificate;sequenza identica alla precedente fermata
al3012,nessun ulteriore store fra i due read. Nessun110 fisso o inferito daF24.
Riutilizzate con hash1296ABI originali dei sei ruoli e720geometrie D60B:
290 valori noti coincidenti,430 ignoti. Test del modello per96codici supportati,
non nuova acquisizione nativa96glifi. Riutilizzati1512arrivi/720eleggibili e
138pipeline/129eleggibili che preservano25;792arrivi non eleggibili e5dei9altri
errori cambiano il marker. LOOK/remote/container,qualified ecallerqueued/isolated/
relocate restano fuori. Clear profondi,wrap finale e nomi successivi nonproiettati
revocano;assenze dei vecchi SAVE restano ignote anche conF24 noto.
Nuovo certificato: **500checkpoint0–499 fino a mercoledì13:10**,
7755draw/16512read,7757runtime incluse2boot;24attori,arena752,bitmap ai
checkpoint e futuro LOAD anche a ogni minuto delle attese. Tutti491checkpoint
originali precedenti identici e interamente positivi;nuova continuazione163 da
Brown11:36,con campioni2928/3014/3104 conservati. SAVE breve JS verificato
contro l'intero mondo del replay finale,nessuna RAM originale importata.
**Prossimo $5D20**: JS fermo tick3195/mercoledì13:14. Primo checkpoint escluso500,
originale13:16,lettura11 per cuoca9. Writer naturale ancora ignoto: non dedurlo
come E del buffer dal frame vicino,dal valore11 o dal precedente writer di25.
Suitefinale **1883/1883PASS**;baseline6A33 ripetuta521checkpoint finoThu10:00,
10345draw/22058read,10347runtime incluse2boot,pausa efreeze terminali.
Oracolo terminale riutilizzato con hash.6ABD e altri finali naturali aperti;
questa storia mantiene viaggi falliti e prova Brown non recuperata.
Mappa: approfonditi **C2BA–C305,C316–C387,C388–C3E3,D60B–D670,CBC2–CC0A,
C1FD–C23F** eworkspace25;mantenuti i commenti precedenti sui salvataggi video.
295istruzioni/524byte riassemblati,zero cambi di classificazione,nessun nuovo
bytegrigio:39364documentati/428parziali/1808ignoti su41600.
Report: `results/passage-caller-a-25-verification.json`. Le sezioni sotto sono storico.


Aggiornamento 3 novembre 2026: [VIDEO-FLAG-E-ESTRAZIONE-DEL-GIARDINIERE.md](VIDEO-FLAG-E-ESTRAZIONE-DEL-GIARDINIERE.md).
Superati **$5D1E e $5D24**, due ingressi della stessa estrazione del giardiniere8
al tick3012 / mercoledì10:11. I writer naturali sono C398/PUSH HL (L video)
e C388/PUSH AF (F chiamante), Holmes0, n di plain, frameC3885D26,
tick1653 / martedì11:32. 974 scritture su1E/1F (487 per byte),904 su24/25
(452 per byte),nessuna transizione non classificata. L segue la colonna del
glifo; F deriva dal CP0D diC2C6/C2EE: n10,q26. Nessun50/10 fisso.
Riutilizzate con hash1296 ABI per indirizzo e il vettore CP originale256;
confrontati tutti96 glifi supportati. Nuove720 geometrie D60B:290 valori noti
coincidenti per campo,19 valori distinti diL. Nuovi1512 arrivi/720 eleggibili
e138 pipeline errore/129 eleggibili preservano i due campi. Marker nativi fino25
non implicano proprietà runtime di25. LOOK/remote/container,nomi composti,
caller queued/isolated/relocate e altri errori restano fuori. Pulizie e nomi
successivi non proiettati revocano; proprietà indipendenti e vecchi SAVE ignoti.
Nuovo certificato: **490 checkpoint0–489 fino a mercoledì11:40**,
7525 draw/16046 read,7527 runtime incluse2 iniziali;24 attori,arena752,
bitmap ai checkpoint e futuro LOAD anche a ogni minuto delle attese.
481 checkpoint originali precedenti identici e ora interamente positivi;
nuova continuazione153 da Brown11:36,con campioni2928 e3014 conservati.
**Prossimo $5D25**: JS fermo tick3102 / mercoledì11:41; primo checkpoint escluso490
nell’originale11:43 legge110 per il giardiniere8. La traccia su24/25 termina
alla lettura precedente3012: non prova l’ultimo writer alla nuova lettura3102;
non inferirlo dal vicino24 né dal valore110. Occorre estendere la provenienza.
Suitefinale **1876/1876 PASS**; baseline6A33 ripetuta521 checkpoint fino a
giovedì10:00,10345 draw/22058 read,10347 runtime incluse2 boot,pausa e freeze.
Oracolo terminale riutilizzato con hash.6ABD e altri finali naturali ancora
aperti; la storia mantiene viaggi falliti e prova Brown non recuperata.
Mappa: approfonditi **C2BA–C305,C316–C387,C388–C3E3,D60B–D670,CBC2–CC0A,
C1FD–C23F** e workspace1E/24;295 istruzioni/524 byte riassemblati. Zero byte
cambiati di classificazione e nessun nuovo grigio:39364 documentati,428 parziali,
1808 ignoti su41600. Report: `results/stack-low-1e-verification.json`.
Le sezioni sotto conservano lo storico.


Aggiornamento 2 novembre 2026: [CONTEGGIO-DELLA-PAROLA-E-5D23.md](CONTEGGIO-DELLA-PAROLA-E-5D23.md).
Superato **$5D23** nel percorso Brown: `$C389/PUSH BC` salva B del chiamante
nel frame C388 a $5D26. Writer naturale: Holmes 0, `n` di `plain`, tick 1653,
martedì 11:32; lettura giardiniere 8 al tick 2926, mercoledì 08:45.
554 scritture su 22/23 (277 per byte), nessuna transizione non classificata. `$A9F5/AA01`
produce il conteggio rimanente 5→1: nessun valore 1 o 80 di ripiego.
1.296 ABI del glifo riutilizzate con hash; 720 configurazioni D60B, con 290
valori dichiarati noti e coincidenti; 1.512 arrivi / 720 eleggibili e 138
rifiuti completi / 129 eleggibili. C316 può sovrascrivere 23 coi registri
esterni: pulizie non proiettate, wrap finale e nomi successivi revocano.
SAVE/LOAD conserva i campi derivati; le assenze nei vecchi SAVE restano ignote.
Nuovo certificato: **480 checkpoint 0–479 fino a mercoledì 10:10**,
7.282 draw / 15.532 read confrontati, 7.284 draw runtime incluse le due iniziali;
24 attori, arena 752 byte, bitmap ai checkpoint e futuro dopo LOAD. Tutti i
469 checkpoint precedenti identici; continuazione originale di 143 checkpoint
da Brown 11:36, con campione aggiuntivo al tick 2928. Il SAVE breve del test
è generato dal JS e uguagliato all'intero mondo del replay finale, non RAM importata.
**Prossimo $5D1E**: il JS si ferma mercoledì 10:11, tick 3012. Primo checkpoint
escluso 480: originale mercoledì 10:13, lettura 50 del giardiniere 8. Non attribuire
alla lettura un orario nativo più preciso del campione né inferire il writer dal
vicino $5D1F: occorre la traccia naturale delle scritture. $6ABD e gli altri
finali pendenti restano aperti; la storia conserva viaggi falliti e prova Brown mancante.
Suite finale **1.868/1.868 PASS**; baseline $6A33 ripetuta: 521 checkpoint fino
a giovedì 10:00, 10.345 draw / 22.058 read, 10.347 runtime incluse le due iniziali,
pausa e congelamento terminali. Oracolo terminale riutilizzato con hash.
Mappa: approfonditi **$A9DF–$AA13, $C316–$C387, $C388–$C3E3, $D60B–$D670,
$CBC2–$CC0A, $C1FD–$C23F** e workspace $5D23. 287 istruzioni / 501 byte
riassemblati; **nessun nuovo byte grigio**. Restano 39.364 documentati, 428 parziali,
1.808 ignoti su 41.600. Report: `results/stack-23-verification.json`.
Le sezioni sotto conservano lo storico.


Aggiornamento 2 novembre 2026: [ARGOMENTI-DEGLI-ERRORI-E-A022.md](ARGOMENTI-DEGLI-ERRORI-E-A022.md).
Superato **A022**: A88C salva anche un parametro vuoto del template6894.
Ultimo writer naturale:EXAMINE ROCK,Holmes0,tick1657/Tue11:36,DE0;
cuoca9 legge al2857/Wed07:36.243store osservati,0transizioni nonclassificate.
B633/B62F selezionano due parole opzionali dei modelli concondizioni complementari:
ilJS usa4wordgrezze perognuno dei54modelli,nonl'ultima parola visibile o uno0fisso.
216ABI(slot0/1,visibilità0/1),14finali visibili nonzero;36comandi originali,
27invocazioni6894.20forme delcontrollo ricevono effettivamente nuova proprietà
nelmotore,inclusoGIVE MONEY TO STREAM condescrittore1000. Altri percorsi restanoignoti.
Nuovo certificato: **468checkpoint0–467 finoWed08:40**,7030draw/14970read,
7032runtimeincl2boot;24attori,arena752,bitmap e futuroLOAD.461checkpoint nativi
sovrapposti identici;nuova continuazione131checkpoint da brownprompt11:36.
Checkpoint468 ESCLUSO:originale08:47 legge5D23=1/giardiniere8;JSfermo08:45.
Prossimo5D23:ricostruire ilvero writer naturale,non inferireH dalvecchio frame5D2A
néB1 dalvalore osservato. Lo stato mostra viaggi falliti e mancata provaBrown;
finale6ABD ealtri finali naturali ancoraaperti. OldSAVE refassente restasconosciuto.
Suitefinale1860/1860PASS;baseline6A33 ripetuta521checkpoint finoThu10:00,
10345draw/22058read,10347runtimeincl2boot;oracolo finaleRIUTILIZZATO conSHA.
Mappa:158nuovibytegrigi documentati **B62F–B65E,B678–B6D5,B83C–B84B**;
approfonditiA022/23,A59F–A5C3,A621–A639,A66C–A678,A887–A8B8,
dati6894–68A1 e8259–840A.147istruzioni/733byte riassemblati;
39364documentati/428parziali/1808ignoti su41600. Report:results/dictionary-reference-22-verification.json.
Le sezioni sotto conservano lo storico.


Aggiornamento 2 novembre 2026: [VIDEO-E-STACK-5D1F.md](VIDEO-E-STACK-5D1F.md).
Superato `$5D1F`: ultimo writer C398/PUSH HL,Holmes0,n di plain,colonna21,
frameC3885D26,HL5032,tick1653/Tue11:32. Cuoca9 legge H=80 al2566/Wed02:45.
974store osservati dal1649,0transizioni nonclassificate;nessun80 di ripiego.
720ABI passaggi;1512ABI arrivi/720eleggibili;138rifiuti completi/129eleggibili.
Proprietà1F indipendente da1E;LOOK/remote/container,nomi composti,altri errori e
chiamanti accodati/isolati/relocate restano prudenziali. OldSAVE assente restaunknown.
Nuovo prefisso positivo: **461checkpoint0–460 finoWed07:30**,6858draw/14610read,
6860runtimeincl2boot;24attori,arena752,bitmap e futuroLOAD.432checkpoint originali
sovrapposti identici. Nuova continuazione nativa124checkpoint dal brownprompt11:36.
Primo checkpoint461 ESCLUSO:originale07:38 leggeA022=0/cuoca9;JSfermo07:36.
Prossimo limite **A022**:ultimo riferimento al dizionario,già esposto inNpcRuntime.read;
identificare il vero ultimo writer naturale (A88C/A8B5 sono ingressi noti),noninstallare0.
La storia conserva viaggi falliti e mancata provaBrown;6ABD e altri finali ancoraaperti.
Suitefinale1852/1852PASS;baseline6A33 ripetuta521checkpoint finoThu10:00,
10345draw/22058read,10347runtimeincl2boot;oracolo finale RIUTILIZZATO conSHA.
Mappa:approfonditiC388–C3E3,D60B–D670,D3D5–D447,CBC2–CC0A,C1FD–C23F e
workspace5D1F.240istruzioni/449byte riassemblati,0nuovibytegrigi;
39206documentati/428parziali/1966ignoti su41600. Report:results/stack-high-1f-verification.json.
Le sezioni seguenti conservano lo storico.


Aggiornamento 2 novembre 2026: [PASSAGGI-E-STACK-5D1C.md](PASSAGGI-E-STACK-5D1C.md).
Superato `$5D1C`: D60B/D658 stampa il qualificatore della porta; la n di plain,
colonna21,frame5D26,lascia C=5 con PUSH BC aC3B7,tick1653/Tue11:32.
Giardiniere8 lo legge al2156/Tue19:55.1578store,0transizioni nonclassificate.
720ABI passaggi;1512ABI arrivi,720 eleggibili;138comandi di rifiuto,129eleggibili.
Conservazione limitata ad arrivi ordinaryAction con nome proprio semplice e
rifiuti semplici provati;altri chiamanti revocano. OldSAVE assente restaunknown.
Nuovo prefisso positivo:432checkpoint0–431 fino **Wed02:40**,6079draw/12928read,
6081runtime incluse2boot;24attori,arena752,bitmap e futuroLOAD.389checkpoint
nativi identici all'acquisizione precedente. Il checkpoint432 è ESCLUSO:
originale02:47 legge5D1F=80/cuoca9;JSfermo02:45. Prossimo lavoro:vero writer
5D1F,non installare80 né inferirlo dal vicino5D1E. Storia conserva viaggi falliti
e mancata provaBrown;finale6ABD e altri finali naturali restano da certificare.
Suitefinale1844/1844PASS;baseline6A33 ripetuta521checkpoint finoThu10:00,
10345draw/22058read,10347incl2boot;oracolo del finale RIUTILIZZATO.
Atlante:nuovi73byte prima grigi **CBC2–CC0A** (arrivo attore/visibilità).
ApprofonditiD60B–D670,D3D5–D447,C388–C3E3,C1FD–C23F eworkspace5D1C.
240istruzioni/449byte riassemblati;39206documentati/428parziali/1966ignoti su41600.
Report completo:results/list-stack-1c-verification.json. Le sezioni sotto sono storiche.


Aggiornamento: [NOMI-NELLE-LISTE-E-BUFFER-5C13.md](NOMI-NELLE-LISTE-E-BUFFER-5C13.md).
Superato5C13: D526/D3D5 scrive i byte grezzi dei nomi nelle liste a terra,
inventariNPC e contenitori. Bloodstained/4109 lascia i alposto8,tick1651;
cuoca9 lolegge al1882/Tue15:21.220ABI nomi,nomi non corrispondenti restanounknown.
Positivo389checkpoint0–388 finoTue19:50,5337draw/11394read,5339runtimeincl2boot;
24attori,arena752,bitmap,futuroLOAD. Prossimo5D1C alcheckpoint389/originale19:56,
giardiniere8/valore5;JSfermo19:55. Trovare writer reale,non inferire daaltriframe.
1836/1836testPASS; baseline6A33 ripetuta521checkpoint,oracoloRIUTILIZZATO.
Atlante316istruzioni/643byte;0nuovigrigi,39133/428/2039su41600 invariati.
6ABD e gli altri finali naturali restanoaperti; gli stati sotto sono storici.


Aggiornamento 1 novembre2026: [DESTINATARIO-E-STACK-5D15.md](DESTINATARIO-E-STACK-5D15.md).
Superato5D15: A grezzo dell'ottava riga del font nel frame5D20, non uno zero.
MrsJones95 scarica TO prima del destinatarioYOU al1472/Tue08:31; cuoca9 lo
legge al1519/Tue09:18. HAIL DOMAIN invisibile non tocca il workspace basso:
ingresso5D6E,minimo5D4E. Destinatari con articolo e altri chiamanti restano prudenziali.
3672ABI glyph+24ABI HAIL; oldSAVE assente restaunknown finoawriter.
Prefisso completo esteso:362checkpoint0–361 finoTue15:20,4624draw/9874read,
4626runtime incluse2boot;24attori,arena752,bitmap e futuroLOAD. Ilcheckpoint362
originale arriva15:22:nuovoingresso5C13,cuoca9,valore105. IlJS siarresta15:21.
Non installare105 e non inferirne lo scrittore dal valore ASCII. 6ABD ancoraaperto.
Atlante293istruzioni/584byte; nuovi46bytegrigiE2EE–E31B documentati;
39133documentati/428parziali/2039ignoti su41600.5D15 è campo workspace opzionale.


Aggiornamento 1 novembre 2026: [DEDUZIONI-E-NOMI-NEL-BUFFER.md](DEDUZIONI-E-NOMI-NEL-BUFFER.md).
Percorso naturale6ABD ancora aperto; acquisizione delle due confessioni di Mrs Jones
verificata senza patch. Certificato nuovo308checkpoint finoTue09:12,3659draw runtime,
tutti24attori/arena752/bitmap/futuroLOAD. Diagnosi separata per minuto fino09:18.
Superati buffer5C14/5C15, separatori/AND, articoli plurali e filtro pesoTAKE.
HAIL cercava erroneamente i contesti del cocchiere: l'originale cerca il veicolo.
Primo nuovo limite5D15 al turnoTue09:19,cuoca9: leggere lo scrittore reale,
non installare0 osservato né conservare115 precedente. Il nuovo percorso HAIL
revoca i campi superiori non verificati. Finale6ABD NON certificato.
Atlante+138byte documentati:39087/428/2085 su41600,540istruzioni/1147byte.
Le sezioni seguenti conservano gli stati precedenti.


Aggiornamento corrente: [FLAG-DEL-CHIAMANTE-5D30.md](FLAG-DEL-CHIAMANTE-5D30.md).
Superato5D30: sei ruoli del byte di stack in base al frameC388; CP0D del
chiamante superiore produce flag variabili,q26/n10,clear84; non un26 catturato.
4284 ABI originali +256 vere esecuzioniCP0D; oldSAVE assente restaunknown;
nessuna proprietà inventata per2B–2F/31. Atlante ampliato conC2BA–C305 e
approfondimenti renderer/formatter/annunci:362 istruzioni/691 byte riassemblati.
Copertura payload invariata38949/428/2223su41600;5D30 sta nelworkspace opzionale.
Certificato completo521checkpoint0–520 sinoThu10:00,finale6A33:
24 attori,arena752,bitmap,stato,ogni draw/read e futuroLOAD;
10345draw/22058read,10347 con2boot. Pausa terminale e congelamento verificati.
Oracolo lungo originale riutilizzato conSHA,non nuova acquisizione del finale.
Nessun altro ingresso sconosciuto in QUESTA storia e profilo,non nel gioco intero.
Prossimo lavoro:quattro finali naturali6ABD/6AF3/6B79/75D2;
restano cab5D0C,PRINT/MORE,TAKE TO eWatsonKilledYou7JS/10nativo.
VedereRIPRESA-GAMEPLAY.md per profilo e limiti delle prove.
Le sezioni seguenti conservano lo storico.

27 ottobre 2026. Inventario del motore JavaScript autonomo `world-v5`, dopo
il completamento delle regole degli oggetti e delle identità. I documenti delle
fasi precedenti conservano risultati storici: il cab e gli itinerari di Lestrade
sono già collegati, non vanno considerati interamente mancanti.

## 1. Oggetti, contenitori, indizi e identità

**Primo passaggio completato:** regola ordinaria di collocazione, `PUT … ON …`,
`TAKE … FROM …` e `TAKE … OUT OF …`, anche negli ordini a Watson; ingombro,
risoluzione congiunta degli argomenti, errori e relativo stato sorgente.
Vedere [OGGETTI-E-CONTENITORI.md](OGGETTI-E-CONTENITORI.md).

**Secondo passaggio completato:** identità 0/1/100 e travestimenti WEAR/TAKE
OFF; nota che brucia e sue fasi; casseforti e finali locali; cassetto/falso
fondo, rifiuti, libreria, ruscello e tabella degli esami approfonditi.
Sono conservati i rifiuti originali di LOCK/UNLOCK: nel database di questa
versione non ci sono regole operative per queste azioni.

Peso ricorsivo a otto bit, barriere di contenimento e luce sono confrontati
in 3.264 casi controllati, oltre ai 94 di ingombro del primo passaggio.
La verifica include gli ordini differiti a Watson, il cambio d'identità
nello scheduler e nei contesti, e la ripresa dei nuovi stati da salvataggio.
Vedere [IDENTITA-E-INDIZI.md](IDENTITA-E-INDIZI.md) e
`results/special-objects-verification.json`.

Questo chiude l'implementazione funzionale del punto 1. L'estensione delle
prove a ogni combinazione, seed e temporizzazione rimane il punto 7;
le reazioni dipendenti da informazioni, accuse e identità nei rami ancora
mancanti restano ai punti 2, 3 e 5.

**Prossimo intervento consigliato:** punto 7, ampliare le prove di partita
completa e le dipendenze casuali ancora sconosciute. I nuclei dei punti 2–6
sono implementati; i confini restano dichiarati nei rispettivi rapporti.

## 2. Informazioni e deduzioni

La cronologia reale del blocco di Basil è ora confrontata con l’originale
per 115 comandi. Correzioni di ingombro, ALL, stampa e dipendenze casuali,
con salvataggio ricostruito alle 11:54:
[CRONOLOGIA-BASIL-UTENTE.md](CRONOLOGIA-BASIL-UTENTE.md).

Corretto il blocco tecnico dopo l’alibi di Basil: terminatore della tabella
dei fatti e intestazioni del programma del giocatore ora esportati. Prova
controllata di continuazione e caricamento in
[BASIL-E-CONFINE-DEI-FATTI.md](BASIL-E-CONFINE-DEI-FATTI.md). Questo non
esegue ancora le deduzioni descritte sotto.

**Nucleo implementato:** affermazioni SAY a Watson e Lestrade, memoria delle
triple e riuso dei record, collegamenti e richiami di Watson, valutazione
degli undici alberi delle prove, richieste di prova di Lestrade e conseguenze
delle conclusioni. Sono confrontati anche i colloqui dopo i 98 comandi
naturali forniti dall’utente e il seguito da salvataggio. Vedere
[INFORMAZIONI-E-DEDUZIONI.md](INFORMAZIONI-E-DEDUZIONI.md).

Le citazioni miste ordini/affermazioni restano al punto 4; le fasi successive
del caso al punto 5. L’estensione a ogni seed e ai campi temporanei del
renderer non ancora posseduti resta al punto 7. Le normali interrogazioni
TELL mantengono la propria tabella distinta dalle affermazioni.

## 3. Rami avanzati degli NPC

**Implementati i corpi ancora mancanti delle regole referenziate dai programmi
NPC**, le tre callback serali, i rami di Basil dipendenti dalle identità,
le reazioni del maggiore/Straker/poliziotto e i viaggi della polizia. Collegati
i finali raggiunti da questi programmi e l'arresto dello scheduler anche
durante WAIT UNTIL. Vedere [NPC-AVANZATI.md](NPC-AVANZATI.md) e
`results/advanced-npcs-verification.json`.

La lunga attesa naturale con tutti gli attori è confrontata fino all'esito
originale delle 14:58. I percorsi impostati di sera, con altre identità o
altri stati delle prove sono test controllati: non certificano una partita
intera. Rimangono al punto 7 gli ingressi casuali non ancora ricostruiti,
compresi alcuni frame temporanei D187 dopo l'arrivo in un veicolo dal nome
composto. Il protocollo RETURN di avvio è ora esplicitamente modellato.

## 4. Forme complesse del linguaggio

Implementati coordinazioni e durata dei nodi, risposte multiple ai chiarimenti,
ALL nei due ruoli semantici e negli ordini NPC, esclusioni con le anomalie
originali, code di citazioni lette dai token vivi, modo finale delle richieste,
pronomi/affermazioni in contesto, ripetizione @, lettore numerico con cursore
e contatore dell'editor. Vedere [LINGUAGGIO-COMPLESSO.md](LINGUAGGIO-COMPLESSO.md)
e `results/language-verification.json`.

Dal 24 dicembre 2026 lettura della frase, scelta dell’oggetto e rifiuti
seguono per intero le routine originali, confrontate su frasi casuali
([Copertura per situazione](COPERTURA-PER-SITUAZIONE.md)).

Sono confrontate integralmente 58 storie naturali con tutti gli attori. Tre
storie di corruzione dei buffer rimangono fuori dalla parità: due ripristinano
il terminatore della riga attraverso una citazione residua, una sovrappone
editor e token. La pagina le annulla esplicitamente, conservando lo stato;
non produce una risposta inventata del gioco. Questi confini della scansione
oltre memoria restano aperti nel punto 7. Il formato grammaticale e la
certificazione di qualsiasi flusso di byte non sono la stessa cosa.

## 5. Conseguenze dell'indagine e fine partita

**Implementato il percorso funzionale dei nove testi terminali**, con accuse
attraverso le affermazioni, conseguenze delle prove, rifiuto originale di KILL,
vittoria, morte e sconfitte. Il fine partita interrompe anche oggetti, ALL e
turni ceduti dai rifiuti; conserva stato e continuazioni in Salva/Carica.
La pagina attende un tasto prima della cancellazione finale. Vedere
[CONCLUSIONE-INDAGINE.md](CONCLUSIONE-INDAGINE.md) e
`results/endings-verification.json`.

Le prove controllate dei finali non sono una soluzione naturale completa.
Il seguito lungo delle accuse conserva il confine esplicito del renderer
5D06 dopo le 08:30 nel caso 22; la scansione e la proprietà dei campi mancanti
restano al punto 7. Non è dichiarata equivalenza di qualsiasi partita.

## 6. Comandi, trasporti e calendario ai limiti

**Nucleo implementato e confrontato:** FOLLOW/COME WITH del giocatore,
ENTER/GO INTO adiacenti, LOOK THROUGH, PAY senza TO e relativi rifiuti.
GO TO/GO FURIOUSLY TO/TAKE … TO conservano l'assenza di regole operative
per Holmes in questa edizione, senza inventare un percorso globale.

Collegati PAUSE, PRINT/NOPRINT con carta virtuale SVG, SAVE/LOAD al prompt
e QUIT. Nastro e riavvio sono adattatori dichiarati della pagina, non
emulazione delle periferiche originali. Confrontati mezzogiorno, mezzanotte,
giorno 255/0 e scadenze/tick a 16 bit, conservando il confronto senza segno.

38 storie native, 124 comandi/checkpoint e 645 estrazioni casuali, con tutti
gli attori attivi e setup di calendario/periferiche espliciti. Vedere
[COMANDI-E-CALENDARIO.md](COMANDI-E-CALENDARIO.md) e
`results/command-limits-verification.json`.

WAIT UNTIL singola è incrementale e interrompibile. Attese in righe composte
e vecchi profili conservano il precedente percorso a frame; lunghe permanenze
su ogni mezzo e ogni seed richiedono l'estensione delle prove del punto 7.

## 7. Equivalenza della partita completa

**Primo passaggio naturale verificato:** attesa a Baker Street fino al finale
693A (lunedì 14:58) e viaggio reale fino alla presentazione a Straker, seguito
soltanto da attese fino all'arresto/sparatoria e rapporto 6A26 (martedì 01:03).
Seed 1 e protocollo dichiarati; nessuna impostazione artificiale di prove,
programmi o posizioni. 187 checkpoint, 3.603 estrazioni e futuro dopo LOAD.
Vedere [FINALI-NATURALI.md](FINALI-NATURALI.md). I due finali di sconfitta non
sono ancora una soluzione dell'indagine né una certificazione degli altri seed.


Estendere i confronti a più seed, ordini delle azioni e partite lunghe;
completare le dipendenze della casualità, incluse immagini native e diverse
temporizzazioni dell'input. Per ogni nuova dipendenza, confrontare le letture
e il successore casuale prima delle sole frasi. I salvataggi conservano il
futuro dello stato ricostruito: un vecchio salvataggio privo di una dipendenza
nuova non la riceve per supposizione.

Il motore rimane una ricostruzione parziale: le prove locali dichiarate non
certificano ancora equivalenza dell'intero gioco o di tutti i seed.

Correzione porte lontane: vedere [PORTE-E-NOTIFICHE.md](PORTE-E-NOTIFICHE.md). Il filtro CB01/D471 ora impedisce notifiche di porte condivise tra edifici diversi; rimangono le notifiche dalle stanze realmente adiacenti.


Aggiornamento 27 ottobre: vedere [ALTRI-FINALI.md](ALTRI-FINALI.md) e
`results/other-endings-verification.json`. Confrontati due percorsi naturali
fino alla cassaforte (stesso finale 759C); corretti la ricerca delle premesse
annidate e il rifiuto originale degli ordini di movimento a Basil impegnato.
Le altre sei varianti terminali restano da certificare con storie naturali.

## Verifica successiva dei finali e delle confessioni

Il finale 69BF dell’arresto in presenza di Holmes passa ora una storia
naturale completa (171 checkpoint, 2.464 estrazioni). Ricostruiti inoltre
i programmi TELL di Tricia/Mrs Jones, il cambio d’identità NPC e il valore
probatorio del suo racconto, con prove controllate e ripresa da LOAD.
Dettagli e confini in [FINALI-E-CONFESSIONI.md](FINALI-E-CONFESSIONI.md).
I testi certificati naturalmente sono quattro; cinque rimangono da verificare.

Il confronto esteso del ramo che scagiona Ffoulkes registra nell’originale
6A33 giovedì 10:00, ma trova la prima differenza JavaScript già lunedì
08:57 (record liberato 97B5, richiesta con due affermazioni AND).
Riproduttore e limiti sono in `results/final-solution/RESEARCH.md`.

## Ripresa 28 ottobre: parser, fase regole e atlante sincronizzato

Vedere `PARSER-E-FASE-REGOLE.md` e `RIPRESA-GAMEPLAY.md`.
Il ramo naturale major-witness ora coincide sui checkpoint 0–205, fino a
martedì 06:40; il confine successivo è 5D13 al checkpoint 206, non il vecchio
97B5 o 5D12. Nessun nuovo finale completo è dichiarato certificato.
L’atlante è stato rigenerato con le nuove analisi commentate e da ora va
aggiornato a ogni nuova scoperta del sorgente o delle strutture dati.

## Seconda ripresa 28 ottobre: residui e conversazioni fuori scena

`INGRESSI-TEMPORANEI-E-CONVERSAZIONI.md` documenta renderer, argomenti,
enumeratori, stato lessicale, TELL fuori scena e inizializzazione ROM dei
canali riutilizzati dal buffer. Suite completa: **681 test passati**.
Il nuovo confronto naturale coincide su 247 checkpoint fino a martedì
13:10. Il prossimo confine è A012, contatore del parser, al checkpoint
247 diretto a 13:20. Nessun nuovo testo terminale è ancora certificato.
La mappa è rigenerata con 402 istruzioni e 744 byte annotati del payload,
più la provenienza ROM verificata separatamente e fuori dalla mappa.

## Terza ripresa 28 ottobre: contatori e stato delle deduzioni

Vedere `CONTATORI-PARSER-E-DEDUZIONI.md`. A012 deriva ora dal percorso
del parser, A019 dal renderer, D714 dall’editor e BA1C–BA1F dalla verifica
delle affermazioni di Lestrade. Suite: **712 test passati**. Il prefisso
naturale coincide sui checkpoint 0–322, fino a mercoledì 01:30.
Il nuovo confine è 5C1F al checkpoint 323 verso 01:40. Ricostruire
inizializzazione ROM e scritture lessicali, senza byte catturati come fallback.
Atlante aggiornato con il dossier commentato e riassellato (304 istruzioni,
705 byte). Restano cinque testi terminali senza certificato naturale completo.

## Quarta ripresa 28 ottobre: buffer lessicale e coda degli stream

Vedere `LEXER-E-BUFFER-CONDIVISO.md`. Ricostruite inizializzazione fredda
della coda degli stream ROM e copie lessicali del corpo delle parole,
anche su errore e @; protetti LOAD e analisi preventive. **719 test passati**.
Il prefisso resta 323 checkpoint fino a mercoledì 01:30: la continuazione
supera 5C1F ma si ferma sulla successiva lettura 5D1F. Ricostruire i suoi
frame temporanei, non aggiungere lo zero osservato. Mappa aggiornata con
173 istruzioni / 286 byte annotati, più la provenienza ROM separata.
Nessun nuovo finale completo certificato.

## Quinta ripresa 28 ottobre: nomi negli ordini e 5D1F

Vedere `NOMI-ORDINI-E-STACK.md`. Ricostruito il frame effettivo del prefisso
del nome proprio negli ordini NPC, con invalidazione dei percorsi ancora
non posseduti. Suite: **722 test passati**. Il prefisso naturale cresce
a 334 checkpoint (0–333), fino a mercoledì 03:20; la continuazione si
ferma su 5D1A al checkpoint 334, diretto a 03:30. Mappa aggiornata con
221 istruzioni/393 byte annotati e 92 byte unici prima non classificati.
Le cinque varianti terminali ancora aperte restano da certificare.

## Sesta ripresa 28 ottobre: flag del glifo e annunci degli argomenti

Vedere `FLAG-GLIFI-E-ANNUNCI.md`. Ricostruiti 5D1A dal word wrap del
prefisso qualificato del primo argomento e 5D20/5D21 dal prefisso degli
ordini. Il tracciato vede anche gli store identici ed EX (SP),HL.
Suite: **725 test passati**. Prefisso naturale: checkpoint 0–337 fino a
mercoledì 04:00; nuovo confine A01A al checkpoint 338 verso 04:10.
Mappa aggiornata con 251 istruzioni/446 byte annotati, 193 nuovi byte
unici classificati. Cinque varianti terminali ancora da certificare.

## Settima ripresa: ciclo di ALL/BUT e nodi sintattici

Vedere `ALL-BUT-E-CICLO-PARSER.md`. Ricostruito A01A dalle scritture
del parser; corretti eredità dei nodi falliti, slot dopo BUT, tentativo
fallito alla fine di ALL e reset superfluo dopo SAVE. Suite: **768 test
passati**. Il prefisso resta checkpoint 0–337 fino a mercoledì 04:00;
la continuazione supera A01A e si ferma sul costo temporaneo A020, nello
stesso checkpoint 338 verso 04:10. Mappa aggiornata con 166 istruzioni/368
byte annotati; gli intervalli sono elencati nel dossier e nella risposta
all’utente. Nessun nuovo finale completo certificato.


Aggiornamento 29 ottobre 2026: leggere COSTO-TEMPORANEO-E-ATTESE.md e
results/temporary-cost-verification.json. Il costo globale A01F/A020 è
proiettato da reset CC74, intestazioni CA09 prima del corpo, cab 9B07,
controlli B0BD/B0CC, yield CD85/CD8E, byte basso DDC5 e WAIT UNTIL DE42.
Le intestazioni di azioni/oggetti sono dati immutabili estratti; vecchi
salvataggi senza proprietà temporanea non ricevono fallback. Sei sequenze
naturali,32 input/97 checkpoint,302 draw/614 read confrontano anche il costo
a ogni estrazione, tutti gli attori, arena, bitmap e futuro dopo LOAD.
GET OUT dal cab in corsa deve fallire con maschere 80/28, mantenendo gli
argomenti già risolti e il punto finale del messaggio. Suite 775.
Prefisso witness invariato 0–337 fino a Wed04:00; A020 è superato e il
prossimo limite è A11A allo stesso checkpoint 338 verso 04:10. Nessun nuovo
finale certificato. Atlante:153 istruzioni/351 byte, 58 byte prima sconosciuti
ora documentati e 2 byte prima parziali; gli altri sono approfondimenti.


Aggiornamento 29 ottobre 2026, allocatore: leggere ALLOCATORE-E-LINK-PRECEDENTE.md
e results/allocation-link-verification.json. Prefisso witness 0–345 (346 checkpoint)
fino a Wed05:20, tutti gli attori, ogni draw/read, arena, bitmap e futuro dopo LOAD.
Nuovo confine 5D1B al checkpoint 346 verso 05:30: ricostruire il chiamante/ultimo
scrittore dello stack, incluse scritture dello stesso valore; non copiarlo da
una registrazione né dedurlo da 5D1A. Cinque finali ancora senza certificato naturale.
RecordArena.allocationLink conserva A11A/A11B: l’INDIRIZZO DEL LINK PRECEDENTE
al candidato scelto, 9FE3 per la testa o blocco precedente+2. Ogni candidato
migliore o uguale lo aggiorna; release e ricerche senza candidati lo conservano.
La scelta a parità è l’ultima, non la prima. Persiste in JSON; nei vecchi
salvataggi assenti rimane null fino a un’allocazione reale. Non ricavarlo
dalla lista finale e non usare un default 9FE3/zero. Dati controllati: 14 layout,
159 operazioni, 200 scritture con tutti i byte; naturali: 6 sequenze,97 checkpoint,
302 draw/614 read con confronto della word a ogni ingresso casuale. Suite 797.
Atlante: 176 istruzioni/307 byte prima grigi, inclusi 2 byte dati; nuove zone
A11A–A11B,A11C–A15F,A160–A1AE,A1AF–A1C6,A1C7–A20B,A20C–A24C.


Aggiornamento 29 ottobre 2026, byte dei glifi: leggere GLIFI-E-BYTE-DI-SCANSIONE.md
e results/glyph-byte-verification.json. Prefisso witness 0–348 (349 checkpoint)
fino a Wed05:50, tutti gli attori, ogni draw/read, arena, bitmap e futuro dopo LOAD.
Nuovo confine A01B al checkpoint 349 verso 06:00: ricostruirne il ciclo nel parser,
senza zero per WAIT o deduzione dal solo pending del modello. Cinque finali aperti.
5D1B è A dell’ultima scansione C388 solo nel chiamante verificato. Il probe
con store anche invariati identifica C3B8/tick 962/Lestrade/frame 5D26/spazio;
il giardiniere legge quel residuo a tick 2728 (Wed05:27). Il valore è glyph[7],
non il flag F a 5D1A: q può lasciare 6. Con frame 5D24, 5D1B è invece B=1.
La proprietà della coppia AF è preservata solo dal GO TO già verificato;
output non proiettato, scene generiche ed errori la revocano. Old LOAD non inventa byte.
Non estendere il contratto ai byte 5D1C–5D1E o a tutti i chiamanti del glifo.
ABI 432 casi, 216 espliciti sul nuovo byte; storia naturale 76 comandi fino a
Wed05:30 e lettura del giardiniere verificata per valore/tick/attore. Suite 800.
Atlante: 119 istruzioni/179 byte approfonditi; nessun nuovo byte grigio. Zone
A3D6–A3E1,A9DF–AA0F,C363–C37C,C388–C3E3 e annotazione dello stack dinamico.


Aggiornamento 29 ottobre 2026, chiarimenti: leggere CHIARIMENTI-E-OFFSET-DEL-PARSER.md
e results/clarification-offset-verification.json. Witness invariato 0–348/349 checkpoint
fino a Wed05:50: A01B superato, prossimo limite A021 allo stesso checkpoint 349 verso 06:00.
Ricostruire la classificazione temporanea degli argomenti e la sua persistenza;
nessuno zero di default da successo, WAIT o costo. Cinque finali ancora aperti.
A01B è un offset fisico 08/12, non pending booleano/puntatore: boot A044=0,
B5B6 prima della domanda, D793 dopo il ritorno principale anche su errore.
Lexical errors e @ con domanda non lo azzerano; una risposta vuota o SAVE
può azzerare e porre di nuovo la domanda. Citazioni non aggiungono quel reset.
La vista semantica può riordinare i complementi, ma pending e risposta conservano
il nodo e lo slot fisico sorgente. Con PUT ON YOUR ARMCHAIR il referente richiesto
è nello slot 12. Il preflight C79A della classe 9 include oggetti tenuti da un altro
NPC, pur rifiutati in esecuzione: TAKE iniziale ha lampada 22 e giornale 25;
con un solo candidato si sceglie, non si chiede sempre WHAT. Mantenere peso,
percezione e altri controlli rigidi, e distinguere DCA2/DCA7 (possesso/ciclo)
dalla restrizione morbida. Rifiuti GET/CARRY/TAKE usano il verbo corretto.
GIVE richiede seconda scelta unica e ricerca descrittiva sul fallimento;
PAY ambiguo è DON'T BE SILLY, non una domanda. I finali prevalgono sulla domanda.
54 sequenze/156 input/182 store; 19 confronti completi (15 naturali, 4 controllati),
63 input/203 draw/406 read, arena/bitmap/LOAD. Suite 874. Atlante 197 istruzioni/454 byte:
51 byte prima grigi B5FC–B62E e A01B prima parziale; gli altri sono approfondimenti.


Aggiornamento 29 ottobre 2026, controlli argomenti: leggere
CONTROLLI-ARGOMENTI-E-RESIDUO.md e results/argument-check-verification.json.
Witness 0–355, 356 checkpoint sino a Wed07:00; 6.760 draw/14.470 read,
tutti gli attori, arena/bitmap/futuro LOAD. A021 superato; nuovo limite
5D1C al checkpoint 356 verso Wed07:10. Ricostruire chiamante/frame/ultimo
scrittore dello stack, comprese scritture invariate; non estendere il
contratto precedente di 5D1A/5D1B né copiare il valore dalla registrazione.
Cinque finali restano senza certificato naturale. A021 non è un esito globale:
C655=0, C6BA=1; C726 può conservare il vecchio valore sul rifiuto del secondo
ruolo. Nessun reset per successo, tick o costo. Avvio carica il dato0,
verificato sino al prompt con quattro seed; old save assente rimane unknown.
Le ricerche visitano anche candidati rifiutati. Due maschere ordinate,
restrizioni morbide in preflight e handler di fallimento rimangono distinti.
WAIT UNTIL 6D scrive0 e risponde DON'T BE SILLY.; OPEN senza regola applicabile
mantiene la ricerca descrittiva e l’arena. 692 ABI controllati e 10 sequenze
naturali/53 input/63 checkpoint/218 store/203 draw/406 read; ogni store,
A021 a ogni draw e stato completo verificati. Suite 889. Atlante:
414 istruzioni/909 byte, 32 byte prima grigi C571–C590 e A021 prima parziale;
approfonditi C4D1–C582,C583–C627,C628–C6BD,C6BE–C74D,C74E–C7A5,
C7A6–C820,C9BF–C9FA. Riferire sempre qui gli intervalli nuovi/approfonditi.


Aggiornamento 29 ottobre 2026, shift salvato: leggere GLIFI-E-SHIFT-SALVATO.md
 e results/glyph-shift-verification.json. 5D1C superato: C nel frame glifo5D26, shift=(2+7*colonna)&7.
Ultimo writer C3B7/tick962/Lestrade/spazio della pulizia dopo prefisso hansom;
lettura cuoca attore9/tick2826/Wed07:05:7. Non installare7: calcolarlo dal
cursore nel chiamante verificato. Con frame5D24 la stessa cella è un
indirizzo, con5D28 è F. GO TO verificato preserva; stampe sconosciute/scene
ed errori revocano; old LOAD senza cella rimane unknown. Nessuna proprietà
nuova su5D1D/5D1E/5D22. Prossimo limite5D22 è il SECONDO operando della
stessa estrazione; individuare ultimo writer/frame, non indovinare39 da HL.
Prefisso completo invariato0–355/356 checkpoint sino a Wed07:00, stessi
6.760 draw/14.470 read, attori/arena/bitmap/futuro LOAD. Il probe naturale
76 comandi arriva07:20 ma il modello confronta il primo operando e resta
fermato dal secondo: non spacciare07:20 per certificazione completa.
ABI432 casi,324 espliciti sul nuovo byte e108 frame che non lo raggiungono;
8 shift, proprietà/SAVE/LOAD e lettura naturale verificati. Suite892.
Atlante119 istruzioni/179 byte approfonditi, nessun nuovo byte grigio:
A3D6–A3E1,A9DF–AA0F,C363–C37C,C388–C3E3 più annotazione workspace5D1C.
Cinque finali ancora aperti. Riportare sempre gli intervalli aggiornati in chat.


Aggiornamento 29 ottobre 2026, indirizzo video salvato: leggere
GLIFI-E-INDIRIZZO-VIDEO-SALVATO.md e results/glyph-address-verification.json.
5D22 è L salvato da C38B/C398 soltanto nel chiamante con frame5D2A del
prefisso letterale del nome dell’attore in682A. Calcolare
(5020+floor((2+7*colonna)/8))&FF; non installare39, né dedurlo da5D1C.
Il percorso è CE13 ->682A ->6804 ->67F7 ->nome attore/D3E8. Le altre
profondità conservano F/C/E del chiamante o F/C della scansione; tutti
sei i ruoli sono verificati in648 casi ABI, tre glifi e36 colonne.
Proprietà esplicita del chiamante; output sconosciuto, scene ed errori
revocano; old LOAD senza byte rimane unknown.5D23–5D27 sono osservati
nel probe per distinguere i writer, ma non ricevono nuovi valori runtime.
Il prefisso è ora0–358/359 checkpoint sino a Wed07:30, con6.834 draw e
14.644 read confrontati, tutti gli attori, arena/bitmap/futuro LOAD.
Nuovo limite A01C al checkpoint359 verso Wed07:40: ricostruire gli store
D800/B1EC/B1FD e relativi chiamanti; non inferire dal solo ALL o pending.
La prova precedente di5D1C ora esige assenza di not_translated fino al
proprio checkpoint finale07:20: il blocco su5D22 non è più accettato.
Suite complessiva895 test. Cinque finali rimangono aperti.
Atlante221 istruzioni/393 byte approfonditi, nessun nuovo byte grigio:
682A–682F,A59F–A5CC,A720–A770,A7C5–A7CF,A95B–A98F,C388–C3E3,
CE10–CE17,D3E8–D447 e annotazione workspace5D22. Riferire gli intervalli in chat.


Aggiornamento 29 ottobre 2026, modo semantico: leggere
MODALITA-ALL-E-CONTINUAZIONE-SEMANTICA.md e results/resolution-mode-verification.json.
A01C è0/128, distinto da A01A0/1/2 e A01B08/12. I quattro writer sono
D800 (D6B8 del giocatore), B959 (record richiesta+2), B1EC (bit ALL soltanto
se modo0 e modello trovato), B1FD (flag selezione singola CLIMB INTO/HAIL).
A041 azzera D6B8 all’avvio; A01C usa soltanto il dato iniziale caricato,
verificato con quattro seed. Old save senza campo resta unknown: nessun
fallback da ALL, pending, successo o costo. D81B conserva il modo prima dei
turni NPC; D85C azzera D6B8 ma non A01C. Fine ALL può lasciare128/0.
Le richieste prefabbricate e le affermazioni non attraversano B959.
Fine ALL NPC: B9B4/B9CA liberano quel nodo e B9C7 continua sul suffisso;
non cancellare gli altri comandi della richiesta. Reset del cursore privato
prima del nuovo nodo. CLIMB INTO ALL/HAIL ALL non iterano più azioni.
60 sequenze naturali/180 input/375 store/679 draw/1358 read, tutti i24 attori,
arena752 byte, bitmap/cursore, fatti e futuro LOAD. Errori del bridge possono
avere chunk diversi: il confronto del canale inferiore è nei byte originali,
non una normalizzazione dei messaggi. Test dedicato OPEN ALL AND CLOSE ALL
rivolto a Watson e seguito da I ripetuti. Suite complessiva956 test.
Prefisso invariato0–358/359 checkpoint sino a Wed07:30, 6.834 draw/14.644 read.
A01C superato; secondo ingresso sconosciuto A022 al checkpoint359 verso07:40.
Ricostruire ultimo writer e persistenza; non installare il97 della traccia.
Cinque finali ancora aperti. Atlante213 istruzioni/518 byte: A01C passa da
parziale a documentato, nessun nuovo byte grigio. Approfonditi D6B8,A040–A047,
82B1–82B8,8349–8350,B1DD–B258,B280–B2B6,B39C–B3AF,B936–B98B,
B9AC–B9F9,D7FC–D87C. Riferire sempre gli intervalli aggiornati in chat.


Aggiornamento29 ottobre2026 — consegna/restituzione NPC: leggere
CONSEGNA-E-RESTITUZIONE-NPC.md e results/npc-handover-verification.json.
GIVE senza TO usa l’ordine destinatario/oggetto del modello8321–8328,
B421/B445. La conversione semantica è idempotente e conserva i gruppi fisici
per continuazioni/arena; ALL può avere un gruppo vuoto. Nessun ramo speciale
Watson. YOUR resta qualificatore del nome; D275 verifica il possesso reale.
La classe D non esclude il soggetto: GIVE MONEY TO ME può riuscire; con
nessun destinatario esplicito conta anche Holmes e la coppia può non essere
unica. Non inventare un default Watson. Un fallimento semantico della
richiesta salta B973/B976 e non scrive l’iteratore nel record liberato.
A7D0–A7E9 mantiene YOU minuscolo dentro la frase, non è nome proprio.
25 sequenze naturali/99 input, Watson e cocchiere, tutti24 attori,376 draw/
754 read, arena752 byte, bitmap esatti e futuro dopo LOAD. Vale il protocollo
IO dichiarato, non una certificazione generale di ogni NPC o finale.
Atlante252 istruzioni/538 byte: A7D0–A7E9 documenta26 byte prima grigi;
approfonditi8321–8328,B280–B2B6,B405–B482,B936–B98B,B9AC–B9F9,
C7E4–C7F8,C814–C820,C8C6–C8EE,D275–D29C,DF02–DF2D.
Confine lungo invariato A022 al checkpoint359 verso Wed07:40; prefisso
naturale0–358 sino a Wed07:30. Cinque finali ancora aperti. Riferire in chat
le nuove zone dell’atlante, senza confondere copertura statica e gameplay.

Verifica conclusiva consegne NPC: suite completa982 test,982 passati,0 errori.


Aggiornamento30 ottobre2026 — leggere ULTIMO-RIFERIMENTO-LESSICALE.md e
results/dictionary-reference-verification.json. A022/A023 conserva il
riferimento lessicale completo (offset12 bit più contesto), scritto daA88C e
A8B5 soltanto con5C3C nonzero. Anche offset0 scrive il primo descrittore;
letterali e dizionario fuori scena conservano. I nomi usano40/50; i comandi
senza parola di terminazione non chiamanoA887. Non ricavare il campo dal
testo inglese finale o dal seed. Text.render lo proietta dalle operazioni;
output sintetici/errori privi di contratto revocano. Old LOAD assente resta
unknown fino a un writer, nessun valore iniziale/catturato di ripiego.
Ultimo writer naturale tick964 attore0, nome destinazione STREET0861 con
modo50:5861. Lettura giardiniere attore8/tick2852/Wed07:31:61hex.
Prefisso ora365 checkpoint0–364 sino a Wed08:30,6992 draw/14966 read,
tutti24 attori, arena752 byte, bitmap e futuro LOAD. Prossimo confine5D1D
al checkpoint365 verso Wed08:40; cinque finali naturali ancora aperti.
64 casi ABI;6 storie brevi complete più prefisso cab7 input:31 input,
158 draw/316 read. Il suffisso cab fallisce su5D0C (47 JS/0 nativo),
riprodotto sul baseline8e3b605: conservarlo come limite separato, senza
normalizzare o ignorare quel campo. Vedi unrelated-boundary.json.
Suite1054 test tutti passati. Atlante265 istruzioni/523 byte: A022–A023
parziale->documentato;78 byte prima grigi in A3E2–A413,A65C–A65D,A815–A82E.
Approfonditi A37D–A418,A5CD–A5F1,A63F–A65D,A880–A92E,D3E8–D447.
Riportare le nuove zone in chat; la copertura statica non è gameplay completo.


30 ottobre2026 — registro B salvato: leggere GLIFI-E-CONTEGGIO-SALVATO.md e
results/glyph-count-verification.json.5D1D è il B interno soltanto nel frame
C388=5D26: C399 imposta8, C39C/C3B7 salvano BC prima di DJNZ; l’ultimo
salvataggio è1. Gli altri frame hanno altri ruoli:5D1E:A chiamante,
5D20:B chiamante,5D22:D descrittore,5D24:H video,5D28:A font.
Non assegnare1 globalmente, né ricavarlo da C a5D1C. Proprietà condizionata
all’ABI del chiamante, GO TO verificato preserva AF/BC; output sconosciuti
revocano. B chiamante assente rimane sconosciuto. Old save senza5D1D non
riceve fallback e5D1E non è introdotto.
Ultimo writer naturale C3B7/tick962/Lestrade/spazio della pulizia del prefisso
hansom cab: frame5D26,BC0107. Lettura cuoca9/tick2918/Wed08:37:1.
1.728 casi ABI:8 frame,2 B chiamante,3 caratteri,36 colonne. Probe naturale
76 comandi sino08:50, nessuna transizione non classificata; il modello
confronta i valori posseduti prima del limite e la prima lettura, NON08:50.
5D1D è superato; manca5D23 nella stessa estrazione, checkpoint365 verso08:40.
Prefisso completo invariato0–364/365 sino Wed08:30,6992 draw/14966 read,
24 attori, arena/bitmap e futuro LOAD. Non dichiarare un nuovo checkpoint o
un finale per avere risolto soltanto il primo operando. Cinque finali aperti.
Atlante119 istruzioni/179 byte approfonditi, nessun nuovo byte grigio:
A3D6–A3E1,A9DF–AA0F,C363–C37C,C388–C3E3 e annotazione workspace5D1D.
Conservare il limite separato del cab5D0C, riportare le zone in chat.

Verifica conclusiva 5D1D: suite completa 1.104 test passati, 0 errori; 55 controlli mirati passati.


30 ottobre2026 — byte alto video: leggere GLIFI-E-BYTE-ALTO-VIDEO.md e
results/glyph-address-high-verification.json.5D23 è H salvato da C38B/C398
solo nel frame5D2A del prefisso proprio del nome attore in682A (CE13 ->6804
->67F7 ->A7C5/D3E8). Calcolare (5020+floor((2+7*colonna)/8))>>>8;
non installare80. Ultimo writer C398/tick964/Lestrade/r di Inspector,
colonna8,HL5027. Lettura cuoca9/tick2918/Wed08:37:80, dopo5D1D=1.
6 ruoli del glifo: frame5D24:A chiamante,5D26:B chiamante,5D28:D descrittore,
5D2A:H video,5D2C:B scansione,5D2E:A font. La vera CALL C374, con frame5D22,
scrive invece C377 e lascia C3 a5D23.1.728 ABI glifo più288 pulizie reali,
8 frame e36 colonne. Vecchi LOAD senza5D23 restano sconosciuti anche con
5D22 noto; chiamanti senza contratto revocano.5D24–5D27 e5D1E non introdotti.
Il vecchio test naturale5D1D ora ESIGE l’assenza di not_translated fino08:50;
non accetta più il vecchio limite5D23. Nuovo probe originale sino10:00,
modello confronta valori posseduti e lettura ma si ferma suA01D: non
spacciare10:00 per certificazione completa. Confine attualeA01D al
checkpoint368 verso Wed09:10. Prefisso esteso0–367/368 sino Wed09:00,
7059 draw/15134 read,24 attori, arena/bitmap e futuro LOAD. Cinque finali
naturali restano aperti. Il limite cab5D0C rimane separato.
Atlante235 istruzioni/419 byte approfonditi, nessun nuovo byte grigio:
682A–682F,A59F–A5CC,A720–A770,A7C5–A7CF,A95B–A98F,C363–C37C,
C388–C3E3,CE10–CE17,D3E8–D447 più workspace5D23. Riferire le zone in chat.

Verifica conclusiva 5D23: suite completa 1.155 test passati, 0 errori; 106 controlli mirati passati.


Con seed 1 e grafica nativa, il replay da accensione coincide
per tutti i 3.219 checkpoint fino alla vittoria $6AF3 a Victoria,
mercoledì alle 20:12. Il confronto verifica schermo, clock, esiti
e ogni lettura della sorgente casuale. Il dossier della vittoria
descrive le singole correzioni.


Con seed 0 e grafica nativa, a Slater Street il primo CR
dell’inventario scarica il suffisso «Round.» lasciato da
Lestrade insieme al terminatore zero scritto dal lexer.
La proiezione include il glifo ROM 3C00. Il replay coincide
per tutti i 3.219 checkpoint fino a Victoria alle 20:12. HAIL CAB
scrive il nome del veicolo nel buffer e Watson legge la «m»
residua in $5C10. Nella chiamata del cab da parte di Lestrade, $5D1E
viene da «hails» e $5D24 dalla pulizia dopo «hansom».
Il LOOK al binario 2 di Leatherhead lascia in $5D23 il byte
alto del puntatore a chronicle. L’ultimo HAIL CAB lascia
HL video in $5D24–$5D25, F in $5D2A e usa il flag
di stampa ROM $5C91. Esito originale $6AF3 da accensione.

In entrambi i seed, il separatore dopo «china» nella descrizione
breve D1B2 lascia il flag F della scansione in $5D22. C3B8 lo
salva con frame $5D2E e descrittore del nome «man» $5546.
