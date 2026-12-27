# Baker Street 221B: descrizioni

Cinque locazioni: la camera di Holmes (8), lo sgabuzzino (9), il pianerottolo
(7), l’ingresso (6), la strada (5).

## Riferimenti

**Il gioco.** Descrizione della stanza 8: il sole entra da due ampie finestre;
rastrelliera di pipe a destra del sofà; fori di proiettile su una parete, carte
e diagrammi su un’altra; tavolo macchiato d’acido nell’angolo. Porta di Holmes a
ovest, porta semplice a nord. Le altre quattro hanno solo il nome. Le
illustrazioni originali 5 e 6 mostrano un muro a blocchi con porta ad arco e
lampione verde, e una scala a sinistra con pareti rosse e pavimento verde.

**Doyle**, letto nei testi online:

- [*A Study in Scarlet*](https://sherlock-holm.es/stories/html/stud.html): un
  solo soggiorno grande e arioso, due finestre ampie sulla strada animata; una
  mattina di nebbia color terra sopra i tetti.
- [*The Musgrave Ritual*](https://sherlock-holm.es/stories/html/musg.html):
  sigari nel secchio del carbone, tabacco nella pantofola persiana, lettere
  fissate alla mensola di legno con un coltello, «V.R.» a colpi di pistola,
  pile di manoscritti negli angoli, una grande cassa di latta.
- [*The Empty House*](https://sherlock-holm.es/stories/html/empt.html): angolo
  della chimica con il tavolo d’abete macchiato, scaffale di raccoglitori,
  diagrammi, custodia del violino, portapipe; la finestra illuminata che si
  staglia nel buio, il vento nella strada quasi vuota.

**Il museo di Baker Street**, dalle
[fotografie su Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=%22Sherlock+Holmes+Museum%22&title=Special:MediaSearch&type=image):
casa larga due finestre; piano terra bianco a bugne, porta nera ad arco con
lunetta «221B» e lanterna ai lati; mattoni bruno-gialli sopra; finestre alte al
primo piano con balcone continuo di ferro; cancellata nera a punte e passaggio a
scacchi bianchi e neri. Ho trovato solo l’esterno: non le fotografie delle
stanze. L’insegna e la vetrina verde sono del museo e non si usano.

**La Londra dell’epoca.** Le case della via sono schiere georgiane del 1789
circa, in [mattone giallo di Londra](https://historicengland.org.uk/listing/the-list/list-entry/1217884).
La luce pubblica è a gas, con [lampionai](https://londonist.com/2013/12/romancing-the-dark-lamplights-of-victorian-london)
che accendono ogni sera. Negli ingressi, [mattonelle a encausto](https://buildingconservation.com/articles/tiles/tiles.htm)
e [zoccolature in lincrusta](https://buildingconservation.com/articles/lincrusta-walton/lincrusta-walton.html),
rispettivamente dagli anni Sessanta e dal 1877.

Dove le fonti tacciono la scelta è mia, ed è indicata come *invenzione*.

## La casa

Pianta, con il nord in alto. La strada è a sud.

```text
PRIMO PIANO                      PIANO TERRA
+---------+-----------+          +---------+-----------+
|         | sgabuz. 9 |          | cucina  |           |
| piane-  +---plain---+          | (non    |  salotto  |
| rottolo |           |          |  nel    |  di sotto |
|    7   your  camera |          |  gioco) |  (non nel |
|        door    8    |          | ingr. 6 |  gioco)   |
| scala   |           |          | scala   |           |
+---------+-[##]-[##]-+          +-[door]--+---[##]----+
            finestre                Baker Street 5
```

### La pianta e il modellino

La pianta è in `area/baker.mjs`, la stessa del
[modellino](https://zurillion.github.io/sherlock/illustrated/model-3d.html?area=baker) (`/illustrated/model-3d.html?area=baker`).
Qui è nata **dopo** le immagini, al contrario di tutte le altre aree: le segue, e le immagini non sono
cambiate. Tutto è in metri, con il nord in alto.

| Parte | Misure |
| --- | --- |
| Casa | 9,15 di facciata, tre finestre; 5,4 di profondità sulla strada, 6,6 dove sta la scala |
| Ingresso (6) e pianerottolo (7) | 3,05 × 6,6 |
| Camera di Holmes (8) | 6,1 × 5,4, alta 3,3; pavimento a 3,8 dalla strada |
| Sgabuzzino (9) | 3 × 2,35, in un’ala stretta sul cortile; alto 2,3 |
| Strada (5) | 11,45 di carreggiata, più i marciapiedi e il fossato |

Salotto di sotto, cucina, dispensa, retrocucina e piani alti ci sono perché le immagini li fanno intuire o
perché la casa si regga; il gioco non li ha.

**Dove le immagini non vanno d’accordo fra loro.** Ognuna era stata disegnata con misure sue. Messe insieme:

- **La facciata** (corretta il 27 dicembre 2026). L’immagine della strada mostra due finestre al primo piano, e
  prima erano tutte e due di Holmes, con le tende verdi. Ma la prima è sopra il portone, e sopra il portone c’è il
  pianerottolo. Nella pianta la casa ha una terza finestra a destra, appena fuori dal bordo dell’immagine: la camera
  ha la seconda e la terza. Ora la prima è la finestra del pianerottolo, senza tende verdi e con una luce sua.
- **Il pianerottolo.** Nell’immagine è più largo della scala che gli sta sotto; nella pianta è largo quanto l’ingresso.
- **La scala.** Nell’immagine dell’ingresso ha quindici gradini e molto spazio davanti; nella pianta è più corta e più ripida.
- **La finestra in fondo al pianerottolo** è ad arco e colorata nell’immagine, a ghigliottina nel modellino.
- Nelle stanze chi guarda è un passo più avanti che nelle immagini, altrimenti starebbe dentro il muro.

Materiali comuni a tutte le stanze (*invenzione*, salvo le mattonelle):

| Elemento | Aspetto |
| --- | --- |
| Legno di porte, scala, zoccoli | Mogano scuro, `#5a2c1c` |
| Porte interne | Quattro pannelli rialzati, pomello d’ottone |
| Zoccolatura | Lincrusta bruno-rossa, con una cimasa di mogano |
| Carta dell’ingresso e del pianerottolo | Rosso mattone, dal rosso dell’illustrazione originale |
| Carta della camera | Cremisi scuro, con un motivo a palmette |
| Soffitti | Crema annerito dal gas, con cornice di gesso |
| Luce artificiale | Bracci a gas d’ottone con globo di vetro |

## 8. La camera di Holmes

**Chi guarda** è con le spalle allo sgabuzzino e guarda verso la strada, a sud.
Quindi a destra c’è l’ovest. Prospettiva centrale, altezza d’occhio 1,55 m.

**Parete di fondo.** Due finestre a ghigliottina, alte quasi fino alla cornice,
dodici vetri ciascuna, tende pesanti verde bottiglia legate ai lati e tendine
chiare. Oltre i vetri, le case di fronte sfumate dalla foschia. Tra le finestre
un sofà di velluto consumato, a tre posti, con lo schienale a onda
bordato di mogano, due braccioli arrotondati, tre cuscini e una fila di gambe
tornite davanti e una dietro. Sopra il sofà la carta da parati è bucata: «V.R.» in fori di proiettile, con l’intonaco
scheggiato. **A destra del sofà** la rastrelliera con sei pipe, appesa al muro;
sotto, uno sgabello con pile di carte. Le tende sono raccolte da una fascia
fermata al muro da una rosetta, con la sua nappa.

**Parete sinistra (est).** In primo piano una libreria piena. Poi il camino: mensola di legno, piano ingombro, la
pantofola persiana appesa a un lato, le lettere fissate dal coltello al bordo
della mensola, un orologio, due candelieri. Sopra, uno specchio in cornice dorata.
Il focolare è un cesto di ferro su quattro piedi, con le sbarre davanti, i
carboni ammucchiati dentro e le fiamme sopra; un parafuoco d’ottone chiude il
piano di pietra su tre lati. Accanto, il secchio del carbone. Verso il fondo,
nell’angolo, la custodia del violino in piedi contro il muro e pile di manoscritti legati con lo spago.

**Parete destra (ovest).** Verso chi guarda, **la porta di Holmes**. Dopo la
porta, fogli fissati fitti: tavole anatomiche, una mappa di Londra, diagrammi,
formule. **Nell’angolo in fondo** il tavolo di abete macchiato d’acido, con
una storta retta da un sostegno sopra il becco Bunsen, provette nella loro
rastrelliera, bottiglie colorate, un microscopio.

**Pavimento.** Assi scure, un grande tappeto turco rosso e blu. Il primo piano
resta libero: è il posto dei personaggi.

**Luci.** *Mattina*: il sole entra di sbieco dalle finestre, da sinistra, in due
fasci pieni di pulviscolo che disegnano i vetri sul tappeto e sulla porta.
*Notte*: tende aperte sul blu della strada, fuoco nel camino, il gas acceso
accanto allo specchio, la lampada a olio accesa.

**Uscite.** Ovest, porta di Holmes: a destra. Nord, porta semplice: alle spalle.

**Livelli.** Poltrona di Holmes (23), rossa, accanto al camino; poltrona di
Watson (24), verde, girata verso il fuoco. Lampada a olio (22), su un tavolino
tondo a treppiede tra le due, che fa parte dello sfondo; tolta la lampada, sparisce anche la
sua luce. Porta di Holmes (21), chiusa o aperta: aperta, mostra il pianerottolo
con la balaustra e resta ripiegata contro il muro, fuori campo.

**Come è fatta una poltrona.** Due braccioli interi, dalle gambe al rotolo in
cima; tra loro il telaio della seduta con un cuscino staccato e lo schienale
inclinato, trapuntato a rombi; due orecchie che poggiano sui braccioli e si
attaccano allo schienale. Quattro gambe tornite, una sotto ogni angolo.

## 9. Lo sgabuzzino

**Chi guarda** è sulla soglia, nella camera, e guarda a nord: gli stipiti della
porta incorniciano la scena. Stanza larga 3 m, profonda poco più di 2, con il soffitto che scende verso il fondo.

**Carattere** (*invenzione*, dalle abitudini di Holmes): è il camerino di un
attore. Nessuna finestra. Carta bruna a onde, come il riquadro con il punto
interrogativo della pubblicità.

**Fondo.** Un’asse con cinque pomelli: i due al centro sono liberi e aspettano i
travestimenti, gli altri reggono un impermeabile, una sciarpa e un cappotto
liso. Sopra, una mensola su staffe d’ottone con cappelliere, una bombetta, un cilindro, una testa di
legno con parrucca.

**A sinistra** il tavolo da trucco: specchio ovale che gira fra due
colonnine, due candele, vasetti,
baffi finti su un cuscinetto, uno sgabello tondo.

**A destra** scaffali con stivali di ogni misura, bastoni e ombrelli in un vaso,
rotoli, scatole con etichette.

**A terra** assi nude e la cassa di latta dei vecchi casi, con le cinghie.

**Luci.** *Mattina*: tutta la luce viene dalla porta alle spalle, calda al centro
e spenta ai lati. *Notte*: le due candele accese.

**Uscite.** Sud, porta semplice: alle spalle.

**Livelli.** Travestimento da cinese (14) e da vecchio (101), sui due pomelli
centrali.

## 7. Il pianerottolo

Nel gioco si chiama «hall». **Chi guarda** è all’estremità sud del
pianerottolo e guarda a nord, un poco verso est: così si vedono insieme la porta,
la finestra e la scala.

**A destra (est)** **la porta di Holmes**: mogano, quattro pannelli, cornice con
architrave, pomello d’ottone lucido, uno stuoino. Oltre la porta un tavolino a
mezzaluna, su quattro gambe tornite, con un’aspidistra e un vassoio per i biglietti; sopra, due stampe. Di
qua dalla porta un braccio a gas e una carta geografica incorniciata.

**Fondo (nord).** Una finestra ad arco con il bordo di vetri colorati e, nell’angolo
a sinistra, un orologio a pendolo. Dietro la finestra si immagina il cortile.

**Primo piano.** La balaustra corre da sinistra, con colonnine tornite e
corrimano, e finisce al pilastro d’angolo. Oltre il pilastro si vedono i
primi gradini che **scendono**, con la guida rossa fermata da bacchette d’ottone.

**Luci.** *Mattina*: la finestra getta sul pavimento macchie rosse, blu e ambra
(licenza: guarda a nord, il sole diretto non ci arriverebbe). *Notte*: il gas
acceso accanto alla porta, la luna nella finestra, la scala quasi nera.

**Uscite.** Est, porta di Holmes: a destra. Giù, scala: in primo piano a sinistra.

**Livelli.** Porta di Holmes (21), chiusa o aperta: aperta, mostra la parete nord
della camera. Gli orologi hanno le lancette separate (`data-hand`): una pagina
potrà metterle all’ora del gioco.

## 6. L’ingresso

Nel gioco si chiama «entrance hallway». **Chi guarda** ha appena chiuso il
portone alle spalle e guarda a nord.

**A sinistra**, come nell’illustrazione originale, **la scala sale** lungo il
muro: guida rossa, bacchette d’ottone, colonnine tornite, un pilastro massiccio
con la sfera. Diciassette gradini nel canone; qui se ne vedono quindici. In cima
si apre il vano verso il primo piano. Sotto la scala, la porticina del ripostiglio.

**Al centro** il corridoio stretto, fino alla porta a vetri della cucina della
signora Hudson, che nel gioco non è un’uscita: è chiusa e in ombra.

**A destra** l’attaccapanni di mogano: un’alta spalliera con specchio e quattro
ganci, su una base; al centro un tavolino con cassetto, biglietti da visita e una
bombetta; ai due lati un vano per bastoni e ombrelli, che stanno in una vaschetta
di ferro e si appoggiano a una barra d’ottone tra la colonnina e la spalliera.
Poi una stampa con una barca; un braccio a gas; la porta chiusa del salotto di sotto.

**Pavimento.** Mattonelle a encausto verdi, crema, rosse e nere: il verde è quello
dell’illustrazione originale.

**Luci.** *Mattina*: la lunetta sopra il portone proietta il suo ventaglio di
luce sulle mattonelle. *Notte*: il gas basso, riflessi sulla scala, il corridoio
che si perde nel buio.

**Uscite.** Su, scala: a sinistra. Sud, portone: alle spalle.

**Livelli.** Nessuno.

## 5. La strada

**Chi guarda** è sulla carreggiata, sul lato di fronte, e guarda la schiera da
sudest: le facciate corrono da destra verso sinistra e si perdono nella foschia.

**Il 221B** occupa la parte destra. Piano terra bianco a bugne, annerito dal
fumo; due gradini di pietra; **la porta nera ad arco**, sei pannelli, battente
e cassetta delle lettere d’ottone, lunetta a ventaglio con «221 B»; accanto, la
finestra del salotto di sotto; ai lati della porta due lanterne su bracci di
ferro. Al primo piano, sopra la porta, la finestra del pianerottolo, con una tendina di lino
abbassata per un terzo; poi la prima delle due finestre della camera di Holmes, con le tende verdi. La
seconda è appena fuori dall’immagine, a destra. Sono alte fino al balcone di ferro, che poggia su
mensole di pietra. Sopra, mattoni bruno-gialli. Cancellata
nera a punte lungo il fossato del seminterrato, passaggio a scacchi.

**La via.** Case gemelle una dopo l’altra, con i comignoli. Lampioni a gas a
distanza regolare, in ghisa verde scuro come nell’illustrazione originale: il
primo in primo piano, gli altri sempre più pallidi. Marciapiede di lastre,
cordolo, carreggiata di blocchetti lucidi di pioggia. Sul fondo la sagoma di un
campanile. La carreggiata a sinistra è il posto dei cab: due
posizioni, una vicina e una più indietro lungo il cordolo.

**Luci.** *Mattina*: foschia dorata; il sole basso, alle spalle di chi guarda,
scalda i mattoni e lascia in ombra il piano terra; lampioni spenti. *Notte*: blu cobalto sfumato come nella pubblicità,
leggera nebbia, aloni dei lampioni, riflessi sul selciato, la finestra di Holmes
accesa; quella del pianerottolo è fioca, perché là c’è una sola fiamma a gas, in fondo.

**Uscite.** Nord, portone: a destra.

**Livelli.** Portone (19), chiuso o aperto; i due cab (30 e 33), ciascuno nelle due
posizioni: vedi [L’hansom cab](hansom-cab.md).
