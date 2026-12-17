# Sherlock · Handoff per il prossimo LLM

Stato verificato il 17 dicembre 2026 sul commit `23eaa24e73b6d7ee63f281889bff7e84fa60c2c2` di `main`. L’ultima campagna sperimentale è datata 24 novembre. Se HEAD è più recente, leggi prima `git log --oneline 23eaa24..HEAD` e le ultime note di stato. Questa è una fotografia del lavoro, pensata per chi non ha la chat.

## Riparti da qui

**Obiettivo di Giovanni** — Riscrivere in JavaScript autonomo Sherlock di Melbourne House per ZX Spectrum, con comportamento indistinguibile a parità di stato iniziale e interazioni. Il proprietario ha fornito nastri, manuale e strumenti. Vuole capire anche il perché di ogni comportamento. Comunica in italiano, conserva in inglese i messaggi del gioco e separa gli avvisi del prototipo.

**Primo incarico** — Nella partita con un LOOK aggiuntivo, ricostruire la provenienza di IX prima dell’attesa di un tick dell’attore 104. Il giardiniere legge il byte alto salvato in `$CB29`. Il programma originale lo conosce, il motore JS si ferma. **Il callback $E5AA conserva IX**. Cercare il produttore a monte. La procedura è nella sezione 4.

**Ordine minimo di lettura**, dentro `sherlock-js/` salvo diversa indicazione.

1. [AGENTS.md](sherlock-js/AGENTS.md), contratto iniziale e note finali, poi le sezioni pertinenti al ramo. [STATO-E-PROSSIMI-PASSI.md](sherlock-js/STATO-E-PROSSIMI-PASSI.md) è la lista operativa. Il README di radice, COPERTURA, RIPRESA-GAMEPLAY e parti di ARCHITETTURA riportano traguardi storici superati.
2. [Ultimo dossier](sherlock-js/TRENO-CAMPAGNA-E-REGISTRI-SALVATI.md), [rapporto](sherlock-js/results/train-countryside-font/verification.json), [scrittura osservata](sherlock-js/results/train-countryside-font/next-rule-result.json).
3. [Risultati delle regole](sherlock-js/RISULTATI-DELLE-REGOLE-CB28.md), [durata](sherlock-js/DURATA-DEI-RISULTATI-CB28.md), [listato](sherlock-js/results/rule-registers/rule-results.asm), [modello JS](sherlock-js/src/rule-results.mjs), [esecutore NPC](sherlock-js/src/npc-runtime.mjs).
4. [Confronto naturale](sherlock-js/test/native-picture-window.test.mjs), [sonda originale](sherlock-js/tools/probe-train-countryside-next-rule.py), [test dell’ultimo blocco](sherlock-js/test/train-countryside-font.test.mjs). Non occorrono file temporanei del precedente agente.

L’[inventario TSV](HANDOFF-INVENTARIO.tsv) allegato censisce tutti i 2.940 file tracciati alla revisione indicata, inclusi originali e dipendenze. Percorso relativo, gruppo, indicazione sintetica automatica (titolo, commento, esempio di test, formato o nome), dimensione e ID blob Git. Serve a trovare file, non certifica il loro contenuto. I due file di handoff successivi alla revisione sono esclusi. Cerca ad esempio `rg -i 'rule-result|train-countryside' HANDOFF-INVENTARIO.tsv` dalla radice. Per vedere quando e perché è nato un file usa `git log --follow -- percorso`.

## 1. Ambiente e comandi di base

