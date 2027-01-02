# Sherlock autonomous rewrite: fidelity contract

The user's target is a standalone JavaScript reconstruction that is functionally indistinguishable from the original game. Similar-looking responses or approximate probabilities are not acceptable substitutes. This applies to every gameplay component, not just Watson.

- Keep the playable engine autonomous: no CPU interpreter, legacy-game backend, or recorded trace replay. The original executable is an offline research oracle; extracted content remains data.
- Preserve understood behaviour, including quirks, exact output/control packets, time costs, turn order, state changes and random choices. Do not hide differences by normalizing the acceptance comparison; old normalized tests have explicitly narrower scope.
- Never invent a fixed alternative, random distribution, duration, callback or NPC action where the original behaviour is unknown. Expose that path as unimplemented outside the game's own text. Where possible, reject before queuing or mutating state.
- Treat randomness as shared original state. The original algorithm reads context-dependent state bytes, including display memory. Seed equality alone and arithmetic tested with recorded inputs do not establish gameplay equivalence. Reconstruct initialization, all contributing draws and their input dependencies before claiming identical sequences.
- Save/load must preserve future behaviour, including the current random state and all its inputs and pending continuations. Saving only the initial seed is insufficient.
- Differential evidence must declare startup profile, active actors, input/event protocol and compared fields. A run with other NPCs disabled is not proof for the full game. Compare each random draw and report the first divergence.
- Existing intentional analysis extensions (free initial LOOK, map teleport of Holmes, and of Watson if asked, presentation preferences) remain documented separately from original-profile comparisons.
- Read BROWN-FINALE-BASIL.md before extending the Brown routes. The natural seed-1 Camden route reaches 75D2 at Wed 06:07 through Basil's window. Preserve the nominal TALK quote, residual quote allocation and semantic failure cleanup before NPC continuation. The fare-demand glyph at frame 5D24 supplies separate font and shift bytes. Fresh-row cab announcements preserve the verified shift; unknown writers still revoke it. The passive route has no ending in the observed week and its current differential boundary is recorded in the dossier and native-tail-comparison.json. Keep the passive result separate from the Camden terminal comparison. The standalone camden-efc7 corpus verifies the other 759C trigger at Tue 23:41, with Holmes in room 33 and Basil still in 35. The passive continuation derives the reused BASIC cells 5C53–5C69 from ROM/tape layout and retains them until overwritten. Preserve missing legacy values. The seed-1 passive corpus now compares all 1223 checkpoints through day 7 at 10:00, with no terminal in either engine. The three alternate Watson/cab histories have full input/output and save coverage through Mon 09:04.
- Read STATO-E-PROSSIMI-PASSI.md for the current status and COSE-DA-FARE.md for the only backlog, a checklist (STORICO-STATO.md, COPERTURA.md, FIDELITY.md and RIPRESA-GAMEPLAY.md are historical). "Current", "next" and "open" in the notes below hold for the date of each note. Also read OGGETTI-E-CONTENITORI.md and results/objects-verification.json: ordinary placement uses direct-child bulk and soft preflight masks; pair resolution requires exactly one surviving second argument. Preserve description-search return records, E0 token payloads and the player's ten-rule failure budget, including yields before rejected-node cleanup.
- Read IDENTITA-E-INDIZI.md and results/special-objects-verification.json for point 1's second pass. Disguises transfer the player actor 0/1/100, possessions and context ownership; precise identity references are not retargeted. Object domain programs must yield between stages: do not quench the note or reveal clues before their source stage. Preserve eight-bit recursive weight, original LOCK/UNLOCK refusals, coded text spacing and case changes on a buffered word. Failed NPC child returns keep working arguments separate from persistent actor-row bytes until the next successful operation or timed failure yield; a new deferred request may suspend them first. An already-open bookcase returns without CR; accepted input resets the pending word buffer. Source glyph AF/BC fields are owned only where their flags/caller count have been reconstructed. Native controlled setups are explicitly separate from natural-play certificates.
- Read COMANDI-ERRORI-E-SIGLE.md and results/error-recovery-verification.json for original syntax/lexical errors, optional TO in SAY, partial AST cleanup, deferred quotation records, exact lower-channel output and token byte order. Unsupported inputs cancel the entire input atomically as a documented prototype protection, preserving the last valid source state. Do not restore blanket parser invalidation or silently consume a stale quotation. Map badges are presentation metadata only.
- For clarification/record-lifetime work, read WATSON-E-CAB.md and results/follow-cab-verification.json. Simple clarification nodes now remain allocated across the question and reply; do not reintroduce blanket invalidation or drop the pointer from saves. The new corpus compares every arena byte, including released records, with all actors active.
- Also read CRONOLOGIA-E-SALUTO-CAB.md and results/cabbie-history-verification.json. Supported first-argument ALL retains its parsed node across each paid action and NPC turn, releasing it only after the final search. Quote queue nodes retain their token pointer. Do not revert these lifetimes or simply remove the unknown-context guard. The independent command journal is diagnostic metadata, excluded from world/random inputs.
- Read FIDELITY.md, WATSON-RUNTIME.md, results/fidelity-audit.json and results/runtime-watson-verification.json before further random/NPC work. Also read NPC-RUNTIME.md and results/world-npc-verification.json. New browser games use the world-v5 domain host with all actor slots; historical saves retain the Watson-only profile. The declared native prefixes are verified, not whole-game equivalence. Preserve explicit unsupported boundaries, parser-source validity and the documented teleport IO difference; continue reconstructing without approximated responses.
- Also read LESTRADE-ISPEZIONI.md and results/lestrade-verification.json. The natural seed-1 continuation compares 159 commands through 13:00 with all actors, every draw, all 752 record bytes and exact upper bitmap. Keep pre-movement visibility, both resolved TELL arguments, request argument isolation, source encounter-context propagation and noon's original time class. Renderer fields overwritten by unprojected AF/BC must lose ownership rather than retain stale values. The map-helper certificate stops before its first differing bitmap read; the restored 11:42 save is regenerated from the submitted history using JS only.

- Read BASIL-E-CONFINE-DEI-FATTI.md and results/fact-boundary-verification.json. The fact-table terminator at 99FB is immutable FF, separate from mutable fact terms ending at 99FA. Export player DOMAIN rule headers too; D7FA/D7FB are a header, not scratch. Missing random dependencies roll back the complete input and may repeat; do not promise another command can bypass them. The post-alibi tail deliberately controls the cursor after a natural prefix; do not call it a naturally reached random state. Preserve prefab TELL actor-name prefix glyph frames and anonymous shared-door notifications.

- Read CRONOLOGIA-BASIL-UTENTE.md and results/basil-user-verification.json. Exact submitted history compares 115 commands with 623 draws and 1,316 reads; it does not naturally read 99FB under the declared IO protocol. Earlier JS renderer differences led to that old path. Use the recovered 11:54 save only as replay of the first 98 commands, not migration of an old random state. D206 skips entity zero in bulk and recursive weight scans; ENTER uses DEE4 direct bulk. ALL exhaustion counts a DOMAIN failure. Preserve GO THROUGH arguments, class-9 absent-reference description search, loader residue overwritten at 5CEC/5CED, exit/passage pending words, SEE/AND calling contexts and final-column space clears from the carried-name caller. Do not project a later personal-contents phrase for an actor without listed possessions. Source evidence is offline only.

- Read WAIT-UNTIL.md and results/wait-until-verification.json. Single world-v5 WAIT UNTIL in the page is live: pause at A074 after clock update but before actor visits. ENTER changes the player deadline; text and arrivals do not. Do not precalculate the complete future or reparse every minute. Preserve PC 9945, arguments FE/FF, raw A02F literal including its tag, and the original unsigned 12-hour arithmetic. A final numeric suffix returns before CR, leaving the last period to the lexer. A later unsupported minute preserves the displayed past; saving is allowed after interruption, not from an incomplete input visit. Compound/historical commands keep the earlier frame path. UI Spectrum key handling prevents default browser events even when busy; do not suppress the global ENTER handler on defaultPrevented. MORE already consumes the key in capture phase.

- WAIT interruption keydown must run in capture phase before the Spectrum target input handler. A browser microtask checkpoint can start the job before that same event bubbles to document. Ignore repeated ENTER keydowns; preserve MORE capture precedence. Never gate on defaultPrevented.

- Read PORTE-E-NOTIFICHE.md before changing anonymous shared-door output. CAF0 alone does not prove a message: CB01/D471 requires an exit from the acting NPC room to Holmes' room. Entity 50 is reused in distant buildings. Keep both the silent Baker Street long-WAIT corpus and the existing audible adjacent dining-room-door test.

- Read INFORMAZIONI-E-DEDUZIONI.md and results/information-verification.json before changing statement/proof code. Statements keep NPC local cost zero and preserve its suspended arguments. Watson stops after the first accepted node, moves duplicate memories without reallocating, uses the existing node pointer as the response draw context, and recalls only when the second percentile value is exactly 1. Preserve BE22 first-six-byte pronoun copies. Proof trees are typed data; do not decode them as instructions. Lestrade returns through unprojected AF/BC frames: stale scratch ownership must be revoked, never filled with guessed values.

- Read NPC-AVANZATI.md and results/advanced-npcs-verification.json before changing late NPC branches. Preserve original sleep low-byte overflow, saved rooms and actor-only moves, dynamic descriptor/person flags, explicit identity references, police directed routes and current vehicle parent. Terminal outcomes stop before any later callback and clear the live WAIT job. Ordinary paid actions hold player PC 9945; failure-budget and local-object stages keep their own continuation. Police encounter early returns use 9D68. Boot RETURN/releaseScans is declared input-protocol state, not seed-only parity. D187 compound-vehicle scene fields are now derived by the scene and C374 wrap projection; see FINALI-E-CONFESSIONI.md before changing their ownership. Never publish guessed residues or invalidate unrelated still-owned bytes. Semantic NPC request rejection advances the syntax pointer before release (B9CA); statement cleanup follows its distinct path. Map identities survive sleeping/unconscious classification changes.

- Read LINGUAGGIO-COMPLESSO.md and results/language-verification.json before changing parser execution. Allocate an entire unit before actions; preserve speculative/released nodes and the AEEA orphaned exclusion. BUT scans after the current index and cannot exclude that same unique entity; do not replace this with a modern filter. Keep raw AST slots separate from ALL semantic roles. NPC ALL retains cursor, request flag and syntax node across visits and saves. A TALK consumes one quote pointer from the live token buffer; request mode is the final quote mode, not inferred per node. Respect the three explicitly separated corrupted-buffer boundaries: prototype rollback is not native parity. @ does not echo the previous line, and failed lexical input remains repeatable. Numeric scanning returns both value and cursor; preserve rotating decimal arithmetic, pound-separator quirks and editor capacity. Project lower errors before subsequent paid actions and do not reset scrolling again for a later syntax error in the same input. The TELL topic class includes unseen abstract references.

- Empty quotations still allocate a request node and preserve final quote mode. Implicit TALK reuses the previous addressee only when eligible; absent fallback clears the query and retains the clarification node for TALK TO WHAT. Do not discard either case as empty input.

- Read CONCLUSIONE-INDAGINE.md and results/endings-verification.json before changing final states. KILL is an always-failing class-zero predicate, before light/reference checks; ALL silently exhausts. Retain its rejected node through failure-budget yields. A terminal result stops local object programs and collective execution before cleanup; no prompt, callback or later actor may run. Terminal PCs 992D/9937 are valid saved end checkpoints. C1FD redraws the lower plus even when no prompt follows. C306 acknowledgement precedes the eighteen clear CRs and does not apply MORE counter changes. A statement request arrives before the next operation resolves its arguments: preserve the suspended context. E4C9 prints train departure before clearing visibility. Keep the explicitly bounded long-statement renderer case separate from full native histories; never fill 5D06 from a recording.

- Read COMANDI-E-CALENDARIO.md and results/command-limits-verification.json before changing player movement, controls or calendar. FOLLOW/COME WITH use the deferred player DOMAIN root and shared arena, with original success/failure return lifetimes. ENTER/GO INTO resolve adjacent room names and call movement DOMAIN; GO TO/GO FURIOUSLY TO/TAKE TO have no Holmes rule in this edition. LOOK THROUGH retains the parent and uses the container as viewer; gate size restricts passage, not viewing. PAY without TO swaps semantic roles only. PAUSE/PRINT/NOPRINT discard the rest of the line; SAVE continues it, costs one minute and retains old root action/args. SAVE during clarification allocates/releases its control record before ticking, then reuses pending syntax. Printer paper captures top eight scans before scroll, including NOPRINT clearing before disable. Preserve day-byte wrap and unsigned tick/deadline comparison quirks. Browser JSON tape and frozen QUIT are explicit adapters, not native tape/restart parity.

- Read FINALI-NATURALI.md and results/natural-loss-verification.json for the natural loss baselines. Staying home reaches 693A before arrest; 9D90 requires Holmes/Lestrade/Straker co-presence, not a HELLO alone. The 49-command real travel prefix followed by waits ends at Tue 01:03 in 6A26 under the declared seed-1 protocol. Missing local/global OPEN/CLOSE rules fail without a prototype exception. Nominal workspace clears after the completed group before its delimiter; dry-run WAIT analysis does not mutate it. Word workspace bytes survive flushing, including off-stage money formatter writes (uppercase raw D, slash/dash); raw name/formatter fields without established ownership remain null. ROM SEED is a boot-only initial condition, not a fallback for old saves. Shared rule phase, announcement and current-visit failure/request flags are live source inputs. Do not replace any missing byte with recorded native values.

- Read ALTRI-FINALI.md and results/other-endings-verification.json before further endings work. The two new natural histories both end in 759C, not separate terminal variants. Restricted Basil must refuse walking after a valid exit lookup (DCDD/CBA7); do not move him to manufacture 75D2. Revoke unprojected CBA7 renderer fields from 5D06. Nested proof atoms use BD51/BE5A lookup; BC46 walks atoms in reverse, BC9C skips groups with BE72, BC74 walks all active atoms with BE5A. The controlled 9972 observation tests are not a natural acquisition. OPEN-already-open retains resolved root arguments. SEE caller depth differs for literal personal names and dictionary names with article. Six terminal texts still lack natural certificates; no full-solution parity is claimed.

- Read FINALI-E-CONFESSIONI.md and results/final-solution-verification.json for the natural 69BF arrest, typed actor-local TELL programmes E17B/E1A3, Tricia-to-Jones identity transfer, and the controlled confession/proof tests. The native absent-clothes TELL hang is a declared rollback boundary, not invented game dialogue. Preserve audible successful NPC output in darkness, D1B2/68C1 brief-dark text, CBC2 indefinite cab arrival, and dictionary-vs-literal workspace writes outside the scene. C374 publishes its C377 return link before glyph fields. The police-cab D187 path retains its explicit low-field ownership boundary. F60B is profile state with no old-save fallback; A00D/A00E and CC0C are immutable data. Argument classes A00F/A010 come from action models and rule headers, with CDA7 changing the first class only. Four terminal texts have natural certificates; the witness/late-solution continuation remains research until its full differential test passes.

- Read PARSER-E-FASE-REGOLE.md and results/parser-rule-lifetimes-verification.json before continuing the witness ending. AB7C/AC17 overwrite the intermediate statement's verb BEFORE ACCC/AE6A allocate its successor; retain all three nodes. C591 reaches C5F4 BEFORE the predicate when arguments are explicit (including class-zero slots), so a failed predicate still leaves A00B=1. Literal classes 5/6 reject non-FE before phase one. Do not restore the old success-only executionPhase update.
- Read INGRESSI-TEMPORANEI-E-CONVERSAZIONI.md and results/transient-inputs-verification.json. That historical report certifies checkpoints 0–246; the current prefix and boundary are in CONTATORI-PARSER-E-DEDUZIONI.md. Five terminal variants still lack natural certificates; do not claim the recorded Thu 10:00 ending is certified.
- C388 fields through 5D19 are projected from glyph/caller inputs and verified by 45 native ABI cases and natural last-writer traces. EXAMINE must revoke the newly owned 5D12–5D19 even when older low fields survive. C8EF pointers select rooms for classes <5 (including zero) and entities otherwise; FE/FF retain earlier slots. Unprojected semantic searches must revoke pointers. BD7E/BDC2 iterators begin at 8B6C; unique searches exhaust at 8CB9, ambiguity stops on second match and can leave the other slot untouched. Preserve partial BA19–BA1B writes and old-save unknowns.
- DC13/DC14 length/prefix belong to actual lexical input, including failed words; numeric/punctuation scanning and parser dry runs do not reset them. Off-stage TELL still sends literal characters to the word workspace while dictionary/name emissions and the display sink are suppressed. ROM 127C–1285 copies fourteen stream bytes from 15C6 to 5C10 only at cold start; never fill unknown bytes of an old save. A011 is explicit false for the declared source graphics-off protocol, independent of web image preferences; old saves without the field remain unknown. Preserve all these fields through SAVE/LOAD.

- The user requested a memory-atlas digression. The gameplay backlog is in COSE-DA-FARE.md. Memory-map coverage measures source-backed byte classification, not gameplay equivalence. The atlas is an analysis-only page; do not import its payload/listings into the playable engine.

