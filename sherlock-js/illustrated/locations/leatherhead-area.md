# Leatherhead: la zona intera

Casa Brown col giardino e il ruscello, la casa di Basil, la casa Jones e i raccordi con Main
Street: 53 locazioni, dalla 50 alla 101 più la 104. Questo documento decide **dove sta ogni
cosa** prima di disegnare le immagini, perché da molti posti se ne vedono altri.

- **Il modellino**: `/illustrated/model-3d.html?area=leatherhead`, cioè
  [questa pagina](https://zurillion.github.io/sherlock/illustrated/model-3d.html?area=leatherhead). Si gira, si
  toglie il tetto o il primo piano, si guarda dal punto di vista di ogni locazione, di giorno e di
  notte. [La pianta dall’alto](https://zurillion.github.io/sherlock/illustrated/model-3d.html?area=leatherhead&from=top).
- **La pianta** è in `area/leatherhead.mjs`, in metri: x verso est, y verso nord, origine
  all’incrocio di Main Street già disegnato. È solo un elenco di misure.
- **I punti di vista** sono già nel formato delle scene: `eye(62)` dà la camera da passare a
  `new Scene({ camera })`. Tutte le immagini partono da lì: vedi [dentro le tre case](leatherhead-houses.md) e
  [vicoli, cancelli, giardino e ruscello](leatherhead-garden.md).
- **Alberi, aiuole e arredi del giardino** sono in `area/garden.mjs`, la forma del ponte in `area/bridge.mjs`: il
  plastico e le immagini leggono gli stessi elenchi, quindi mostrano le stesse cose negli stessi punti.
- **Il controllo** è `test/leatherhead-area.test.mjs`: confronta la pianta con le uscite del gioco.
  `test/leatherhead-live.test.mjs` controlla personaggi e oggetti.

## Il plastico e la partita

Se nello stesso browser è aperta una partita della versione illustrata, il plastico la segue: l’ora, la
luce, i treni ai binari, chi sta dove, che cosa ha con sé. Senza partita mostra l’inizio, lunedì alle 8.
«Segui Holmes» tiene la vista dove è lui, anche quando passa in un’altra area ([I modellini](../README.md#i-modellini)); «Porta qui Holmes», nella scheda di una locazione, fa quello
che fa un clic sul grafo.

- `area/live.mjs` prende lo stato della partita e lo passa al plastico; `area/cast.mjs` ha le tabelle di
  personaggi e oggetti, decide dove metterli e li costruisce.
- **Le posizioni nelle stanze sono nostre**: il gioco sa solo in quale locazione è ognuno. Ogni posto ha
  otto punti liberi, dentro l’inquadratura prevista per il disegno; Holmes ha il migliore, chi resta non si muove.
- **Che cosa si può seguire**: il cadavere al ponte e il corpo in biblioteca, finché nel pomeriggio di
  lunedì gli agenti non li portano via; i biglietti, che passano a chi li prende; il cassetto della
  scrivania e la libreria, che si aprono quando si aprono nel gioco; i vestiti nella stanza nascosta;
  la cassaforte di Basil.
- **La pistola** è un caso a parte. Per i dati è legata a una pietra invisibile che Lestrade ha addosso
  fin dall’inizio; compare solo quando, di martedì, Holmes fruga nel ruscello con Lestrade accanto. Il
  plastico la mostra dove la trovano, in fondo all’acqua, con un cerchio e la targhetta tratteggiata, e da
  quel momento in mano a Lestrade.
- Le targhette tratteggiate, viste con i tetti, indicano chi e che cosa è dentro una casa.

## Pianta generale

```
                     binari 54, 55
                     stazione 53
                        │ Station Road
        Swan Hotel      │  104 polizia
 ═ ponte ═══════ Main Street 50 ═══════════════════ Epsom ═
 Mole │  62 cancello    │              vicolo   92 cancello
      │  63 CASA        │ 51 Cobden    dietro   93 CASA
      │     BROWN       │    Lane      le case     JONES
      │  giardino       │ CASA DI        │
      │  76–86          ┊ BASIL          │
      │      siepe ┊┊┊┊ │ 52 Small Lane  │
      │  ponte 88–89    │ 60 cortile     │
      └─ ruscello ── isolotto 87, 90 ── ruscello ──────────
```

Il terreno scende verso ovest, al fiume, e verso sud, al ruscello. Casa Brown sta su una lieve
altura.

## Che cosa dice il gioco, e che cosa ne segue

| Fatto del gioco | Nella pianta |
| --- | --- |
| Main Street (50): ovest i Brown (62), est i Jones (92), sud Cobden Lane | I due cancelli sono sul lato sud della strada, da parti opposte dell’incrocio |
| Cobden Lane (51) ha la porta di Basil a est; Small Lane (52) il cancelletto a est e la siepe folta a ovest | La casa di Basil è sul lato est del vicolo; il giardino dei Brown arriva fino al lato ovest |
| La siepe porta da 52 al sentiero 81 | Il giardino dei Brown confina col vicolo a sud-est |
| La finestra di Basil (61) guarda a est, su «a small lane leading north» | Il vicolo davanti a casa è a ovest: serve un secondo vicolo, dietro |
| Lo scalone dei Brown sale verso sud, dall’ingresso (64) al corridoio (69) | Il corridoio sta sopra il fondo dell’ingresso, e lo scalone ha un vano alto due piani |
| Dallo studio (72) la camera grande (73) è a nord-est, dal corridoio (70) è a nord | La camera è a L e passa sopra l’ingresso |
| Dalla libreria della 94 si entra nello stanzino (95), a ovest | Uno stanzino senza finestre, dietro la biblioteca |

Dalle immagini originali vengono altre quattro cose:

- **62, il cancello dei Brown**: solo di notte, tutta nera, con due torri a punta di altezza diversa,
  un camino alto a sinistra della prima, una finestra accesa nella torre e una luce ad arco in basso.
- **92, il cancello dei Jones**: timpano a graticcio con la porta a sinistra, camino grande in mezzo,
  due timpani piccoli a destra, un dosso che copre il piede della casa.
- **88 e 89, il ponte**: tre archi a punta, visto di fianco dalla riva ovest.
- **61, la camera di Basil**: la finestra larga, col pianoforte e il grammofono davanti.

## Casa Brown

Villa di mattoni rossi, 21 metri per 14, due piani.

| | Ovest | Centro | Est |
| --- | --- | --- | --- |
| **Terra, davanti (nord)** | guardaroba e scala di servizio* | ingresso 64 | soggiorno 67, metà in un’ala bassa |
| **Terra, dietro (sud)** | dispensa 66 | cucina 65 | sala da pranzo 68 |
| **Primo, davanti** | studio 72 | camera grande 73, sopra l’ingresso | la torre: ancora 73 |
| **Primo, in mezzo** | studio 72 | corridoio 69 e 70 | biblioteca 71 |
| **Primo, dietro** | — | Daphne 74 (angolo sud-ovest), ospiti 75 | biblioteca 71 |

\* nostra: il gioco non dice che cosa ci sia sotto lo studio.

Da fuori: la torre della camera arriva a 13,6 metri e ha in cima una soffitta, che è la finestra
accesa dell’originale; quella dello scalone a 15,8; il camino alto, fra la prima torre e l’ala
bassa, a 16,2. Ogni camino sale da un focolare che esiste.

## Giardino e ruscello

I sentieri sono curvi perché il gioco lo dice («winding») e perché solo così tornano le direzioni:
da 85 si va a nord verso 86, ma da 86 si torna andando a est. Ogni sentiero esce da ogni capo nella
direzione giusta, e nessuno ne incrocia un altro.

Il ruscello viene da est, gira attorno a un **isolotto** e va nel Mole. Sull’isolotto si arriva dal
ponte di arenaria (89 → 88) e se ne esce dalla passerella (90 → 91). Così il «deep stream» sta dalla
parte che dice il gioco in cinque dei sei posti che lo nominano; il sesto è la 79, più sotto fra le
contraddizioni. La donna morta della 88 è sull’isolotto.

## Casa di Basil

In affitto in Cobden Lane, lo dice Basil. Due piani, intonaco chiaro, tetto a padiglione; colmo a 8,4 metri.
Ingresso 56 sul vicolo, soggiorno 57 in mezzo; lo studio 58 a sud e la cucina 59 a est sono due corpi
bassi. Di sopra una camera sola, 61, grande quasi quanto la casa. Il cortile 60 gira dietro lo studio
fino al cancelletto su Small Lane.

## Casa Jones

Cottage di mattoni e graticcio, più vecchio della strada: per questo le sta di traverso, di 22 gradi, e
dal cancello si vedono insieme la facciata e il fianco, come nell’originale. Ingresso 96 al centro,
salotto 97 a ovest in un corpo basso, cucina 98 a est, sala da pranzo 99 e biblioteca 94 dietro,
stanzino 95 all’estremità ovest sotto il timpano piccolo. Di sopra, nel timpano grande, la camera 101 e
il corridoio 100. Colmo a 9,8 metri.

## Che cosa si vede da dove

Il modellino lo calcola per ogni punto di vista («In vista da qui»). Le viste da ricordare disegnando:

| Da | Si vede |
| --- | --- |
| 62 | Casa Brown dietro la cancellata; a sinistra, lontana, la casa di Basil |
| 76, 82, 83, 85, 86 | Casa Brown da nord, sud-est, est, nord-est |
| 77, 78 | Il ponte di arenaria tra gli alberi |
| 79, 81 | La siepe, e sopra la siepe il tetto di Basil |
| 90 | La passerella, casa Brown, la casa di Basil; lontanissima quella dei Jones |
| 51 | La facciata di Basil a sinistra, il muro dei Brown a destra |
| 60, 61 | Il tetto dei Jones, oltre i campi |
| 67, 72, 73 | Le case di Main Street; dalla 72 anche la birreria |
| 65, 74, 75 | Il ponte; dalla 74 anche il ruscello |
| 97 | Le case della strada |
| 98, 101 | Il muro e la strada davanti ai Jones |

## Contraddizioni del gioco

- **La siepe (52 e 81)** è a ovest da tutte e due le parti. Non può essere: nel modellino è a ovest del
  vicolo, come dice 52, e a est della radura 81. È l’unica uscita che non segue il gioco.
- **L’acqua a est di 79** cade dentro l’anello dei sentieri 79-80-81-82. L’abbiamo fatta diventare una
  pozza profonda, unita al ruscello da un condotto sotto il sentiero 79-80.

## Che cosa è nostro

Il gioco dà stanze, porte e direzioni; misure, materiali e tutto il resto sono una scelta nostra. In particolare:

- il vicolo dietro la casa di Basil, che porta a nord fino alla strada;
- l’isolotto e la pozza;
- la stanza a nord-ovest al piano terra dei Brown e la camera chiusa al primo piano dei Jones: servono
  a riempire i volumi, e restano chiuse;
- il graticcio e l’età di casa Jones, il tetto a padiglione di Basil;
- alberi, case del paese, muri e siepi; vicino al cadavere non ne disegniamo, perché dall’alto lo coprirebbero;
- la posizione esatta di personaggi, mobili, cadavere e pistola dentro la loro locazione;
- i vestiti di chi non ha ancora una descrizione in [characters.md](../characters.md): provvisori, fino al disegno.

Restano fuori la 102 (il cortile davanti alla [casa di Basil a Londra](camden-street.md)) e la 103 ([Old Mill Road](old-mill-road.md), senza uscite), che hanno un modellino loro.

## Da sapere per le immagini

- Tutte in cinque luci, come ogni luogo. Di sera e di notte casa Brown ha una sola finestra accesa, più la luce del portico.
- Alcune porte sono la stessa cosa in case diverse, e si aprono insieme: la porta d’ingresso di Basil
  e dei Jones (con Baker Street), quella del soggiorno (Basil e Jones), della sala da pranzo (Brown e
  Jones), la «plain door» di tutte e tre. Vedi [Porte condivise](../../PORTE-E-NOTIFICHE.md).
- Il modellino è fatto di volumi: mattoni, cornici e arredi delle stanze stanno nelle descrizioni e nelle immagini.

## Riferimenti

- Il Mole e Town Bridge a ovest del paese: [scheda di tutela del ponte](https://historicengland.org.uk/listing/the-list/list-entry/1028646),
  [Bridge Street](https://leatherheadlocalhistory.org.uk/miscellany/Leatherhead-Bridge-Street.htm).
- Case a graticcio che a Leatherhead esistono davvero: [33–35 High Street](https://historicengland.org.uk/listing/the-list/list-entry/1190843),
  [The Cottage, Bull Hill](https://historicengland.org.uk/listing/the-list/list-entry/1028647).
- Scale e passaggi di servizio nelle ville vittoriane: [Robert Kerr](https://countryhouseservants.mmu.ac.uk/?p=739).
