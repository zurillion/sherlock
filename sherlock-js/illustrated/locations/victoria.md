# La stazione di Victoria

Quattro luoghi: la strada (28), l’atrio (29) e i due marciapiedi (30 e 31). La strada e i binari li disegna `art/victoria-street.mjs`, l’atrio
`art/victoria.mjs`, con gli arredi di `art/booking.mjs`; la tettoia, i muri, le scale e la passerella sono di `art/railway.mjs`, e le balaustre con i vasi di
`art/stonework.mjs`. Tutto sta dove lo mette la pianta in `area/victoria.mjs`, la stessa del
[modellino](https://zurillion.github.io/sherlock/illustrated/model-3d.html?area=victoria) (`/illustrated/model-3d.html?area=victoria`).
`test/london-areas.test.mjs` controlla che la pianta dica quello che dice il gioco.

## Che cosa dice il gioco

- **Buckingham Palace Road** (28): a est la stazione. È una fermata dei cab.
- **Victoria Station** (29): a ovest la strada, a est il binario 1. Il **binario 1** (30) è fra la stazione e il **binario 2** (31), sempre in fila verso est.
- **I treni** sono quelli della ferrovia sotterranea. Nel nostro motore, osservato minuto per minuto il lunedì dalle 8 alle 9:36, ne passa uno ogni dieci minuti circa per binario.
- **Chi ci viene**: Basil e l’agente tedesco, il mercoledì, passano per la strada e per l’atrio e arrivano al binario 1. Per questo le tre immagini hanno il posto anche per loro.

## Quale stazione è

Il gioco vi fa passare la sotterranea: è dunque la stazione della **District Railway**, aperta nel 1868, e non i due capolinea della linea principale che le stavano accanto.

## Da dove viene

- **I binari**: una [pianta del 1888](https://commons.wikimedia.org/wiki/Special:FilePath/DISTRICT(1888)_p142_-_Victoria_Station_(plan).jpg) mostra due binari fra due marciapiedi di lato, con la
  biglietteria a cavallo dei binari.
- **Com’era fatta** non lo sappiamo: di quella del 1868 non abbiamo trovato immagini, né della strada né dei marciapiedi. Le abbiamo dato l’aspetto di due sue sorelle della stessa linea e degli stessi anni:
  - la facciata è quella di [Gloucester Road](https://www.british-history.ac.uk/sites/default/files/publications/pubid-366/images/figure0366-131-a.gif): mattone chiaro, un piano solo, finestre ad arco, il nome sul fregio, la
    balaustra con i vasi, la pensilina curva con la scritta «BOOKING OFFICE», i globi;
  - i binari sono quelli di [High Street Kensington](https://www.british-history.ac.uk/sites/default/files/publications/pubid-366/images/figure0366-131-b.gif): costole di ferro a mezza ellisse, una fascia di vetro e una di assi, archi alti a
    coppie con tre archetti sopra, passerella di ferro con le scale. Che si scendesse da un atrio dietro la biglietteria lo dice la [Survey of London](https://www.british-history.ac.uk/survey-london/vol42/pp322-338).
- **Il Grosvenor Hotel** occupava davvero il lato della stazione su Buckingham Palace Road: [cinque piani, diciannove finestre in fila](https://www.thewrennreport.co.uk/building/E60000201-f297afd0-cd8b-4b60-9cf5-842bb5d53467/grosvenor-hotel),
  mattone giallo e pietra di Bath, piano terra bugnato, teste scolpite, balconi al primo e al secondo piano, tetti alti ai due capi.
- **Le basse costruzioni** dietro i binari stanno per i due capolinea, che allora avevano [fronti di legno](http://kentrail.uk/London%20Victoria%202.htm).

## Come si vede

- **28, la strada**: dal marciapiede di fronte, verso sud. A sinistra una trattoria, poi la stazione con la pensilina, poi l’albergo. I cab si fermano davanti alla stazione.
- **29, l’atrio**: dall’angolo vicino all’ingresso. A destra la biglietteria, in fondo la porta verso i treni con il cancelletto, a sinistra l’edicola.
- **30, il binario 1**: verso sud, dove la trincea esce all’aperto. La scala d’uscita è sulla destra.
- **31, il binario 2**: dal marciapiede opposto, verso nord e la galleria.

Treni, cab e persone compaiono solo quando il gioco dice che ci sono.

## Che cosa è nostro

- **La facciata e i binari presi dalle sorelle**, come detto sopra.
- **La stazione accanto all’albergo, sulla stessa strada.** Quella vera era lì vicino, ma dava sul piazzale: il gioco vuole che si entri da Buckingham Palace Road, andando verso est.
- **La passerella che dall’atrio scavalca i binari** e il posto delle due scale. Nella pianta la biglietteria stava sopra i binari, e un sottopassaggio portava ai capolinea.
- **La profondità**, quattro metri e mezzo sotto la strada, e la lunghezza dei marciapiedi.
- **L’atrio per intero**: colori, pavimento, colonne, biglietteria, edicola, bilancia, bauli e lampadari sono arredi del tipo giusto, non quelli di Victoria.
- **Le case intorno** e i nomi delle botteghe.