- Whenever new source behaviour or data structures are understood, update the memory atlas in the same change: save the commented source dossier, regenerate with tools/build-memory-map.py, run the atlas tests, and keep source-backed byte coverage distinct from gameplay equivalence. The user explicitly requested this ongoing synchronization on 28 October 2026.

- Read CONTATORI-PARSER-E-DEDUZIONI.md and results/parser-counter-verification.json. Current natural witness prefix: 0–322 through Wed 01:30; that report’s boundary was 5C1F at checkpoint 323; see the current lexical-workspace report. A012 follows parser entry, speculative restore, BUT and THAT/HE/IT allocation differences, not AST length. Preserve accepted OPEN ALL BUT. A019 is the renderer counter; D714 resets on accepted editor input even after @. BA1C/D reset at statement verification, BA1E/F retain the last recognized fact before evaluation; scans select first complete or last incomplete without clearing counts. Old missing fields stay unknown until written. Reconstruct ROM stream-tail initialization AND lexical body copies before owning 5C1F; never publish a captured zero.

- Read LEXER-E-BUFFER-CONDIVISO.md and results/lexical-workspace-verification.json. Current natural prefix remains 0–322 through Wed 01:30; the same next checkpoint now passes 5C1F and stops on 5D1F. Bootstrap only 5C1E–5C35 from the cold-start RAM clear and unextended ROM streams; never repair old saves with zeros. DA34 consumes the initial, DA6D copies the lowercased body to 5C0B and DA75 appends zero without moving A9B5 or clearing the tail. Apply actual lexical copies even on failed input and @, never on parser dry runs. Input/candidate overlap starts at 5C42: high copied cells are revoked rather than published as final candidate bytes. Next reconstruct stack writers past 5D19: 5D1F can come from C39D or A969/A97C, and the natural observer starting at tick 2400 does not establish its earlier last writer. Suite: 719 tests. Atlas synchronized.

- Read NOMI-ORDINI-E-STACK.md and results/upper-stack-verification.json. Current witness certificate: 0–333 through Wed 03:20, all actors and LOAD futures. Next boundary 5D1A at checkpoint334 toward Wed03:30 (actual unsupported minute03:28). 5D1F is derived from the proper compound actor-name prefix of NPC orders: CE13/682A ->6804 ->67F7 ->A751/A7C5/D3E8; C388 frame5D2A leaves glyph row7 at frame-11. The native call chain at tick964 is an order to the cabbie, not merely Lestrade entering. Do not substitute the prefab TELL frame5D1A or a constant zero. Scene frame metadata still owns low fields only: a natural test caught an incorrect generic upper projection at Mon14:17. The high-byte caller scope must be explicit and restored in finally. Non-proper names, unprojected output, lexical errors and EXAMINE revoke the high byte; old missing saves remain unknown. Only 5D1F was added, not the intervening 5D1A–5D1E. ABI covers63 calls; natural upper ownership checks76 commands; suite722. Transition traces omit same-value stores, so do not call them absolute last-writer proofs. Atlas synchronized with221 instructions/393 payload bytes,92 newly classified unique bytes.

- Read FLAG-GLIFI-E-ANNUNCI.md and results/glyph-flags-verification.json. Current witness certificate: checkpoints0–337 through Wed04:00; next boundary A01A at checkpoint 338 toward04:10. 5D1A is now F of the final bottom-row glyph scan at frame 5D26, reached by a word wrap in the qualified first entity argument of ordinary CLIMB INTO/TAKE OFF announcements (prefix frame 5D2C). Only the explicitly annotated caller owns this flag; arbitrary scene frames do not. GO TO/GO FURIOUSLY TO orders preserve that separate flag under their verified shallow contract; the proper actor-name prefix supplies 5D20/5D21 from C/B at frame5D2A. Unprojected output and errors revoke extras; old absent saves remain unknown. The native store probe includes identical-value PUSH/CALL and EX(SP),HL stores, with no unclassified transitions. ABI covers432 cases; unit ownership checks74 commands through Tue07:00 and the native store probe covers76 through Wed03:40; suite725. Atlas adds251 instructions/446 annotated bytes and193 newly classified unique bytes. Next reconstruct A01A from its actual parser lifetime (AAB3/B03F/B026/AFE8), not zero for WAIT or the final AST node.

- Read ALL-BUT-E-CICLO-PARSER.md and results/parser-all-verification.json. Current witness prefix remains0–337 through Wed04:00: A01A is resolved, next boundary A020 (high byte of the global temporary cost word A01F) at checkpoint 338 toward04:10. A01A resets only on real unit entry AAB3, becomes1 after validated ALL and2 before BUT allocation; lexical errors retain it, parser errors retain reached writes, and AD3D restores only A012. Save/load preserves it without legacy boot fallback; dry analyses are pure. ALL validation uses shared unit state, not the last AST node. Nominal slot E bits survive BUT; ACA6 writes into the remaining slot and rejects a third group. Inherited verbs are committed at AE19 only after successful parsing: failed payloads keep zero rather than eager semantic inheritance. Count ALL exhaustion at9937 before a following ordinary node in the same unit. SAVE with only terminal punctuation has no extra parser reset. 34 state/write sequences and8 complete-state sequences support the new rules; suite768. Atlas source166 instructions/368 bytes; A01A becomes documented, other zones are refinements. User explicitly requests listing the new/refined map address ranges in chat whenever updated.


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


30 ottobre2026 — leggere MODELLI-LESSICALI-E-FLAG.md e
results/model-flags-verification.json. A01D/E provengono dai nibble alti
dei modelli lessicali8259, non dal solo ultimo input. A2BD scrive prima
A01E poiA01D; chiamantiB416,C4DF,A323,A38B. Classi delle regole interne
non riscrivono questi flag; il testo di un ordine può lasciare il modello
citato. Caricamento0/0 verificato su4 seed; old LOAD assente resta unknown
fino al writer. Dry parsing/errori lessicali conservano.11 storie naturali,
43 input/53 checkpoint,273 store nativi,197 draw/394 read; tutti24 attori,
arena752/bitmap/LOAD.310 ABI controllati comprendono54 modelli e256 dati
sintetici, non gameplay naturale. Prefisso ora0–373/374 checkpoint fino
Wed10:00,7223 draw/15464 read. Prossimo confine5D1E verso10:10 al374,
non inventare il byte dai campi adiacenti. Test5D23 deve completare10:00,
poi interrompere regolarmente il WAIT prima del SAVE. Cinque finali
restano aperti; limite cab5D0C separato. Atlante328 istruzioni/701 byte:
A01D–A01E parziale->documentato;51 byte prima grigiA2B1–A2E3.
ApprofonditiA31A–A35C,A37D–A418,B1DD–B212,B405–B467,C493–C4D0,
C4D1–C559,CA76–CA7E,E345–E34E. Annunci di movimento/pagamento
aggiornano il modello anche fuori scena (A30C/A310 in modo1). Il confronto
continuo di2821 checkpoint deve restare attivo nel tool di verifica.
Riportare sempre le zone nuove in chat.

Verifica flag: confronto continuo2821 checkpoint,30265 store nativi e
lettura reale cuoca9/tick2945 superati. Ultimo writer Daphne5/CLOSE/modello8371,
C4DF->A2E0 stesso tick. Non installare8 come default. Annunci offstage
CA76 e pagamento E34B devono passare il modello prima di sopprimere il testo.


30 ottobre2026 — leggere GLIFI-E-FLAG-DI-SCANSIONE.md e
results/glyph-scan-flags-verification.json.5D1E èF della scansione nel
frameC388=5D2A del prefisso proprio del nome attore682A. Derivare i flag
diINC H della settima scansione e, se shift nonzero,DEC/INC C prima
diC3B8. OR della bitmap azzera carry; non riusare carry iniziale.
Nella riga bassa video,56->57 e shift1..7 danno0, ma non è un0 globale.
Altri frame:5D20:F chiamante;5D22:C chiamante;5D24:E descrittore;
5D26:L video;5D28:C scansione. CALL realeC374 può lasciare77.
Proprietà solo upperGlyphKnown===true; GO TO verificato conserva1E,
scene/errori/chiamanti sconosciuti revocano. Old LOAD senza1E restaunknown.
Nessun nuovo byte5D24–5D27. Il primo operando è superato ma il secondo
5D24 blocca la stessa estrazione del checkpoint374 versoWed10:10.
Prefisso completo invariato0–373/374 sinoWed10:00,7223 draw/15464 read,
24 attori/arena/bitmap/LOAD. Cinque finali ancora aperti; cab5D0C separato.
Atlante235 istruzioni/419 byte approfonditi, nessun nuovo byte grigio:
682A–682F,A59F–A5CC,A720–A770,A7C5–A7CF,A95B–A98F,C363–C37C,
C388–C3E3,CE10–CE17,D3E8–D447 e workspace5D1E. Riportare le zone in chat.

Traccia naturale5D1E: lettura giardiniere8/tick3009/Wed10:08; ultimo
writerC3B8/tick964/Lestrade2/glifo r diInspector/frame5D2A/colonna8/shift2/
HL5027/AF0000. Osservati anche store invariati e5D1F per distinguereA daF;
nessuna transizione non classificata. Non chiamare11:00 del probe un nuovo
certificato completo: il secondo operando5D24 blocca ancora il modello.


30 ottobre2026 — leggere GLIFI-E-DESCRITTORE-SALVATO.md e
results/glyph-descriptor-low-verification.json.5D24 èE del descrittore
salvato daPUSH DE/C38A nel frameC388=5D2A del prefisso proprio nome
attore682A. Derivare descriptor&FF, non0B catturato o video5D23.
1152 nuove ABI conDE5C0B/5C42/5123 si aggiungono ai1728 casi archiviati
e288 vereCALL C374. Altri frame:5D26:F chiamante,5D28:C chiamante,
5D2A:E descrittore,5D2C:L video,5D2E:C scansione,5D30:F scansione.
Proprietà upperGlyphKnown; anche invalidateGlyphExtras revoca24 su output
non proiettato. Old LOAD assente restaunknown anche con23 noto. Non
introdurre25–27 per vicinanza. Test5D1E deve ora completareWed11:00,
poi interrompere regolarmente il WAIT prima delSAVE; nuovo probe24 fino
Wed12:00, distinto dal prefisso completo393 checkpoint0–392 finoWed13:10,
7718 draw/16516 read,24 attori,arena752,bitmap e futuroLOAD. Nuovo
confine5D26 al393 verso13:20. Cinque finali e cab5D0C ancora aperti.
Atlante235 istruzioni/419 byte approfonditi, nessun nuovo byte grigio:
682A–682F,A59F–A5CC,A720–A770,A7C5–A7CF,A95B–A98F,C363–C37C,
C388–C3E3,CE10–CE17,D3E8–D447 più workspace5D24. Riferire le zone in chat.

Verifica naturaleE: ultimo storeC38A/tick964/Lestrade2/glifo r diInspector/
frame5D2A/SP5D26/DE5C0B/HL5027. Lettura giardiniere8/tick3009/Wed10:08,
E=0B. Nessuna transizione non classificata; osservato25 per distinguereD,
ma non introdotto. Non installare0B come fallback dei vecchi salvataggi.


30 ottobre2026 — leggere NOMI-LOCAZIONI-E-STACK.md e
results/room-name-stack-verification.json.5D26 è sovrascritto dal prefisso
proprio del nome locazione nell’ordine CE13: A360/A3DE/A745/A4AB/A7BA/D405,
frameC388=5D32, C3B8 salvaF della scansione finale della t diParliament.
Il precedenteC diInspector/frame5D2A è un ruoloABI valido, non ultimo writer.
Soggetto temporaneoA036=0 nella citazione; non cambiare lo scheduler.
Delimitatore dopo il prefisso ancora nel frame; Street rimane nel buffer
fino al ritorno. DerivareF daINC H eDEC/INC C, non0 dalla traccia.
Lettura cuoca9/tick3192/Wed13:11; ultimo writer964/AF0000/HL5035/shift2.
1728ABI e1152 varianti archiviate;109 test mirati passati. OldLOAD senza26
restaunknown; output senza contratto revoca.25/27 ancora non posseduti.
9920 èFF immutabile dopo24 righe da8 byte: esportarlo dal payload;
metadato assente rimaneunknown, non fallback. Prefisso402 checkpoint0–401
sinoWed14:40,7959draw/17042read,24 attori/arena752/bitmap/LOAD.
Prossimo confine5D27 al402 verso14:50, lettura originale14:43/tick3284.
Probe originale sino16:00 non è certificato completo. Cinque finali naturali
e cab5D0C restano aperti. Atlante324 istruzioni/616byte elencati,40 byte
prima grigiA360–A37C eA7BA–A7C4; approfonditiA37D–A418,C388–C3E3,
D3E8–D447,CE10–CE17,9920,workspace5D26 e ponti del testo. Riferire le zone.


31 ottobre2026 — leggere GLIFI-E-ULTIMA-RIGA.md e
results/glyph-last-row-verification.json.5D27 è A dell’ultima scansione
prima dello shift, salvato daC39D/C3B8 nel frame5D32 del prefisso proprio
della destinazione CE13. Derivare glyph[7] dal font: t=0,q=6,underscore255;
non0 catturato néF di26 o byte video ruotato. Ultimo writer964/soggetto
citato0/glifo t/frame5D32/HL5035/shift2, lettura cuoca9/tick3284/Wed14:43.
Altri frame:5D28 A chiamante,5D2A B chiamante,5D2C D descrittore,
5D2E H video,5D30 B scansione,5D32 A font. CALL realeC374/frame5D26
lascia inveceC3 del returnC377.768 nuovi ABI tutti96glifi/8shift,
1728ABI archiviati e288CALL. OldLOAD senza27 restaunknown anche con26;
scene/errori/caller sconosciuti revocano; unknownRoomName revoca26/27.
25/28 non introdotti. Test naturale26 deve raggiungereWed15:00 senza
not_translated, poi interrompereWAIT regolarmente perSAVE; stesso limite
esplicito nel test27. Non chiamare la durata maggiore del probe originale
un certificato completo. Prefisso404 checkpoint0–403 sinoWed15:00,
8011 draw/17166 read,24attori/arena752/bitmap/futuroLOAD. ProssimoA027
al404 versoWed15:10. Cinque finali naturali e cab5D0C ancora aperti.
Atlante324istruzioni/616byte approfonditi, nessun nuovo byte prima grigio:
C388–C3E3,C363–C37C,A360–A418,A7BA–A7C4,D3E8–D447,CE10–CE17,
workspace5D27 e ponti del testo. Riferire le zone e distinguere i raffinamenti.

Verifica conclusiva27:164 test mirati distinti passati, nessun errore residuo.
Probe originale76 input sinoWed18:00, nessuna transizione non classificata;
modello verificato solo sinoWed15:00. Anche28 osservato al tick3373 ma
non introdotto: il prossimo confine del modello èA027, non28.


31 ottobre2026 — leggere CANALE-DEL-TESTO.md e
results/output-channel-verification.json. A027 è il canale superiore0 /
inferiore1, non un valore immutabile del decoder. Payload iniziale esportato
in argumentChecks.initialOutputChannel. Campo corrente npcs.outputChannel:
D8A0 prompt1,D8A8 ritorno0,erroriD6E7/D710,D7C0/D7CA,CB69/CB74 1->0;
A306 sceglie dal modoA00C eA352 resetta0 anche fuori scena,CBAF forza0,
9A90 distingue soggetto0 dagliNPC. Non ripristinare il valore precedente
sui reset0. Prompt iniziale differito finché terminano gli NPC dello stesso
tick; prompt idempotente riscrive comunque1. OldLOAD senza campo rimane
unknown nel lettore dominio E casuale fino al writer; nientefallback0.
Nuova traccia originale3241 checkpoint sinoWed16:10, canale e ogni draw;
ultima scrittura alla lettura giardiniere8 èA352/tick3305/cuoca9.
Protocollo oracolo forza1 riprendendo l’editor: distinto dagli store Z80.
12 storie brevi conformi; 2 esplorative mantengono differenze già su15db455:
PRINT dopo SAY WATSON "WAIT UNTIL 9AM",I:MORE JS0/nativo2;
TAKE TO:failure budget JS3/nativo0. Corpus intatto; test di controesempio
separati, non certificati di parità. Vedere unrelated-boundaries.json.
Prefisso411 checkpoint0–410 sinoWed16:10,8201draw/17558read,24attori,
arena752/bitmap/futuroLOAD. Prossimo5D28 al411 verso16:20; lettura
originale16:12 già osservata. Non introdurreA028 o5D28 per vicinanza.
Cinque finali naturali e cab5D0C restano aperti. Atlante160istruzioni/338byte:
79byte prima grigi9A80–9A98 eCB43–CB78; A027 parziale->documentato.
ApprofonditiA2E4–A35C,A9B7–A9BE,C1E1–C1F3,CBA7–CBBA,D6E5–D713,
D7BA–D7CF,D898–D8AC. Riferire le nuove zone in chat.

Verifica conclusivaA027:47 controlli mirati distinti passati. Il nuovo
confronto continuo ha un confine di stato completo al1671/Tue14:02:
giardiniere8 PC EDE1 savedJS[50,33,1] contro nativo[50,255,1]. Riprodotto
anche su15db455 in minute-boundary.json. Confronto completo0–1670, poi
ambito esplicito canale/draw fino3241; non normalizzare la riga per
certificare lo stato intermedio. I411 checkpoint originali conLOAD
restano integralmente confrontati. PRINT/TAKE TO e questo residuo vanno
ricostruiti separatamente; corpus completo conservato.