Repository [zurillion/sherlock](https://github.com/zurillion/sherlock), checkout originale sul Mac di Giovanni. Per un clone diverso sostituisci soltanto la prima riga. I comandi successivi assumono come directory di lavoro sherlock-js. Node >=20, CI Node 24, nessuna dipendenza npm dichiarata. Python 3 e SkoolKit locale per le analisi offline. Sul Mac esistono anche /opt/homebrew/bin/node e /opt/homebrew/bin/python3.

```sh
cd "/Users/giovanni/Documents/Development/Sherlock rebuild"
git status -sb
git log -5 --oneline
cd sherlock-js
node --version
python3 --version
node --test test/rule-results.test.mjs test/rule-result-lifetime.test.mjs test/train-countryside-font.test.mjs test/memory-map.test.mjs
node --test --test-name-pattern='An extra LOOK' test/native-picture-window.test.mjs
```

I primi quattro file danno 36 test superati alla preparazione dell’handoff. Il test lungo riparte dall’avvio e può richiedere minuti. **Attualmente passa proprio perché verifica anche l’arresto previsto al passo 3281**. Dopo la correzione quella specifica asserzione deve cambiare, mantenendo tutti i confronti precedenti.

`npm start` serve [il gioco](http://127.0.0.1:8768/) e [l’atlante](http://127.0.0.1:8768/src/memory.html#CB28) in locale. Per una seconda istanza usa `npm start -- --port 8770`. È un server statico. Per il debug riproducibile usare ClientSession in Node. Il vecchio server di ricerca Python e il selettore dei primi prototipi non sono necessari.

## 2. Contratto sperimentale

- L’originale è il riferimento offline. In produzione niente CPU, backend che giochi al posto del browser, snapshot di RAM, risposte registrate, eccezioni per seed, orario o numero progressivo del comando. Il browser usa dati estratti e algoritmi ricostruiti. I nomi di indirizzo documentano la provenienza.
- Riprodurre anche anomalie originali verificabili. Distinguere lessico, sintassi, risoluzione e chiarimenti, regole semantiche, costo, mutazioni, turno NPC, testo e video. Un comando legalmente rifiutato dal gioco è diverso da una funzione ancora ignota. In quest’ultimo caso mantenere il rollback e la segnalazione esterna `not_translated`. Riprovare un comando diverso può incontrare la stessa dipendenza del turno NPC.
- Una storia prova solo il proprio profilo. Dichiarare seed, grafica, attori, input, MORE, avvio, eventuali teletrasporti e campi confrontati. Qui si usa LOOK iniziale gratuito, grafica nativa, 24 attori, input maiuscolo, MORE immediato, nessun teletrasporto. Separare le estensioni dell’interfaccia dalle prove del comportamento originale. Non normalizzare spazi, maiuscole, delimitatori o tempi per far passare un test.
- Ogni byte dinamico ha un produttore, una durata e condizioni di invalidazione. Stabilire prima chi scrive, compresi i casi in cui il valore rimane uguale. Modellare solo ciò che è dimostrato e non dedurre i byte vicini. Zero valido e dato ignoto sono distinti. Un vecchio SAVE privo del campo continua a non conoscerlo.
- Conservare lo stato necessario a generare lo stesso futuro, inclusi cursore casuale, mondo, record, prosecuzioni e video. Serializzare davvero in JSON e ricaricare in una sessione indipendente. Durante un WAIT attivo il dump è vietato. Attendere il termine oppure interrompere esplicitamente con `session.request('continue-command',{job:out.job,interrupt:true})` per una prova separata.

### Perché perfino il font cambia l’AI

In `src/random.mjs`, OriginalRandom.draw avanza la parte alta del cursore a 16 bit, incrementa anche la bassa al riporto, chiede due byte al fornitore e calcola `((seed + first + carry) & 255) ^ second`. Il riporto iniziale dipende da width >= 128. Se il valore resta identico al seed riprova con riporto zero. Aggiorna il seed, dimezza il risultato finché rientra in min(2×width,255), poi sottrae width modulo 256. Leggere anche la gestione delle eccezioni e `src/runtime-random.mjs` per il calcolo degli ingressi.

Gli indirizzi attraversano contenuto immutabile, record mutabili, schermo, buffer e residui di chiamate. Un LOOK può cambiare un glifo, una parola salvata o il numero di estrazioni, alterando una decisione ore dopo. Non basta conoscere il seed iniziale. Il modello funzionale proietta i valori leggibili dai dati del mondo, senza una copia generale della memoria. Verificare sempre la prima differenza di lettura anche se il valore finale della scelta coincide.

## 3. Stato dimostrato

| Percorso | Evidenza e limite |
|---|---|
| Victoria, grafica nativa | Seed 0, 1, 137, 3.219 checkpoint ciascuno, vittoria $6AF3 mercoledì 20:12. Vedi PERCORSO-VITTORIA.md e SALVATAGGI-GRAFICA-NATIVA.md. |
| Ingresso anticipato al binario | Due minuti prima, morte $6B79 alle 20:12, confronto dal salvataggio nell’atrio. Vedi VARIANTI-GRAFICA-NATIVA.md. |
| Vendita tardiva | $6ABD giovedì 10:00, due deduzioni sugli omicidi accettate. Vedi results/final-solution/late-sale-verification.json. |
| Camden e Basil | $75D2 mercoledì 06:07 via finestra, altro innesco $759C martedì 23:41. Variante passiva verificata per 1.223 passi fino al lunedì successivo alle 10:00 senza finale in quell’intervallo. Vedi BROWN-FINALE-BASIL.md. |
| LOOK aggiuntivo prima del primo cab | Seed 1. Concordano 3.281 passi, 8.620 estrazioni e 18.314 letture fino a mercoledì 19:39. Sette SAVE/LOAD agli indici 1488, 2005, 2780, 2911, 3015, 3112, 3203. Seguono 77 passi verificati dopo l’ultimo caricamento. |

Ultimi progressi sulla variante, in ordine. Gli indici del corpus partono da zero, i traguardi contano i passi superati.

- `259f820` — 3.050 passi. Uscita dal contenitore, AF nei byte $5D20–21. USCITA-CONTENITORI-E-AF.md.
- `7aadff7` — 3.148. LOOK, descrittore del sostantivo seguente nella lista degli oggetti trasportati. LOOK-E-DESCRITTORE-DEL-SOSTANTIVO.md.
- `c3b44e1` — 3.240. Arrivo illustrato, finestra stretta, spazio dopo “steam”, E del descrittore in $5D22. ARRIVO-CON-GRAFICA-E-NOME-VISIBILE.md.
- `23eaa24` — 3.281. Al tick 3504 durante WAIT UNTIL, il testo $7E45 della campagna sul treno passa da $A59F con SP $5D5A. Ultima h di “english”, frame $5D2E. $C3B8 salva l’ultima riga grezza del font in $5D23 e $C38A salva il byte alto di DE=$5C0B in $5D29. Il giardiniere li legge al tick 3535. I valori osservati 0 e 92 discendono da due cause indipendenti. In random-display.mjs il caso è limitato a giocatore 0, ruolo train-description-english, grafica nativa, finestra larga, colonna <35 e counter+2<15. Prove controllate su 162 geometrie di testo e 216 glifi, oltre al percorso naturale.

## 4. Primo blocco aperto, $CB29

Corpus `results/victory-route/victoria-extra-look-native-seed1.json.gz`. SHA-256 del file compresso `ebad1c1b49217c97acc42dbdde4a8fd383b0b349a5e50385402267752cd84639`. Ha 3.312 passi. Restano 31 passi da confrontare, inclusa la prima divergenza. L’ultimo originale è E, stanza 30, mercoledì 20:13, senza finale. Anche una corrispondenza completa richiederà un prolungamento distinto per indagare il seguito.

| Indice | Originale |
|---|---|
| 3203 | LOOK, stanza 55, 18:18, tick 3499. Esistono sia la sorgente originale sia il SAVE JS. |
| 3280 | SW, stanza 19, 19:39, tick 3580. Ultima concordanza. |
| 3281 | SW, stanza 18, 19:41, tick 3582. Durante il comando, al tick 3581, manca $CB29. |

Estrazione dell’attore 8, width 99, mixOffset 5, seed 58, cursor 51747. Legge $CB23=237 e $CB29=153. Risultato 91, seed successivo 190, cursore 52003, counter 5, narrow 0. Valori decimali salvo prefisso $. Sono attese diagnostiche da usare nei test.

**Separare la scrittura fisica dalla produzione logica**.

- $CB28–2B sono quattro byte di dati mutabili, IX e IY little endian. $CB29 è la parte alta del primo. I quattro zeri sul nastro non descrivono il valore durante la partita.
- L’ingresso corpo $CB2C ricarica IX e IY. L’ingresso diretto $CB34 per i predicati salta il caricamento. CALL $CB40 esegue JP (HL). Al ritorno $CB37 salva IX, $CB3B salva IY, $CB3F ritorna.
- Ultima scrittura osservata da $CB37, attore 104, SW, tick 3581, ingresso $CB2C, SP $5D6C, handler $E5AA, ritorno $CA67, azione e argomenti $FF. IX=$9997 e IY=$DDBE. La sonda ha visto 2.844 salvataggi, nessuna variazione inspiegata e un ritorno iniziale privo di ingresso perché la registrazione inizia a callback già aperto.
- **Deduzione dalla lettura del listato**. $E5AA–AC fa OR $01 e RET. Non modifica gli indici. `RuleResults.begin('wait.tick',…)` è già un caso preserve e finish ripristina prior. Quindi l’ultimo store osservato ripubblica un risultato precedente. Non è stato ancora provato chi ha scelto quel record né dove JS ne perda traccia. Non introdurre una costante $9997, una risposta per attore 104 o una conservazione indiscriminata.

### Esperimento da fare

1. Riprodurre il test lungo in sezione 1. Leggere `tools/probe-train-countryside-next-rule.py`. Se si esegue, riscrive il rapporto esistente. Per l’estensione creare una nuova sonda e una directory dedicata sotto results. Consultare anche `tools/probe-rule-result-lifetime.py`, `tools/probe-rule-result-controls.py` e `tools/verify-rule-result-lifetime-prefix.mjs`.
2. Ripartire nell’originale da `results/train-countryside-font/pre-wait-prompt.json.gz`. Ripristinare memoria, registri, input_registers, input_stack ed explored come nella sonda. Controllare hash e clock. Nel percorso Python il WAIT viene consumato per intero. Saltare esattamente il numero di comandi non nulli in steps[:3204]. Se la catena arriva prima del checkpoint iniziale, risalire a una sorgente precedente.
3. Conservare una cronologia ordinata degli ingressi $CB2C e $CB34 e dei ritorni $CB37, associandoli tramite SP e tenendo conto dell’annidamento. Non contare due volte il passaggio da $CB2C a $CB34. Registrare valori prima della ricarica, dopo la ricarica, all’ingresso dell’handler e dopo la coppia di store, oltre a regola, attore, argomenti, tick, chiamante e indirizzi. Contare scritture identiche e verificare variazioni fuori ponte. Risalire lungo i passaggi che conservano IX fino a chi lo calcola davvero. Verificare anche possibili chiamate annidate che ripristinano risultati esterni.
4. In JS partire da `results/train-countryside-font/pre-wait-js-save.json.gz`, documento SAVE diretto da passare a `await session.request('load',{save})` in una nuova ClientSession(data). Proseguire da steps[3204]. Usare il ciclo replay del test come modello, senza reinizializzare la sessione caricata. Registrare in uno strumento di prova le chiamate RuleResults.write, invalidate, predicate, ordinaryAction, begin e finish insieme a prior e argumentPointers. Cercare il primo scostamento dal registro di eventi originale. Controllare se il dato era già assente nel SAVE, nel qual caso ripetere dall’avvio.
5. Individuare il tipo di record di $9997 verificando layout e scritture. Consultare world-source.mjs, record-arena.mjs e il listato del vero produttore. Variare in prove controllate entità, argomenti, condizione vera/falsa, eventuale record assente, indici iniziali e riuso del record. Conservare le condizioni di fallimento e la durata fino alla lettura. Tradurre la relazione funzionale minima e verificata. Se la causa è più a monte, correggerla lì.
6. Aggiungere prove positive, esclusioni, salvataggio e ripresa, poi confronto rapido dal SAVE. Ripetere da zero con tutti i 24 attori. Spostare limit e l’asserzione sull’indirizzo mancante al primo vero nuovo limite, aggiornando ora e conteggi. Se si raggiunge la fine del corpus rimuovere soltanto l’attesa di errore e verificare l’ultimo stato. Non saltare il passo divergente.
7. Riutilizzare i tre percorsi vincenti come regressione. Per ogni ulteriore divergenza applicare lo stesso metodo, distinguendo dati di riferimento, ipotesi e codice dimostrato.

### Controllo rapido dei dati senza scrivere file

```sh
python3 - <<'PY'
from pathlib import Path
import gzip, hashlib, json
p = Path('results/victory-route/victoria-extra-look-native-seed1.json.gz')
b = p.read_bytes()
assert hashlib.sha256(b).hexdigest() == 'ebad1c1b49217c97acc42dbdde4a8fd383b0b349a5e50385402267752cd84639'
steps = json.loads(gzip.decompress(b))['steps']
for i in (3203, 3280, 3281, len(steps)-1):
    r = steps[i]
    print(i, r['command'], r['clock']['label'], r['room'], r.get('ending'))
for d in steps[3281]['draws']:
    if any(v['address'] == 0xCB29 for v in d['reads']):
        print(d)
PY
```

Le righe null del corpus rappresentano minuti di continuazione. In JS inviare start-command per WAIT UNTIL, continue-command con l’ultimo job per null e command per gli altri. I job sono locali a ogni sessione. Il test confronta clock completo, stanza, running, esito quando presente, finale, contatore, larghezza, SHA-256 dei 144×32 byte di pixel e 18×32 attributi superiori, anche prima di ogni estrazione, conteggio, ingressi e risultati delle estrazioni. Esclude il metadato JS purpose. Controlla separatamente risposte e mondo delle sessioni ricaricate. Questo perimetro non dimostra l’uguaglianza di ogni byte RAM o di ogni pacchetto di testo. Quando si lavora sul testo confrontare anche screen_events originali, perché alcuni helper normalizzano la stringa leggibile.

## 5. Come si è arrivati qui e dove intervenire

### Originali e laboratorio Python nella radice

- `SHERLOCK.TAP`, `Sherlock v2.0.tzx`, `Sherlock manual.txt`. I dieci blocchi di dati coincidono, i tempi di caricamento possono differire. Il manuale documenta Inglish. `Foggy London/` contiene fonti, mappa e dizionari esterni da verificare indipendentemente. `skoolkit-10.1/` è la distribuzione locale.
- [Prima analisi](sherlock-analisi/LEGGIMI.md) e `sherlock-analisi/reproduce.py` documentano caricamento, blocchi, snapshot e controlli. `block-10.bin` è il payload da $5D80 a $FFFF, 41.600 byte. `game-entry.z80` precede l’inizializzazione a $A040. Non confonderlo con il prompt inizializzato. I file ctl e skool distinguono codice e dati dove identificati.
- Sotto `sherlock-analisi/`, testo e decoder ricostruiscono decompressione, parole e descrizioni. grafica studia istruzioni, linee, colori e riempimenti. scrolling analizza stampa, contatore e MORE. parser copre dizionario, sintassi, citazioni, modalità speciali e continuazioni. entita e regole descrivono oggetti, attori, relazioni e azioni. main-loop documenta inizializzazione, turni e orologio. ai e cab trattano programmi NPC, conversazioni, viaggi e denaro. Cercare LEGGIMI e GUIDA-SCRIPT nelle rispettive directory.
- `sherlock-analisi/locazioni/` contiene grafo, immagini, prototipo precedente e strumenti di confronto. `explorer.py`, `extract_locations.py` e `native_world.py` forniscono Game, extract e il mondo originale per gli esperimenti. Questi strumenti restano utili per misurare il comportamento. La pagina pubblicata viene da sherlock-js.
- [Migrazione](MIGRAZIONE-JAVASCRIPT.md) descrive il cambio di obiettivo dal prototipo assistito all’applicazione autonoma.

### Motore attuale, tutti i moduli sotto sherlock-js/src

| File (estensione .mjs dove omessa) | Responsabilità e punti di attenzione |
|---|---|
| app, session, tab-session, save | Interfaccia, richieste ClientSession, stato per scheda, serializzazione JSON canonica e verifica SHA-256. Entry point web in index.html e style.css. |
| game, player-program, world, scheduler, wait-until | Risoluzione ed esecuzione dei comandi, stato, scadenze e avanzamento dei turni, attese e interruzioni. Verificare costo e ordine prima di attribuire una divergenza al caso. |
| lexer, parser, argument-checks, conversation | Parole e modelli Inglish, argomenti, ALL/BUT, chiarimenti, citazioni e ordini. OPEN DOOR seguito da YOUR o ALL è una prosecuzione del comando. |
| objects, special-objects, description-search, characters, identity | Oggetti, contenitori, descrizioni, personaggi, identità e travestimenti. Distinguere oggetto presente, visibile e noto. |
| npc-runtime, npc-program, npc-primitives, advanced-npcs, watson | Esecuzione dei programmi degli attori, operazioni elementari, reazioni e casi specifici. Cercare il nome funzionale della regola oltre all’indirizzo del listato. |
| cab, cab-economy, information, endings | Trasporti e pagamenti, fatti e deduzioni, condizioni terminali. Seguire anche i passaggi comuni di game e npc-runtime. |
| record-arena, world-source, memory-model, rule-results | Record dinamici, rappresentazione leggibile di stanze ed entità, proiezioni di memoria e risultati delle regole. Conservare l’identità e il ciclo di vita dei record. |
| random, runtime-random, random-display | Aritmetica condivisa, letture dello stato, video e residui temporanei del formatter. Dove manca una proiezione si deve poter identificare l’indirizzo esatto. |
| text, output-capitalization, text-window, picture-window | Frammenti, descrizioni, maiuscole, finestre, immagini e scorrimento. Le scelte di presentazione possono essere diverse dallo stato video usato dal generatore. |
| spectrum, keyboard-profile, location-graph | Presentazione compatibile 36×18 più una riga di stato e cinque comandi, tastiera, mappa con zone, collegamenti, NPC e treni. Il teletrasporto è uno strumento di analisi. |
| command-history, transcript, virtual-printer | Cronologia riproducibile, trascrizione scaricabile e supporto della stampa. Verificare in app quali opzioni sono esposte. |
| memory.html, memory-map, memory-map.css, memory-map-data.json | Atlante interattivo con selezione per indirizzo, codice e dati annotati. Distinto dal grafo delle locazioni. |

`data/game.json` contiene dati estratti e riferimenti di provenienza. `tools/build-data.mjs` li costruisce tramite npm run build:data. Rigenerare solo se necessario verificando il diff. `images/` contiene gli asset delle locazioni. `test/` e `test/fixtures/` contengono test e campioni. `tools/` ha 407 file e `results/` 1.402 alla revisione di base. Per trovare le coppie produttore/consumatore cercare il nome del risultato nel codice con rg, evitando di stampare interi JSON su una sola riga.

### Indice ragionato dei dossier in sherlock-js

- NPC-RUNTIME, NPC-FOUNDATIONS, WATSON-RUNTIME, SALUTI-E-CAB, LESTRADE-ISPEZIONI e NPC-AVANZATI seguono i turni e i dialoghi. TRASPORTI, PAY-SENZA-TO e CONSEGNA-E-RESTITUZIONE-NPC spiegano viaggi, tariffa, consegna e recupero di oggetti.
- LEXER-E-BUFFER-CONDIVISO, LINGUAGGIO-COMPLESSO, MODALITA-ALL-E-CONTINUAZIONE-SEMANTICA, PARSER-E-FASE-REGOLE, OGGETTI-E-CONTENITORI e PORTE-E-NOTIFICHE collegano input, verifiche e mutazioni.
- WAIT-UNTIL e COMANDI-E-CALENDARIO trattano il tempo. IDENTITA-E-INDIZI, INFORMAZIONI-E-DEDUZIONI, CONCLUSIONE-INDAGINE, FINALI-E-CONFESSIONI, FINALI-NATURALI, ALTRI-FINALI e i dossier della sezione 3 servono per eventi, accuse ed esiti.
- CANALE-DEL-TESTO, FINESTRA-DEL-TESTO-C128, MAIUSCOLE-E-FORMATTER-A026, SPAZI-E-FORMATTER-A025 e la famiglia GLIFI-* descrivono il percorso fino al video. ALLOCATORE-E-LINK-PRECEDENTE e i due dossier CB28 sono fondamentali per puntatori e rilasci.
- I fascicoli sono Markdown con estensione .md. Alcuni descrivono un limite ormai superato. Controllare i rinvii successivi, il test corrente e il commit, senza cancellare la storia dell’esperimento.

### Ultima campagna, file in results/train-countryside-font

| File | Contenuto |
|---|---|
| pre-wait-prompt.json.gz, pre-wait-js-save.json.gz, js-save-provenance.json | Ripartenze indipendenti dall’indice 3203 e provenienza del SAVE JS. Tenere separati i due formati. |
| prose-entry.json.gz, departure-detail.json | Ingresso alla prosa e chiamate della partenza. Distinguono fine della descrizione e fine dell’attesa alle 19:29. |
| paired-writers.json, next-rule-result.json | Ultimi produttori di $5D23/$5D29 e successivo salvataggio IX in $CB28/$CB29. |
| prose-abi.json, glyph-abi.json | Chiamate controllate con geometrie e descrittori variabili. Dimostrano solo i campi misurati. |
| train-countryside-font.asm, listing-verification.json | 119 istruzioni e quattro byte tipizzati, 194 byte verificati contro il payload. |
| source-provenance.json, test-output.txt, verification.json | Hash, esiti dei test e perimetro del confronto. |

Gli strumenti corrispondenti sono `tools/probe-train-countryside-{font,paired-writers,abi,glyph-abi,next-rule}.py` e `tools/build-train-countryside-font-listing.py`. Aprirli prima di eseguirli, perché producono file nel repository.

## 6. Documentare, verificare e consegnare ogni avanzamento

1. Conservare una sonda riproducibile, una prova naturale e controlli che distinguano ipotesi alternative. Dichiarare origine, hash, campi controllati e limiti. Nelle prove artificiali indicare registri iniziali, sentinelle, ritorni sintetici e assenza di turni quando pertinente. Non confondere gli artefatti della sonda con un percorso giocabile.
2. Scrivere il dossier italiano, il listato commentato con codice e dati tipizzati e un rapporto di verifica. Aggiornare STATO-E-PROSSIMI-PASSI.md, i rinvii pertinenti e le note tecniche di AGENTS.md. Conservare il primo caso ancora escluso con ora, comando, attore, indirizzo e produttore noto.
3. Per l’atlante leggere MAPPA-MEMORIA.md e registrare la fonte in tools/build-memory-map.py. Verificare i byte contro block-10.bin, lasciando in grigio le zone prive di evidenza. Rigenerare src/memory-map-data.json e results/memory-map-verification.json. Il workspace sotto $5D80 va documentato separatamente dal conteggio del payload. Ultima situazione 40.029 byte documentati, 305 parziali e 1.266 sconosciuti. Ultimi approfondimenti $A9DF–AA0F, $C388–C3E3, $D16B–D186, dati $CB28–2B e ponte $CB2C–40. Queste precisazioni non hanno ridotto il grigio. **Dire a Giovanni quali intervalli sono nuovi e quali approfonditi**.
4. Eseguire i test specifici, la variante e le regressioni. I comandi seguenti sono per lo sviluppo futuro. La suite completa e i percorsi lunghi richiedono tempo.

```sh
python3 tools/build-memory-map.py
node --test test/memory-map.test.mjs
node --test test/native-picture-window.test.mjs
node --test --test-concurrency=2 test/*.test.mjs
git diff --check
git status --short
```

5. Verificare le modifiche, aggiungere esplicitamente solo i file voluti, costruire con `npm run build:pages` dopo git add e controllare il contenuto. La build usa l’elenco Git. Evitare materiale privato e log locali nel repository. Committare i traguardi significativi. Per sincronizzare il ramo concordato usare `git push origin main` dopo aver controllato lo stato del remoto. Evitare di sovrascrivere modifiche altrui.
6. [Pubblicazione](PUBBLICAZIONE-GITHUB.md) e [.github/workflows/pages.yml](.github/workflows/pages.yml). Il push su main avvia test e build. La cartella _site è generata, non va versionata. [Gioco](https://zurillion.github.io/sherlock/) e [atlante](https://zurillion.github.io/sherlock/src/memory.html) usano i file della build. L’archivio contiene copie statiche aggiornate a ogni deploy riuscito con [manifest](https://zurillion.github.io/sherlock/archivio/manifest.json). Verificare lo stato di Actions per lo SHA corretto prima di dichiarare online una modifica.

## 7. Dopo il limite attuale

- Portare la variante extra LOOK fino all’ultimo checkpoint, poi prolungare la partita originale con comandi naturali e documentare l’esito reale. Non presupporre una vittoria identica alle altre storie.
- Ampliare le combinazioni di deduzioni, identità, reazioni, spostamenti, rami serali e finali su seed differenti. Partire da una cronologia completa riproducibile. Distinguere variazioni legittime dell’originale da errori della riscrittura. Verificare i futuri dopo SAVE/LOAD anche fuori dal percorso principale.
- Censire i percorsi ancora esplicitamente non tradotti e ordinarli per effetto sul gameplay. Iniziare con `rg -n 'not_translated|unimplemented|RandomInputsUnavailable' src -g '*.mjs'`, esaminando i chiamanti e evitando di contare le semplici diagnostiche come funzionalità mancanti.
- Completare l’atlante con prove indipendenti dai soli percorsi già giocati. Misurare separatamente comprensione del listato, implementazione funzionale e copertura sperimentale. Nessuna percentuale di byte documentati dimostra da sola la fedeltà del gioco.
- A ogni passaggio lasciare un punto di ripresa preciso come quello della sezione 4. Nel resoconto dare prima il risultato osservabile, poi le prove, gli intervalli mappati, il primo limite, il commit e lo stato della pubblicazione. Se Giovanni dice “prosegui”, ripartire dall’ultimo limite documentato, rispettando le sue eventuali nuove priorità.
