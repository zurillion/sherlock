# La stazione di Aldersgate

Quattro luoghi: la strada (14), l’atrio (15) e i due marciapiedi (16 e 17). La strada e i binari li disegna `art/aldersgate-street.mjs`, l’atrio
`art/aldersgate.mjs`, con gli arredi di `art/booking.mjs`; la tettoia, i muri, le scale e le gallerie sono di `art/railway.mjs`, che serve anche alle altre
stazioni sotterranee. Tutto sta dove lo mette la pianta in `area/aldersgate.mjs`, la stessa del
[modellino](https://zurillion.github.io/sherlock/illustrated/model-3d.html?area=aldersgate) (`/illustrated/model-3d.html?area=aldersgate`).
`test/london-areas.test.mjs` controlla che la pianta dica quello che dice il gioco.

## Che cosa dice il gioco

- **Aldergate Street** (14; il gioco la scrive così): a nord-ovest la stazione. È una fermata dei cab.
- **La stazione** (15): a sud-est la strada, a nord-ovest il binario 1. Il **binario 1** (16) è fra la stazione e il **binario 2** (17), sempre in fila verso nord-ovest.
- **I treni** sono quelli della ferrovia sotterranea. Nel nostro motore, osservato minuto per minuto il lunedì dalle 8 alle 9:36, ne passa uno ogni dieci minuti circa per binario e
  si ferma due o tre minuti.
- Nel programma dei personaggi nessuno viene qui di sua iniziativa: ci si trova Holmes, con chi lo segue.

## Da dove viene

- **La facciata**: una [stampa del 1866](https://www.mediastorehouse.com/p/164/aldersgate-station-14278048.jpg.webp). Un blocco chiaro di tre piani all’italiana, col centro appena
  sporgente fra due file di pietre angolari, le finestre a coppie con la testa ad arco ribassato, un cornicione pesante su mensole, archi tondi a terra, un’ala bassa di fianco e una
  pensilina di ferro e vetro su colonne sottili, con l’orlo a smerli e tre globi.
- **L’arco sopra i binari**: ottanta piedi, ventiquattro metri e mezzo, [tolto nel 1955](https://diamondgeezer.blogspot.com/2013/06/metropolitan-aldersgate.html); ai lati alte nicchie di mattoni.
  Le [mensole che lo reggevano](https://railscot.co.uk/img/71/855) sono ancora nei muri.
- **I binari**: un marciapiede di lato, [un’isola in mezzo](https://en.wikipedia.org/wiki/Barbican_tube_station), un altro marciapiede di lato. Quattro binari dal
  [1° marzo 1866](https://en.wikipedia.org/wiki/City_Widened_Lines): due della Metropolitan e due delle Widened Lines.
- **Le scale** fra atrio e binari: [una fotografia del 1933](https://www.ltmuseum.co.uk/collections/collections-online/photographs/item/1998-88181), di cui abbiamo letto solo la descrizione.
- **L’albergo accanto** è il [Manchester Hotel](https://alondoninheritance.com/thebombedcity/a-brief-history-of-aldersgate-street/), all’angolo di Long Lane. Dall’altra parte, botteghe a terra
  e magazzini sopra, come un [isolato del 1879](https://www.archiseek.com/1879-new-shops-offices-warehouses-aldersgate-london/).
- **La mappa dell’atrio** mostra l’Inner Circle chiuso ad anello: lo era dal 6 ottobre 1884.

## Come si vede

- **14, la strada**: dal marciapiede di fronte, guardando la stazione di sbieco. Sotto la pensilina l’arco dell’ingresso lascia vedere l’atrio. I cab si fermano davanti all’ala bassa.
- **15, l’atrio**: da vicino all’ingresso verso il fondo. A sinistra la biglietteria con tre sportelli, in fondo l’arco verso i treni con il cancelletto, a destra l’edicola.
- **16, il binario 1**: dal marciapiede contro il muro, verso l’uscita all’aperto. Il treno vicino è alla sinistra di chi guarda; quello lontano è al binario 2.
- **17, il binario 2**: dall’isola in mezzo, verso le gallerie. Sopra le bocche corre il ballatoio con la scritta «WAY OUT», e una scala per parte.

Treni, cab e persone compaiono solo quando il gioco dice che ci sono.

## Che cosa è nostro

- **La strada girata.** Quella vera va da nord a sud, con la stazione a ovest: qui è girata di 45 gradi, perché per il gioco la stazione è a nord-ovest.
- **Il binario 2 sull’isola**, il ballatoio sopra le gallerie, il posto delle due scale: di com’erano i passaggi interni abbiamo solo notizie sparse.
- **L’atrio per intero**: biglietteria, colonne, bilancia, edicola, bauli e lampadari sono arredi del tipo giusto, non quelli di Aldersgate.
- **I colori della facciata**: la stampa è stata colorata dopo; mattone chiaro e pietra sono una nostra deduzione.
- **Le réclame** non portano nomi di marche: dicono solo tè, cacao, sapone, amido. Il nome sulla facciata e quelli delle botteghe sono nostri.