31 ottobre2026 — leggere GLIFI-SHIFT-SCANSIONE-5D28.md e
results/glyph-scan-shift-verification.json.5D28 è C della scansione nel
frame5D32 del prefisso proprio destinazioneCE13. Derivare(2+7*colonna)&7;
C39C salva sempre,C3B7 solo conC nonzero. Non2 globale,8-C oB contatore.
Ultimo writerC3B7/tick964/soggetto citato0/t diParliament/colonna24/BC0102;
lettura giardiniere8/tick3373/Wed16:12. La traccia naturale è riutilizzata
con percorso eSHA256 da glyph-last-row, non una nuova esecuzione naturale.
216 nuove ABI frame5D34, più1728 ABI/1152varianti/288 vereCALL archiviate.
Sei ruoli:5D2A F chiamante,5D2C C chiamante,5D2E E descrittore,5D30 Lvideo,
5D32 Cscan,5D34 Fscan. CALL realeC374/frame5D28 lascia77 del returnC377.
OldLOAD senza28 restaunknown anche con27; errori/scene/caller ignoti
revocano. UnknownRoomName revoca26–28.25/29 ancora non posseduti.
Il test27 deve completareWed16:10, quello28 Wed16:30, poi interrompere
WAIT regolarmente prima del SAVE. Prefisso413 checkpoint0–412 sinoWed16:30,
8254draw/17684read,24attori/arena752/bitmap/futuroLOAD. ProssimoA028
al413 versoWed16:40. Non cambiare i test di controesempioA027: PRINT/MORE,
TAKE TO e riga del giardiniere al1671. La prova continuaA027 resta solo
canale/draw dopo tale confine di stato. Cinque finali e cab5D0C aperti.
Atlante324istruzioni/616byte approfonditi: C388–C3E3,C363–C37C,A360–A418,
A7BA–A7C4,D3E8–D447,CE10–CE17,workspace5D28 e ponti del testo.
Nessun nuovo byte prima grigio: comunicarlo, senza aumentare la copertura.

Verifica conclusiva5D28:113 controlli mirati distinti passati. Il prossimo
ingresso osservato èA028, prima del successivo byte dello stack29; non
estendere il certificato sino18:00 per la sola presenza della traccia.


31 ottobre2026 — leggere QUALIFICATORI-DEI-NOMI-A028.md e
results/name-qualifier-mode-verification.json. A028 è il modo dei due
qualificatori nel formatter tupleD405:0 completo,nonzero solo sostantivo
più articolo. Nome entitàD3E8 NON leggeA028: non troncare i nomi ovunque.
Campo npcs.nameQualifierMode; valore iniziale estratto dal payload in
argumentChecks.initialNameQualifierMode. Writer A37E0,A65E0,A7210,
A72E1,A73D1,A7980/1,D1D20,D5360 per ogni oggetto elencato. Input
lessicale o singole parole non resettano automaticamente. Mappa/UI
world.name/roomName restano puri. Il formatter foglia può conservare1/7/128.
Comando testo0(nameMode:full) e4(letterale) non condividono il writer:
A65E0 controA709nessuna scrittura. L’argomento è una tuple nome anche
per entità, non sempre roomID. Token19A7B4 prende l’ID daD, lo conserva
inAF alternativo e scrive1, nonD come modo; nome+copula ora supportato
con argomenti semantici dichiarati. OldLOAD senza campo restaunknown
anche nel lettore casuale fino al writer; non fallback dal payload.
HAIL speciale degliNPC deve fare A37D0 anche se il suo messaggio è
costruito senza Text.compose. D658 nome passaggio conserva il modo.
12 storie naturali/47input/57checkpoint,205draw/410read;16ABI tuple
modi0/1/7/128 e18ABI ingressi token. Traccia continua3281 checkpoint fino
Wed16:50: modo e ogni draw, NON stato completo oltre il controesempio
precedente. Lettura cuoca9:ultimoA37E/tick3399/giardiniere8/callerA34B.
Prefisso completo415 checkpoint0–414 sinoWed16:50,8296draw/17768read,
24attori,arena752,bitmap e futuroLOAD. ProssimoC128 al415 versoWed17:00.
Cinque finali, cab5D0C e i tre controesempi precedenti restano aperti.
Atlante282istruzioni/607byte:89 byte prima grigiA65E–A678,A709–A71F,
A793–A7B9;A028 parziale->documentato. ApprofonditiA37D–A418,A720–A750,
A7BA–A7CF,D1C6–D1DA,D3D5–D447,D526–D559,D60B–D66F. Riferire le zone.

Verifica conclusivaA028:49 controlli mirati distinti passati. La prova
continua include3281 checkpoint/8296draw/17768read, senza allargare la
certificazione di stato completo oltre i415 checkpoint originali.


31 ottobre 2026 — leggere FINESTRA-DEL-TESTO-C128.md e
results/text-window-mode-verification.json. C128 è modo finestra sorgente:
0 largo36, nonzero stretto18. C129/C12E azzeraA019 e scrive1; C142/C143
scrive0 ma conservaA019. Entrambi riposizionano il cursore; non cancellano
la parola pendente. BootC15D e inputD71D chiamanoC142; inputD719 azzera
prima il contatore. MOREC311 chiamaC142 senza azzerareA019: callerC2D4
FF/INC ->0. CR senzaMORE non è writer. world.display.windowMode posseduto
solo da writer compresi; oldLOAD assente restaunknown anche dopo prompt,
eco ed errori lessicali. Preflight controlli speciali non stabilisce un
flag assente: conservare il controesempio PRINT/MORE. C142 funziona anche
con tokens workspace mancante. Profilo casuale historical-text-only largo:
LOAD nonzero rifiutato; controlli ABI stretti verificati, bitmap completi
nativi stretti no. SVG/pixel UI sono presentazione, non writerC128.
12 storie/57checkpoint/205draw/410read,36ABI C129/C142/C306, provenienza
SHA256 delle due letture C128 nel riferimento nativo completo riutilizzato.
Atlante140istruzioni/279byte approfonditi: C128,C129–C15F,A277–A295,
C2CA–C37C,D719–D725. Zero byte prima grigi; copertura invariata.
Tre controesempi precedenti, cinque finali naturali e cab5D0C ancora aperti.

Esito C128:25 test mirati distinti passati. Il lookahead completo riconferma
415checkpoint0–414 sinoWed16:50,8296draw/17768read, stato completo eLOAD,
poi si ferma ancora al415 ma oraCB28, cuoca9/draw19 nel riferimento nativo,
valore204. Non usare il valore catturato come fallback. La letturaC128 è
draw10 del giardiniere8. Il confronto dello stato e di ogni draw NON viene
esteso al checkpoint415 annullato. Prossimo lavoroCB28, non5D29 dedotto.


31 ottobre2026 — leggere RISULTATI-DELLE-REGOLE-CB28.md e
results/rule-registers-verification.json. CB28–CB2B sono risultati IX/IY:
CB2C li ricarica per il corpo; CB34 chiama; CB37/CB3B salvano anche dopo
predicato falso. Preflight fallito prima del ponte e corpo differito non
sono writer. Campo npcs.ruleResultPointers=[word|null,word|null], oldLOAD
assente restaunknown. Mai inferire IY da IX o installare zero/catture.
RuleResults ricostruisce counter.create/decrement/delete, entity.at,
location.save e i preservatori wait.tick/clock.hour/F198. Counter.create
pubblica il nuovo record solo dopo il draw; durante il draw CB28 è precedente.
E573 trova record o0 e conserva IY=intestazione. Rilascio E58C: IY è9FE7
per il primo contatore o il record predecessore; IX è link del precedente
blocco libero se la prima fusione riesce, altrimenti start del blocco
liberato (A1FD/A204), non start+2. Non modificare l’allocatore per “correggerlo”.
Game.executeNode resta il comportamento dell’azione; execute proietta solo
il corpo OPEN/CLOSE ordinario riuscito(DE9D/DEAF): IX=descrittore risolto daA013,
IY entrante se posseduto. Azioni rifiutate non stabiliscono il valore.
Callback ignoti, parser/input e ritorno al prompt revocano la proprietà:
D770 può sovrascrivere l’ultimoNPC. Non rivendicare tutti i rami del ponte.
12 storie native/57checkpoint/205draw/410read con tutti24attori; controllo
di ogni byte dichiarato posseduto, stato originale completo e futuroLOAD.
92ABI contatori/arena e162ABI dei corpi OPEN/CLOSE. Quest’ultime bypassano
maschere: non sono una prova di ammissibilità arbitraria dell’azione.
Lettura naturale CB28 al415/draw19/cuoca9: il modello deriva90CC dalla
plain door50 dopo l’azione del giardiniere; riferimento nativo legge204.
Traccia lunga originale riutilizzata con percorso/SHA256, non una nuova
acquisizione né una traccia dello store originale di quel minuto.
Prefisso completo421 checkpoint0–420 sinoWed17:50,8441draw/18066read,
24attori,arena752,bitmap e futuroLOAD. Prossimo5D29 al421 versoWed18:00,
ora osservato, non dedotto per vicinanza. Cinque finali,cab5D0C e i tre
controesempi precedenti restano aperti. Helper compareNaturalHistory ha
hook solo osservativi opzionali: nessuna asserzione è tolta o normalizzata.
Atlante255istruzioni/573byte:14 byte grigiF19A–F1A7 e31 byte parziali
E58C–E5A7/E5AA–E5AC ora documentati. Approfonditi CB28–CB40,C9BF–CA75,
A1C7–A24C,E52F–E5AC,DE9D–DEC0,D769–D77D,F198–F1A7,F1D6–F1F5.
Copertura38784documentati/433parziali/2383sconosciuti su41600.

Verifica conclusiva CB28:42 test mirati distinti passati, inclusi i due
controesempi conservati. Certificato positivo tools/verify-witness-prefix.mjs
completato e scritto. Il log di scoperta aveva trovato5D29 ma fallito solo
lo store del rapporto EPERM; lookahead.json lo distingue dal certificato
positivo, senza inventare un numero di draw parziali al421. Traccia cache
JS in /private/tmp usata solo per diagnosi rapida, non come prova nativa
o fixture giocabile; la prova completa riparte dall’avvio naturale.

31ottobre2026 — leggere PAY-SENZA-TO.md e results/pay-omitted-to-verification.json.
PAY senza TO seleziona modello37 anche con0/1 nominali, non solo2. Ruoli
sempre destinatario/importo: B421/B445 usa il modo dativo, non la presenza
del denaro nel secondo gruppo. Preservare sourceNode/sourceGroupOrder e
slot fisici. PAY10D, PAY10DWATSON, PAY e PAYWATSON dannoDON’T BE SILLY.,
nessun pagamento/tempo/continuation. PAYWATSON10D e PAY10DTO WATSON
restano validi. In resolve, PAY ambiguo viene rifiutato prima del nominale
vuoto che attiverebbe una falsa domanda non allocata.11 storie native/24input,
74draw/148read,24attori,stato completo/bitmap/futuroLOAD,78 test mirati.
Atlante141istruzioni/312byte:8379–8380,B39D–B482,E345–E38E con header
E370–E373 dati. Certificato lungo non ampliato:421 checkpoint0–420 fino
Wed17:50, prossimo5D29. Restano tutti i limiti precedenti.


31ottobre2026 — leggere GLIFI-CONTATORE-SCANSIONE-5D29.md e
results/glyph-scan-count-verification.json.5D29 è il byte alto diBC delle
scansioni per frameC388=5D32. C399 inizializzaB8,C39C/C3B7 salva prima
diDJNZ; ultimoB1,non0 néFF dei temporanei. Sei ruoli: frame5D2A A caller,
5D2C B caller,5D2E D descrittore,5D30 H video,5D32 B scansione,5D34 A font.
VeraCALL C374/frame5D28 scriveC3 a29 del returnC377. UnknownB nel frame2C
revoca29; no1di fallback. La proiezione estende il put/invalidation a29,
non25. OldLOAD senza29 restaunknown anche con28 noto. UnknownRoomName
revoca26–29. Scene/errori/caller ignoti revocano; nuovi writer ristabiliscono.
Le ABI archiviate sono riutilizzate conSHA256, così il record originale
C3B7/SP5D2A/BC0102/tick964 del medesimo store16bit già osservato a28.
Derivare29 dal bytealto diBC, non dal valore di28. Nessuna nuova acquisizione
naturale completa degli store29 è dichiarata. Il riferimento lungo legge29=1
al421/draw8/cuoca9; la lettura al503 resta fuori dal certificato.
423 checkpoint completi0–422 sinoWed18:10,8493draw/18188read,24attori,
arena752,bitmap e futuroLOAD. ProssimoA029 al423 versoWed18:20,22draw
parziali confrontati senza certificare lo stato del checkpoint annullato.
Non inferire A029 da A028. Cinque finali,cab5D0C e i tre controesempi
precedenti restano aperti. I test28 aggiornano soltanto la precedente
aspettativa29unknown al nuovo risultato del writer verificato; nessun
campo del confronto viene normalizzato o rimosso.
Atlante324istruzioni/615byte: C388–C3E3,C363–C37C,A360–A418,A59F–A5CC,
A720–A770,A7BA–A7CF,D3E8–D447,A95B–A98F,CE10–CE17,682A–682F eworkspace29.
Zero nuovi byte grigi;38844documentati/433parziali/2323sconosciuti su41600.

Verifica conclusiva5D29:155 test mirati distinti passati (40 nuovo dossier,
53 shift28,52 font27,8 mappa/hosting,2 controesempi conservati). Il confronto
positivo delimitato423 checkpoint è completato e scritto; non soltanto
ricavato dalla presenza della traccia lunga. A029 è letto dal giardiniere8
al draw22 del423 nel riferimento nativo; non installare il valore138 come
fallback. Seconda lettura29 al503 non certificata.

Mappa delle locazioni: src/location-graph.mjs riduce solo la presentazione.
Coppie reciproche con entrambi i versi coerenti coi lati/spigoli diventano
una linea senza frecce; senso unico resta frecciato; direzioni non ovvie e
UP/DOWN restano esplicite con etichette. Non modificare le uscite dirette
del mondo. Accoppiare ogni arco una sola volta, conservando paralleli e
metadati porte. Linea unificata evidenziata da entrambi gli estremi.
7 controlli unitari/hosting passati e DOM browser verificato:199 uscite
visibili rappresentate da130tracciati,69 coppie unificate e61archi espliciti.
Nessuna nuova scoperta di memoria: prossimo lavoro resta A029.

Aggiornamento mappa: la richiesta successiva estende la riduzione alle
coppie reciproche UP/DOWN anche quando non sono direzioni geometriche
ovvie. Una linea senza frecce, etichetta unica DOWN/UP al centro; tratteggio
se almeno un verso ha gate, linea continua altrimenti. Non accoppiare UP
con N/S né togliere la freccia a un UP/DOWN senza inverso. Sostituisce la
precedente nota che lasciava separate queste coppie.9 controlli passati e
DOM verificato:4 coppie verticali ridotte,126 collegamenti visivi totali.
Il prossimo confine di reverse engineering resta A029.

Mappa geografica: graphZones calcola le componenti debolmente connesse
sulle sole uscite statiche, escludendo room0; Leatherhead è divisa in
stazione53–55, Basil56–61, Brown64–75, Jones94–101 ed esterni rimanenti.
Cancelli e porte esterne62/63/92/93 restano negli esterni.21 zone per105
locazioni; colori pastello chiari e variante più scura per visitate/corrente.
La corrente conserva il colore della zona con contorno/alone verde; il
bordo rosso scuro spesso delle fermate cab ha precedenza anche lì.
Fermate da publicData.cab_stops, estratte da data.cab.streets, non dedotte
dalle coordinate. Legenda espandibile e tooltip nominano le zone.
9 controlli grafo/hosting passati, verifica dataset completa e browser:
105 nodi,21 zone,10 fermate, colori visitato/non visitato distinti.
Nessun nuovo byte analizzato: atlante memoria invariato; prossimo A029.

Raccordi diagonali della mappa: coppie reciproche NE/SW o NW/SE nello
stesso quadrante dei centri usano cornerDirection e cornerPoint per
raccordare gli angoli, indipendentemente dalla pendenza della linea tra
centri. Una linea senza frecce/etichette; porte preservano il tratteggio.
Quadrante contrario, inverso discordante o mancante restano espliciti.
11 controlli grafo/hosting passati; browser Aldergate14–17:tre linee
singole senza marker,112 collegamenti visivi complessivi. Gameplay e
atlante memoria invariati; prossimo confine resta A029.

Correzione layout diagonale: non basta agganciare gli angoli quando i
rettangoli si sovrappongono nella proiezione orizzontale/verticale.
arrangeGraph ricostruisce le componenti a catena interamente diagonali
secondo le direzioni reali, anche se le coordinate originali sono sfalsate
(es.King'sCross20/21). Conserva il baricentro iniziale; poi proietta insieme
vincoli di distanza diagonale e collisioni dei riquadri nell'intera mappa.
Minimo40unità libere su entrambi gli assi dei raccordi diagonali; cornerPoint
usa NODE_W/2,NODE_H/2 senza il vecchio margine3. Le altre direzioni restano
esplicite.12 test passati; dataset completo:105rettangoli senza sovrapposizioni,
32coppie diagonali con distanza libera>=39.9 per asse e111linee visive.
Browser King'sCross18–23 verificato con tutti5segmenti agli angoli e senza
frecce/sigle. Sostituisce il layout precedente che produceva zigzag.
Nessuna modifica gameplay o atlante memoria; prossimo A029 invariato.

Scala64/69: conservare la linea S/N reciproca senza frecce E la freccia
aggiuntiva69→64DOWN. La proposta di accorpare l'alias è stata annullata
dall'utente prima del commit. graphGeometry aggancia le coppie cardinali
ovvie al centro delle facce; la direzione verticale alternativa sullo stesso
passaggio ha ancoraggi laterali e curva separata, etichetta nello spazio
tra le linee. graphHasObstacle esclude stairway/wide stairway dal tratteggio:
la presenza di un gate non implica una porta/ostacolo. Nessuna modifica
alle uscite originali.13 test passati e browser verificato:2tracciati64/69,
nessun tratteggio,1freccia soltanto sulDOWN, lineaS/N centrale.111link.
Atlante memoria e confineA029 invariati.

Icone treni nella mappa: Game.state().trains è proiezione sola lettura
delle entità originariamente steam train36–43. Segnala soltanto le rooms
platform con attributo128(visibile/in stazione); veicoli in viaggio nelle
rooms2/3/4 o nascosti non hanno binari marcati. updateTrains ridisegna i
segnaposti SVG a ogni update, separati dai personaggi, in alto a destra;
raggruppa più treni sullo stesso binario e indica il numero. Nessuna nuova
simulazione di orari.15 controlli passati: grafo/hosting e arrivo, partenza,
caricamento, più primoWAIT world-v5 naturale(seed1):08:05 binari20/27/31.
Browser avvio:treno36 albinario16, icona SVG verificata adAldergate.
Atlante memoria e confineA029 invariati: cambiamento di presentazione.

31 ottobre 2026 — leggere PUNTATORE-INIZIO-TOKEN-A029.md e
results/parser-token-start-verification.json. A029/A02A è l'inizio
little-endian dell'ultima lettura: D9CD per i caratteri nel buffer5B00,
AE82 per i token5B81. A02B è distinto e avanza dopo tipo/payload. Classi
<80 e90/E0/F0 occupano3byte, altre1. Il parser pubblica il cursore delle
consultazioni, incluse speculazioni/riletture e citazioni con base originale.
Non dedurre il puntatore dalla lunghezza dell'intera riga o daA028.
Boot0 dal payload verificato con seed1/2/77/255; vecchi LOAD senza campo
restanounknown fino a un writer, invalidazione parser revoca la proprietà.
9 storie brevi complete,31input/41checkpoint/151draw/302read/410store,
tutti24attori,stato/bitmap e roundtripLOAD;48ABI controllate del lettore.
Due tentativi di ricerca restano esplicitamente esclusi: il bridge originale
rifiuta PRINT/NOPRINT/SAVE e annullaTAKE TO. Le transizioniA536 dopo questi
rollback non sono nuovi writer originali e non vanno certificate come tali.
Nuova acquisizione continua sinoWed18:20:3371checkpoint,8526draw/18256read,
confronta SOLO puntatore ed estrazioni, non rimuove il controesempio della
riga transitoria del giardiniere. Ultimo storeAE82/tick2341/Holmes0/callerAC33,
puntoB0 a5B8A; letto dal giardiniere8 conA023=58. Nessun8A di fallback.
Certificato positivo completo separato:430checkpoint0–429 sinoWed19:20,
8685draw/18604read,24postiattore,arena752,bitmap e futuroLOAD. Due draw del
boot sono fuori dal conteggio dei comandi. Prossimo5D2A al430 versoWed19:30,
cuoca9/drawindice4: non dedurre da5D29 né installare il53 del riferimento.
Atlante263istruzioni/564byte: A029–A02A da parziale a documentato, zero
nuovi bytegrigi;38846documentati/431parziali/2323sconosciuti su41600.
ApprofonditiAE7F–AEA8,D9C5–DA31,D6CE–D713,D719–D768,D780–D7B1,
AAD1–AB10,AB4C–AB8D,B049–B099. Cinque finali,cab5D0C,PRINT/MORE,
TAKE TO e la riga continua del giardiniere restano aperti.

Verifica conclusiva A029: suite completa di 1.575 test passata, zero errori.
107 controlli mirati parser/lexer e 8 controlli atlante/hosting passati.
Il certificato positivo di 430 checkpoint è completato e salvato.

31 ottobre2026 — leggere GLIFI-E-BYTE-VIDEO-5D2A.md e
results/glyph-video-low-2a-verification.json.5D2A è L del video soltanto
nel frameC388=5D32: C38B/C398 salva5020+floor((2+7*colonna)/8).
Non derivare53 da5D29 o da una traccia. Sei ruoli: frame2C F chiamante,
2E C chiamante(solo BC posseduto),30 E descrittore,32 L video,34 C shift,
36 F scansione. CALL veraC374 con frame2A lascia77 del returnC377;
return0008 controllato non prova questo link. Nuove216ABI frame36;
altri frame,descrittori,font e vereCALL riutilizzano riferimenti conSHA256.
Proprietà put e revoca estese a2A, non2B; unknownRoomName revoca26–2A.
VecchiLOAD senza2A restanounknown anche con29 noto;25 e2B non introdotti.
Nuova traccia originale sino3571 osserva2A/2B con store invariati e senza
transizioni non classificate. UltimoC398/tick964/Holmes0/SP5D2C/HL5035,
t diParliament alla colonna24; cuoca9 legge53 altick3562/Wed19:21.
Prova naturale:76checkpoint comando,3 posseduti confrontati e73unknown;
una lettura esatta, piùSAVE/LOAD dopo interruzione. Non chiamarla RAM completa.
Certificato positivo completo separato:432checkpoint0–431 sinoWed19:40,
8738draw/18710read,24postiattore,arena752,bitmap e futuroLOAD. Le8740
estrazioni runtime comprendono2 delboot. ProssimoA024 al432 versoWed19:50,
Watson3/drawindice17: ricostruire modalitàparser; non installare1 di fallback.
Atlante324istruzioni/615byte approfonditi: C388–C3E3,C363–C37C,A360–A418,
A59F–A5CC,A720–A770,A7BA–A7CF,D3E8–D447,A95B–A98F,CE10–CE17,
testo682A–682F eworkspace5D2A. Zero nuovi bytegrigi;38846/431/2323 su41600.
Cinque finali,cab5D0C,PRINT/MORE,TAKE TO e la riga continua del giardiniere
restano aperti.193 controlli mirati distinti passati; certificato432 salvato.

Verifica conclusiva 5D2A: suite completa1.613test passati, zero errori.
193 controlli mirati distinti passati. La nuova prova naturale del writer
e della lettura e il certificato completo432checkpoint sono conclusi e salvati.

31 ottobre 2026 — leggere MODALITA-SINTATTICHE-A024.md e
results/parser-mode-verification.json. A024 è modo sintattico persistente:
0 autodetect,1 comando,2 affermazione. Sette writer: D7851 a ogni ingresso
ordinario, B8B1 0 una sola volta nella citazione, AACC1 per chiarimento,
AAEC2/AB0A1 dopo la scansione speculativa, B13A/B1562 dopo AFE1 per pronomi.
THAT eredita2 ma non è writer. Il ciclo B8BE non resetta il modo fra unità;
il parser ordinario D780 sì. Il lexer non scrive A024 e un errore lessicale
non stabilisce un campo assente. Campo npcs.parserMode, boot estratto dal
payload e verificato con seed1/2/77/255; vecchiLOAD senza campo restanounknown
fino al writer. Invalidazione parser revoca. SAVE/LOAD conserva il futuro.
14 storie brevi/41 input/51 checkpoint/195 draw/390 read/62 store, tutti24
posti attore, arena752, stato e bitmap; sequenze esatte dei writer invariati
comprese. Caso SAY WATSON "WATSON KILLED YOU": modo e writer uguali, ma7drawJS
contro10 nativo, già sul commit89d8dd3. Controesempio conservato, non risolto
normalizzando o escludendo campi. PRINT/NOPRINT/SAVE e TAKE TO rifiutati dal
bridge restano fuori dal certificato; i rollbackA536 non sono writer originali.
Nuova acquisizione originale continua3461checkpoint sinoWed19:50, nessuna
transizione modo non classificata. Watson3 legge1 altick3589/Wed19:48;
ultimoD785/tick2341/Holmes0. Mai installare1 dal riferimento registrato.
Certificato positivo completo separato438checkpoint0–437 sinoWed20:40,
8893draw/19026read,24postiattore,arena752,bitmap e futuroLOAD. Prossimo al438
versoWed20:50: giardiniere8/PC EDE1/saved[50,33,1]JS contro[50,255,1]nativo.
Ricostruire la durata degli argomenti, non normalizzare33. Checkpoint438 escluso.
Atlante134istruzioni/302byte approfonditi: A024,AAB2–AB10,B135–B16C,
B8AA–B90D,D780–D7B1. A024 parziale→documentato, nessun byte prima grigio:
38847documentati/430parziali/2323sconosciuti su41600. Riferire le zone.
Cinque finali naturali,cab5D0C,PRINT/MORE,TAKE TO,controesempio del giardiniere
continuo e nuova conversazione restano aperti; nessuna equivalenza globale.

Verifica conclusiva A024:1.645 test passati, zero errori;158 controlli mirati.
Prova continua di solo modo e ogni draw/read conclusa:3461checkpoint,
8763draw/18762read finoWed19:50. Il certificato completo resta quello separato
di438checkpoint. Dossier,atlante,provenienza e limiti sono salvati.

31 ottobre2026 — leggere ARGOMENTI-TEMPORANEI-DEL-GIARDINIERE.md e
results/gardener-argument-lifetime-verification.json. Il difetto al438
non era RNG: la radice NPC usava direttamente s.saved come zona di lavoro.
CC78/D008 carica9FD6–9FD8; CA48–CA5D riempie slotFF PRIMA del body.
Un body fallito può lasciare33 nel lavoro senza D026. CEDB prosegueCC82
senza ricaricare né salvare. SuccessoCE8F→CD91 salva anche a costo0;
autoloop fallito e budget10 passanoCD8B con costo1 e commit. CF80 salva
un nuovo contesto dai parametri correnti senza committare la radice.
NpcProgram.visit crea ora s.working come copia della radice, solo se non
c’è contesto né working precedente; conservare gli altri contratti di
return.failure e i punti di commit esistenti. Nessuna regola33→FF o casoactor8.
Nuova acquisizione originale naturale fino3651:330eventi/8cambiamenti riga.
Al3650 D03E scriveFF; ED6A eED71 falliscono lasciando[50,33,1]solo nel lavoro;
CF80/ED78 conserva la radice[50,FF,1] e sospende[50,2,20]. Baselineb8b00c3
conservata separatamente dalla traccia JS corretta; verificatore dei writer.
Il vecchio controesempio continuo1671/Tue14:02 è risolto: prova positiva
separata completa0–1671,1672checkpoint/4573draw/9796read/24attori/arena752,
bitmap e stato. Non estenderla automaticamente all’intera traccia3461.
Nuovo certificato positivo principale439checkpoint0–438 sinoWed20:50,
8919draw/19078read,24postiattore,arena752,bitmap e futuroLOAD. Le8921
drawruntime comprendono2boot. Prossimo5D25 al439 versoWed21:00,
Watson3/draw13; correzione successiva:5D25=92, mentre lo0 era letto a5C25
nel tentativo precedente della stessa draw. Non installare valori catturati.
Atlante137istruzioni/362byte approfonditi: CC78–CC93,CA48–CA75,CE8F–CEDD,
CD82–CD94,CF80–CFB5,CFCF–D044,ED6A–ED7B. Zero byte prima grigi,
copertura38847/430/2323 su41600 invariata. Riferire le zone e l’orologio.
Cinque finali,cab5D0C,PRINT/MORE,TAKE TO e dialogoWatsonKilledYou restanoaperti.

Verifica finale argomenti:65 test mirati passati. Suite completa1650:
1649pass,1fallimento della vecchia asserzione che pretendeva il difetto1671.
Test output-channel-witness aggiornato a uguaglianza completa0–1671 e
rieseguitoPASS; confronti canale/draw a3241 preservati.1650 test distinti
verificati senza errori residui; log integrale iniziale e rerun separati,
non dichiarare una seconda esecuzione completa1650/0.


31 ottobre2026 — leggere GLIFI-E-REGISTRI-ALTI-5D25.md e
results/glyph-high-role-25-verification.json. Ricostruito5D25, non5D2B.
C388 frame26→callerA,28→callerB se noto,2A→descriptorD,2C→videoH,
2E→scanB finale1,30→rawfontA. Applicare upperGlyphKnown; BC ignoto
revoca il byte anziché preservarlo. C374 reale lasciaC377: frame24→C3.
Ritorno non proiettato revoca25. Il frame stanza32 scrive da26 in avanti:
non cancellare25 valido lasciato dal prefisso attore2A.
Correzione dello storico: la draw13 al439 legge5C25=0,F912=0,5D25=92,
FA12=145. Lo0 era stato attribuito erroneamente a5D25. Nuova traccia
originale invariata: Watson3 legge92 al3656/Wed20:55; ultimoC38A al964,
Lestrade2,frame2A,char114 finale diInspector,DE5C0B.76checkpoint writer,
3owned/73unknown,zero transizioni non classificate; store invariati inclusi.
Riferimenti ABI riutilizzati dichiarati e hashati; nessun valore importato
nel runtime. SAVE/LOAD conserva proprietà, vecchioSAVE assente resta ignoto.
Certificato positivo separato completo443checkpoint0–442 sinoWed21:30,
8987draw/19234read,24attori,arena752,bitmap e futuroLOAD;8989runtime con2boot.
ProssimoA025 al443 versoWed21:40,Watson3/draw12; non installare0 osservato
né inferire daA024. Fallito443 escluso, non avviare altre correzioni in questo giro.
Atlante324istruzioni/615byte riassemblati: C388–C3E3,C363–C37C,A360–A418,
A59F–A5CC,A720–A770,A7BA–A7CF,D3E8–D447,A95B–A98F,CE10–CE17,682A–682F;
workspace25 approfondito. Nessun nuovo byte grigio,38847/430/2323 invariati.
Test mirati117pass. Suite completa1689:1687pass,2 vecchie asserzioni
room-name pretendevano25unknown. Aggiornate a D=5C e rieseguite2/2PASS.
1689test distinti verificati senza errori residui; log iniziale e rerun
separati. Non dichiarare una seconda esecuzione completa1689/0.
Cinque finali,cab5D0C,PRINT/MORE,TAKE TO,dialogoWatsonKilledYou restanoaperti.

31 ottobre2026 — leggere SPAZI-E-FORMATTER-A025.md e
results/output-spacing-verification.json. A025 è il flag del normalizzatore,
non il parser o un alias di started/cursor. Campo display.spacingFlag, dato
iniziale estratto daA025. AA2C=1 sui caratteri non soppressi; AA36=0 perCR;
AA08=0 soltanto con uguaglianza lunghezza/colonne PRIMA del possibile wrap.
CP salvato prima del CR: parola36 con iniziale1colonna non esegueAA08.
C142 e wrap grezzo conservano il flag. Buffer non scaricato/backspace non
scrivono; canale inferiore saltaAA14. OldSAVE assente restaunknown fino a
writer; non inferire daA024, started, pending o bitmap. SAVE/LOAD conserva.
5C3C=0 sopprime dizionario/nomi inA887, MA i letterali passano ancora da
A9B7/AA14 prima che C1E1 scarti pixel senza muovere il cursore. Conservare
questo percorso in npcTextContext/print/demand/sayPayment, compresi suffissi
numerici e chiusura della frase. Non sostituirlo con reset per turno.
480ABI originali controllati, visibili/invisibili, flag0/1/255, colonne1/2/4/36,
parole36/37, quote/CR/spazi/backspace:2616caratteri/2688store, confrontoA025,
non certificato di bitmap per ogni setup.9storie naturali,34input/64checkpoint,
199draw/398read/2796store, stato completo e futuroLOAD;48test mirati passati.
Nuova traccia originale continua3571checkpoint sinoWed21:40:9000draw/19260read,
flag a ogni minuto/draw e nessuna transizione non classificata. Watson3 legge0
al3700/Wed21:39; ultimoAA36 al3698/steam train36. Il dato stack_top dei probe
è la word corrente aSP (inAA14 spessoAF salvato), NON un indirizzo di ritorno.
Nessun valore registrato viene importato nel runtime. Il CR pubblica il risultato
finale0; la scrittura intermedia1 non ha chiamate casuali interposte.
Certificato positivo completo separato463checkpoint0–462 sinoThu00:30,
9237draw/19736read,24attori,arena752,bitmap e futuroLOAD;9239runtime con2boot.
ProssimoA026 al463 versoThu00:40,Watson3/draw17; osservato1, non installarlo
né dedurlo daA025 o dalle maiuscole del testo normalizzato. Checkpoint463escluso.
Atlante150istruzioni/276byte: A025,A9B7–AA70,A887–A8AB,C1E1–C1F3,C129–C149.
A025 parziale→documentato, nessun nuovo byte grigio:38848/429/2323 su41600.
Riferire le zone e l’orologio.5D2B non introdotto. Cinque finali naturali,cab5D0C,
PRINT/MORE,TAKE TO e dialogoWatsonKilledYou restanoaperti.

Verifica finaleA025:48test mirati passati; suite completa1737/1737PASS,
zero errori/skipped/cancelled. Certificato completo e lookahead rieseguiti sul
runtime definitivo dopo i suffissi monetari invisibili, nessun campo escluso.
Dossier, atlante, screenshot e provenienza salvati; pubblicare suorigin/main.

31 ottobre2026 — leggere MAIUSCOLE-E-FORMATTER-A026.md e
results/output-capitalization-verification.json. A026 proiettato in
world.display.capitalizationFlag, iniziale1 estratto dal payload; boot1 con
seed1/2/77/255. Non inferire dalla grafia finale, daA025 o da started/cursor.
Cinque writer: AA4C=1 per punto/quote normalizzati; AA66=0 perlettera;
A8A9=1 dopo il separatore di contesto70 visibile e offset nonzero;
A82C |= A7EA dopo ogni parola del nome nonnulla, anche se invisibile;
A464=0 solo nei rami monetariD-punto o scellini esatti/trattino.
CR non scriveA026. La parola ancora nel buffer non normalizza. A851
forza la grafia ma A026 dopolettera è0 in entrambi i rami, quindi non
introdurre una proprietà fittizia diA851 come ingresso casuale.
A7D0 inizializza il latch0, eccezioneYOU/09EE, altri propri1; D3F9
azzera per entità senza attributo persona. OR1 conserva255 e non rende
noto un vecchioSAVE senza campo. D405 delle locazioni non ha quel filtro.
Classi dei caratteri del buffer preservanolettera/punto-quote/altro anche
quando il byte fisico restaunknown. Backspace mantiene solo i superstiti;
lexicalWorkspace aggiorna le classi dei byte sovrascritti. OldSAVE assente
restaunknown fino a writer. SAVE/LOAD preserva flag/classi e futuro.
A419 riceve valuta CODIFICATA, non pence grezzo. PAY/COUNT/demand/sayPayment
collegano moneyCapital dopo i caratteri dell’importo e prima del resto.
Nessun reset generico a fine comando. Nuovo modulo output-capitalization.mjs
è logica funzionale di caratteri/dati, nessun interpreteCPU o replay.
ABI984formatter+32nomeOR+144valuta+32dizionario; confrontoA026 non tutte
le bitmap dei setup controllati.9storie naturali/34input/64checkpoint,
ogni draw e futuroLOAD;98test mirati comprendono50nuovi+48regressioneA025.
Nuova traccia continua originale3752checkpoint sinoThu00:40,9255draw/
19772read; flag a ogni minuto/draw,0transizioni non classificate, tutti5writer.
Watson3 legge1 al3880/Thu00:39, ultimoAA4C al3878/steam train36.
Counts originali: A82C8672,AA66596,AA4C6925,A46415,A8A962.
Certificato positivo completo separato498checkpoint0–497 sinoThu06:20,
9785draw/20878read,24attori,arena752,bitmap e futuroLOAD;9787runtime con2boot.
ProssimoCB28 al498 versoThu06:30,cuoca9/draw1,originale131. Non installare83
catturato né inferire dal vicino; ricostruire proprietà e writer del risultato.
Checkpoint498 escluso.5D2B non introdotto. A851 non pubblicato come ingresso.
Atlante249istruzioni/477byte: A026,A7D0–A7E9,A7EA,A815–A82E,A887–A8AB,
A9B7–AA70,A419–A475,D3E8–D447,A851–A85B. A026 parziale→documentato,
A7EA è1byte dati prima grigio. Copertura38850/428/2322 su41600. Riferirezone.
Questa è la proiezioneA026, non nuova equivalenza globale di tutti i percorsi
dell’impaginazione/casing. Bitmap certificate soltanto nei profili dichiarati.
Cinque finali naturali,cab5D0C,PRINT/MORE,TAKE TO,dialogoWatsonKilledYou restanoaperti.

Verifica finaleA026:98test mirati(50nuovi+48regressioneA025)passati;
verificati1787test distinti senza errori applicativi residui. Suite iniziale:
1093pass,40worker non avviati perlibsimdjson.34dylib mancante nel vecchioNode_1.
I40file rieseguiti conNode_2 aggiornato:694/694PASS. Non dichiarare una
seconda esecuzione intera1787/0; log iniziale e rerun separati. Prefisso completo
e lookahead sul codice definitivo dopo il collegamento dei rami monetari.
Dossier,atlante,provenienza,screenshot e rapporti salvati; pubblicare suorigin/main.


31 ottobre2026 — leggere DURATA-DEI-RISULTATI-CB28.md e
results/rule-result-lifetime-verification.json. DD6E/D471 pubblica inIX il
PRIMO record uscita coltarget richiesto o il terminatoreFF se assente.
Non filtrare prima per direzione:>=11 fallisce sulprimo,0..10accetta.
D471 conservaIY dell’intestazioneDD61; DD65 conserva entrambi i risultati.
CB37/CB3B scrivono anche dopo predicato falso. Preflight rifiutato prima del
ponte non scrive; non invalidare genericamente all’ingresso diNpcRuntime.action.
Conservare solo rifiuti dimostrati globali senza override locale; altri callback
restanounknown. FOLLOW/TAKE differiti hanno predicati: non conservare il risultato
precedente ignorandoE44C. Parser/prompt restano esplicitamenteunowned; oldSAVE
assente non ottiene valori dal payload. Nessun interpreteCPU o replay nelruntime.
516ABI controllate11stanze/3coppie e varianti esplicite di duplicati/direzioni.
Nuova traccia originale continua4102checkpoint sinoThu06:30,150897store perword,
0transizioni nonclassificate. Associare bridge annidati perSP, non ultimo target.
Al4221 Watson3 cerca12 daSlaterStreet12:8583 è il TERMINATORE, non un opcode né
un’uscita valida. Daphne5 fallisce senza store, WAIT6/104 risalvano8583/DD61;
cuoca9 leggeCB28=131,CB2E=40,result59,nextseed158/cursorCB28. Mai installare131.
Confronto continuo POSITIVO separato4100checkpoint sino4229/Thu06:28,
14619word note/13195ignote conteggiate,9807draw/20922read. Questo non certifica
word ignote né da solo lo stato completo. Certificato completo499checkpoint
0–498: ultimi8minuti dal nuovo snapshot originale4229,24attori,arena752,
bitmap,stato,ogni draw/read,futuroLOAD.9809drawruntime includono2boot.
ProssimoE22E nella visita4229/giardiniere8 verso minuto4230: leggeE228175,
E22E17. Non dedurre17 dal payload. Tentativo successivo escluso dalpositivo.
Atlante208istruzioni/456byte:CB28–CB40,C9BF–CA75,C4E8–C570,D206–D21B,
D33C–D348,D46C–D494,DD61–DD83,intestazione4byte separata. Zero nuovi grigi,
38850/428/2322su41600 invariati. Riferirezone/orologio. Restano cinque finali
naturali,cab5D0C,PRINT/MORE,TAKE TO e dialogoWatsonKilledYou aperti.

Verifica finale durataCB28: suite definitiva1795/1795PASS, zero errori/skipped/
cancelled;30test miratiPASS. Confronto continuo definitivo14619word note/
13195ignote dopo la restrizione ai preflight globali senza override locale.
Non usare i conteggi intermedi14671/13143. I log delle due suite sono distinti.


31 ottobre2026 — leggere RISPOSTE-TELL-E22A.md e
results/conversation-topic-table-verification.json. E22A–E28C è tabella TELL
IMMUTABILE,99 byte,10 sezioni/26 triple;E28C èFF globale,E28D confine esclusivo.
Ogni sezione:byte parlante,[byte argomento+word testo]*,FF. FE sceglie il
parlante senza sezione propria;un argomento assente nella sezione scelta usa
761D, NON la risposta FE. E207 usaA036,E201/D34E usaA035;A034 èdestinatario.
E22E è17,your alibi del giardiniere8,seguito dalla word7846. Non èopcode.
Conservare ordine8,9,10,6,5,4,7,13,95,254. Il builder tipizzato genera mappe
logiche e serializzazione perWorldSource dallo stesso contenuto; roundtrip99byte.
Non serializzare l’oggettoJSON riordinato numericamente. Nessun17 catturato
installato e nessun nuovo campo mutabile neiSAVE. Vecchio pacchetto dati senza
asset restaunknown; vecchioSAVE con gli asset aggiornati ha questi dati immutabili.
3072 nuoveABI originali E207/E201,tutti256byte attore ×12argomenti; confronto
sezione,record/terminatore,testo scelto.Tabella identica dopo ogni coppia.
ÈABI,non ammissibilità di attori arbitrari né certificato di ogni stampa.
Nessuno store diretto catalogato interseca99byte; i lettori non scrivono la tabella.
Oracolo naturale lungo RIUTILIZZATO con percorso/SHA,non nuova acquisizione:
E22E al498/draw24/giardiniere8,lettureE228175/E22E17 ora risolte come dati.
Certificato positivo completo512checkpoint0–511 sinoThu08:40,tutti24attori,
arena752,stato,bitmap,ogni draw/read e futuroLOAD.10144draw/21630read,
10146runtime con2boot. Prossimo5D30 al512 versoThu08:50,cuoca9/draw15,
originale26. Non installare26 né dedurlo dal vicino;512 escluso dal positivo.
Atlante60istruzioni/214byte:nuovi99bytegrigiE22A–E28C→documentati,
approfonditiE1D8–E229,D349–D369.38949/428/2223 su41600. Riferirelezone.
21test mirati e suite completa1801/1801PASS,zeroerrori/skipped/cancelled.
Cinque finali naturali,cab5D0C,PRINT/MORE,TAKE TO,WatsonKilledYou restanoaperti.

1 novembre2026 — leggere FLAG-DEL-CHIAMANTE-5D30.md e
results/glyph-caller-flags-30-verification.json.5D30 è byte basso dello stack,
con ruoli dipendenti dall’ingressoC388:frame32/F chiamante,34/C chiamante,
36/E descrittore,38/L video,3A/C scansione,3C/F scansione. C2BA–C305 prova
CP0D prima dellaCALLC2EE; flagX/Y dall’operando, q26/n10. ClearC374 dopoAND0
haF54; veraCALL lasciaC377,frame30→77. Return0008 ABI non provaunreturnreale.
Non installare26 del draw della cuoca né inferire30 dai vicini. ContatoreBC
non posseduto e chiamanti non proiettati revocano il campo; roomName unknown
revoca fino30. OldSAVE assente restaunknown finoawriter;2B–2F/31 non introdotti.
Nuove4284ABI originaliC388/C374,7profondità/36colonne,descrittori5C0B/5123,
2contatori,4caratteri. Inoltre tutte256A sulla veraCP0D aC2C6:flag indipendenti
rispettoallaformulaJS. ParametriABI non certificano raggiungibilitànaturale.
Certificato completo521checkpoint0–520 finoThu10:00,finale6A33,10345draw/
22058read,10347runtime incluse2boot. Tutti24attori,arena752,bitmap,stato,
futuroLOAD aogni minuto,pausa terminale e congelamento dopoack. Oracolo lungo
RIUTILIZZATO conSHA,non nuova acquisizione del finale. Profiloseed1/all24/
LOOK iniziale gratuito/grafica nativa off dopoboot/uppercaseiniettato/MOREimmediato.
Nessun altro limite inQUESTAstoria,non certificareequivalenzaglobale.
Quattro finali naturali restanoaperti6ABD/6AF3/6B79/75D2;6A33 oraèpositivo.
Atlante362istruzioni/691byte:C2BA–C305,C363–C37C,C388–C3E3,A360–A418,
A59F–A5CC,A720–A770,A7BA–A7CF,D3E8–D447,A95B–A98F,CE10–CE17,682A–682F.
Workspace5D30 ha campo separato. Zero nuovi byte grigi delpayload;
38949documentati/428parziali/2223ignoti su41600 invariati. Riferirelezone.
Restano cab5D0C,PRINT/MORE,TAKE TO,WatsonKilledYou7JS/10nativo ealtri limiti
nelbacklog;non trasferire ilcertificato521 a questi percorsi.
Verifica finale5D30:86test miratiPASS; suite1810/1809PASS/1errorestrumentale:
worker aveva già caricatoABI precedente senza cp_flags durante l’aggiunta
delnuovo controllo. Assetdefinitivo e14test caller+atlantePASS,nessunerrore
residuo su1810testdistinti;NON una seconda suite1810/0. Logseparati.
Nuova traccia originale77checkpoint,4owned/73unknown;osservatoreistruzioni
soltanto4351–4371/Thu08:30–08:50. Zero store30 nella finestra e0cambiamenti
nonclassificati30/31;cuoca9 legge26 al4365/Thu08:44. Laststore precedente
NON osservato daquesta finestra. Prova2A RIUTILIZZATA mostraC388frame32,
tick964/Holmes0/char116(t)diParliament;CP0D derivailrelativoF26. Non chiamare
questa associazione una nuova traccia diretta dell’ultimostore30 integrale.

1 novembre2026, seguito: leggere DEDUZIONI-E-NOMI-NEL-BUFFER.md e
results/murder-evidence-verification.json. Storia naturale6ABD finoTue09:12:
308checkpoint/3659drawruntime(incluse2boot),24attori/arena752/bitmap/LOAD.
Confessioni Tricia→MrsJones e MrsJones suCLOTHES realmente acquisite. Nessun
teletrasporto o patch. Originale proseguito da prompt interi conSHA/parent,
mai importati nelJS. Graficaoriginaleoff, uppercaseiniettato, MOREimmediato,
LOOKinizialegratuito,seed1. Esperimenti di viaggio falliti non sono certificati.
RawTEXT conserva travellING a5C14; rawnameDROP conserva bloodstained/e a5C15.
Non rendere noti tutti i byte del testo formattato: nomi da dizionario o unknown.
110ABI nomi,16articoli,36colonne spazio. ContenutiAND ha profondità propria.
TAKE peso è filtro hard prima della ricerca descrizione; proprietà altrui soft.
HAIL E2BA/CFB9 cerca vehicle30/33 nei contesti, non driver31/34. Basil può
richiamare un cab con contesto del conducente attivo. Nuova diagnosi perminuto
passa finoTue09:18, scope distinto dal certificato308. Primo nuovo limite5D15
cuoca9 alturno09:19: originale0, vecchioJS115; non installare né inferire.
HAIL annidato revoca upper scratch non proiettato. Trovare il writer reale.
6ABD restaaperto; poi6AF3/6B79/75D2. Atlante540istruzioni/1147byte,+138grigi:
39087documentati/428parziali/2085ignoti su41600. Riferirelezone all'utente.

Verifica finale del seguito6ABD:1816/1816testPASS,zeroerrori/skip/cancel;
6A33 regressione completa ripetuta sulcodicefinale:521checkpoint/10345draw/
22058read (10347runtimecon2boot). Oracolo521 RIUTILIZZATO, non nuovo finale
originale. HAIL traccia naturale E2BA→CFB9(A30)→E2C3 osservata tick1513,
prima dell'incremento a1514; presente contesto31 e assente30. NuovoHAIL
sospendeF37A anziché rifiutare. Ilpositivo308 non si estende alnuovolimite5D15.

1 novembre2026,5D15: leggere DESTINATARIO-E-STACK-5D15.md e
results/cab-stack-15-verification.json. Nuova traccia da Portmanprompt08:18
ripristinato INTEGRO, comandi normali open/reveal/talk/drop/cab/WAIT;9.090store
su14–16,zerotransizioni nonclassificate. Ultimostore15 C3B8 al1472/Tue08:31,
MrsJones95,charo di TO prima del destinatarioYOU,frame5D20: A=riga8grezza font,
o0/q6/underscore255,nonbitmap. Non assumere che un valore dello stack sia PC.
TELL E1D8 usa6830→6804→A72C/D3D5: lo spazio del nome stampa il precedenteTO.
NuovohookobjectNameEntry solo nel corpo TELL con destinatario proprio; ilnome
resta differito al chiamante successivo. Destinatari con articolo:contratto ancora
nonposseduto,revoca5D10invece di applicare indiscriminatamenteframe20.
HAIL regolareDOMAINinvisibile entraE2CB conSP5D6E,min5D4E,zeroC388;non revocare
il byte basso già posseduto in questo percorso. Altri chiamanti/visibilità/request
restano prudenziali.3672ABI glyph,6frame16..20/36colonne/2descrittori/2contatori/
4caratteri piùclear;24ABI HAIL marker00/A5,veicoli30/33,SP66/6E,azione0/31/255.
Parametri sintetici noncertificano raggiungibilità. OldSAVE assente restaunknown.
Nuovo confronto completo338checkpoint finoTue11:36/4048runtime; lookahead
originale nuovo da brownprompt completo. Positivoesteso362checkpoint0–361 fino
Tue15:20,4624drawconfrontati/9874read/4626runtimeincl2boot,tutti24attori,arena752,
bitmap e futuroLOAD. Checkpoint362 ESCLUSO:originale15:22 legge5C13=105/cuoca9;
JSfermo15:21. Identificare vero writer; noninstallare105 né dedurlo daASCII.
6ABD noncertificato: storia conserva viaggi falliti, non patchdiindizi o posizioni.
Atlante293istruzioni/584byte,nuovi46byteE2EE–E31B:39133/428/2039su41600.
ApprofonditiC388,A720,D3D5,E1D8,HAIL/CF80,daticompressi67F7–680A/6830–6835.
Riferire nuovezone e orari all'utente.

Verifica finale5D15: generale1829test/1828PASS/1errore di SETUP del nuovo test
TELL(c.saved mancante); corretto saved+isolated, intero filefinale13/13PASS e
2scope testseparatiPASS. AtlantefinalePASS. Non dichiarareuna seconda1829/0;
report e log riconciliano i1829test distinti. Il precedente duplicato parziale
è stato interrotto, non è prova. Baseline6A33 completa ripetuta sulcodicefinale:
521checkpoint/10345draw/22058read(10347runtimeincl2boot),pausa/freeze verificati.
Oracolo baseline RIUTILIZZATO conSHA,nessunnuovo finale originale acquisito.

Seguito5C13: leggere NOMI-NELLE-LISTE-E-BUFFER-5C13.md e
results/word-buffer-13-verification.json. Trace originale da talkprompt INTEGRO,
comandiDROP/cab/WAIT e ingressoS salotto, osservatore dalcomando20. Ultimostore
A9D7,tick1651/Tue11:30,Holmes0,DE4109,qualificatorebloodstained,i alposto8.
Cuoca9 legge105 al1882/Tue15:21. Store identici osservati,0transizioni nonclassificate.
ImplementazioneText.traceNameBuffer: eventi grezzi da rawEntityName perlisteD526
root/personal/nonpersonal ricorsive; solo se la derivazione normalizzata coincide
conilnomeeffettivo. Non rendere noto il testo formattato globale né nomi abbreviati.
Articoli/qualificatori/suffissi/backspace/stem del sostantivo:220ABI D3D5 sui110id,
A2AA0/1,canale0. Setupcontrollati noncertificano raggiungibilità. OldSAVE assente
restaunknown,nessun105retrofit; formatoSAVE invariato,LOADpreserva il buffer.
Nuova acquisizione serale da brownprompt11:36 INTEGRO:primi24checkpoint identici
alla precedentecontinuazione15:20;vecchioforced15:22 escluso dasovrapposizione.
Prefisso positivo0–388,389checkpoint finoTue19:50,5337drawconfrontati/11394read,
5339runtimeincl2boot,tutti24attori/arena752/bitmap e futuroLOAD perogni minuto.
Primo checkpoint389 ESCLUSO:originale19:56 legge5D1C=5/giardiniere8;JSfermo19:55.
Trovarevero writer;non dedurre5dacolonna o daaltroframe giànoto. 6ABD noncertificato.
Storia mantieneviaggi falliti e confessioniJones,senza patchposizioni oindizi.
Suitefinale1836/1836PASS,0errori/skip/cancel;nuovifile7/7PASS e atlantePASS.
Baseline6A33 ripetutasulcodicefinale:521checkpoint/10345draw/22058read,10347runtime
con2boot,pausa/freeze verificati. Oracolo6A33 RIUTILIZZATO,non nuovaacquisizione.
Atlante316istruzioni/643byte:approfonditiD51A–D5C8,D3D5–D447,A7EB–A80D,
A887–A8B8,A92F–A94C,A9B7–AA70;datiA24D–A25C/A85C–A87F separati;campo workspace5C13.
Zero nuovi byte grigi:39133documentati/428parziali/2039ignoti su41600 invariati.
Riferire zone e orari all'utente; aggiornare sempre atlante e backlog.

Seguito5D1C: leggere PASSAGGI-E-STACK-5D1C.md e results/list-stack-1c-verification.json.
Writer veroC3B7/PUSH BC,frameC388/SP5D26,Holmes0,n di plain,colonna21,tick1653/Tue11:32;
returnD65B daD658/D3D5 nella descrizione del passaggioD60B.1578store/0transizioni
nonclassificate dal1649;giardiniere8 legge5 al2156. Derivare shift,noncostante5.
720ABI passaggi:36colonne,2spazi/capitalizzazione coerenti,5classi,siaarrivo siaLOOK;
container/remote restano separati.1512ABI CBC2,720eleggibili:solo ordinaryAction,
persona propria senzaqualificatori attivi preserva1A–1D. Nomi composti hanno veri
controesempi;queued/isolated/relocate non ricevonocontratto nuovo.129rifiuti originali
completi su138setup preservano1A–1D:direzioni semplici,EXAMINE assente semplice
rootplayer,stanza senza prosa/nonbuio. Altrierrori/chiarimenti revocano. OldSAVE
assente restaunknown,fino a writer;preservareunknown non lo rende noto.
Nuova acquisizione completa da brownprompt11:36,tutti attori;389checkpoint sovrapposti
identici. Certificato432checkpoint0–431 finoWed02:40,6079draw/12928read,6081runtime
con2boot;24attori,arena752,bitmap e futuroLOAD. Primo checkpoint432 ESCLUSO:
originale02:47 legge5D1F=80/cuoca9,JSfermo02:45. Trovarewriter reale5D1F,non
inferireHvideo dalvalore o dalvicino5D1E.6ABD ealtri finali naturali ancoraaperti.
Suitefinale1844/1844PASS,baseline6A33 ripetuta521checkpoint/10345draw/22058read,
10347runtimeincl2boot,pausa/freeze;oracolo finaleRIUTILIZZATO conSHA.
Atlante240istruzioni/449byte;nuovi73bytegrigiCBC2–CC0A documentati. Approfondimenti
D60B–D670,D3D5–D447,C388–C3E3,C1FD–C23F,workspace5D1C.39206/428/1966su41600.
Riferire zone/orari;non confondere limite raggiuntoJS conultimo checkpoint positivo.

Seguito5D1F:leggere VIDEO-E-STACK-5D1F.md e results/stack-high-1f-verification.json.
Traccia naturale completa da talkprompt,osservatore dal1649/Tue11:28:974store su1E/1F,
0transizioni nonclassificate. Ultimo1F=C398/PUSH HL,SP5D20,ingressoC3885D26,
Holmes0,n di plain,colonna21,HL5032,tick1653/Tue11:32,returnD65B. Cuoca9 legge80
al2566/Wed02:45. DerivareH dalla geometria,nonretrofit80 né dedurlo da1E.
Proiezione1F solo nel prefisso qualificatoD658 dopo movimento;LOOK5D2A haaltro ruolo
(Afont),remote/container restano ignoti.720ABI passaggi,ogni1F reso noto confrontato.
1512ABI CBC2:720eleggibili propri semplici preservano1A–1F,128controesempi non eleggibili.
129rifiuti completi eleggibili su138preservano1F. Solo ordinaryAction e rifiuti semplici
provati ricevono metadata1F;queued/isolated/relocate,nomi composti,chiarimenti,prosa e
altri errori no.1E rimane indipendente;preservareunknown nonrende noto. SAVE invariato,
vecchi1F assenti restanounknown fino a vero writer. NessunCPU/snapshot/replay nelmotore.
433checkpoint originali finoWed02:47 passano anche nelnuovo test;estensione naturale
riacquisita dal brownprompt11:36,124checkpoint.432sovrapposti identici. Nuovo certificato
461checkpoint0–460 finoWed07:30,6858draw/14610read,6860runtimeincl2boot;24attori,
arena752,bitmap e futuroLOAD. Checkpoint461 ESCLUSO:originale07:38 leggeA022=0/cuoca9;
JSfermo07:36. ProssimoA022:dictionaryReference già mappato daNpcRuntime.read;
A88C/A8B5 scrivono ilcampo,ma ultimo writer naturale ancoraignoto. Noninstallare0.
Suitefinale1852/1852PASS;baseline6A33 ripetuta521checkpoint/10345draw/22058read,
10347runtimeincl2boot,pausa/freeze;oracolo finale RIUTILIZZATO conSHA.
Mappa approfonditaC388–C3E3,D60B–D670,D3D5–D447,CBC2–CC0A,C1FD–C23F,
workspace5D1F.240istruzioni/449byte,0nuovigrigi:39206/428/1966su41600.
6ABD e altri finali naturali ancoraaperti;nonconfondere oraJS e checkpoint certificato.

SeguitoA022:leggere ARGOMENTI-DEGLI-ERRORI-E-A022.md e results/dictionary-reference-22-verification.json.
WriterA88C/DE0 dawordArgument neltemplate6894,dopoEXAMINE ROCK,tick1657/Tue11:36,
Holmes0,returnA5ED/B6AD. Cuoca9 leggeA022 al2857/Wed07:36.243storeassoluti
inclusiidentici,0altretransizioni dal1649;nessun0iniziale/retrofit. Offsetzero viene
salvato PRIMA diRET Z.4wordgrezze per54modelli:aggiuntawordReferences inasset/builder,
tutti altri dati immutati verificati. B633 seleziona opzionali conbit5(word1alto) e
bit7(word3alto);B62F invertecondizioni. JSfunzionalepuro,nessun selfmod/CPU.
216ABI(54*2slot*2gate),14finali visibili nonzero,anche metadata-only1000/4000/8000/C000/D000;
36comandi completi/27invocazioni6894. Nuova metadataapplicata a20formereali delcontrollo,
inclusoGIVE MONEY TO STREAM=1000. EsempiOF nelhelper non certificanotutte le forme
CLIMB OUT nelmotore:vari rifiuti fallback nonricevonoancora proprietà. Foundtrue,
altritemplate,chiarimenti,lessico/sintassi eNPCcaller restanoignoti. Ordine messaggi
corretto;0esplicito distinto damissing;oldSAVE assente restaunknown finoaoperazioneprovata.
Non proiettati daquestolavoro i byte opcode mutabili B649/B658:selettorealgoritmico
compreso non equivale a proprietà diogni suo campoRNG. Guardunknown restaattivo.
Prefisso462checkpoint finoWed07:38 passa;riacquisita continuazione131 da brownprompt11:36,
461sovrapposti identici. Certificato468checkpoint0–467 finoWed08:40,7030draw/14970read,
7032runtimeincl2boot,24attori/arena752/bitmap/futuroLOAD. Primo checkpoint468 ESCLUSO:
originale08:47 legge5D23=1,giardiniere8;JSfermo08:45. Trovareverowriter naturale5D23,
noninferire H dall'altroframe5D2A néBcostante1.6ABD/altri finali restanoaperti,
storia conserva viaggi falliti e provaBrown non recuperata. Suite1860/1860PASS;
baseline6A33 ripetuta521/10345draw/22058read(10347incl2boot),pausa/freeze,oracoloRIUTILIZZATO.
Atlante147istruzioni/733byte;158nuovigrigiB62F–B65E,B678–B6D5,B83C–B84B;
approfonditiA022/23,A59F–A5C3,A621–A639,A66C–A678,A887–A8B8,6894–68A1,8259–840A.
39364/428/1808su41600;comunicare sempre nuovezone e orari. Le prove ABI sono locali,
non raggiungibilità ditutte le forme;non presentare36comandi comeinteramenteequivalenti.


- Read CONTEGGIO-DELLA-PAROLA-E-5D23.md and results/stack-23-verification.json.
  In the current Brown continuation, 5D23 is saved caller B, not video H or
  the inner font scan count: C389, C388/SP5D26, Holmes0, n of plain, tick1653.
  A9F5/AA01 supplies remaining word length; the natural sequence is 5,4,3,2,1.
  Gardener8 reads it at2926. 554 writes across22/23 (277 each), zero unclassified transitions.
  Reused1296 glyph ABI with SHA,720 whole passage cases;290 owned values agree.
  C316 outer PUSH HL/DE can overwrite23 above the glyph frame; unknown clears,
  final pending-word wraps and later unprojected names revoke the new contract.
  Preserve23 independently only for proved ordinary proper-person arrivals
  (720 eligible of1512) and simple player rejections (129 of138). LOOK, remote,
  containers, qualified arrivals, queued/isolated/relocate and other errors do
  not inherit this ownership. Missing old SAVE fields remain unknown.
  Current positive certificate:480 checkpoints0–479 through Wed10:10,
  7282 draws/15532 reads,7284 including boot; all24 actors,752 arena bytes,
  native bitmaps at checkpoints and every-minute future after LOAD. All469 old
  checkpoints identical;143 native continuation checkpoints from Brown11:36.
  The optional checkpoint-tick2928 only samples the unchanged native execution.
  Next boundary5D1E: JS tick3012/Wed10:11; first excluded checkpoint480 ends
  natively Wed10:13 and reads50 for gardener8. Last writer still untraced:
  do not infer it from5D1F or a matching value. Natural6ABD and other pending
  endings remain open; this history retains failed journeys/missing Brown proof.
  Final suite1868/1868;6A33 baseline521 checkpoints throughThu10:00 repeated,
  10345draw/22058read,10347 with boot. Existing terminal oracle reused with SHA.
  Atlas refinesA9DF–AA13,C316–C387,C388–C3E3,D60B–D670,CBC2–CC0A,C1FD–C23F,
  plus workspace23;287 instructions/501 bytes roundtripped. No new gray bytes;
  39364 documented/428 partial/1808 unknown of41600. Report zones and clock
  explicitly in chat; source coverage is not complete gameplay equivalence.


- Read VIDEO-FLAG-E-ESTRAZIONE-DEL-GIARDINIERE.md and results/stack-low-1e-verification.json.
  Current Brown continuation resolves both operands of gardener8's draw at3012:
  5D1E is video L,C398/PUSH HL;5D24 is caller F,C388/PUSH AF. Both last writers
  are Holmes0,n of plain,C388/SP5D26,tick1653/Tue11:32. Observe974 writes across
  1E/1F (487 each),904 across24/25 (452 each),zero unclassified transitions.
  L follows(5020+floor((2+7*column)/8))&255; F comes from CP0D atC2C6 before
  C2EE. n10/q26,not fixed50/10. Reused1296 glyph ABI per address plus256 original
  CP values; all96 supported glyphs compared. New720 passage geometries,290
  owned matches per field,19 distinct L;1512 arrivals/720 eligible and138 error
  pipelines/129 eligible preserve1E and24 independently. Do not grant25 because
  new native markers extend through25. LOOK/remote/container,qualified arrivals,
  queued/isolated/relocate and unprojected callers remain outside the contract.
  C316 outer saves,final pending-word wraps and later unprojected names revoke
  these fields. Old missing SAVE fields stay unknown; high-byte knowledge does
  not synthesize its low byte. Two older tests now reflect the newly proved1E
  preservation rather than demanding it remain unknown in every arrival.
  Current positive certificate490 checkpoints0–489 throughWed11:40,7525draw/
  16046read,7527 including boot;all24 actors,752 arena bytes,native bitmaps at
  checkpoints and every-minute LOAD future. All481 old native checkpoints
  identical and now positive;153 continuation rows from Brown11:36,extra
  samples2928/3014 only. Next boundary5D25:JS3102/Wed11:41; first excluded
  checkpoint490 natively11:43 reads110 for gardener8. Its last writer at THIS
  later read is not traced:24/25 observation ended at3012. Extend the trace,
  never infer from neighbour24,earlier writer or matching110. Natural6ABD and
  other pending endings remain open; this history retains failed journeys and
  missing Brown proof. Suite1876/1876;6A33 baseline521 throughThu10:00 repeated,
  10345draw/22058read,10347 including boot;existing terminal oracle reused.
  Atlas295 instructions/524 bytes:refineC2BA–C305,C316–C387,C388–C3E3,D60B–D670,
  CBC2–CC0A,C1FD–C23F and workspace1E/24. No newly gray bytes or classification
  changes;39364 documented/428 partial/1808 unknown of41600. Report zones and
  clocks explicitly; source classification is not full gameplay equivalence.


- Read CARATTERE-SALVATO-E-5D25.md and results/passage-caller-a-25-verification.json.
  Brown25 now comes from caller A,C388/PUSH AF at frame5D26. Natural writer:
  Holmes0,n of plain,AF6E0A,tick1653/Tue11:32;gardener8 reads110 at3102/Wed11:41.
  Extended original24/25 observation has904 stores(452 per byte),zero unclassified
  transitions,identical full store sequence to the earlier trace ending3012:
  no new writes before the later read. Derive emitted-character code,not110
  and not an inverse of F24. A and F have independent ownership;old SAVE missing
  25 stays unknown even with24 known. Reused1296 original glyph ABI,720 passage
  geometries(290 owned matches),1512 arrivals/720 eligible,138 errors/129 eligible.
  All792 noneligible arrivals and5 of9 other errors change marker25. The96-code
  runtime character test is NOT a new original96-glyph acquisition. LOOK/remote/
  container,qualified arrivals,queued/isolated/relocate and other errors remain
  outside the new contract. Outer clear saves,final pending-word wraps and later
  unprojected names revoke25. Keep the other six physical roles and real C374
  returnC377 distinct;source video annotations were retained in the atlas.
  Current positive certificate500 checkpoints0–499 throughWed13:10,7755draw/
  16512read,7757 including boot;all24 actors,752 arena bytes,original bitmaps at
  checkpoints and every-minute LOAD future. All491 old native checkpoints are
  identical and pass;163 continuation rows from Brown11:36,extra samples2928/
  3014/3104 only. Next boundary5D20:JS3195/Wed13:14;first excluded checkpoint500
  natively13:16 reads11 for cook9. Its last writer is untraced:do not infer it
  from11,a neighbouring frame or the previous25 writer. Natural6ABD and other
  pending endings remain open;this history retains failed journeys/missing
  Brown proof. Suite1883/1883;6A33 baseline521 throughThu10:00 repeated,
  10345draw/22058read,10347 including boot;terminal oracle reused with SHA.
  Atlas295 instructions/524 bytes:refineC2BA–C305,C316–C387,C388–C3E3,D60B–D670,
  CBC2–CC0A,C1FD–C23F and workspace25;no gray or classification changes,
  39364 documented/428 partial/1808 unknown of41600. Report zones and clocks
  explicitly;source byte classification is not full gameplay equivalence.


- Read DESCRITTORE-E-SPAZIO-5D20-5D26.md and results/passage-descriptor-20-verification.json.
  Brown20/26 are the cook9 draw at3195/Wed13:14:20 is E ofDE5C0B,C38A,n of
  plain/frame26;26 is scanF,C3B8,following space/frame32,column22,descriptor526E,
  AF0000. Both writers Holmes0,tick1653/Tue11:32. Observe3020 writes across20–27,
  zero unclassified transitions;counts197/197/277/277/452/452/584/584. Derive E
  from actual descriptor,scan F fromINC H/shift,not fixed0B/0. Reused1296 glyph
  ABI per address and144 descriptor variants. New720 passage cases,290 owned
  matches per field;1512 arrivals/720 proper eligible preserve20 but20 of those
  overwrite26 on wrapped partial rows. New300 fresh-row controls,counter0..14,
  preserve26;runtime accepts260 setups:cursor0,remaining36,empty pending,
  spacing0,name fits,counter+2<15. This is conservative ownership before MORE,
  not a change to original pagination. Simple129 errors of138 preserve both.
  Queued/isolated/relocate,LOOK/remote/container,unprojected names,final wraps,
  deep clears and pending MORE do not inherit26. The actual separator must be
  a space atframe32;unknown normal frame26 return revokes old26 before the
  proved later scan writer.21/27 remain independent;old missing SAVE stays
  unknown until modeled write. No native RAM imported into JS.
  Current certificate510 checkpoints0–509 throughWed14:40,7985draw/17010read,
  7987 incl.boot;all24 actors,752 arena bytes,bitmaps at checkpoints and every-
  minute LOAD future. All501 old native checkpoints identical and pass;173
  native continuation rows from Brown11:36,extra2928/3014/3104/3197 only.
  Next5D21:JS3288/Wed14:47;first excluded510 natively14:49 reads92 for gardener8.
  Trace20–27 ends3195,not the later read;extend it,never infer writer from20,
  value92 or the earlier snapshot. Natural6ABD and other endings still open;
  failed journeys and missing Brown proof retained. Suite1891/1891;baseline6A33
  repeated521 throughThu10:00,10345draw/22058read,10347 incl.boot;oracle reusedSHA.
  Atlas395 instructions/715 bytes refinesA815–A82E,A887–A8B8,D3D5–D447 plus
  C2BA–C305,C316–C387,C388–C3E3,D60B–D670,CBC2–CC0A,C1FD–C23F and workspace20/26.
  No newly gray bytes or classification changes;39364/428/1808 of41600.
  Report zones and clocks;static source classification is not gameplay parity.


- Read DESCRITTORE-ALTO-E-FONT-5D21-5D27.md and results/passage-descriptor-high-21-verification.json.
  Gardener8 reads21/27 at3288/Wed14:47.21 is D of the actual descriptor5C0B,
  C38A/PUSHDE during n ofplain atframe26;27 is rawglyph[7],A before rotations,
  C3B8/PUSHAF during the following space atframe32. Both writersHolmes0,
  1653/Tue11:32.3020store sequence identical to previous20trace;no new store
  until3288,zero unclassified. Contiguous RAM slice equality optimization
  still independently records same-value PUSH/CALL. No fixed5C/0 or coupling
  to20/26. Preserve independent high/low and scan/font ownership;missing old
  SAVE staysunknown. Reused originalABIs withSHA:1296roles/byte,144descriptor
  variants,720passage/290owned matches,1512arrival/720eligible,20wrapped arrivals
  overwrite27,300freshrow preserve27,129simple errors preserve both. Runtime27
  retains cursor0,remaining36,pendingempty,spacing0,namefits,counter+2<15;
  newWatson counter test accepts13/15. Laternames,deepclears,wraps,pendingMORE,
  nonordinary callers revoke unsupported ownership. No nativeRAM import.
  Certificate520checkpoints0–519 throughWed16:10,8221draw/17516read,8223incl.boot,
  all24actors,arena752,bitmaps and every-minuteLOADfuture.511old native rows
  identical andpass;newcontinuation183,extra3290 plusolder4samplers. Next5D22:
  JS3377/Wed16:16;nativefirstexcluded520 at16:18,cook9 reads5. Writertrace ends
  3288;extend before attributing the later22writer,never use oldstore/value.
  Baseline6A33 repeated521 throughThu10:00,10345draw/22058read,10347incl.boot;
  natural6ABD and other pending endings open,failedjourneys/missingBrownproof
  retained. Atlas395instructions/715bytes,same9codezones andworkspace21/27;
  no newgray/classchange,39364/428/1808 of41600. Existing1891tests and new8module
  run separately on finalruntime;report checks both logs,aggregate1899.
  Preliminary missing-provenance-file invocation is retained,not a positive.


- Read OFFSET-GLIFO-5D22-5D28.md and results/passage-caller-c-22-verification.json.
  Cook 9 reads both offsets at tick 3377, Wed 16:16. Holmes writes them at
  1653, Tue 11:32. C389 saves C for the n in plain at frame 5D26, column 21.
  C3B7 saves scan C for the separator at frame 5D32, column 22. C39C also
  handles the zero-offset branch. Both values come from (2 + 7 * column) & 7.
  Keep caller C, scan C, caller B, scan AF and scan B independent. Missing
  fields in older saves stay unknown until modeled writes. The paired trace
  has 3960 stores, including the exact earlier 3020 events on 20–27, plus
  470 each on 28/29. All observed transitions are classified.
  The six-frame 22 ABI has 1296 cases. The new original acquisitions cover
  720 passage geometries, 1512 arrivals, 300 fresh rows and 138 lower errors.
  Both fields match in 290 owned passage geometries. All 720 eligible proper
  arrivals preserve 22, and 110 overwrite 28 when wrapping. The model retains
  28 only with a fresh row, a fitting unqualified proper name, an empty
  buffer, spacing zero and counter + 2 < 15. The 129 simple errors preserve
  both. Revocation on unprojected frames includes later names and scrolling.
  The natural certificate covers 530 checkpoints through Wed 17:40,
  8456 draws and 18036 reads. Next 5D29 is at model tick 3469, Wed 17:48.
  The excluded original checkpoint 530 at 17:50 shows gardener 8 reading 1.
  Extend the natural writer trace past 3377 before attributing that later
  read. The original extension has 562 checkpoints through Wed 23:00,
  with the first 521 identical. Baseline 6A33 repeats 521 through Thu 10:00.
  Natural 6ABD and the other open endings still require verification.
  Atlas refinements cover C388–C3E3, C316–C387, D60B–D670, CBC2–CC0A,
  C1FD–C23F and the 22/28 workspace. Coverage remains 39364 documented,
  428 partial and 1808 unknown bytes. The listing verifies 395 instructions
  and 715 bytes against the original payload.


- Read SCANSIONE-GLIFO-5D29.md and results/passage-scan-count-29-verification.json.
  The original gardener reads 5D29 at 3469, Wed 17:48. Holmes saves BC=0104
  at C3B7 in the separator glyph after plain, frame 5D32, at tick 1653.
  C399 starts B at 8 and C3D2 decrements it after each scan. C39C saves B
  for aligned glyphs too. The final saved count is 1. Keep scan B ownership
  independent from C and AF. A real row-clear return at frame 5D28 can
  overwrite 5D29 with C3. Unknown later output and missing old SAVE fields
  retain the established guard behavior.
  The observation replays from the unchanged original Brown prompt. Its
  handover is A074 at tick 3378, with all ten bytes checked against the
  prior 3960 stores and the prior trace hashed. Zero subsequent stores or
  unclassified transitions through the actual read. Reused original ABIs:
  1296 glyph cases in six frames, 290 owned matches in 720 passage
  geometries. 110 of 720 proper arrivals overwrite the field. Preserve it
  in the proved fresh-row and pre-MORE scope or the 129 simple rejections.
  The comparison verifies 539 checkpoints through Wed 19:10, 8685 draws,
  18524 reads, 24 actors, 752 arena bytes, bitmaps and future after LOAD.
  Next 5D2A is at model tick 3560, Wed 19:19. The excluded original
  checkpoint 539 at 19:20 shows cook 9 reading 51. Trace this address
  explicitly since the previous tracked range ended at 5D29. Reused
  original reference has 562 rows through Wed 23:00. Baseline 6A33 again
  verifies 521 rows through Thu 10:00. Natural 6ABD and other open endings
  remain to verify. Atlas refinements preserve the byte classifications.

- Read LOOK-AGGIUNTIVO-E-SEPARATORE.md for the extra-LOOK native-graphics variant. Strict prefix is 2218 checkpoints through Wed01:23; next excluded is5D1E at01:24 (cook9). C39C at tick1770 stores shift C and scan count B of the daily/chronicle separator, frame5D26, in1C/1D. Tricia’s anonymous door, arrival, closing and departure have distinct shallow frames; preserve low bytes only in bounded ordinary-caller geometries. Keep partial-row counterexamples, raw dictionary name matching and missing legacy-save fields. Save/load at1488 verifies729 future checkpoints. Room45 is Portman Street, not Parliament Street.

- Read WEAR-E-SCANSIONE-NOTTURNA.md for the next extra-LOOK milestone: 2464 checkpoints through Wed05:29; first excluded5D1A then5D20 in gardener8 draw at05:30. WEAR at2286/SP5D6C flushes its verb at C388/frame5D2A; C3B8 saves independent F/A in1E/1F, read by cook9 at2484/2608. Normal player-only, fresh wide caption and pre-MORE scope; no isolated request contract. Qualified absent-object errors without room prose preserve only1E/1F in the verified seven verb forms, root/lit player, one group and0..2qualifiers. Keep the older wider low-word EXAMINE contract separate. 1080 controlled WEAR cases and147 complete rejection cases; native snapshots remain offline. SAVE2005 proves458 future checkpoints.

- Read SCANSIONI-LOOK-WEAR.md for the next extra-LOOK milestone: 2664 checkpoints through Wed08:49, next A022/cook9 at08:50. Full original boot trace has no unclassified1A/20 transitions: C39D at1770 saves space AF at frame5D26 in1A/1B; C3B8 at2286 saves the mans qualifier s AF at frame5D2C in20/21. Keep AF separate from prior scan BC. LOOK AF additionally requires a matching raw common-name span and excludes money. WEAR prefix and verb have separate frames; bounded WEAR preserves the untouched low scan. 168 complete original rejections preserve1A–25 for the proven ordinary absent-group/no-prose/root/lit/0..2qualifier scope; do not extend26–2B or lower-clear ownership. Older tests that demanded qualified-reference revocation were superseded by this measured contract; preserve their prose/request/clarification exclusions. Last SAVE2005 compares658 future checkpoints.

- Read DIREZIONI-E-REGISTRI-WEAR.md for the extra-LOOK milestone2780 through Wed11:15. Last SW refusal at2293 writes model word0827 atA8B5; cook9 readsA022 at2930. A37D emits modifier first/main last; A880 masks context.90 complete controlled original refusals cover10directions/3forms/3identities. Only ordinary no-group player direction refusals own this new descriptor. WEAR frame5D2C now owns the complete20–25 scan group AF/BC/videoHL under the existing bounded caption contract; native C3B7 at2286 writes BC0104 in22/23, actor31 reads23 at2998. Do not extend26–2B or populate missing old-save fields.24 owned captions and glyph ABI compare all six bytes. Save2005 compares774 future checkpoints. Next checkpoint2780 is NE ending Wed11:17: cook9 reads5D1E=7 (other reads include5D24=0). Trace the later writer before extending ownership. Atlas adds121 checked listing bytes, no newly classified grey;40029/305/1266 unchanged.

- The next extra-LOOK read at3077 (excluded checkpoint2780, NE) now has an original writer trace in results/direction-rejection-reference/next-ne-writers.json: 5D1E last C3B7 at3076, character s/frame5D28, BC0107; 5D24 last C3B8 at3076, space/frame5D30, AF0000. No unclassified transitions; same verified original checkpoint2004 handover. The roles are now projected within the bounded full-arrival contract documented in USCITE-E-SCANSIONE-5D1E.md. This 1E is scan C, distinct from prior WEAR scan F at the same RAM address. ERRATUM:731A in this stack is saved AF (s=73,flags1A), not a text pointer. It does not identify7319 or any dialogue. The active buffer traced in USCITE-E-SCANSIONE-5D1E.md identifies exits from68F1/D68C. The space writer has returnC377, from row clear.

- Read USCITE-E-SCANSIONE-5D1E.md for the extra-LOOK milestone2962 through Wed14:22. Correct the earlier stack inference:731A is saved AF for s/flags1A, not a pointer to731A/7319 or a dialogue. A9DF buffer length proves exits from68F1/D68C. Full ordinary arrival D68C entersSP5D5E; exits flushes atglyph5D28, are and non-final directions at5D36, final direction at5D48 via CR A9B7/SP5D5C when there are no room contents. The direction wrap clears at5D30. New ownership only scanC1E for full-player-exits/frame28 and scanF24 for full-player-exit-word clear/frame30. Native picture window, player0/root/full/nonremote, no listed contents, <=2ungated exits, wide and counter+6<15. This budget is a conservative model guard, not an original branch.540 native setups cover rooms21/23/45,36columns,5counters; source room is passed inA, not onlyB. Complete text/directions also checked;169C and36F values owned,875 setup/field pairs unknown,zero mismatches,8C shifts. Missing legacy SAVE fields stay unknown; adjacent bytes not granted. Cold replay/3JSON LOAD points1488/2005/2780 verifies7801draws/16562reads,181future checkpoints after last LOAD. Seed0/1/137 full native victories3219 each pass. Next excluded2962 atWed14:23 is WAIT continuation, Watson3 reads5D20=0; trace its new writer, do not reuse the old producer. Atlas148newly checked listing bytes (73instructions plus15typed data bytes),same40029/305/1266counts.

- Read USCITA-CONTENITORI-E-AF.md for extra-LOOK milestone3050 through Wed15:49. Natural20 writer:C3B8 at3210,Watson3 ordinary CLIMB OUT from train42;last m of steam,frame5D2C,scanAF0000. Read byWatson at3263,WAIT UNTIL3:14PM. CA76/SP5D6C argument prefix2C; noun flush46 via finalCR A9B7/SP5D5A. New container-exit-prefix owns only20/21, ordinary cost-positive13/25, actor0 or unqualified proper person, common target with one matching raw qualifier/name,3name words,prefix beforecol35,caption<=72,fresh wide,native,beforeMORE. argumentFlags excludes requests/isolated calls. Preserve pair in bounded ordinary player0 no-group direction captions, bounded root0 brief common one-qualifier rooms without listed contents (<=5 exits,text<=96,freshwide,counter+8<15), and ordinary missing CLIMB INTO class7 lookup with <=2 qualifiers/root/lit/no room prose/no perceived nominal candidate. Both resolution branches must mark the error. Whole brief-call preservation restores previous values through finalCR, never fills missing legacy values.1650 original controls:1152captions,120direction captions,360brief scenes,18errors; error matrix changes identity and budget10,may include actor visits (recorded clocks). Extra original-context marker check changes no identity/location/budget and stays13:35.25focused tests and all cold full-graphics histories pass. Extra-LOOK has8047draws/17074reads;4LOAD points1488/2005/2780/2911,138future checkpoints after last. Seed0/1/137 victories3219 each pass. Next excluded3050 atWed15:50 is21=51,not prior scanA: C38A at3315 LOOK saves DE51AB in20/21,space/frame5D26 before chronicle. Source archived in results/container-exit-af/next-look-descriptor.json; descriptor ownership not yet projected. Atlas77new checked bytes/43instructions,counts40029/305/1266unchanged.

- Preserve the old low-scan contract when adding a container-exit scene trace: short (<36),fresh,beforeMORE captions are shallow and keep1A–1D. All12 eligible native caption setups preserve the four A5 marks; the JS test asserts actual retained values. Losing this during scene invalidation would regress cab_action's older1A ownership.


- Read LOOK-E-DESCRITTORE-DEL-SOSTANTIVO.md for extra-LOOK milestone3148 throughWed17:27. C38A at3315 LOOK saves D of51AB in21,space/frame5D26 before chronicle. Derive D from the next noun reference,not font or constant51. Own only ordinary final carried common name at measured recursion,raw name present,not money,native wide,column<35,counter+3<15. Final noun flush5D4C/wrap5D46 preserves already owned21 through finalCR; noun length<36 and preMORE guard. Do not grant20 or fill missing legacy values.144controlled complete LOOK geometries and216glyph setups with sixDE values; ABI asserts only owned D,outputs archived verbatim,natural comparison stays exact. Cold prefix has8283draws/17586reads;5LOAD points1488/2005/2780/2911/3015,132future checkpoints after last. Next excluded3148/Wed17:28 is22=EB: C38A at3411,N,space after steam,frame5D28,narrow,DE58EB.2754observed stores,no unclassified transition; caller and lifetime not projected. Atlas188instructions/354checked bytes,counts40029/305/1266unchanged. No new ending certificate.


- Read ARRIVO-CON-GRAFICA-E-NOME-VISIBILE.md for extra-LOOK milestone3240 throughWed18:54. C38A at3411/N saves E of58EB at22,space after steam,frame5D28,narrow. D102/D113 full pictured arrival,root object listD526/D539,D3E8/SP5D42,prefix5D1C,periodSP5D48,finalCRSP5D5C. Derive E from next noun5000|(noun&FFF),not fixedEB. Own only full ordinary pictured arrival/player0/root/nonremote,one common root object with one qualifier,matching raw name,no money/person/nestedcontents;runtime narrow,column<17,counter+3<15. Do not grant23 or populate absent legacy fields.216controlled name-period-CR geometries and108glyph cases with varyingDE; ownedE only,raw output archived; full natural comparison remains strict. Prefix has8511draws/18068reads;6LOAD points1488/2005/2780/2911/3015/3112,127future checkpoints after last. Next excluded3240/Wed18:55 is23=0,gardener8 at3535: C3B8 at3504,actor0,wordenglish,last h,frame5D2E,wide,raw finalfontA.6144observed writes,no unclassified transition; caller/lifetime not yet projected,no zero fallback. Atlas137instructions/264checkedbytes,40029/305/1266counts unchanged. No new ending certificate.


- Read TRENO-CAMPAGNA-E-REGISTRI-SALVATI.md for extra-LOOK milestone3281 throughWed19:39. Train countryside7E45 entersA59F/SP5D5A,English glyphs5D2E,finalCRA9B7/SP5D58. Last h at3504/player0 writes fontA23(C3B8) and descriptorD29(C38A,DE5C0B),read together by gardener8 at3535. Derive independent raw font row and actual DE high byte,not0/92constants. Scope existing train-description-english role,player0,native,wide,column<35,counter+2<15; no adjacent ownership or absent-save fallback.162controlled full fragment+CR geometries,216glyph cases including nonzero font and alternate D. Actual live WAIT must be interrupted before SAVE; preserve that adapter guard. Prefix has8620draws/18314reads;7LOAD points1488/2005/2780/2911/3015/3112/3203,77future checkpoints after last. Next excluded3281/SW/Wed19:41 isCB29:mutable savedIX data,not code. At3581 actor104 callbackE5AA/returnCA67 givesIX9997,IYDDBE,CB37saves it,gardener8 reads99hex.2844observed stores,no unexplained changes. Reconstruct callback return contract; do not export TAPzero or install observed pointer. Atlas119instructions/194checkedbytes includes4typed data bytes;40029/305/1266counts unchanged. No new ending certificate.

- Read PRODUTTORE-CB29-FATTI-EB19.md for the extra-LOOK milestone: all 3312 corpus steps through Wed20:13 (E, room30, no ending), eight SAVE/LOAD. CB29=99 at3581 is IX9997 from Lestrade(actor2) EB19 body EB1B, true or false; EB11/EB13 is the same with99A9. Both keep entering IY. E5AA waits only republish. RuleResults FACT_RULE_RECORDS maps the rules to the fact record identities; unknown IY stays unknown. DDB8/CBA7 (trains38-40, IY DDBE) is observed, not projected. Next: prolong the original game beyond step3311 with natural commands in a new corpus.

- Read PROLUNGAMENTO-LOOK-AGGIUNTIVO.md: the original extra-LOOK game, waiting at Victoria, ends Thu10:00 with6A33 (plans sold); results/extra-look-prolongation/prolongation-seed1.json.gz holds steps3312..4142 (harness re-records 3204..3311 equal). A LOOK ending with the carried chronicle leaves 5D22..2B = record/A97F/5DBF/A8FE/5C42+len-2 in any room (33 of 210 controlled LOOKs, pictured or not); text.mjs no longer restricts it to 7F57. JS matches through3638/Thu01:38. Next: 5D26 at3639, written at3930 by C388 (F of m in steam, frame5D28) during the train arrival announcement at counter13; 5D2C by C3B7 (C of n in train, frame5D36).

- Read ANNUNCI-TRENI-NOTTURNI.md: the prolonged extra-LOOK route now matches from SAVE3203 through the 6A33 ending (4143 steps, 2161 draws, SAVE/LOAD after the 20:31 and 06:00 LOOKs). A self-moving train entering through CBC2/CBEA/CC07 (68ED, fresh wide picture row, any counter 0..15) leaves C388 frames 5D28 (article/qualifier), 5D34 (space), 5D36 (noun), 5D3C (enters.), 5D40 (row clear): bytes 5D1C..5D3F derived by RandomDisplay.savedGlyphFrame. 7611 departure on a fresh wide row writes only 5D2E..5D3F (the 5D3A, station 5D40, clear 5D44); keep 5D1C..5D2D. Controlled CBC2 re-execution A019=0..15 identical; 83 arrivals/82 departures natural; endings now revoke scratch (C33A scroll). Other vehicles and narrow windows are not traced.

- Read STACK-BASSO-PORTMAN-STREET.md: seed 137, graphics off (A011=0), brown-prolonged-route.txt matches 528/567 checkpoints until Wed 16:00 (next limit A022 at 16:10). A room-list qualifier (root-object-prefix, C2EE/C388 SP5D24, descriptor 5C0B, no picture window) owns 5D1A/1B=(shift,1) and 5D1C/1D=video HL. A player's directional revisit whose brief scene is only "You are in/at/on ROOM." (raw-text-buffer, room without description) stays at or above 5D2A (A990 PUSH DE): movement keeps 1A..29, scene floor 5D2A. Without picture window the CA76 proper-door and CBC2 proper-pair arrival low-byte contracts (min 5D20) also apply on a fresh full-width row (freshText). Exits/passages/lists/first visits still revoke.

- Read RIFERIMENTO-PARTENZE-A022.md: in a visible NPC departure "X goes DIR." (CA76/A323/A37D) A39E stores the verb 038D and A3A2 the direction's model word; direction models have flag bit 3 clear, so A88C then A8B5 leave the direction descriptor (wordReferences[0], masked like A880) as the final $A022/$A023. Text.directionalMovement adds final-dictionary-reference via directionRejectionReference. Off-stage departures: A887 sees 5C3C=0 and returns before the store (no change). Seed 137 prolonged route now matches 550/567 until Wed 19:20; next limit $CB2A at 19:30. "goes through", "enters." and door-closing final references are still unmodelled and revoke.

- Read IY-ENTRANTE-OPEN-CLOSE.md: ordinary OPEN/CLOSE bodies DEA4/DEB6 change only IX; CB2C reloads IY from CB2A and CB3B stores it back, so the entering IY is republished (116/116 calls, Portman Street from Wed 15:00). NpcRuntime.action keeps the results it revokes before the preflight and passes them to Game.execute as enteringResults only if RuleResults.changes shows no modelled bridge write in between; the body still decides what it publishes. The seed 137 prolonged route now matches all 567 checkpoints through Wed 22:00 (no ending): prolong it to find the next limit.
- Read FRAME-PARTENZE-VISIBILI.md and results/relocation-scan/verification.json. The seed-137 graphics-off Thursday route (brown-thursday-route.txt: Portman Street plus waits to Thu 13:00) matches all 663 checkpoints, no terminal. A visible departure of a two-word proper name ("Mrs Jones goes south.") enters C388 at 5D38 for the surname's last glyph and 5D3A for the verb's last glyph; direction and period stay above 5D36. The surname frame owns scan AF 5D2C/2D; the verb frame owns scan AF 5D2E/2F, scan BC 5D30/31, video HL 5D32/33 and descriptor 5C0B 5D34/35, all derived by savedGlyphFrame from glyph and column. Three-word names are outside this contract (Straker uses 5D3C/5D3E); do not extend it to them or to other callers without new evidence. Atlas: refinements at C388/C3B8 only.
- Read VITTORIA-SENZA-GRAFICA.md and results/graphics-off-victory/verification.json. The seed-137 graphics-off Victoria victory (victoria-full-route.txt, A011=0 after boot) matches all 3218 checkpoints to 6AF3 Wed 20:12. Many display producers were gated on pictureWindow only because they had been proved with graphics; lift such a gate only after an original probe without graphics shows the same writer, C388 frame and values (police-cab copula 5D2C→5D22 and country→5D28 stay gated). New rules: Text.directionalMovement projects the raw A9D7 bytes of common departure subjects (buffer only, no C388 frames); feedName marks proper-name qualifiers raw only when the dictionary stem equals the printed part with no suffix; NpcRuntime stores the request iterator (B973/B976) only after success for a single request, since B969 JR Z skips it (collective ALL keeps the cursor model).
- Read EMULATORE-Z80.md. Direction since 2026-12-21: do NOT extend the byte-exact reconstruction of random inputs (random-display.mjs scratch residues, text.mjs trace roles); it stays frozen as the "exact" profile. original/ holds a JavaScript Z80 (z80.mjs, written from the CPU's documented behaviour, no oracle code) and the deterministic bridge (bridge.mjs, same protocol as native_world.py); src/ must never import original/. tools/verify-original-bridge.mjs replays a native corpus in ~10 s and is the fast oracle to prefer over the Python one. Next: playable page for the bridge, faithful Spectrum mode (real keys, 50 Hz interrupts), then a substitute generator for the autonomous engine judged on behaviour coverage (every possible reply reachable, no outcome the original cannot give), not on per-seed sequences. The page loads it with ?engine=original: index.html starts original/page.mjs, which sets globalThis.sherlockEngine and then imports src/app.mjs (src/ must never reference original/ or fetch a binary). The same way ?engine=illustrated starts illustrated/page.mjs, which rearranges the left panel, sets globalThis.sherlockStage ({show(state,entities), text}) and imports src/app.mjs: same engine, same tab game as the JavaScript entry; src/ must not import illustrated/. SAVE/LOAD run the game's own tape code with ROM 04C2/0556 served from TAP blocks; evidence in results/original-tape/ (tools/verify-original-tape.mjs, tools/build-tape-listing.py). spectrum.html + original/spectrum.mjs are the faithful 48K machine (real frames, ROM keyboard interrupt, video memory, hardware-mode CPU, no bridge hooks); measurements in results/original-spectrum/ (real seeds are 0..127 only; idle timeout about 3000 polls). Its queueText/feed typing aid is not faithful and exists for tests and the optional page checkbox. STATISTICHE-GENERATORE.md + results/random-statistics/summary.json (tools/probe-random-statistics.mjs, tools/build-random-statistics.mjs) measure the generator on 3,968 bridge games: ten call sites, all reached, all through the absolute wrapper D2A4; the outcomes match the D2AD arithmetic fed with a uniform byte. Coverage is per decision: 5 text choices, 17 F198 probability rules (both outcomes each), 12 counter.create durations (EEAA shows 18 of 21 values), BA92 only via "MAJOR FFOULKES VISITED THE OPIUM DEN". 9FD9 holds the address of the NPC program instruction being executed. The bridge runs the opening turn in its constructor: pass `observer` there (probe flag --opening) to see its draws. The autonomous engine has two random models: `random_model: 'exact'` (default in code, memory projection, may refuse a command with RandomInputsUnavailable) and `'substitute'` (default in the page: D2AD arithmetic on a byte from an xorshift stream kept in world.random.stream, never reads memory, never refuses). Do not extend the exact projection; judge the substitute one with tools/probe-substitute-coverage.mjs and tools/build-substitute-coverage.mjs against results/random-statistics/summary.json. The autonomous engine costs about 17 ms per game turn (58 ms before NpcRuntime.attach): NpcRuntime.use no longer reloads and dumps the NPC program state and record lists at every actor step. world.npcs.program is the live object the programs run on; world.npcs.records is an accessor that returns the saved form on demand, so do not edit its result in place on a live world (edit a dump, or use npcRuntime.use). NpcPrimitives is still created per use because it holds per-step counters. results/substitute-random/summary.json now holds all 128 seeds for each of the 19 corpora (2,432 games); EEAA shows all 21 values there and in the original too: DURATA-BASIL.md + results/basil-duration/summary.json (tools/probe-basil-duration.mjs, tools/build-basil-duration.mjs, test/basil-duration.test.mjs). The 393 original draws of the first measurement were 78 distinct ones (same A037 byte and same memory bytes read = same draw): never read N original draws as N independent cases, count distinct inputs. results/random-statistics/cases.json (probe-random-statistics.mjs --cases, tools/build-random-cases.mjs) recounts the 3,968 games that way: 7,717,851 draws are 1,372,678 distinct cases; no coverage claim changes, graphics-off and other seeds add almost no new cases, shifted commands do. SOGLIE-INDIRETTE.md + results/indirect-thresholds/summary.json (tools/probe-indirect-thresholds.mjs, tools/build-indirect-thresholds.mjs, test/indirect-thresholds.test.mjs): operand 252 of EDE1/EDF0 is the second argument of the call to sub-rule EDDD/EDE9 (CEDE returns 9FD8); 30 calls, thresholds 20/40/60 and 20/30/80 only, all reached on the original. RICORDI-SPONTANEI.md + results/recall-pair/summary.json (tools/probe-recall-pair.mjs with --engine substitute, tools/build-recall-pair.mjs, test/recall-pair.test.mjs): E686 then E695 decide one outcome only (first percent >= 50 and second percent = 1 prints 6F80 with the first remembered fact); the dependence between consecutive original draws does not show there. The two leftovers of the fork dossiers are closed: the Parliament Street cab leaves at command 229 only when a customer wait (F2BA) starts at 13:51, the last tick of command 226 and the first with the cab empty, and its draw is 0 (cab_wait in results/victory-forks/summary.json); the major reaches the den one minute earlier when entity 48, the heavy oak door, is already open, and that door is the same object in Sidmouth Street and in the Leatherhead house (door_open and door_found_open in results/brown-fork/summary.json). Both hold in the original and in the rebuilt engine. To get new inputs, insert harmless commands before the draw on the victory route (--until/--insert); the Brown route converges on very few generator states. Any world.restore installs a new npcs object and the host reloads from it (test/live-npc-state.test.mjs). What is left is the world copy per game minute in driver.clock (game.mjs), needed to show and interrupt waits. BIVIO-BROWN.md + results/brown-fork/summary.json (tools/probe-brown-fork.mjs, tools/build-brown-fork.mjs, test/brown-fork.test.mjs): the long Brown route ends at command 120 or goes on by one draw only, the first test of F0AA (threshold 20, repeated every turn after 23:00) in Ffoulkes's night program; identical rule in 128 games of each engine. Shares of endings between engines are not comparable as frequencies: find the deciding draw instead. BIVI-PERCORSO-VITTORIA.md + results/victory-forks/summary.json (tools/probe-victory-forks.mjs, tools/build-victory-forks.mjs, test/victory-forks.test.mjs): the 350-command victory route has four outcomes decided by F0AA drawn 4+ times (ends near command 131), E9C3 passing in Lestrade's first round at the stream (no gun at command 169), the Parliament Street cab leaving at command 229; same rules in 128 games of each engine. FINESTRA-COMANDI.md (src/command-window.mjs, test/command-window.test.mjs): the page's five bottom rows follow the original editor D8AD-D9C1 and lower channel C1FD-C2B8, checked against its video memory before every key. Both engines send lower_text on error messages; a question is one without a final CR, and its answer continues the row. Commands reach the engine as typed, before ENTER completes them: normalizeInput does that again.
- DIFETTI-ORIGINALE-E-RICOSTRUZIONE.md lists the original's own defects and what the rebuilt does with each (reproduced, or declared with a notice): keep it current when one changes.
- Read COPERTURA-PER-SITUAZIONE.md + results/lockstep/summary.json (tools/lockstep.mjs, tools/fuzz-lockstep.mjs, tools/measure-lockstep.mjs, test/lockstep.test.mjs): the lockstep method plays the original (JS Z80 bridge) and the rebuilt engine side by side, giving the original's D2AD exit the substitute generator's byte, so every difference in text, draws, clock or world state is a rule difference. It is the main tool for rule work now: fuzz with new game ids (--games A-B, --odd N, --orders N, --after FILE), and replay a found difference from its saved history. tools/sweep-lockstep.mjs (rooms, objects, held, pairs, people, beside, theories) and tools/rare-lockstep.mjs cover systematically what chance seldom asks, in constructed situations (Lockstep.place/know write both worlds; never room 0): a new rule or text that no route reaches belongs in RARE. Command resolution and refusals live in src/resolution.mjs (B191/C929/C9BF, B5D3-B863, CB43); the parser follows AAB2-AF66 in order. The order arena (752 bytes) really runs out: MemoryExhausted -> C1D8 -> game lost. Declared, not invented: AND..AND overrun, a quotation mark found in RAM outside the line (one found in the ROM, on the screen or at 5CD5 is harmless and compared as usual; the pair stops only if the answer then differs), HELLO ALL, session controls after AND, money named by Watson (D405), entering where no room is left (DEE4 leaves HL at A034 and CB6E calls it). A rule body called cold in a test must start with setChannel(0): HELLO really leaves the lower channel open.
