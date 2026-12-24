"""Build a conservative, source-backed atlas. No execution of Z80 instructions.

Every listed byte is checked against the original payload. Unclassified gaps
remain unknown; the entropy-only disassembly is deliberately NOT evidence.
"""
import json,re,sys,hashlib,collections
from pathlib import Path
sys.dont_write_bytecode=True
ROOT=Path(__file__).resolve().parents[1];PROJECT=ROOT.parent;ANALYSIS=PROJECT/'sherlock-analisi'
sys.path[:0]=[str(ANALYSIS/'decoder'),str(ANALYSIS/'grafica')]
from sherlock_text import Decoder
from sherlock_graphics import catalog as pictures
sys.path.insert(0,str(PROJECT/'skoolkit-10.1'))
from skoolkit.z80 import Assembler
assembler=Assembler()
BASE=0x5D80;END=0x10000;payload=(ANALYSIS/'block-10.bin').read_bytes();digest=hashlib.sha256(payload).hexdigest()
game=json.loads((ROOT/'data/game.json').read_text());assert digest==game['source_sha256'] and len(payload)==END-BASE
mem=bytes(BASE)+payload;decoder=Decoder(mem);candidates=[];sources=[];all_rows=[];checks=0
hex4=lambda n:f'{n:04X}'
def raw(a,b):return mem[a:b].hex(' ').upper()
def row(a,b,op,comment=''):return {'a':a,'n':b-a,'op':op,'c':comment}
def db(a,b,comment=''):return row(a,b,'DEFB '+','.join('$'+f'{v:02X}'for v in mem[a:b]),comment)
def add(a,b,title,kind,description,rows=None,source=None,status='documented',priority=90,fields=None):
 assert 0x5B00<=a<b<=END,(hex(a),hex(b),title)
 item=dict(id=len(candidates),start=a,end=b,title=title,kind=kind,status=status,description=description,rows=rows or [],sources=[source]if source is not None else [],priority=priority)
 if fields:item['fields']=fields
 candidates.append(item);return item

def source(path,title):
 path=path.resolve();relative=str(path.relative_to(PROJECT))
 for entry in sources:
  if entry['path']==relative:return entry['id']
 entry={'id':len(sources),'path':relative,'title':title,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()};sources.append(entry);return entry['id']

# These are curated analysis dossiers, not a broad code sweep. Their own
# comments identify scope and known limitations. Overlap is resolved per byte.
inputs=[
('testo/text.asm','Dizionario e stampa del testo','Testo compresso e convenzioni dei suoi interpreti.'),
('parser/parser.asm','Input, lessico e sintassi','Editor, lexer, parser e rifiuti sintattici. Il riuso dei nodi con predicati differenti è ricostruito in parser-rule-lifetimes; altri casi mantengono i limiti documentati.'),
('parser/parser-special.asm','Citazioni e continuazioni','Modalità speciali, riferimenti impliciti e continuazioni.'),
('main-loop/results/main-loop.asm','Ciclo principale e tempo','Scansione delle righe attore, costi, calendario e servizi.'),
('entita/results/entities-semantics.asm','Entità e risoluzione','Modelli delle azioni, oggetti, personaggi e risoluzione dei riferimenti.'),
('locazioni/results/locations.asm','Locazioni e percezione','Descrizioni, grafo, luce e contenuti visibili.'),
('regole/results/rules.asm','Regole e azioni','Intestazioni delle regole e loro contratti.'),
('scrolling/results/scrolling.asm','Stampa, scorrimento e MORE','Formatter, contatore cumulativo delle righe e pausa di paginazione.'),
('cab/results/cab.asm','Cab, percorsi e denaro','Viaggi, tariffa, pagamento e resto.'),
('ai/results/npc-ai.asm','AI e linguaggio DOMAIN','Programmi degli attori, richieste, segnali e contesti sospesi.'),
('grafica/graphics.asm','Grafica vettoriale e riempimento','Interprete delle immagini, tracciamento delle linee, fill e colori.'),
]
for path in sorted((ROOT/'results').glob('**/*.asm')):
 if path.name!='random-input-code.asm':inputs.append((path,str(path.parent.relative_to(ROOT/'results')).replace('/',' · '),'Estratto tematico verificato; ruolo specificato dalle annotazioni e dal rapporto associato.'))
line_re=re.compile(r'^\s*(.+?)\s*;\s*\$([0-9A-Fa-f]{4})\s+((?:[0-9A-Fa-f]{2}(?:\s+|$))+)')
for path,title,description in inputs:
 path=Path(path);path=path if path.is_absolute()else ANALYSIS/path
 if not path.exists():continue
 sid=source(path,title);rows=[];pending=[];domain=False
 for line_no,line in enumerate(path.read_text().splitlines(),1):
  if line.lstrip().startswith(';'):
   text=line.lstrip()[1:].strip()
   if text:pending.append(text)
   if text.startswith(('BYTECODE:','HEADER:','DATA:')):domain=text.startswith('BYTECODE:')
   continue
  match=line_re.match(line)
  if not match:continue
  op=match[1].strip();a=int(match[2],16);bs=bytes.fromhex(match[3]);b=a+len(bs)
  if a<BASE:pending=[];continue
  assert mem[a:b]==bs,(str(path),line_no,hex4(a),'listing differs from payload')
  assert bytes(assembler.assemble(op,a))==bs,(str(path),line_no,hex4(a),'operation does not reassemble')
  checks+=len(bs);inline=line.split('|',1)[1].strip()if'|'in line else ''
  rr=row(a,b,op,' '.join(pending+[inline]).strip());rr.update(line=line_no,source=sid,kind='domain'if domain and op.startswith('DEF')else 'data'if op.startswith('DEF')else 'code');pending=[];rows.append(rr)
 all_rows.extend(rows)
 # Reports with explicit typed boundaries take priority over coarse chunks.
 report=path.parent/'listing-verification.json'
 if path.name=='parser-special.asm':report=path.parent/'listing-special-verification.json'
 regions=json.loads(report.read_text()).get('regions',[])if report.exists()else []
 if regions:
  for region in regions:
   a=int(region['start'],16);b=int(region['end_exclusive'],16)
   selected=[r for r in rows if r['a']<b and r['a']+r['n']>a]
   if not selected or a<BASE:continue
   # An explicit region is not permission to colour unlisted holes.
   covered=set(i for r in selected for i in range(max(a,r['a']),min(b,r['a']+r['n'])))
   if len(covered)!=b-a:continue
   notes=[r['c']for r in selected if r['c'] and not re.match(r'^(?:DATA|CODE)(?: fino| \$|:)',r['c'])]
   label=region.get('label')or(notes[0]if notes else title)
   kind=region['kind'] if region['kind'] in ('code','domain') else 'data'
   add(a,b,label,kind,description,selected,sid,status='documented'if notes or region.get('label')else'partial',priority=region.get('atlas_priority',75 if region.get('label') else 70),fields=region.get('fields'))
 # Exact contiguous sequences also recover sources without region reports.
 chunks=[]
 for rr in rows:
  if not chunks or chunks[-1][-1]['a']+chunks[-1][-1]['n']!=rr['a']or chunks[-1][-1]['kind']!=rr['kind'] or (rr['c'] and not rr['c'].startswith(('Sherlock','CODE fino','DATA fino'))):chunks.append([])
  chunks[-1].append(rr)
 for chunk in chunks:
  a=chunk[0]['a'];b=chunk[-1]['a']+chunk[-1]['n'];notes=[r['c']for r in chunk if r['c']]
  label=next((n for n in notes if not n.startswith(('Sherlock','CODE fino','DATA fino'))),title)
  label=re.sub(r'^(Z80|CODE|BYTECODE|HEADER|DATA):\s*','',label)
  add(a,b,label[:160],chunk[0]['kind'],description,chunk,sid,status='documented'if notes else'partial',priority=75 if notes else 50)

# Structurally decoded banks. Structured data coverage is explicitly distinct
# from understanding every state-dependent response or gameplay path.
sid=source(ANALYSIS/'parser/results/dictionary.json','Dizionario: 592 record lessicali decodificati')
add(0x5D80,0x5DC0,'Indice alfabetico del dizionario','data','32 word little-endian; le entrate a–z sono offset relativi a $5DBF.',[row(a,a+2,f'DEFW ${int.from_bytes(mem[a:a+2],"little"):04X}','Offset relativo alla base $5DBF')for a in range(0x5D80,0x5DC0,2)],sid,priority=100)
words=json.loads((ANALYSIS/'parser/results/dictionary.json').read_text());groups=[]
for w in words:
 a=int(w['address'],16);bs=bytes.fromhex(w['raw_bytes']);assert mem[a:a+len(bs)]==bs
 letter=w['stem'][:1].upper()
 if not groups or groups[-1][0]!=letter:groups.append([letter,[]])
 groups[-1][1].append((w,a,a+len(bs)))
for letter,ww in groups:
 rows=[db(a,b,f'{w["stem"]} → {w["output_inflected"]}; offset ${w["offset"]}; classe ${w["class"]}; suffisso ${w["suffix_code"]}; prefisso {w["prefix_length_excluding_initial"]}'+(f'; alias ${w["alias_direct"]}'if w['alias_direct']else''))for w,a,b in ww]
 add(ww[0][1],ww[-1][2],f'Dizionario · {letter} · {len(ww)} voci','text','Record compressi con prefisso condiviso, lettere a 5 bit, classe grammaticale, suffisso ed eventuale alias. La decodifica del formato non certifica ogni frase del parser.',rows,sid,priority=100)
sid=source(ANALYSIS/'decoder/sherlock_text.py','Decoder dei token testuali')
add(0x67B7,0x67F7,'Tabella delle 32 parole frequenti','data','I token $60–$7F selezionano un offset lessicale in questa tabella.',[row(a,a+2,f'DEFW ${int.from_bytes(mem[a:a+2],"little"):04X}',f'Token ${0x60+(a-0x67B7)//2:02X}')for a in range(0x67B7,0x67F7,2)],sid,priority=100)
fragments=decoder.bank()
# Modest groups keep the overview legible; the detailed listing preserves
# fragment and token boundaries, with symbolic dynamic alternatives.
commands=['nome da argomento','parola da argomento','salto relativo','parola del soggetto','nome da argomento','relazione dell’affermazione','nome referente A036','nome referente A034','backspace','nome referente A035','scelta casuale','richiamo relativo','possessivo di A036','ritorno a capo','possessivo di A034','condizione temporale','nome A036 + is/are','nome A034 + is/are','ripetizione DE: contratto parziale','nome da argomento + is/are','condizione temporale','condizione temporale','condizione temporale','condizione temporale','composizione di un’azione','testo da argomento stack','salto a testo da argomento stack','alterna maiuscole','nessuna operazione','fine con ritorno a capo','fine con punto e ritorno a capo','fine frammento']
def token_note(t):
 if t.kind=='word':return f"parola {decoder.words[t.value].stem if t.value in decoder.words else hex4(t.value)!r}; offset ${t.value:03X}, contesto ${t.context:02X}"
 if t.kind=='command':return commands[t.value]
 if t.kind in ['call','jump']:return t.kind+' $'+hex4(t.value)
 if t.kind=='choice':return 'scelta casuale: '+' | '.join(token_note(x)for x in t.value)
 if t.kind=='conditional':return f"se classe temporale {t.value['time_class']}: "+token_note(t.value['token'])
 return t.kind+': '+repr(t.value)
for i in range(0,len(fragments),24):
 batch=fragments[i:i+24];rows=[]
 for a,b,tokens in batch:
  for j,t in enumerate(tokens):
   comment=token_note(t)
   if j==0:comment=f'Frammento ${a:04X}. '+comment
   rows.append(db(t.address,t.end,comment))
 add(batch[0][0],batch[-1][1],f'Testi compressi · ${batch[0][0]:04X} · {len(batch)} frammenti','text','Frammenti decodificati sequenzialmente. Nomi, tempo, richiami e scelte rimangono simbolici: non si inventa una frase dipendente da uno stato inesistente.',rows,sid,priority=100)

locations=json.loads((ANALYSIS/'locazioni/results/locations.json').read_text());assert locations['source_sha256']==digest;sid=source(ANALYSIS/'locazioni/results/locations.json','Struttura delle locazioni e delle entità')
add(0x840B,0x84E1,'Indice delle 106 locazioni','data','106 word puntano ai record; lo slot $6A finale è il ponte all’indice delle entità, non una locazione.',[row(a,a+2,f'DEFW ${int.from_bytes(mem[a:a+2],"little"):04X}',f'ID {(a-0x840B)//2:03d}'if a<0x84DF else'Slot $6A: indice delle entità')for a in range(0x840B,0x84E1,2)],sid,priority=100)
for r in locations['rooms']:
 a=int(r['record'],16);b=a+r['size'];fields=[['+0','1','Flag: visita, luce e relazione grammaticale'],['+1','6','Nome lessicale e due qualificatori (3 word)'],['+7','2','Puntatore alla descrizione; zero = descrizione generica'],['+9','variabile','Triplette direzione, destinazione, porta; terminatore FF']]
 rr=[db(a,a+1,'Flag della locazione'),row(a+1,a+7,'DEFW '+','.join(f'${int.from_bytes(mem[x:x+2],"little"):04X}'for x in range(a+1,a+7,2)),'Nome e qualificatori'),row(a+7,a+9,f'DEFW ${int.from_bytes(mem[a+7:a+9],"little"):04X}','Descrizione compressa')]
 for edge in r['exits']:rr.append(db(a+9+3*len(rr[3:]),a+12+3*len(rr[3:]),f'{edge["direction"]}: locazione {edge["target"]}; porta {edge["gate"]}'))
 if a+9<b:rr.append(db(b-1,b,'Terminatore delle uscite FF'))
 add(a,b,f'Locazione {r["id"]:03d} · {r["name_hint"]or"fuori scena"}','data','Record della locazione e archi diretti del grafo. I nomi sono quelli del catalogo di analisi; il renderer può applicare flessioni e articoli.',rr,sid,priority=100,fields=fields)
add(0x8B6F,0x8CBA,'Indice delle 110 entità','data','Triplette ID + puntatore word; FF termina la tabella.',[db(a,min(a+3,0x8CBA),'ID e puntatore al record'if a<0x8CB9 else'Terminatore FF')for a in range(0x8B6F,0x8CBA,3)],sid,priority=100)
for e in locations['entities']:
 a=int(e['record'],16);b=a+e['size'];fields=[['+0','1','Numero di collocazioni'],['+1','1','Contenitore/padre, FF = nessuno'],['+2','1','Dimensione'],['+3','1','Capacità/peso'],['+4','1','Relazione di contenimento e proprietà'],['+5','1','Attributi: persona, stato fisico, ecc.'],['+6','1','Flag di esame e visibilità'],['+7','6','Nome e qualificatori'],['+13','2','Puntatore descrizione'],['+15','variabile','Collocazioni, poi coppie azione/regola']]
 rr=[db(a,a+7,'Conteggio, contenitore, dimensione, capacità, proprietà e flag'),row(a+7,a+13,'DEFW '+','.join(f'${int.from_bytes(mem[x:x+2],"little"):04X}'for x in range(a+7,a+13,2)),'Nome lessicale e qualificatori'),row(a+13,a+15,f'DEFW ${int.from_bytes(mem[a+13:a+15],"little"):04X}','Descrizione')]
 for x in range(a+15,b,8):rr.append(db(x,min(x+8,b),'Collocazioni e tabella delle regole (coppie ID azione / word regola)'))
 add(a,b,f'Entità {e["id"]:03d} · {e["name"]}','data','Oggetti e personaggi usano lo stesso formato. I valori qui sono quelli del nastro prima dell’inizializzazione, non lo stato di una partita.',rr,sid,priority=100,fields=fields)

# DOMAIN instructions are DATA interpreted by the game, never Z80 code.
sid=source(ROOT/'data/game.json','Catalogo semantico delle istruzioni DOMAIN e delle regole')
ops=sorted(game['npcPrograms']['instructions'].values(),key=lambda o:int(o['source'],16));roots={int(x['entry'],16):game['entities'][x['id']]['name']for x in game['npcPrograms']['actors']};runs=[]
for op in ops:
 a=int(op['source'],16)
 if not runs or int(runs[-1][-1]['source'],16)+runs[-1][-1]['size']!=a or a in roots:runs.append([])
 runs[-1].append(op)
for run in runs:
 a=int(run[0]['source'],16);b=int(run[-1]['source'],16)+run[-1]['size'];rr=[]
 for op in run:
  x=int(op['source'],16);value=op.get('rule',op.get('text',op.get('action','')));value=('$'+value.split('.')[-1]+' (identificatore storico del catalogo)'if isinstance(value,str)and value.startswith('unimplemented.')else '$'+value if op['op']in ['say','print']else value);label=op['op']+' '+str(value)
  if 'args'in op:label+=' argomenti='+str(op['args'])
  if op.get('success')is not None:label+='; successo $'+op['success']
  if op.get('failure')is not None:label+='; fallimento $'+op['failure']
  rr.append(db(x,x+op['size'],'DOMAIN: '+label))
 add(a,b,'Programma DOMAIN · '+roots.get(a,('Holmes / input'if a==0x9923 else f'sequenza condivisa ${a:04X}')),'domain','Bytecode interpretato dal gioco. Flag, rami, argomenti e richiami alle regole sono dati, non istruzioni Z80. La comprensione del formato non certifica ogni futuro percorso NPC.',rr,sid,priority=110)
for name,r in game['npcPrograms']['rules'].items():
 a=int(r['source'],16);b=a+2+(2 if mem[a]&64 else 0)+(5 if mem[a]&16 else 0);assert [mem[a]&15,mem[a+1]&15]==r['classes'] and mem[a+1]>>4==r['cost']
 if not BASE<=a<b<=END:continue
 add(a,b,f'Intestazione regola · {name.replace("unimplemented.","$")}','data',f'Classi argomenti {r["classes"]}; costo {r["cost"]}; luce richiesta: {r["requiresLight"]}. '+('Corpo DOMAIN.'if r.get('program')else'Il corpo è Z80; questa zona contiene soltanto i metadati.'),[db(a,b,'Header: classi, flag, costo, eventuale predicato e maschere')],sid,priority=115)

sid=source(ANALYSIS/'grafica/sherlock_graphics.py','Decoder delle istruzioni grafiche')
pp=pictures(decoder);table_end=0xF60C+3*len(pp)+1
add(0xF60C,table_end,'Indice delle immagini delle locazioni','graphics','Triplette ID locazione / puntatore allo stream, terminate da FF.',[db(a,min(a+3,table_end),'Locazione e puntatore grafica')for a in range(0xF60C,table_end,3)],sid,priority=100)
for pic in pp:
 rr=[]
 for c in pic['commands']:
  desc=c['kind'].upper()+' '+', '.join(f'{k}={v}'for k,v in c.items()if k not in ['address','end','raw','kind','opcode','runs'])
  if c.get('runs'):desc+='; passi attributi='+str(c['runs'])
  rr.append(db(c['address'],c['end'],desc))
 add(pic['start'],pic['end'],f'Immagine {pic["location"]:03d} · {pic["name"]}','graphics','Stream MOVE / LINE / FILL / PAPER / END. Sono istruzioni grafiche, non una bitmap. Coordinate e colori sono quelli del formato originale.',rr,sid,priority=100)

sid=source(ANALYSIS/'main-loop/results/main-loop.asm','Stato globale e avvio della sessione')
def listed(a,b):
 result={}
 for rr in all_rows:
  if rr['a']<b and rr['a']+rr['n']>a:result[rr['a']]=rr
 return [result[x]for x in sorted(result)]
add(0x9FDD,0xA040,'Stato globale · clock, liste, parser e casualità','data','Area mutabile condivisa. Le fonti annotano il calendario, le teste delle liste, il costo restituito, i riferimenti correnti e il seed. Non tutti i byte temporanei hanno un proprietario ricostruito.',listed(0x9FDD,0xA040),sid,status='partial',priority=100,fields=[['9FDD','2','Tick globale'],['9FDF–9FE2','4','Minuto, ora, giorno, am/pm'],['9FE3','2','Testa della lista dei blocchi liberi'],['A00B','1','Fase regole: 0 verifica/enumerazione; 1 esecuzione, anche dopo predicato falso con argomenti espliciti (C5F4)'],['A013–A016','4','Due puntatori argomento: record di locazione o entità, conservati per FE/FF'],['A01A','1','Stato ALL/BUT: 0 nessuno, 1 ALL, 2 BUT; reset AAB3 e transizioni B03F/B026. Persistenza su errore, ingressi delle citazioni e continuazioni verificati'],['A01B','1','Offset del referente da completare:0,08,12 esadecimali. Reset al ritorno D793, scrittura alla domanda B5B6; distinto da puntatore pendente e ordine semantico'],['A01C','1','Modo del resolver:0 normale,128 continuazione ALL; quattro writer e contesti distinti D6B8/record richiesta+2'],['A01F','2','Costo temporaneo condiviso: reset CC74, intestazioni CA09, cab9B07, controlli B0BD/B0CC, yield CD85/CD8E, basso DDC5 e word WAIT UNTIL DE42; ingressi casuali verificati'],['A021','1','Residuo dei controlli: C655=0, C6BA=1; rifiuti del secondo ruolo possono conservarlo. Non è il risultato generale della regola'],['A036','1','Attore corrente'],['A037','1','Accumulatore casuale'],['A039','2','Cursore del generatore casuale'],['A03B','2','Contatore di inattività della tastiera']])
victory_trace=source(ROOT/'PERCORSO-VITTORIA.md','Percorso di vittoria e tracciamento delle citazioni residue')
native_load=source(ROOT/'results/native-load/restart-and-load.json','Traccia del trasferimento e del primo prompt dopo LOAD')
add(0xA0E7,0xA0F7,'Servizi · ritorno dal nastro e punto di riavvio','code','A0EE riparte da A040 dopo LOAD. A040 pulisce il chiarimento, A048 lo schermo e A061 riscrive l’accumulatore da R. Il cursore A039 resta quello della sessione di carica nel caso verificato.',listed(0xA0E7,0xA0F7),native_load,priority=220)
add(0xB0EE,0xB0FD,'Nastro · intervallo del salvataggio originale','code','B0EE produce destinazione 840B e lunghezza A01F-840B (1C14, 7188 byte). Il blocco include calendario e record ma termina prima del cursore e dell’accumulatore, i cui valori seguono il percorso di riavvio.',listed(0xB0EE,0xB0FD),native_load,priority=220)
add(0xC089,0xC098,'Nastro · trasferimento del blocco dati','code','C089 e C08D caricano da C109/C10B la lunghezza e la destinazione fornite dall’intestazione. Il probe completa il trasferimento al confine ROM 0556 e osserva il ritorno.',listed(0xC089,0xC098),native_load,priority=220)
add(0xC0DF,0xC0FE,'Nastro · caricamento dell’intestazione','code','C0F7 chiede al ROM di leggere 17 byte in C0FE. Il buffer include le word di lunghezza e destinazione lette in C089.',listed(0xC0DF,0xC0FE),native_load,priority=220)
graphics_profile=source(ROOT/'results/seed-and-saves/native-graphics-first-rooms.json','Confronto Spectrum con grafica attiva e disattivata')
graphics_first_read=source(ROOT/'results/seed-and-saves/native-graphics-first-read.json','Prima lettura casuale diversa con grafica attiva')
picture_window=source(ROOT/'test/fixtures/native-picture-window.json','Profilo con grafica attiva: bitmap, attributi, frame e casualità fino a Leatherhead')
picture_stress=source(ROOT/'test/fixtures/native-picture-stress.json','Ridisegni di Baker Street e MORE con grafica attiva')
add(0xC306,0xC316,'Schermo · attesa MORE con riquadro ancora visibile','code','C306 entra con A019=15 e C128=1 nel comando LOOK seguito da otto inventari. Il riquadro è ancora nella bitmap. C311 riapre la finestra a 36 colonne dopo il tasto.',listed(0xC306,0xC316),picture_stress,priority=212)
exact_margin_stack=source(ROOT/'results/seed-and-saves/native-exact-margin-stack.json','Registri di scorrimento letti da Watson nella partita con seed 137')
add(0xC2DA,0xC2E2,'Schermo · origine della riga prima dello scorrimento','code','C2DA carica HL=5020 e C2DD imposta C=02. Dopo un glifo che riempie la riga, C2DF chiama C316 alla stessa profondità di C388.',listed(0xC2DA,0xC2E2),exact_margin_stack,priority=212)
add(0xC31D,0xC320,'Schermo · registri salvati prima dello scorrimento','code','C31D salva BC e C31E salva HL. Nel frame 5CFC della finestra stretta, C=02 e B=01 restano a 5CFA–5CFB, mentre HL=5020 resta a 5CF8–5CF9. La CPU accede poi a frame più profondi per pulire la riga.',listed(0xC31D,0xC320),exact_margin_stack,priority=212)
add(0xD113,0xD11B,'Descrizione estesa · chiamata al riquadro','code','D118 chiama A277 prima di stampare il testo della stanza. Con LOOK e movimento diretti, l’ingresso nell’interprete F3C2 è a 5D58 o 5D54. Durante il viaggio in treno e all’arrivo del cab a Slater Street il frame osservato è 5D50. Nel secondo caso A277 non scende sotto 5D2E e conserva 5CF1. Nei chiamanti diretti misurati il disegno lascia intatto 5D00; Strachan lo legge con seed 137 durante l’attesa in cab.',listed(0xD113,0xD11B),picture_window,priority=211)
cab_narrow_clear=source(ROOT/'results/seed-and-saves/cab-narrow-clear-5d0c.json','Ultima scrittura osservata a 5D0C durante lo scorrimento stretto')
add(0xD658,0xD65B,'Passaggi · articolo dopo la copula nella descrizione del cab','code','La chiamata al nome del passaggio scarica is. Durante l’arrivo del cab con disegno, C388 usa il frame 5D20. Se la s occupa l’ultima colonna, C374 pulisce la nuova riga con frame del glifo 5D18.',listed(0xD658,0xD65B),cab_narrow_clear,priority=212)
victoria_midgame=source(ROOT/'results/seed-and-saves/native-victoria-midgame-stack.json','Frame del qualificatore del travestimento e della preposizione quando Watson sale sul cab')
add(0xC389,0xC38A,'Glifo · salvataggio del contatore della parola e dello shift del chiamante','code','Il frame 5D22 della descrizione breve del travestimento lascia B con il numero di caratteri ancora da emettere in 5D1F e C dello shift in 5D1E. Il giardiniere legge B=01 alle 02:43.',listed(0xC389,0xC38A),victoria_midgame,priority=212)
police_cab_stack=source(ROOT/'results/seed-and-saves/native-police-cab-stack.json','Scansioni, separatori e dizionario nella descrizione della carrozza della polizia')
add(0xC39D,0xC39E,'Glifo · salvataggi nella descrizione della carrozza','code','In LOOK nella carrozza, la g di carrying lascia i flag in 5D0E con frame 5D1A. Nei frame del testo del viaggio la scansione grezza di country resta in 5D27.',listed(0xC39D,0xC39E),police_cab_stack,priority=213)
add(0xC39C,0xC39E,'Glifo · salvataggio del byte grezzo e dei flag','code','Il frame 5D2A della o di into nell’annuncio di Watson lascia F=00 a 5D1E su C39D. La cuoca legge questo byte alle 10:20.',listed(0xC39C,0xC39E),victoria_midgame,priority=212)
victoria_afternoon=source(ROOT/'results/seed-and-saves/native-victoria-afternoon-stack.json','Descrittore a King’s Cross e puntatori video della descrizione del treno')
add(0xC38A,0xC38C,'Glifo · descrittore del testo e posizione video','code','A King’s Cross lo spazio al margine salva l’alto del descrittore 5575 a 5D25. Nella descrizione del treno, C38B conserva L in 5D20 durante la pulizia e in 5D26 durante la stampa della h di English.',listed(0xC38A,0xC38C),victoria_afternoon,priority=212)
add(0xC3B8,0xC3B9,'Glifo diviso · salvataggio dei flag della scansione','code','PUSH AF nel ramo con shift. Per l’ultimo spazio di C374 nella finestra a 18 colonne, SP=5D0E prima della PUSH. F=00 finisce a 5D0C e viene letto dal giardiniere alle 17:34.',listed(0xC3B8,0xC3B9),cab_narrow_clear,priority=212)
cab_change_margin=source(ROOT/'results/seed-and-saves/native-cab-change-margin.json','Glifi al margine e scorrimento durante il resto del cabbie')
add(0xC363,0xC379,'Schermo · svuotamento dell’ultima riga con glifi spazio','code','B è 18 o 36. C374 disegna gli spazi a partire da x=2 con passo 7; il margine sinistro rimane intatto. In modo stretto l’ultimo glifo raggiunge x=128, in modo largo x=254. Nel pagamento del resto a Lestrade la r di Inspector occupa l’ultima colonna con SP=5D2A. La pulizia usa 5D22 e lascia l’ultima scansione dello spazio a 5D17.',listed(0xC363,0xC379),cab_change_margin,priority=211)
picture_fill=source(ROOT/'results/seed-and-saves/native-picture-fill-residue.json','Colore dopo il riempimento nelle 14 immagini e lettura casuale nella partita')
add(0xF505,0xF50A,'Riempimento · ripristino dell’inchiostro a nero','code','La sentinella B0 chiude il riempimento. F507 salva 00 a F60B. Tutte le 14 immagini originali eseguono almeno un riempimento.',listed(0xF505,0xF50A),picture_fill,priority=212)
add(0xF60B,0xF60C,'Riempimento · colore di lavoro persistente','data','Valore iniziale 38. F490 imposta il colore del fill e F507 scrive 00 alla fine. Il giardiniere legge il byte al tick 530 con il seed 137.',[db(0xF60B,0xF60C,'Colore iniziale prima di disegnare')],picture_fill,priority=212)
add(0xF48E,0xF490,'Riempimento grafico · due flag delle corse vuote','data','F4AE azzera i due flag; F4CD e F4EC aggiornano quello della riga adiacente. L’eventuale valore residuo è ancora trattato come sconosciuto dal profilo nativo.',listed(0xF48E,0xF490),picture_window,priority=211)
add(0xA296,0xA2AA,'Grafica · svuotamento della finestra prima del disegno','code','Diciotto ritorni a capo, con A019 azzerato a ogni giro. Dopo D nella sequenza per Victoria, 4500 e 4506 sono già zero all’ingresso di C129, prima dell’interprete grafico.',listed(0xA296,0xA2AA),graphics_first_read,priority=113)
add(0xC329,0xC33E,'Schermo · larghezza dello scorrimento e copia dei pixel','code','C33C copia 32 byte per riga pixel con testo largo e 16 con testo stretto. Nella prima divergenza grafica durante D, solo questa copia cambia 4500 e 4506. In modo stretto C356 salta la copia degli attributi: C38A salva DE=5020, leggibile in 5CEF sul treno.',listed(0xC329,0xC33E),graphics_first_read,priority=210)
add(0xD2CB,0xD2DB,'Casualità · miscelazione dei due byte di memoria','code','D2CB somma il primo byte all’accumulatore. D2D0 applica XOR al secondo e D2D9 ripete se l’accumulatore non cambia. Per Strachan al tick 24, 4500/4506 vale 00/00 con grafica e 11/04 senza grafica.',listed(0xD2CB,0xD2DB),graphics_first_read,priority=210)
add(0xF19A,0xF1A8,'DOMAIN · verifica percentuale con la soglia','code','D29D estrae da 1 a 100 e conserva IX/IY della regola. F1A1 confronta la soglia in A034 con il risultato. Nella prima divergenza grafica, Strachan trova 81 oppure 3 contro la stessa soglia 10.',listed(0xF19A,0xF1A8),graphics_first_read,priority=210)
add(0xA25D,0xA277,'Grafica · disponibilità dell’immagine della stanza','code','A011 governa la ricerca. Nel corridoio 007 la chiamata avviene ma non attiva il riquadro. Nell’ingresso 006 e a Baker Street 005 trova la voce e chiama l’interprete.',listed(0xA25D,0xA277),graphics_profile,priority=102)
add(0xA277,0xA296,'Grafica · avvio dell’interprete della stanza','code','Con immagine disponibile, A281 pulisce l’area superiore, A284 passa al testo stretto e A28D richiama F3C2. Verificato con D, S e LOOK nelle prime stanze.',listed(0xA277,0xA296),graphics_profile,priority=102)
add(0xC129,0xC142,'Schermo · attivazione delle 18 colonne','code','C12A azzera il contatore di pagina e C12E imposta C128. La prima descrizione dell’ingresso lascia C128=1 e il contatore a 6 contro 5 nel profilo senza grafica.',listed(0xC129,0xC142),graphics_profile,priority=102)
add(0xC142,0xC15D,'Schermo · ripristino delle 36 colonne','code','C142 disattiva C128. OPEN DOOR dopo l’ingresso torna alle 36 colonne anche se l’hash della bitmap resta diverso tra i due profili.',listed(0xC142,0xC15D),graphics_profile,priority=102)
add(0xC4D1,0xC4E8,'DOMAIN · caricamento del modello dell’azione','code','L’ID già selezionato in A033 punta al modello tramite A2B1. Il percorso ordinario non riesegue l’analisi lessicale del comando del giocatore. In SIT IN il modello mantiene il riferimento a IN 450, che il lexer può altrimenti interpretare come VISIT 956.',listed(0xC4D1,0xC4E8),victory_trace,priority=101)
add(0xF053,0xF05C,'Strachan · sedersi o alzarsi','domain','Con l’argomento FF il gioco cerca un posto adatto o il contenitore attuale. Con il seed 255 Strachan si siede sul divano dei Brown alle 15:01 e si alza alle 15:03. Entrambe le azioni costano due minuti.',[db(0xF053,0xF057,'SIT IN con argomento implicito. Se riesce, riprende da F029.'),db(0xF057,0xF059,'GET OUT OF con argomento implicito. Alla ripresa prosegue da F059.'),db(0xF059,0xF05C,'Salto a F029 per il prossimo giro.')],victory_trace,priority=116)
add(0x681A,0x682A,'Testo · rifiuto di un ordine','data','Frammento compresso «Sorry, I cannot do that now». I delimitatori scaricano cannot/that dal buffer: la pulizia della riga e la scansione del glifo alimentano 5D23 e 5D29.',listed(0x681A,0x682A),victory_trace,priority=101)
add(0x7E45,0x7E65,'Testo · viaggio in treno attraverso la campagna','data','La parola English può andare a capo. Il descrittore di count (51F7) resta in A022/A023 durante la coda letterale di countryside, e Lestrade lo legge alle 18:47.',listed(0x7E45,0x7E65),victory_trace,priority=101)
add(0x7DE1,0x7E0B,'Testo · viaggio in cab per le strade di Londra','data','La variante serale salta al testo dei lampioni. Nella corsa diurna la pulizia della riga nel frame 5D2C lascia il byte video a 5D24; your lo lascia a 5D2A nel frame 5D32.',listed(0x7DE1,0x7E0B),victory_trace,priority=101)
add(0xB049,0xB09A,'Citazione implicita e ripristino del delimitatore','code','Apre un TALK implicito se manca il verbo, accoda il puntatore in 9FEC e cerca un token 90 con valore zero. Sul treno, dopo una citazione residua, la ricerca rilegge il terminatore appena convertito da B8D1.',listed(0xB049,0xB09A),victory_trace,priority=100,fields=[['B05E–B07C','Puntatore alla citazione','Accoda l’indirizzo del token successivo alla virgoletta.'],['B085–B097','Chiusura','La scansione originale può proseguire oltre il buffer. Nel caso osservato torna a 5B8B e B095 ripristina C0.']])
add(0xB8AA,0xB90E,'Parser della citazione e creazione della richiesta','code','Analizza la citazione in una lista temporanea. Accetta anche l’unità vuota restituita con stato 2. Converte C0 in 90 e accoda la richiesta; sugli altri errori libera la lista temporanea.',listed(0xB8AA,0xB90E),victory_trace,priority=100,fields=[['B8C1–B8D1','Unità vuota','Se il puntatore residuo precede un terminatore di riga, il terminatore diventa una virgoletta visibile al parser esterno.'],['B904–B90D','Rifiuto interno','Libera i nodi temporanei della citazione e ripristina la lista precedente. Il TALK esterno può ancora consumare un minuto.']])
add(0xAAEA,0xAB47,'Citazioni · soggetto e unità vuota','code','Quando il puntatore residuo cade su ME seguito da un punto, AAEA seleziona il modo 2. AB43 restituisce stato 2 e il nodo conserva il soggetto nello slot a offset 24.',listed(0xAAEA,0xAB47),victory_trace,priority=100)
add(0xB224,0xB259,'Resolver · arresto al primo candidato','code','Il flag B190 controllato da B238 arresta la ricerca al primo candidato ammesso. Con CLIMB INTO CAB di Mrs Jones, il cursore è 8BC9, riga del cab 30.',listed(0xB224,0xB259),victory_trace,priority=100)
add(0xB96B,0xB97F,'Richieste · cursore dell’argomento','code','B973 e B976 copiano B17E nel record della richiesta. Il valore può essere l’indice del candidato selezionato oppure il terminatore.',listed(0xB96B,0xB97F),victory_trace,priority=100)
add(0xB9AC,0xB9FA,'Richieste rifiutate · rilascio dei nodi','code','B9AC avanza la lista sintattica anche dopo rifiuto. B9D4 scrive il nuovo puntatore prima del rilascio. Nel caso FOLLOW ME di Mrs Jones il record liberato conserva una word zero.',listed(0xB9AC,0xB9FA),victory_trace,priority=100)
add(0xCBA7,0xCBBB,'Rifiuto dell’ordine e canale di stampa','code','Il bit 6 del contesto DOMAIN impedisce alcune azioni richieste. CBAF seleziona il canale superiore e CBB5 stampa 681A. La proiezione del renderer revoca il residuo a partire da 5D06.',listed(0xCBA7,0xCBBB),victory_trace,priority=100)
add(0xBA20,0xBA3E,'Destinatari delle affermazioni','code','BA28 e BA2F selezionano Watson e Lestrade. Per un altro attore il ritorno con carry lascia la richiesta in lista. Verificato con Mrs Jones durante il suo turno ordinario.',listed(0xBA20,0xBA3E),victory_trace,priority=100)
add(0xD026,0xD03B,'DOMAIN · ripristino degli argomenti di lavoro','code','D031 ripristina il cliente già selezionato dopo il predicato E6EA. Nella traccia delle 12:31 la scrittura temporanea identifica Holmes, quella finale Lestrade.',listed(0xD026,0xD03B),victory_trace,priority=100)
add(0xCA76,0xCA7F,'Movimento · annuncio di partenza da una regola','code','Il corpo di ricollocazione usa la notifica ordinaria. Il nome qualificato di Lestrade passa dai frame 5D2A e 5D38 e aggiorna il buffer delle parole.',listed(0xCA76,0xCA7F),victory_trace,priority=101)
add(0xCBEA,0xCC0B,'Movimento · notifica di arrivo da una regola','code','Se il destinatario è percepibile, CC07 stampa la notifica con l’attore ripristinato. Il ritorno a Scotland Yard da EA21 usa 5D28 per il prefisso Inspector.',listed(0xCBEA,0xCC0B),victory_trace,priority=101)
follow_pointer=source(ROOT/'results/seed-and-saves/native-victoria-follow-pointer.json','Intestazione della regola FOLLOW e lettura di CB2A')
add(0xE44C,0xE452,'FOLLOW · predicato di identità e risultato del bridge','code','E44C passa il controllo a E28D senza sostituire IX e IY nel caso ordinario. CB3B conserva l’intestazione E452 in CB2A–CB2B. Lestrade legge 52 durante la salita di Holmes sul cab a King’s Cross.',listed(0xE44C,0xE452),follow_pointer,priority=212)
victoria_evening=source(ROOT/'results/seed-and-saves/native-victoria-evening-stack.json','Buffer della notifica del treno e registri dello shift nell’ultimo viaggio')
add(0xC389,0xC38A,'Glifo · BC del chiamante nella descrizione del treno','code','Il glifo h di English usa il frame 5D2E. C389 lascia lo shift C a 5D2A e C39C lo salva di nuovo a 5D24 prima della scansione.',listed(0xC389,0xC38A),victoria_evening,priority=213)
arrival_word=source(ROOT/'results/seed-and-saves/native-arrival-word-buffer.json','Buffer di parola durante l’annuncio di arrivo di Watson')
add(0xCC07,0xCC0B,'Movimento · testo compresso dell’arrivo','code','CC07 passa 68ED ad A59F dopo aver ripristinato l’attore. Il nome e il verbo vengono scritti nel buffer da A9D7. Il verbo conserva il suffisso S nel buffer prima della conversione a video.',listed(0xCC07,0xCC0B),arrival_word,priority=212)
add(0xA9D7,0xA9D8,'Testo · scrittura del carattere nel buffer della parola','code','A9D7 scrive A nel byte puntato da HL. Durante l’arrivo al binario di Leatherhead, Watson lascia r in 5C0F scaricando enterS.',listed(0xA9D7,0xA9D8),arrival_word,priority=212)
add(0xCB12,0xCB28,'Movimento · annuncio di arrivo','code','CB22 seleziona il testo 68ED. Il qualificatore Inspector usa il frame 5D2C. Lo shift di colonna resta a 5D22 e 5D28: gli annunci successivi di Watson e della partenza del treno non li sovrascrivono.',listed(0xCB12,0xCB28),victory_trace,priority=101)
add(0xDD07,0xDD35,'Movimento · ritorno del record dell’attore','code','D237 lascia IX sul record dell’attore. D249 conserva entrambi gli indici: la cuoca alle 17:32 legge in CB28 il byte basso del record del giardiniere, dopo il suo movimento.',listed(0xDD07,0xDD35),victory_trace,priority=101)
add(0xDEE4,0xDF02,'Contenitori · capacità residua','code','Sottrae dalla capacità sia la dimensione del candidato sia il carico del contenitore, calcolato da D2ED. Un residuo nullo non è sufficiente.',listed(0xDEE4,0xDF02),victory_trace,priority=101)
add(0xE3B8,0xE3EA,'Veicoli · controllo di salita','code','E3B8 chiama E3F5 prima di verificare il contesto del conducente. Straker non sale sul cab pieno durante la corsa a Old Mill Road.',listed(0xE3B8,0xE3EA),victory_trace,priority=101)
add(0xE3F5,0xE40A,'Veicoli · preparazione del controllo di capacità','code','Recupera i record del candidato e del veicolo, poi usa la verifica comune DEE4.',listed(0xE3F5,0xE40A),victory_trace,priority=101)
add(0xEAC6,0xEACC,'Lestrade · passi vincolati durante l’inseguimento','domain','Tre operazioni di movimento verso nord con rifiuto degli ordini incompatibili. Il cursore riparte dal passo successivo dopo il rifiuto osservato sulla via del ritorno a Leatherhead.',listed(0xEAC6,0xEACC),victory_trace,priority=101)
delayed_inventory=source(ROOT/'results/seed-and-saves/native-victoria-delayed-inventory.json','Traccia della parola di Lestrade conservata durante il parsing di I')
add(0xDA6D,0xDA76,'Lexer · riscrittura del buffer della parola','code','Il suffisso lessicale riusa 5C0B. Per I, senza lettere dopo l’iniziale, DA75 scrive uno zero al primo byte. Il puntatore di uscita continua a includere la parola rimasta da Lestrade.',listed(0xDA6D,0xDA76),delayed_inventory,priority=212)
add(0xD719,0xD720,'Parser · reset del cursore, buffer parola conservato','code','D71A azzera il contatore e D71D chiama C142 per tornare a 36 colonne. Il puntatore A9B5 è ancora quello della parola in sospeso. D820 imposta la maiuscola prima del primo CR.',listed(0xD719,0xD720),delayed_inventory,priority=212)
add(0xC38C,0xC397,'Glifi · indice ROM diretto anche per il byte zero','code','Calcola 3C00 + 8 × codice, senza filtrare i caratteri sotto lo spazio. Il byte 00 legge 3C00–3C07: otto righe FF.',listed(0xC38C,0xC397),delayed_inventory,priority=212)
extra_look=source(ROOT/'results/victory-route/native-extra-look-verification.json','Variante LOOK aggiuntivo · nomi di locazione e inventario nel buffer condiviso')
add(0xD427,0xD438,'Nomi · qualificatori di locazioni e oggetti','code','D427/A815 decodifica il qualificatore prima del sostantivo. Nell’arrivo a Leatherhead, A9D7 scrive la d minuscola di leatherhead in 5C15. Le parole successive più corte conservano quel byte.',listed(0xD427,0xD438),extra_look,priority=230)
add(0xD531,0xD53C,'Inventario · descrittori originali dei nomi portati','code','D531 marca l’oggetto elencato, D536 azzera il modo dei qualificatori e D539 chiama D3D9. Il buffer condiviso conserva e e d di bloodstained anche dopo clothes.',listed(0xD531,0xD53C),extra_look,priority=230)
early_platform=source(ROOT/'results/victory-route/native-early-platform-graphics-verification.json','Variante naturale con ingresso anticipato al binario e finale 6B79')
add(0x9E48,0x9E74,'Finale di Victoria · Watson e Lestrade al fianco di Holmes','code','Confronta le posizioni degli aiutanti e sceglie 6AF3 se entrambi sono presenti, altrimenti 6B79. Il confronto con grafica nativa del seed 1 verifica entrambi i rami fino a mercoledì alle 20:12, cambiando gli ultimi tre input da I,I,E a E,I,I.',listed(0x9E48,0x9E74),early_platform,priority=229)
platform_seed1=source(ROOT/'results/seed-and-saves/native-victoria-look-leatherhead-1.json','Traccia del LOOK nella carrozza e del binario di Leatherhead con seed 1')
add(0xC398,0xC399,'Glifo · salvataggio dell’indirizzo video','code','Durante il LOOK della carrozza, C398 rimette HL sullo stack. Nell’ultima pulizia larga, frame 5D30, il byte alto resta a 5D29.',listed(0xC398,0xC399),platform_seed1,priority=228)
add(0xD438,0xD447,'Nomi · parola di dizionario del nome proprio','code','D442 chiama A815. Nel saluto di Lestrade, il decoder conserva nel buffer la n minuscola del nome Watson, indipendentemente dalla maiuscola a schermo.',listed(0xD438,0xD447),platform_seed1,priority=228)
add(0xA97C,0xA97F,'Dizionario · chiamata al lettore a cinque bit','code','Durante il LOOK del binario, la chiamata ad A990 per chronicle lascia il ritorno A97F in 5D24–5D25 accanto al puntatore al record della parola.',listed(0xA97C,0xA97F),platform_seed1,priority=228)
add(0xC2DF,0xC2E2,'Schermo · pulizia dopo l’ultima colonna e MORE','code','Nel rifiuto di Lestrade sul treno, la e di Lestrade riempie la riga stretta al limite di MORE. C306 ripristina la finestra larga. C2DF chiama C316 e C38A conserva DE=5A20 in 5D10–5D11 nel frame 5D16.',listed(0xC2DF,0xC2E2),platform_seed1,priority=228)
moving_police=source(ROOT/'results/seed-and-saves/native-victoria-moving-police-cab-1.json','Traccia della pulizia della riga e delle scansioni durante il viaggio nella carrozza della polizia')
add(0xC39C,0xC39D,'Glifo · salvataggio dello shift di colonna','code','Nella carrozza della polizia C39C e C3B7 conservano lo shift della pulizia prima di are in 5D22 (frame 5D2C) e della y di country in 5D28 (frame 5D32).',listed(0xC39C,0xC39D),moving_police,priority=227)
add(0xE604,0xE619,'Regole · confronto delle radici di contenimento','code','E607 ed E60F verificano la radice di attore e argomento con C863. C863 preserva IX, perciò CB37 conserva il record dell’argomento anche quando il confronto fallisce.',listed(0xE604,0xE619),moving_police,priority=227)
add(0xCB37,0xCB3B,'Regole · pubblicazione del puntatore IX','code','Il controllo E604 lascia IX sul record dell’argomento. In questa traccia CB37 pubblica 8CDC in CB28–CB29, letto dal giardiniere alle 15:44.',listed(0xCB37,0xCB3B),moving_police,priority=227)
train_board=source(ROOT/'results/seed-and-saves/native-victoria-train-boarding-1.json','Traccia della scansione del nome del treno mentre Watson sale')
add(0xC38A,0xC38B,'Glifo · salvataggio del riferimento alla parola','code','Nell’annuncio della salita sul treno, il frame 5D2C lascia DE=5C0B in 5D26–5D27. Il giardiniere legge il byte basso insieme al flag di scansione in 5D20.',listed(0xC38A,0xC38B),train_board,priority=219)
hail_talk=source(ROOT/'results/seed-and-saves/native-victoria-hail-talk-and-print-flag.json','Tracce del qualificatore, di TALK e del flag di stampa ROM')
add(0xC38B,0xC38C,'Glifo · indirizzo video salvato da HAIL e TALK','code','C38B salva HL per la m di hansom a $5030 e la e di the a $502C nel frame 5D2C. Il byte basso del primo e il byte alto del secondo alimentano il generatore.',listed(0xC38B,0xC38C),hail_talk,priority=219)
add(0x5C91,0x5C92,'P_FLAG · modo di stampa della ROM','workspace','L’avvio normale con grafica attiva lascia il flag di stampa zero. Il cocchiere lo legge prima della corsa a Victoria.',[],hail_talk,status='partial',priority=110)
note_station=source(ROOT/'results/seed-and-saves/native-victoria-note-and-station-dictionary.json','Tracce del carattere della nota e del puntatore di chronicle')
add(0xA990,0xA991,'Dizionario · salvataggio di DE nel lettore a cinque bit','code','A990 conserva DE. Nel LOOK del binario 2, il nome di chronicle entra da A97C e lascia il puntatore 5F6A in 5D22–5D23. Watson legge il byte alto.',listed(0xA990,0xA991),note_station,priority=217)
add(0xA9D7,0xA9D9,'Testo · caratteri prima della conversione video','code','A9D7 scrive il carattere grezzo al puntatore A9B5. Nel testo della nota 8158 conserva l minuscola in 5C0B, mentre AA14 usa A851 per renderla maiuscola.',listed(0xA9D7,0xA9D9),note_station,priority=217)
hail_room_scans=source(ROOT/'results/seed-and-saves/native-victoria-hail-and-room-scans.json','Tracce delle scansioni di hails e exits')
add(0xC39D,0xC39E,'Glifo · AF della scansione, con diverse profondità','code','Salva F e A nelle colonne allineate. In The del cocchiere usa 5D1C–5D1D. Nella s finale di exits il frame 5D30 scrive 5D24–5D25; la cuoca usa F.',listed(0xC39D,0xC39E),hail_room_scans,priority=216)
add(0xC3B8,0xC3B9,'Glifo · ultima scansione a cavallo di due byte','code','Salva AF in 5D1E–5D1F per la s di hails (frame 5D2A), in 5D22–5D23 per lo spazio dopo china (frame 5D2E) e in 5D24–5D25 per la pulizia dopo hansom (frame 5D30).',listed(0xC3B8,0xC3B9),hail_room_scans,priority=217)
exit_ref=source(ROOT/'results/seed-and-saves/native-victoria-last-exit-reference.json','Traccia del riferimento del dizionario lasciato dall’ultima uscita')
add(0xD6A0,0xD6B1,'Uscite libere · ultimo riferimento del dizionario','code','D5FB seleziona una parola direzionale. A887, chiamata da D6A6, salva il riferimento in A022–A023. A414 appende il punto senza sostituirlo. A Basil, west lascia 0992.',listed(0xD6A0,0xD6B1),exit_ref,priority=213)
disguise_separator=source(ROOT/'results/seed-and-saves/native-victoria-disguise-separator.json','Traccia della scansione dello spazio dopo china')
add(0xC3B8,0xC3B9,'Glifo · AF della scansione dello spazio dopo china','code','Nella descrizione breve di D1B2, lo spazio fra china e man entra in C388 a 5D2E. Nella scansione finale C3B8 salva F a 5D22 e A a 5D23.',listed(0xC3B8,0xC3B9),disguise_separator,priority=216)
hail_name=source(ROOT/'results/seed-and-saves/native-victoria-hail-name.json','Traccia del qualificatore e del nome del cab durante HAIL')
add(0xD427,0xD42A,'Nomi · qualificatore del veicolo durante HAIL','code','Percorre il qualificatore originale. La m di hansom scritta da A9D7 resta in 5C10 dopo cab e dopo il punto.',listed(0xD427,0xD42A),hail_name,priority=212)
add(0xD445,0xD448,'Nomi · nome finale del veicolo durante HAIL','code','Emette il nome cab dopo il qualificatore. Il nuovo buffer sovrascrive solo la parte iniziale del buffer della parola.',listed(0xD445,0xD448),hail_name,priority=212)
cab_choice_clock=source(ROOT/'results/seed-and-saves/native-victoria-cab-choice-clock.json','Traccia della battuta casuale del cocchiere e del buffer dell’orologio')
add(0xA5B6,0xA5B9,'Testo · ritorno vivo durante il selettore del cocchiere','code','CALL A5C4 salva A5B9. Nel SAY del cabbie con 6830 e frammento 6BAC, la cornice lo colloca in 5D6C–5D6D e il selettore 6918 legge il byte alto.',listed(0xA5B6,0xA5B9),cab_choice_clock,priority=212)
add(0xBF6E,0xBF79,'Orologio · buffer di undici caratteri letto dal generatore','data','BF79 riscrive giorno, ora, minuti e indicatore am/pm. A071 lo chiama prima delle visite degli attori. Il cocchiere legge BF70=n di Mon alle 13:48.',listed(0xBF6E,0xBF79),cab_choice_clock,priority=212)
add(0xBF79,0xBFD9,'Orologio · composizione dal calendario','code','Compone undici byte. BFC6 usa il giorno moltiplicato per tre senza modulo; BFB0 converte ora e minuti in due cifre.',listed(0xBF79,0xBFD9),cab_choice_clock,priority=212)
waiting_speech=source(ROOT/'results/seed-and-saves/native-cab-waiting-speech.json','Prova ABI e scansione naturale della domanda del cocchiere')
add(0xC39D,0xC39E,'Glifo · salvataggio AF della riga allineata','code','Durante la domanda del cocchiere, l’ultima e di The entra a 5D28. C39D salva F e A a 5D1C–5D1D. Il giardiniere usa F a Camden Street; lo stesso PUSH salva 5D1E nel frame 5D2A di into.',listed(0xC39D,0xC39E),waiting_speech,priority=215)
add(0xCDA1,0xCDBF,'DOMAIN · annuncio con destinatario e testo', 'code','CDA7 salva il puntatore al testo. CDB9 passa la cornice 6830 ad A59F. Le 88 prove controllate all’ingresso CDB6 conservano 5D1A–5D1D. Nella domanda naturale 6830/6C1B a Camden Street, la e finale di The salva AF in 5D1C–5D1D.',listed(0xCDA1,0xCDBF),waiting_speech,priority=212)
add(0xE6BE,0xE6E6,'Cab · richiesta di pagamento e stampa della tariffa','code','E6CF stampa il frammento 6BB7. Il testo conserva E del buffer a 5D1E; quando guv’nor non entra nella riga, C374 usa il frame 5D30 e la scansione dello spazio salva F a 5D24.',listed(0xE6BE,0xE6E6),victory_trace,priority=100)
add(0xE6EA,0xE6F6,'Cab · presenza del passeggero','code','Verifica che il passeggero sia a bordo. E6F0 scrive il passeggero enumerato; D031 ripristina il cliente già legato al turno del cabbie.',listed(0xE6EA,0xE6F6),victory_trace,priority=100)
add(0xE710,0xE72F,'Cab · avvertimento per il debito','code','E725 stampa sotto un AF supplementare. Nella traccia a Portman Street il renderer C39D/C3B8 raggiunge 5D0E; il modello revoca il residuo temporaneo fin dove la provenienza non è proiettata.',listed(0xE710,0xE72F),victory_trace,priority=100)
add(0xD16B,0xD1B2,'Arrivo · descrizione generica del veicolo','code','D187 usa il veicolo come soggetto temporaneo. A Camden Street il nome del cab va a capo e C374 raggiunge 5D0E dal frame 5D1A.',listed(0xD16B,0xD1B2),victory_trace,priority=100)
add(0xD1B2,0xD1DA,'Arrivo breve · luce e nome della stanza','code','D187 stampa il qualificatore del personaggio travestito nel frame 5D22. Il nome della stanza usa D1C6; il ritorno a capo successivo conserva i byte 5D1A–5D21. Lo spazio di separazione usa il frame 5D2E.',listed(0xD1B2,0xD1DA),victory_trace,priority=100)
add(0xD53C,0xD562,'LOOK · contenitori e nome del cab','code','Lo spazio fra il qualificatore e il nome del cab entra nel renderer a 5D26. AF e BC dell’ultima scansione restano a 5D1A–5D1D anche dopo il congedo 6BF6 su una riga libera. La cuoca e il giardiniere leggono 5D1A e 5D1C.',listed(0xD53C,0xD562),victory_trace,priority=100)
add(0xD68C,0xD6B8,'Uscite visibili · direzioni e stampa','code','Il frammento 68FE fa scaricare la parola exits. Durante l’arrivo in cab a Camden l’ultimo glifo s resta nel frame 5D24. La cuoca legge i flag della scansione a 5D18 nove minuti più tardi.',listed(0xD68C,0xD6B8),victory_trace,priority=100)
add(0xE18A,0xE1A3,'Mrs Jones · registrazione della testimonianza','code','Con il tema 16, 17 o 67, E19D imposta il bit 1 di 9996. Nel percorso originale con entrambe le deduzioni, la testimonianza segue la confessione alle 13:19 e precede l’accettazione di Lestrade alle 13:53.',listed(0xE18A,0xE1A3),victory_trace,priority=100)
add(0x9981,0x9997,'Prova dell’omicidio di Tricia Fender','data','Albero della deduzione su Mrs Jones. Nel percorso originale i due bit delle premesse si attivano durante i dialoghi delle 13:19 e 13:21. Lestrade conferma la conclusione alle 13:53.',listed(0x9981,0x9997),victory_trace,priority=100,fields=[['9984','Conclusione','Bit 1 impostato dall’accettazione di Lestrade.'],['9992','Confessione','E1CF imposta il bit 1 durante il cambio d’identità.'],['9996','Testimonianza','E19D imposta il bit 1 quando viene raccontato un tema ammesso.']])
add(0x9E4A,0x9E6A,'Victoria · scelta del finale','code','Il selettore controlla la stanza di Holmes contro le stanze di Watson e Lestrade. Nel percorso originale di mercoledì alle 20:12, con entrambi presenti al binario 1, stampa 6AF3. Nella diramazione con Lestrade già uscito stampa 6B79.',listed(0x9E4A,0x9E6A),victory_trace,priority=100)
add(0x994D,0x9965,'Informazioni · parole dei predicati','data','Undici riferimenti little endian a parole del dizionario seguiti da una word zero. Il parser e il sistema delle affermazioni usano la stessa tabella immutabile; il generatore legge 994E sabato alle 09:15.',listed(0x994D,0x9965),source(ROOT/'results/information/information.asm','Predicati delle affermazioni'),priority=155)
add(0xA851,0xA852,'Testo · maiuscole forzate','data','Flag persistente. Il token 1B lo inverte anche nel testo fuori scena. AA59 lo legge prima del flag di inizio frase A026.',listed(0xA851,0xA852),source(ANALYSIS/'testo/text.asm','Disassemblato del testo originale'),priority=155)
add(0xA852,0xA85C,'Testo · inversione delle maiuscole forzate','code','Il dispatcher A593 invoca questa routine per il token 1B. XOR 01 cambia il flag; XOR A restituisce Z al dispatcher senza emettere testo.',listed(0xA852,0xA85C),source(ANALYSIS/'testo/text.asm','Disassemblato del testo originale'),priority=155)
add(0xA85C,0xA880,'Testo · suffissi delle parole','data','Nove record da quattro byte. Il byte 08 arretra nel buffer prima di aggiungere il suffisso. Gli zeri di riempimento fanno parte dei record letti dal generatore.',listed(0xA85C,0xA880),source(ANALYSIS/'testo/text.asm','Disassemblato del testo originale'),priority=155)
add(0xA24D,0xA25D,'Dizionario · due tabelle degli articoli','data','Due serie da quattro riferimenti little endian. A7EB sceglie la tabella secondo il canale e il tipo di annuncio. Il generatore legge A24E direttamente sabato alle 09:19.',listed(0xA24D,0xA25D),source(ANALYSIS/'testo/text.asm','Tabelle degli articoli del testo'),priority=155)
add(0xDA32,0xDA34,'Lexer · limite del gruppo alfabetico','data','DA54 scrive la word little endian 5DBF più l’offset del successivo gruppo non vuoto nell’indice 5D80. La punteggiatura e i numeri validi restano nel percorso DAC6. Dopo UNTIL il limite del gruppo U è 670A; il giardiniere legge 0A giovedì alle 10:16.',listed(0xDA32,0xDA34),source(ANALYSIS/'parser/parser.asm','Disassemblato del parser originale'),priority=155)
add(0xA033,0xA036,'DOMAIN · operandi della visita in corso','data','CE3B–CE62 risolve i due parametri di una regola; FF indica un argomento assente. F19A può leggere questi byte durante la propria estrazione. 9CF3 aggiorna separatamente il destinatario A034 prima di un incontro.',listed(0xA033,0xA036),source(ROOT/'results/brown-to-ending/brown-to-ending.asm','Analisi del ramo passivo Brown'),priority=155)
add(0xA02B,0xA02D,'Parser · cursore del prossimo token','data','Word little endian. AEA4 la avanza oltre il token appena letto. Per WAIT UNTIL 11PM resta 5B8B mentre A029 punta al punto B0 in 5B8A. Watson legge il byte basso giovedì alle 09:32. Il valore è restituito dal parser prima della gestione dell’attesa, sia in una chiamata sincrona sia con ripresa a ogni minuto.',listed(0xA02B,0xA02D),victory_trace,status='partial',priority=101)
add(0xAE7F,0xAEA9,'Parser · lettura del token e avanzamento','code','AE82 salva l’inizio in A029. AEA4 salva il prossimo token in A02B. Il punto B0 usa un solo byte.',listed(0xAE7F,0xAEA9),victory_trace,priority=101)
add(0xD780,0xD79D,'Parser · ingresso e restituzione del cursore','code','D78B inizializza A02B dal cursore di riga. D797 lo rilegge al ritorno del parser e D79A aggiorna il cursore di riga.',listed(0xD780,0xD79D),victory_trace,priority=101)
add(0x9A59,0x9A74,'Deduzione Tricia · allontanamento e risposta','code','Sposta Mrs Jones fuori scena, conferma il bit 1 a 9984 e stampa 6FCA. La risposta singola osservata conserva BC del precedente elenco a 5D12–5D13.',listed(0x9A59,0x9A74),victory_trace,priority=101)
add(0xD526,0xD53C,'Elenco visibile · nome dell’entità','code','D531 marca l’entità come vista e D539 richiama il formatter del nome. Nel denaro di Lestrade, l’ultima lettera di some lascia C e B del chiamante in 5D12 e 5D13.',listed(0xD526,0xD53C),victory_trace,priority=101)
add(0x9EA2,0x9EA4,'Vendita dei piani · intestazione DOMAIN','data','Intestazione della regola invocata da EAB3. Il corpo inizia in 9EA4.',listed(0x9EA2,0x9EA4),victory_trace,priority=101)
add(0x9EA4,0x9EC0,'Vendita dei piani · scelta del finale','code','Controlla il bit 1 dei record 9973 e 9981. Se entrambi sono confermati sceglie 6ABD. Negli altri casi 9E74 riceve 6A33.',listed(0x9EA4,0x9EC0),victory_trace,priority=101)
add(0xEAA9,0xEAB6,'Lestrade · innesco del finale della vendita','domain','Lestrade viene spostato fuori scena. EAAD aspetta le 10 e EAB3 chiama la regola 9EA2.',listed(0xEAA9,0xEAB6),victory_trace,priority=101)
add(0xEA25,0xEA5F,'Lestrade · condizioni per l’inseguimento','domain','Lestrade attende la deduzione sui piani e quella sul luogo della vendita. Quando sono confermate, EA5B lo manda a ovest e EA5D avvisa Straker. Percorso originale verificato da Scotland Yard a Old Mill Road.',listed(0xEA25,0xEA5F),victory_trace,priority=100)
add(0xEF7A,0xEF8C,'Basil · ultimi spostamenti verso il binario','domain','Prende un cab per Buckingham Palace Road, passa per l’atrio di Victoria e arriva al binario 1. EF83 prova la compresenza con Holmes prima di invocare 9E48. Nel percorso originale lo scarto di due minuti all’ingresso nel binario distingue i due finali.',listed(0xEF7A,0xEF8C),victory_trace,priority=100)
add(0xA040,0xA068,'Avvio · schermo, scelta grafica e seed','code','Prepara la sessione, imposta lo stack a $5D80, legge la scelta grafica e inizializza l’accumulatore casuale dal registro R.',listed(0xA040,0xA068),sid,priority=100)
sid=source(ANALYSIS/'entita/results/entities-semantics.asm','Formato dei modelli delle azioni')
add(0x8259,0x840B,'54 modelli lessicali delle azioni','data','Record da 8 byte: quattro word lessicali con metadati nei nibble alti. Una word zero chiude la tabella. I nibble non fanno parte degli offset del dizionario.',listed(0x8259,0x840B),sid,priority=100)
sid=source(ROOT/'src/random.mjs','Algoritmo del generatore casuale condiviso')
add(0xD29D,0xD2ED,'Generatore casuale · seed, cursore e memoria','code','Algoritmo condiviso per contatori, dialoghi e decisioni. Mescola lo stato corrente con byte della memoria. La formula è ricostruita; alcuni ingressi mutabili rimangono sconosciuti, quindi questo non certifica ogni sequenza futura.',listed(0xD29D,0xD2ED),sid,priority=100)

sid=source(ROOT/'src/record-arena.mjs','Arena dei record dinamici')
add(0x9570,0x9860,'Arena dei record dinamici · 752 byte','data','Blocco di allocazione delle liste di contesti, richieste, sintassi, segnali e fatti. Il layout varia durante la partita. I byte mostrati sono soltanto l’inizializzazione del nastro.',[db(a,min(a+16,0x9860),'Area dinamica, non istruzioni CPU')for a in range(0x9570,0x9860,16)],sid,priority=100,fields=[['Blocco allocato','3 + N','Dimensione totale (1), link di lista (2), payload N'],['Blocco libero','4 + …','Dimensione word, puntatore word al prossimo blocco libero'],['Liste','variabile','Contesti 7 B, richieste 8 B, sintassi 30 B, contatori e segnali 2 B'],['Sintassi +00','2','Verbo: AB7C/AC17 sovrascrivono anche il nodo intermedio prima della nuova allocazione'],['Record liberati','variabile','Il payload non viene azzerato dalla liberazione; i residui restano ingressi del generatore casuale']])
sid=source(ANALYSIS/'cab/results/cab-data.json','Rete statica dei percorsi dei cab')
routes=game['cab']['routes'];route_bytes=bytes([v for r in routes for v in [r['source'],r['target'],r['duration']]]+[255]);assert mem[0x9B7F:0x9B7F+len(route_bytes)]==route_bytes
add(0x9B7F,0x9B7F+len(route_bytes),'Percorsi dei cab · sorgente, destinazione, durata','data','Triplette di ID locazione e costo del tragitto. Le modalità rapide applicano la propria regola; non si deduce una nuova rete da coordinate grafiche.',[db(0x9B7F+i*3,0x9B82+i*3,f"Da {r['source']} a {r['target']}: durata {r['duration']}")for i,r in enumerate(routes)]+[db(0x9B7F+len(route_bytes)-1,0x9B7F+len(route_bytes),'Terminatore FF')],sid,priority=100)

sid=source(ROOT/'src/random-display.mjs','Proiezione dei buffer e dei campi temporanei')
for a,b,title,note in [(0x5B00,0x5B81,'Buffer del comando','Editor: caratteri ASCII normalizzati e CR; la coda riusa i byte del loader.'),(0x5B81,0x5C00,'Buffer dei token','Tipi e valori lessicali, citazioni e puntatori; alcuni ingressi possono sovrapporre i buffer.'),(0x5C0B,0x5C8B,'Buffer della parola in uscita','Buffer riutilizzato: svuotarlo non cancella tutti i byte. I letterali delle conversazioni fuori scena scrivono ancora nel buffer, a differenza delle parole di dizionario. A 5C10–5C1D la ROM copia inizialmente quattordici byte della mappa dei canali: sono conservati solo fino alla prima sovrascrittura del gioco.'),(0x5CEC,0x5D80,'Stack e area temporanea del gioco','Layout dipendente dai chiamanti; soltanto alcuni residui AF/BC e frame della stampa sono ricostruiti. Nessuna immagine RAM completa è certificata. La stampa C388 lascia indirizzo video, shift, ultima scansione e campi del chiamante; i nuovi dossier distinguono campi ricostruiti e revocati, senza una copia RAM di riserva.')]:
 add(a,b,title,'workspace',note,[],sid,status='partial',priority=100,fields=([['5D02','F della scansione durante il ritorno a capo','Nel cortile, il frammento 68E4 provoca il flush di door. con frame 5D14. C374 pulisce la riga con frame 5D0E e C3B8 scrive 5D02.'],['5D0E–5D11','Workspace sotto l’avvertimento del cabbie','E725 conserva un AF aggiuntivo. C39D/C3B8 hanno scritto 00 a 5D0E nel viaggio da Portman Street, tick 1728. Il modello revoca i residui precedenti in questo ramo.'],['5D18','F della scansione nel frame 5D24','Arrivo a Camden al tick 1803. C3B8 salva i flag dell’ultimo glifo di exits. La cuoca legge il byte al tick 1812. Il valore deriva dalla colonna e dallo shift del glifo.'],['5D15','A della scansione nel frame5D20; altri frame hanno ruoli distinti','C39D/C3B8: ottava riga grezza del font. TELL di MrsJones95 prima del destinatarioYOU scarica TO: ultimo glifo o,frame5D20,tick1472. Lettura cuoca9 al1519. HAIL DOMAIN invisibile non lo sovrascrive (SPmin5D4E); oldSAVE assente restaunknown. Altri frame:16=A chiamante,18=B chiamante,1A=D descrittore,1C=H video,1E=B scansione. Nessuno zero globale'],['5D30','F o altro registro: identità del frame necessaria','Frame5D32 salva F del CP0D del chiamante (q=26,n=10); clearC374 usaF54. Frame34=C chiamante,36=E descrittore,38=L video,3A=C scansione,3C=F scansione. CALL realeC374/frame30 lascia77. BC/return o chiamante ignoti revocano; vecchiSAVE assenti restanounknown.I byte 2B–31 hanno ulteriori ruoli nei nuovi contratti'],['5D25','A del carattere nel passaggio; sei ruoli secondo il frame','Nuovo frame5D26 del prefisso del passaggio:C388/PUSH AF salva A,codice del carattere emesso,indipendente daF a24. Writer naturale:Holmes0,n di plain,AF6E0A,tick1653/Tue11:32;giardiniere8 legge110 al3102/Wed11:41.904store su24/25(452 per byte),zero transizioni non classificate;nessun ulteriore store rispetto alla traccia precedente fermata al3012.1296ABI originali del glifo riutilizzate;test del modello su96codici supportati,nessun110 globale.720geometrie originali,290 valori noti coincidenti;720arrivi propri semplici e129rifiuti provati preservano. Clear profondi,wrap finale e nomi successivi non proiettati revocano;oldSAVE assente resta ignoto anche se24 è noto. Frame C388:5D26=A chiamante;5D28=B chiamante;5D2A=D descrittore;5D2C=H video;5D2E=B scansione prima diDJNZ;5D30=A ottava riga grezza del font. CALL realeC374 con frame5D24 lasciaC3 del returnC377. BC o return link ignoti revocano la proprietà; vecchi LOAD senza25 restano sconosciuti anche con24 noto. Nessuno zero catturato come fallback;2B ha un contratto indipendente'],['5D2A','L della posizione video nel frame verificato','Con ingresso C388 a5D32, C38B/C398 salva il byte basso di5020+floor((2+7*colonna)/8). Altri frame conservanoF/C chiamante, E descrittore, C shift o F scansione; CALL realeC374 con frame5D2A lascia77. Old LOAD senza2A resta sconosciuto anche con29 noto. Non inferire53 da una registrazione;2B ha un contratto indipendente'],['5D29','B della scansione o alto di altri registri','Nel frame5D32 dello spazio dopo plain, C39C/C3B7 salva B prima di DJNZ. Ultimo B=1, Holmes al tick1653. Il giardiniere legge il byte al3469 senza ulteriori scritture. Il ramo allineato conserva il valore di C39C. Gli arrivi lo conservano con riga fresca e margine prima del MORE. Altri frame: A/B del chiamante,D descrittore,H video,A del font. CALL realeC374/frame5D28 lasciaC3. OldLOAD assente restaunknown anche con28 noto;25 ha un contratto distinto per il byte alto'],['5D1A / 5D1B','F / A, provenienza condizionata','Con frame glifo5D26: flag e ottava riga non allineata del font. Il nuovo dossier verifica il chiamante della pulizia del prefisso qualificato'],['5D1B','altri frame','Con frame5D24 conserva B=1; le stampe prive di contratto revocano la proprietà. Nessun valore iniziale mostrato come stato corrente'],['5D1C','C dello shift nel frame verificato','Con frame5D26: (2+7*colonna)&7. D60B/D658 scarica il qualificatore plain prima di door; ultimo n,colonna21,tick1653/Tue11:32,writerC3B7,lettura giardiniere8 al2156/Tue19:55.720ABI passaggi movimento/LOOK. CBC2 ordinaryAction con persona propria semplice preserva1A–1D; nomi composti hanno controesempi. Errori direzionali e EXAMINE semplice assente senza prosa:129ABI completi. Altri chiamanti revocano; oldSAVE assente restaunknown.5D1D=B indipendente,nessun5 globale'],['5D1D','B salvato nel frame verificato','Frame5D26: contatore della scansione salvato PRIMA di DJNZ, ultimo valore1. Non è un valore globale: gli altri frame conservano A del chiamante, B del chiamante, descrittore, indirizzo o byte del font. GO TO verificato preserva; vecchi LOAD restano sconosciuti'],['5D21','D del descrittore nel prefisso del passaggio','C38A/PUSH DE,frame5D26,n di plain,DE5C0B,Holmes0,tick1653/Tue11:32;giardiniere8 legge92 al3288/Wed14:47. Traccia3020store su20–27 identica alla precedente fino alla lettura successiva,zero transizioni non classificate. DerivareD dal parametro completo,non daE20/92;144varianti originali del descrittore. LOOK/remote/container ecaller sconosciuti esclusi;oldSAVE assente restaignoto'],['5D20','E del descrittore nel prefisso del passaggio','C38A/PUSH DE,frame5D26,n di plain,DE5C0B,Holmes0,tick1653/Tue11:32;cuoca9 legge11 al3195/Wed13:14. Derivare dal parametro effettivo,non dal vicinoD o da0B fisso.144varianti del descrittore e1296ABI dei ruoli.26 ha un contratto distinto per lo spazio successivo. Scene root dopo movimento;LOOK/remote/container e caller non verificati restano ignoti. OldSAVE assente restaunknown,21 non introdotto'],['5D1F','H del video nel prefisso qualificato del passaggio','D658/C388 SP5D26: C38B/C398 salva H di5020+floor((2+7*colonna)/8). Ultimo n di plain,Holmes0,tick1653/Tue11:32;cuoca9 legge80 al2566/Wed02:45.974store senza transizioni nonclassificate,720ABI passaggi. Arrivi ordinaryAction propri semplici e129rifiuti provati preservano il byte;LOOK,remote,container,nomi composti e altri errori revocano. Frame5D2A ha inveceA del font,nonH. OldSAVE assente restaunknown;1E rimane indipendente,nessun80 globale'],['5D1E','L video nel passaggio; altri ruoli secondo il frame','Nuovo frame5D26:C38B/C398 conserva L di5020+floor((2+7*colonna)/8). Ultimo n di plain,colonna21,Holmes0,tick1653/Tue11:32;giardiniere8 legge50 al3012/Wed10:11.974store su1E/1F(487 per byte),zero transizioni non classificate.720geometrie originali:290valori noti coincidenti,L assume19valori. Proprietà indipendente da1F e24;nessun50 iniziale né riparazione oldSAVE. Frame5D2A: C39D salvaF diINC H; C3B8 salvaF diDEC/INC C. Calcolo daindirizzo video/shift, non0 di default. Altri frame conservanoF/C del chiamante,E del descrittore,L video,C scansione. GO TO verificato preserva; old LOAD assente resta sconosciuto'],['5D28','Offset C della scansione, incluso lo spazio di passaggio','Nel frame5D32 dello spazio dopo il qualificatore, C39C e, con offset nonzero, C3B7 salvano (2+7*colonna)&7. Colonna22:4. Il campo resta distinto da AF26/27 e B29. Frame5D32 del prefisso proprio della destinazioneCE13: C39C/C3B7 conservano(2+7*colonna)&7. Non un2 globale. RamoC0 saltaC3B7. OldLOAD assente restaunknown anche con27 noto;25 ha sei ruoli distinti per il byte alto;29 ha un contratto B distinto'],['5D27','A grezzo del font: spazio del passaggio e altro nome verificato','Nuovo caller:spazio dopo plain,frame5D32,colonna22,descriptor526E,C3B8/AF0000,tick1653/Tue11:32;giardiniere8 legge0 al3288. Il byte viene dal font prima delle rotazioni,non dal pixel/codice32 o daF26. Traccia estesa invariata3020store,zero transizioni non classificate.27 ha lo stesso limite di riga nuova e counter+2<15 verificato indipendentemente;vecchiSAVE assenti restanoignoti anche con26 noto. Frame5D32 del prefisso proprio della destinazione CE13: C39D/C3B8 salvano glyph[7] prima dello shift. Non il byte della bitmap e non F di26: t=0,q=6,underscore=255. OldLOAD assente restaunknown;25 ha sei ruoli distinti per il byte alto;29 ha un contratto B distinto;28 ha il contrattoC della scansione'],['5D26','F della scansione dello spazio del passaggio o del nome locazione','Nuovo chiamante:spazio dopo plain,frame5D32,colonna22,descriptor526E,C3B8/AF0000,tick1653/Tue11:32,cuoca9 legge0 al3195/Wed13:14. Calcolo daINC H e shift,non0 iniziale.300controlli riga fresca counter0..14;20dei720arrivi propri su riga parziale alterano26. Runtime:riga nuova,buffer vuoto,nome cheentra,counter+2<15. Il prefisso Inspector richiede un qualificatore nel record; il probe CBC2 senza qualificatore stampa Lestrade. Altri caller,wrap eMORE non proiettati revocano;27 non introdotto,oldSAVE assente resta ignoto. Il prefisso proprio della destinazione nell’ordine CE13 usa frame5D32 e sovrascriveC del precedente nome attore5D2A. C3B8 salvaF della scansione; il sostantivo finale rimane nel buffer. OldLOAD assente restaunknown;25 ha sei ruoli distinti per il byte alto;29 ha il contratto B della scansione;28 ha il contrattoC della scansione;27 ha un contratto distinto perA del font'],['5D24','F chiamante nel passaggio; E descrittore in altro frame','Nuovo frame5D26:C388 conserva F del CP0D del canale superiore(C2C6/C2EE). Ultimo n di plain,AF6E0A,Holmes0,tick1653/Tue11:32;giardiniere8 legge10 al3012/Wed10:11 nella stessa estrazione di1E.904store su24/25(452 per byte),zero transizioni non classificate. CP indipendente256casi,glifi supportati confrontati; q26/n10,non10 globale.720geometrie,290valori noti;arrivi propri semplici720/1512 e rifiuti129/138 preservano. Scrolling,wrap finale e nomi successivi non proiettati revocano;vecchiSAVE assenti restano ignoti. Frame5D2A: C38A salvaDE prima del puntatore al font. Byte basso del descrittore fornito dal chiamante; buffer parola5C0B, non valore globale0B. Altri frame conservanoF/C chiamante,L video,C/F scansione. Old LOAD assente resta sconosciuto;5D25 ha sei ruoli distinti per il byte alto;5D29 ha il contratto B della scansione;5D26/5D27 hanno contratti distinti nel nome locazione'],['5D23','Sei ruoli: B del chiamante nel passaggio verificato','Nuovo frame5D26:C389 conserva B,numero di caratteri rimanenti fornito daA9F5. Ultimo n di plain,tick1653/Tue11:32,letto dalgiardiniere8 al2926/Wed08:45.554 scritture su22/23 (277 per byte), nessuna transizione non classificata. Non1 globale:ABI conB3/7. Altri frame24=A chiamante,28=D descrittore,2A=H video,2C=B scansione,2E=A font. Scrolling C316 può riscriverlo dalprologo:percorsi non proiettati revocano.720 ABI passaggi:290 valori noti coincidenti;1296 ABI glifo riutilizzate. Wrap finale e nomi successivi non proiettati revocano. Vecchi SAVE assenti restano ignoti;22 indipendente'],['5D22','C del chiamante nel passaggio; L video in altro frame','Con frame5D26, C389 salva C = (2+7*colonna)&7 mentre viene emesso il qualificatore. La n di plain alla colonna21 lascia5. Con frame5D2A: (5020+floor((2+7*colonna)/8))&FF. Il prefisso del nome dell’attore nell’ordine682A salva HL a C38B/C398; gli altri chiamanti revocano, vecchi LOAD rimangono sconosciuti. 5D23 ha un contratto H indipendente;5D24 ha il proprio contratto E;5D25 ha sei ruoli distinti per il byte alto;5D29 ha il contratto B della scansione;5D26/5D27 hanno contratti distinti nel nome locazione']]if a==0x5CEC else [['5C13','Nono byte del buffer di parola','La listaD526/D3D5 del salotto scrive bloodstained da4109: i alposto8,Holmes0,tick1651/Tue11:30. Clothes e parole più corte lasciano la coda; cuoca9 legge105 al1882/Tue15:21. Derivare dal dizionario e dalla sequenza grezza, non dal testo maiuscolo visibile o da un105 fisso. Elenchi a terra, inventari e contenitori condividono il formatter; nomi non corrispondenti restanounknown. LOAD preserva i byte e non riempie assenze vecchie']] if a==0x5C0B else None))

# Runtime-only fields are shown without inferring their current value from
# the static tape. Keep them on the pre-existing workspace entries.
brown_fields = {
 0x5C0B: [
  ['5C12','Ottavo carattere grezzo','A9D7 scrive la e di entrance nei nomi di locazione stampati all’ingresso.'],
  ['5C13','Nono carattere grezzo','A9D7 scrive la t di northeast nella direzione di un passaggio.'],
  ['5C12–5C14','Coda di una direzione stampata','D6A6 e A414 stampano southeast. sulla sponda est. Il successivo svuotamento del buffer conserva s, t e il punto, letti dal generatore durante l’attesa del martedì.'],
  ['5C36–5C3A','Variabili di sistema nella coda del buffer','All’avvio CHARS=3C00 da ROM 121F; RASP/PIP=0040 da ROM 1215; ERR-NR FF da ROM 12F8. Il giardiniere legge RASP 40 giovedì alle 18:42. Le successive copie lessicali lunghe possono sovrascriverle.'],
  ['5C3D–5C41','Puntatori BASIC e modo del cursore','Nel profilo 48K, ROM 122B inizializza ERR-SP a FF54, tre byte sotto RAMTOP. LIST-SP e MODE restano zero fino al riuso come spazio di lavoro.'],
  ['5C42–5C50','Candidati del dizionario decompresso','A95B conserva il prefisso e A92F aggiunge i quattro byte del suffisso. Il lexer decodifica prima di scartare i record D0 o fermarsi sul primo candidato dopo una corrispondenza esatta. Dopo UNTIL, UP lascia p e zero, mentre il resto conserva la coda dei candidati precedenti.'],
  ['5C51–5C52','Canale BASIC fuori dallo spazio di lavoro del candidato','CURCHL punta al canale dello stream 2 del loader. Nessuna voce del dizionario originale scrive oltre 5C50.'],
  ['5C53–5C54','Indirizzo di inizio del programma BASIC','La ROM carica CHANS=5CB6 e copia 21 byte, incluso il terminatore, da 15AF. Il primo byte libero 5CCB diventa PROG. Il caricatore conserva l’inizio del programma.'],
  ['5C55–5C56','Prossima riga BASIC','1BD1 calcola NXTLIN dall’intestazione di quattro byte e dalla lunghezza della riga 5. LOAD e USR condividono quella riga. Il valore 5CE2 sopravvive nella coda del buffer.'],
  ['5C57–5C58','Puntatore DATA del BASIC','1246 salva PROG meno uno in DATADD. Il caricatore non usa READ e conserva il puntatore iniziale.'],
  ['5C59–5C5E','Riga editor e cursori BASIC','167C sposta E-LINE e K-CUR dopo la riga caricata e il terminatore delle variabili. 26C0 conserva in CH-ADD la posizione dopo il valore numerico passato a USR.'],
  ['5C5F–5C60','Riferimento al primo header di caricamento','0878 salva X-PTR. Il caricamento del BASIC e la successiva riserva di due header spostano il riferimento tramite 167C.'],
  ['5C61–5C66','Spazio di lavoro e pila del calcolatore BASIC','16A8 ripristina WORKSP dopo la lettura del nome. 16C2 e 16C8 allineano STKBOT e STKEND; il calcolatore ripristina la base dopo aver consumato l’operando di USR.'],
  ['5C67–5C69','Operazione e memoria del calcolatore BASIC','335F conserva BREG. Il token USR C0 passa da 26ED, 26FE e 2753, diventando 2D. 16CF inizializza MEM a 5C92.'],
  ['5C15–5C16','Code dei qualificatori nei nomi comuni','L’arrivo a Leatherhead conserva la d finale in 5C15. INVENTORY usa D539/D3D9 e conserva la e e la d di bloodstained in 5C15–5C16. La variante con LOOK supera il separatore di daily chronicle e la scansione di WEAR: coincide fino alle08:49 di mercoledì. Il successivo ingresso A022 resta da ricostruire.'],
  ['5C10','Ultima lettera del nome Watson','D442/A815 consegnano a A9D7 lo stem watson. Watson legge la n minuscola dopo l’incontro con Lestrade.'],
  ['5C10','Sesto carattere della notifica di arrivo','L’arrivo del treno 43 a Leatherhead deposita la S di enterS tramite A9D7 e il frammento 68ED. Watson legge il byte alle 18:15. Con seed 0, A9D7 vi scrive anche la m del qualificatore hansom durante HAIL. Il successivo cab lascia intatto questo byte.'],
  ['5C0F','Quinto carattere del verbo di arrivo','CC07/68ED passa il verbo ad A9D7. L’arrivo di Watson al binario di Leatherhead lascia la r di enterS in 5C0F, letta subito dal generatore.'],
  ['5C0E','Quarto carattere di una direzione annunciata','Il movimento del giardiniere lascia la t di west in A9D7. Un output successivo più corto non la cancella.'],
 ],
 0x5CEC: [
  ['5CF8–5CFB','HL e BC della routine di scorrimento stretto','Il glifo che chiude la riga entra in C388 con SP=5CFC. Dopo il glifo, C31D scrive BC e C31E scrive HL. Watson legge 50 da 5CF9 alle 05:56, 02 da 5CFA alle 07:27 e 01 da 5CFB alle 09:00.'],
  ['5D0C','F della scansione nella pulizia stretta dopo l’arrivo del cab','L’ultima variazione osservata è C3B8 al tick 398. È lo spazio alla colonna 17, pixel 121 e shift 1, con HL=502F e SP=5D0E prima di PUSH AF. Il giardiniere legge F=00 al tick 575.'],
  ['5D15','Ultima riga del glifo durante la pulizia','Nel percorso di vittoria, A89F chiama il renderer mentre stampa wall safe. C374 cancella la nuova riga con SP 5D20. C3B8 salva l’ultima riga dello spazio. La lettura casuale delle 09:54 conserva il byte scritto alle 03:19.'],
  ['5D16 / 5D17','AF durante il ritorno a capo della direzione','Il frame 5D22 di C374 salva AF della scansione quando north non entra nel resto della riga. La successiva stampa di is nel frame 5D24 aggiorna invece 5D18/19.'],
  ['5D1A–5D1B / 5D20–5D21','AF distinti nel separatore LOOK e nei qualificatori WEAR','Traccia dall’avvio: C39D al1770 conserva F/A dello spazio daily/chronicle,frame5D26,colonna18,shift0. C3B8 al2286 conserva F/A della s di mans,frame5D2C,colonna22,shift4. Il giardiniere legge1A e20 al2730/Wed05:30. I168rifiuti conservano1A–25; proprietà più ampia26–2B resta distinta. Nuovo confine A022 alle08:50.'],
  ['5D1E–5D1F','AF dell’ultima scansione di WEAR','CA76/SP5D6C: il nome dell’argomento scarica wear con frame5D2A. C3B8 salva F della scansione in1E e l’ottava riga del font in1F. Ultima r al tick2286; cuoca9 legge i due byte ai tick2484 e2608. Rifiuti senza descrizione conservano questi campi nel contesto verificato. Superati anche1A e20; nuovo limite A022 alle08:50 di mercoledì.'],
  ['5D1C–5D1D','Shift e conteggio del separatore dell’oggetto portato','LOOK a Portman Street, tick1770: lo spazio fra daily e chronicle entra con frame5D26. C39C salva C=0 e B=1, derivati dalla colonna18 e dall’ottava scansione. Le successive notifiche di Tricia restano sopra1E; il giardiniere legge1C al tick2178. Superata anche1E con WEAR; prossimo confine A022 alle08:50 di mercoledì.'],
  ['5D1C–5D1D','Scansione dell’articolo nella domanda del cocchiere','Nel frame 5D28, C39D lascia l’ultimo AF della e di The prima del nome cabbie.'],
  ['5D1A–5D21','Registri del frame 5D22 nella descrizione breve','A 5D1A–1B resta HL video, a 5D1C–1D DE del buffer e a 5D20–21 AF del carattere. Nella traccia notturna persistono fino alle letture del mattino. Lo spazio del frame 5D2E lascia F della scansione a 5D22 e A del font a 5D23; la cuoca legge F durante l’attesa nel cortile di Basil.'],
  ['5D0E / 5D21–5D22 / 5D27–5D28','Frame del LOOK e del viaggio nella carrozza della polizia','Distinti i flag di carrying, la scansione di country, lo spazio prima di you e il puntatore video di una pulizia. L’ultimo token road conserva il riferimento 573F in A022–A023.'],
  ['5D22–5D23','Record di dizionario durante il LOOK di Leatherhead','A990 salva 5DBF + offset del nome finale chronicle. Alla lettura di Watson restano 6A e 5F.'],
  ['5D23 / 5D29','Frame dell’arrivo alla stazione di Leatherhead','C39C conserva il contatore B del titolo Inspector. Lo scorrimento della parola finale nell’annuncio del treno, nella finestra stretta, conserva la scansione dello spazio a 5D29.'],
  ['5D24–5D25 / 5D2A','Puntatore e flag nel frame 5D2C','C38B conserva HL per la m di hansom e la e di the. C388 conserva F della m in 5D2A.'],
  ['5D0F / 5D22 / 5D28','Scansioni durante la corsa della carrozza della polizia','C39D conserva la riga del glifo di carrying nel LOOK. C39C/C3B7 conservano gli shift della pulizia prima di are e dell’ultima scansione di country.'],
  ['5D10–5D11','Descrittore della pulizia dopo MORE sul treno','C38A salva DE=5A20 dopo il riempimento della riga con il nome di Lestrade. Il frame 5D16 conserva il byte alto fino alla lettura di Watson.'],
  ['5D23 / 5D29','Byte alti dei salvataggi del LOOK nella carrozza','C3B8 conserva A dell’ultima scansione dello spazio prima di you. C398 risalva HL e lascia H dell’indirizzo video nella pulizia larga.'],
  ['5D24–5D25','Indirizzo di ritorno della decodifica di chronicle','Con il LOOK sul binario 2 A97C chiama A990. Il ritorno A97F rimane accanto al puntatore a chronicle.'],
  ['5D20 / 5D26','Scansione e descrittore nella salita sul treno','La m di steam usa il frame 5D2C. C39D/C3B8 salvano F in 5D20 e C38A conserva il byte basso di 5C0B in 5D26.'],
  ['5D24–5D25','AF del frame 5D30','Nell’elenco delle uscite, C39D salva la scansione della s di exits. Nell’annuncio di Lestrade, C3B8 salva lo spazio della pulizia dopo hansom.'],
  ['5D1E–5D1F','BC del chiamante e flag del glifo in due frame distinti','C389 salva C e B nel frame 5D22 del qualificatore china. C39D, con la o di into nel frame 5D2A, usa invece 5D1E per F. Le letture naturali avvengono mercoledì alle 02:43 e alle 10:20.'],
  ['5D17','Ultima scansione dello spazio durante il resto del cabbie','Il qualificatore Inspector termina a colonna 35. Il glifo entra in C388 con SP=5D2A, poi C374 usa il frame 5D22. C3B8 salva A=00 a 5D17 e il giardiniere lo legge alle 12:31.'],
  ['5D17','A del font nel frame 5D22','Il qualificatore china nella descrizione breve passa per D187 e 68DD. C3B8 conserva l’ultima scansione di a; Watson legge 5D17 al tick 2316.'],
  ['5D17','H del video durante la pulizia','Nel salotto di Tricia C398 conserva H dopo wall. La congiunzione prima del nome proprio scorre su un frame differente.'],
  ['5D19 / 5D1A','A grezzo del font e C dello shift','C3B8/C3B7 con frame 5D24 durante la richiesta di pagamento 6BB7. La o di to viene scaricata mentre comincia il nome del destinatario.'],
  ['5D2B','H della posizione video nel frame 5D32','C38B/C398 salva il byte alto di 5020+floor((2+7*colonna)/8) per lo spazio dopo il qualificatore del passaggio.'],
  ['5D32–5D35','AF e BC lasciati dallo scorrimento inferiore','Nel rifiuto di EXAMINE ROCK, C3B7 e C3B8 nel frame 5D3E conservano i registri dell’ottava scansione dell’ultimo spazio a x=246. Il contatore è ancora 1, lo shift vale 6. Le attese successive conservano questi quattro byte. Il puntatore video a 5D36–5D37 ha una storia di scritture distinta.'],
  ['5D36–5D37','Ritorno del decoder dell’articolo per la richiesta di tariffa','A809 salva A80C quando 6BB7 cerca l’articolo del nome del cocchiere fuori scena. A887 ritorna con 5C3C a zero. Il giardiniere legge A8 giovedì alle 17:06, dopo la sostituzione del precedente indirizzo video 50FE.'],
  ['5D38–5D3F','Salvataggi del nome del cocchiere fuori scena','A827 salva HL sull’articolo scelto nel dizionario; D442 lascia D445; D3E9 salva l’offset del testo chiamante; D3E8 lascia A=ID del cocchiere e F dai calcoli del suo record.'],
  ['5D40–5D45','Scelta del tono e nome del destinatario della tariffa','D2D3 salva il puntatore A6D3 dopo aver letto la coppia casuale. A7D8 e A827 lasciano 09EE nel nome proprio del destinatario; il richiamo 6C54 più tardi sostituisce il ritorno precedente a 5D44–5D45 con A80C.'],
  ['5D46–5D4F','Scarico del punto del treno fuori scena','Con 7611, il dizionario viene soppresso ma il punto si scarica. C1E1 conserva AF, A9FD il ritorno AA00, A9F4 BC e A9EC il confronto della larghezza. A9DF salva il descrittore finale del testo. Altri chiamanti riscrivono alcuni della stessa famiglia di slot.'],
  ['5D48–5D51','Apertura, chiusura e attraversamento fuori scena','L’annuncio di una porta comune può sostituire il ritorno del treno con A80C. A827 salva l’indice della tabella scelta da A2E4. A398 lascia in C il flag del modello dell’azione, che A9F4 salva quando scarica il punto.'],
  ['5D54–5D5D','Ricerca della direzione D471/DD6E','D231 salva l’indirizzo ricavato dall’indice 840B. D228 e D224 salvano rispettivamente il predicato e la coppia di operandi. D344 conserva il ritorno, D33C AF della destinazione.'],
  ['5D5E–5D5F','Ricerca di un’entità nella verifica del passaggio','C7FE chiama C821. Nel frame DOMAIN ordinario C863 passa per D237 e D363 lascia il puntatore al record nell’indice 8B6F. D212 e D344 possono riscrivere gli stessi byte.'],
  ['5D6C–5D6D','Ritorno A5B9 durante il SAY del cabbie','A5B6 chiama A5C4. Nel selettore 6918 della battuta 6BAC, il ritorno è ancora attivo e 5D6D contiene A5.'],
  ['5D60–5D69','Ingresso del calcolo percentuale F19A','D2AF salva B della visita precedente e C del primo operando. D2AD salva IX del ponte CB28. D2A4/D29F/F19A lasciano tre ritorni. D486 usa 5D60–61 anche durante la scansione di un’uscita.'],
  ['5D2C–5D31','Ultima cella della pulizia della console','C271/C293 conservano AF e BC della scansione e HL video nel frame 5D38. L’ultima cella parte da x=246.'],
 ],
}
for candidate in candidates:
 if candidate['kind']=='workspace' and candidate['start'] in brown_fields:
  candidate['fields'].extend(brown_fields[candidate['start']])

# SAVE/LOAD checks certify persistence of the reconstructed fields.
# They supplement the sources for those domains without reclassifying bytes.
native_saves=source(ROOT/'results/seed-and-saves/native-victoria-save-load.json','Confronto Salva/Carica con grafica nativa e seed 0 e 1')
for candidate in candidates:
 if candidate['start'] in (0x9570,0x5C0B,0x5CEC):
  candidate['sources'].append(native_saves)

# Attach writer provenance to existing caller roles. New CAAF coverage comes
# from the checked, annotated listing loaded above.
carried_source=source(ROOT/'results/extra-look-carried-scan/stack-writers.json','LOOK: ultimo writer del separatore e lettura del giardiniere')
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=at<candidate['end'] for at in (0xC39C,0xCB06,0xCBC2)):
  candidate['sources'].append(carried_source)
  candidate['description']+=' Variante LOOK: C39C conserva lo shift e il conteggio del separatore daily/chronicle in5D1C–1D. Le stampe locali di Tricia non li sovrascrivono nelle geometrie verificate; il confronto arriva a mercoledì08:49, poi manca A022.'

# Independent WEAR scan AF and qualified-rejection contracts.
wear_source=source(ROOT/'results/extra-look-wear-scan/natural-writers.json','WEAR: F/A del glifo e due letture notturne della cuoca')
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=at<candidate['end'] for at in (0xA3DE,0xB6A7,0xB70F,0xC3B8)):
  candidate['sources'].append(wear_source)
  candidate['description']+=' WEAR: la r finale lascia AF della scansione in5D1E–1F con frame5D2A. Distinti dalla precedente proprietà di C. I rifiuti qualificati senza descrizione mantengono solo i campi verificati; storia confrontata fino a mercoledì08:49, successivo A022.'

# Preserve existing annotations while adding the two independently traced AF roles.
scan_af_source=source(ROOT/'results/extra-look-scan-af/natural-writers.json','LOOK/WEAR: due ultimi writer AF verificati dall’avvio')
scan_af_notes={0xC39D:'Variante LOOK: spazio daily/chronicle,frame5D26,shift0; F/A in1A/1B. Ultimo writer1A al1770,letto al2730.',0xC3B8:'Variante WEAR: ultima s di mans,frame5D2C,shift4; F/A in20/21. Ultimo writer20 al2286,letto nello stesso draw di1A al2730.',0xA3DE:'Il nuovo nome del travestimento proietta separatamente il frame5D2C dei qualificatori e il5D2A del verbo precedente.',0xB70F:'I168rifiuti controllati mantengono tutti i marker1A–25. Il nuovo contratto non estende la proprietà a26–2B.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=at<candidate['end'] for at in scan_af_notes):
  candidate['sources'].append(scan_af_source)
  candidate['description']+=' Nuova analisi LOOK/WEAR: due AF indipendenti nei frame5D26 e5D2C. Prefisso verificato2664checkpoint fino a mercoledì08:49; successivo A022 alle08:50.'
  for rr in candidate['rows']:
   note=scan_af_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Direction refusal descriptor and the complete bounded WEAR scan register group.
direction_source=source(ROOT/'results/direction-rejection-reference/natural-writer.json','Rifiuto SW: ultimo descrittore A022 verificato nell’originale')
wear_count_source=source(ROOT/'results/direction-rejection-reference/wear-count-writer.json','WEAR: ultimo BC letto a5D23 e handover originale verificato')
direction_notes={0xA39E:'Movimenti senza argomenti: prima go, poi la direzione aA3A2; ultimo SW lascia0827 inA022.',0xA3A2:'Il riferimento è selezionato dal modello e mascherato daA880.90comandi completi,3identità e10direzioni.',0xA88C:'Canale disabilitato: ritorno prima dello store. Abilitato: store anche per offsetzero; aA8B5 ricombina contesto eoffset.',0xC3B7:'WEAR mans/frame5D2C: BC0104 in5D22–23 al2286; letto a5D23 daattore31 al2998. Proiezione indipendente diAF/BC/HL in20–25.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=at<candidate['end'] for at in (*direction_notes,0xA022)):
  candidate['sources'].extend([direction_source,wear_count_source])
  candidate['description']+=' Variante LOOK: rifiutoSW aggiorna A022 dal modello del movimento; scansione WEAR proietta AF,BC,HL in5D20–25.2780checkpoint fino a mercoledì11:15; prossimo5D1E duranteNE.'
  for rr in candidate['rows']:
   note=direction_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# The following writer is observed but its scene-caller projection remains open.
ne_source=source(ROOT/'results/direction-rejection-reference/next-ne-writers.json','NE: primi writer osservati di5D1E e5D24; chiamante ora identificato')
for candidate in candidates:
 if candidate['start']==0x5CEC or candidate['start']<=0xC3B7<candidate['end']:
  candidate['sources'].append(ne_source)
  candidate['description']+=' Analisi iniziale NE, ora superato: C3B7 al3076 salva C=7 della s/frame5D28 in1E; C3B8 salva AF dello spazio/frame5D30 in24. Correzione:731A è AF salvato della s; la parola nel buffer è exits (68F1/D68C), non yes. Lo spazio è chiamato dalla puliziaC377. Il chiamante è D68C nell’arrivo completo; proiezione ora verificata da full-arrival-exits, entro i limiti misurati.'
  for rr in candidate['rows']:
   if rr['a']==0xC3B7:
    note='Nel successivo NE, frame5D28: lo stesso PUSH scrive C in5D1E, non F del vecchio WEAR. Contratto del nuovo chiamante ancora aperto.'
    if note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Full ordinary arrival: measured word boundaries and typed saved-register provenance.
full_exit_source=source(ROOT/'results/full-arrival-exits/natural-ne-detail.json','Arrivo completo: buffer exits, frame e salvataggi AF verificati')
full_exit_abi=source(ROOT/'results/full-arrival-exits/formatter-abi.json','540 geometrie native: zero/una/due uscite,36colonne,5contatori')
full_exit_notes={0x68F1:'Testo compresso: visible exits are. La s aC388/SP5D28 appartiene a exits, non a yes.',0xD179:'Chiamata D68C dell’arrivo completo, SP5D5E nel profilo misurato.',0xD69A:'Seleziona68F1 per le uscite senza oggetto interposto.',0xA9DF:'Parola attiva: intervallo5C0B..HL. I byte residui dopo HL non appartengono alla parola.',0xC2BC:'AF salvato:731A è s con flag1A, non un puntatore a731A.',0xC3B7:'Arrivo completo: exits/frame5D28 salva C in5D1E. Le direzioni/frame5D36 possono pulire la riga con spazio/frame5D30, F in5D24.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=at<candidate['end'] for at in full_exit_notes):
  candidate['sources'].extend([full_exit_source,full_exit_abi])
  candidate['description']+=' Arrivo completo del giocatore0,radice,senza contenuti da elencare: exits/frame5D28 e pulizia da direzioni/frame5D30. Corretto falso collegamento a7319:731A è AF.2962checkpoint fino a mercoledì14:22,prossimo5D20/Watson alle14:23. Nessuna proprietà per altri chiamanti o oltre i limiti misurati.'
  for rr in candidate['rows']:
   note=full_exit_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# AF producer and independently measured whole-caller preservation.
exit_af_source=source(ROOT/'results/container-exit-af/natural-writer.json','Uscita dal treno: ultimo AF della scansione di steam, letto alle14:23')
exit_af_caption=source(ROOT/'results/container-exit-af/caption-abi.json','1152 annunci controllati: due attori, due verbi e due contenitori')
exit_af_brief=source(ROOT/'results/container-exit-af/brief-abi.json','360 geometrie di descrizione breve: conservazione della coppia AF')
exit_af_next=source(ROOT/'results/container-exit-af/next-look-descriptor.json','Prossimo limite: dopo LOOK, D del descrittore51AB prende il posto di A in5D21')
exit_af_notes={0xCA76:'Annuncio ordinario SP5D6C: A3DE porta il nome del contenitore a frame5D2C. Il sostantivo finale si scarica a5D46.',0xA3DE:'Uscite CLIMB OUT/GET OUT: il nome è un argomento; la scansione del qualificatore aggiorna AF20/21.',0xD1B2:'Nel contratto radice/giocatore0/nome comune/stanza senza oggetti e prima diMORE, la descrizione breve conserva20/21. Non ricrea byte mancanti.',0xC3B8:'Al3210, ultima m di steam nell’annuncio Watson: F=0,A=0 in20/21. Non sono costanti del generatore: vengono dalla scansione del font.',0xC38A:'Il successivo LOOK al3315 salva invece DE=51AB in20/21 (spazio prima di chronicle). La lettura di21 alle15:50 resta il prossimo limite.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=a<candidate['end'] for a in exit_af_notes):
  candidate['sources'].extend([exit_af_source,exit_af_caption,exit_af_brief,exit_af_next])
  candidate['description']+=' Uscita dai contenitori: AF20/21 ricostruito per qualificatore/frame2C,conservato da annunci direzionali e descrizioni brevi nei limiti verificati.3050checkpoint fino a mercoledì15:49; prossimo21/D del descrittore dopoLOOK. Le proprietà dei byte sono distinte per chiamante.'
  for rr in candidate['rows']:
   note=exit_af_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Final carried-name LOOK: next-noun descriptor D, independent from earlier scan AF.
look_d_detail=source(ROOT/'results/look-carried-descriptor/look-detail.json','LOOK naturale3315: separatore daily/chronicle e ritorno a capo finale')
look_d_abi=source(ROOT/'results/look-carried-descriptor/look-abi.json','144 LOOK completi controllati: colonne,contatori e scarico del nome')
look_d_glyph=source(ROOT/'results/look-carried-descriptor/glyph-abi.json','216 glifi controllati: D deriva dal descrittore,non dal font')
look_d_next=source(ROOT/'results/look-carried-descriptor/next-stack22.json','Prossimo ingresso22: E del descrittore58EB,steam/train a finestra stretta')
look_d_notes={0xA815:'Il sostantivo successivo è già selezionato mentre il suo spazio scarica il qualificatore precedente.',0xA89C:'LOOK3315: daily è ancora nel buffer,ma DE dello spazio è51AB,chronicle. Non è5C0B del glifo della parola.',0xC38A:'Nuovo contratto LOOK: frame5D26 salva D in21,da5000|noun. Il nome finale a5D4C e il wrap a5D46 lo conservano nel perimetro verificato.3148checkpoint fino aWed17:27. Prossimo22 alle17:28:frame5D28,E=EB di58EB dopo steam,duranteN3411 in finestra stretta;ancora non proiettato.',0xD424:'Ultimo nome comune portato: prefisso del LOOK ordinario a5D1A; separatore prima del sostantivo a5D26. Esclusi richiesta,nome grezzo sconosciuto,denaro,margine35 eMORE.',0xD442:'Sostantivo finale del LOOK in buffer fino alCR:5D4C,wrap5D46. La conservazione21 non ripristina campi assenti e non concede20.',0xD526:'Il livello ricorsivo del nome finale determina il frame del separatore. Non estendere il contratto a qualunque oggetto o arrivo.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=a<candidate['end'] for a in look_d_notes):
  candidate['sources'].extend([look_d_detail,look_d_abi,look_d_glyph,look_d_next])
  candidate['description']+=' LOOK finale: D del descrittore del prossimo sostantivo possiede21;nome finale ewrap misurati lo conservano.3148checkpoint fino a mercoledì17:27,cinqueLOAD. Nuovo limite22/E di58EB duranteN,non ancora proiettato. Copertura statica distinta dal gameplay.'
  for rr in candidate['rows']:
   note=look_d_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Pictured full arrival: E of the next root-object noun in the narrow window.
narrow_root_detail=source(ROOT/'results/narrow-arrival-descriptor/arrival-detail.json','Arrivo naturale al binario55: nome del treno e separatore con DE58EB')
narrow_root_abi=source(ROOT/'results/narrow-arrival-descriptor/name-abi.json','216 nomi controllati con punto/CR: finestre,colonne e contatori')
narrow_root_glyph=source(ROOT/'results/narrow-arrival-descriptor/glyph-abi.json','108 glifi controllati: E del descrittore inframe5D28')
narrow_root_next=source(ROOT/'results/narrow-arrival-descriptor/next-stack23.json','Prossimo limite23: A dell’ultima scansione di h in english,frame5D2E')
narrow_root_notes={0xA89C:'ArrivoN3411: lo spazio dopo steam ha DE58EB,già selezionato per train. Non è il buffer della parola precedente.',0xC38A:'Nuovo proprietario22: E del descrittore del nome alla radice,frame5D28,finestra stretta. Derivare da5000|noun,non assegnareEB.3240checkpoint fino aWed18:54; prossimo23 alle18:55.',0xC3B8:'Prossimo produttore23: fontA dell’ottava scansione di h in english,frame5D2E,tick3504,attore0. Non è D dello stesso descrittore del treno; resta non proiettato.',0xD102:'Arrivo completo con immagine: frame dell’elenco alla radice distinto dal LOOK.',0xD118:'L’immagine lascia finestra stretta. Nuova proprietà solo nel chiamante del nome alla radice,non in ogni glifo della locazione.',0xD539:'D3D9 nome dell’unico oggetto comune alla radice: D3E8/SP5D42,qualificatore5D1C,separatore5D28. Richiesti nome grezzo e nessun contenuto successivo.',0xD541:'Punto finale aA9B7/SP5D48 eCR esterno aSP5D5C,prima delle notifiche d’arrivo diWatson.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=a<candidate['end'] for a in narrow_root_notes):
  candidate['sources'].extend([narrow_root_detail,narrow_root_abi,narrow_root_glyph,narrow_root_next])
  candidate['description']+=' Arrivo con immagine: E del descrittore del sostantivo del nome visibile alla radice possiede22 nel frame5D28,narrow,beforeMORE.3240checkpoint fino a mercoledì18:54,seiLOAD; prossimo23/fontA a18:55. I byte adiacenti non ricevono nuova proprietà.'
  for rr in candidate['rows']:
   note=narrow_root_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Moving train countryside: independent font A23 and descriptor D29.
train_font_source=source(ROOT/'results/train-countryside-font/departure-detail.json','Partenza naturale3504:descrizione7E45 e frame di English')
train_font_abi=source(ROOT/'results/train-countryside-font/prose-abi.json','162 frammenti controllati con CR:campagna,finestre,colonne e contatori')
train_font_glyph=source(ROOT/'results/train-countryside-font/glyph-abi.json','216 glifi controllati:font A e descrittore D indipendenti')
train_font_next=source(ROOT/'results/train-countryside-font/next-rule-result.json','Prossimo datoCB29:IX9997 restituito dal callbackE5AA dell’attore104')
train_font_notes={0xC388:'Descrizione7E45,English/frame5D2E:nuova proprietà fontA23 e descrittoreD29 per giocatore0,wide,prima delMORE. Derivati dal glifo e dal parametro,non0/92costanti.',0xC38A:'WriterD29 al3504:DE5C0B durante ultima h di english. È distinto da fontA23 e dal precedente E22 del nome train.',0xC3B8:'WriterA23 al3504:ottava riga del font della h,prima della rotazione. Il giardiniere legge23 e29 nella stessa estrazione3535.3281checkpoint fino aWed19:39.',0xA9DF:'La parola english è scaricata dal successivo riferimento al tronco countr;il suffisso letterale ryside non cambia il descrittore selezionato.',0xD184:'Prosa del treno in corsa:frammento7E45,A59F/SP5D5A,English/glifo5D2E,CRsuccessivoSP5D58. Non estendere aLOOK o ad altri frammenti.',0xCB28:'Dati mutabili IX/IY della regola:gli zeri indicano solo l’inizializzazione. Nuovo limiteCB29 al checkpoint3281/19:41.',0xCB37:'Ultimo store osservato al3581 dopo E5AA dell’attore104: ripubblica IX9997 prodotto da EB1B di Lestrade nello stesso tick.'}
for candidate in candidates:
 if candidate['start']==0x5CEC or any(candidate['start']<=a<candidate['end'] for a in train_font_notes):
  candidate['sources'].extend([train_font_source,train_font_abi,train_font_glyph,train_font_next])
  candidate['description']+=' Campagna dal treno:fontA23 e descrittoreD29 ricostruiti nello stesso chiamante,conservando gli altri contratti.3281checkpoint fino a mercoledì19:39,setteLOAD. Il successivo limiteCB29 è risolto dal test sui fatti EB19/EB11 (vedi blocco seguente).'
  for rr in candidate['rows']:
   note=train_font_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Fact tests EB19/EB11: IX on the fact record, entering IY kept, read through CB29.
fact_chain=source(ROOT/'results/cb29-producer/chain.json','Cronologia naturale CB2C/CB34/CB37 dal3203:produttore diCB29=99 è EB1B di Lestrade al3581')
fact_controls=source(ROOT/'results/cb29-producer/fact-rule-controls.json','144 corpi EB19/EB11 controllati e83 chiamate naturali:IX=fatto,IY entrante,esito bit1')
fact_notes={0xEB13:'IX=99A9,record del fatto sul luogo della vendita; IY invariato.',0xEB1B:'IX=9997 anche se il test è falso. Al3581 Lestrade(attore2) lo pubblica; due attese E5AA lo conservano; il giardiniere8 legge CB29=99. 3312 checkpoint fino aWed20:13.',0xEB23:'Esito dal bit1 del byte+3 del fatto; nessuna scrittura nel record.',0xDDB8:'Treni38/39/40 al3580: IX sul record della stanza dell’argomento,IY=DDBE. Osservato,non ancora proiettato:CB2A resta ignoto nel motore.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in fact_notes) or candidate['start']==0xCB28:
  candidate['sources'].extend([fact_chain,fact_controls])
  if candidate['start'] in (0xEB11,0xEB13,0xEB19,0xEB1B,0xCB28):candidate['description']+=' Test sui fatti EB19/EB11: IX sul record del fatto anche quando falso, IY entrante; prima lettura naturale CB29 al3581.'
  for rr in candidate['rows']:
   note=fact_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Extra-LOOK prolongation: the carried-chronicle decode frame of a final LOOK noun.
decode_controls=source(ROOT/'results/extra-look-prolongation/carried-noun-decode-controls.json.gz','210 LOOK controllati in105 stanze:33 terminano con il chronicle e lasciano lo stesso frame A8FB..A9C0')
decode_writers=source(ROOT/'results/extra-look-prolongation/next-writers.json','LOOK naturale delle20:31 a Victoria:A97C scrive5D24,A9C0 scrive5D2A;lettura del giardiniere alle20:34')
decode_notes={0xA8FB:'Ritorno A8FE in5D28/29 alla fine di un LOOK che termina con il chronicle portato,in qualunque stanza.',0xA95B:'BC=5DBF salvato in5D26/27.',0xA97C:'Ritorno A97F in5D24/25.',0xA9C0:'HL=5C42+lunghezza-2 sull ultima lettera,in5D2A/2B.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in decode_notes):
  candidate['sources'].extend([decode_controls,decode_writers])
  for rr in candidate['rows']:
   note=decode_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Night trains at Victoria: CBC2/CBEA/CC07 arrival and 7611 departure frames.
train_controls=source(ROOT/'results/train-announcement/announcement-controls.json.gz','Arrivo del treno delle20:19 rieseguito da CBC2 con il contatore A019=0..15:stessi frame C388 e stessi byte5D1C..5D3F')
train_night=source(ROOT/'results/train-announcement/night-frames.json.gz','Notte naturale a Victoria:83 arrivi e82 partenze,scritture dello stack5D10..5D3F classificate per tick')
train_notes={0xCBEA:'Treno che si muove da solo:articolo e qualificatore a C388/SP5D28,nome a5D36,«enters.» a5D3C,pulizia della riga a5D40,su riga larga fresca con immagine.',0xCC07:'68ED stampa «A steam train enters.»:dal qualificatore restano5D1C..5D27,dal nome5D2A..5D2F.',0xC388:'Annunci notturni del treno:AF del chiamante salvato in5D26/27 sull ultima lettera di «steam».',0xC3B7:'Annunci notturni:lo shift della «n» di «train» resta in5D2C finché arriva il treno successivo.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in train_notes):
  candidate['sources'].extend([train_controls,train_night])
  for rr in candidate['rows']:
   note=train_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Portman Street, seed 137 without graphics: SP5D24 room-list qualifier and brief room sentences.
portman_evidence=source(ROOT/'results/portman-low-stack/evidence.json.gz','Seed137 senza grafica fino a mercoledì22:00:glifi a SP5D24,frasi brevi «You are in…» e N rieseguito con A019=0..14')
portman_listing=source(ROOT/'results/portman-low-stack/portman-low-stack.asm','Estratti verificati di C2BA e A969/A990')
portman_notes={0xC2EE:'Qualificatore nella lista della stanza(«Mrs» di «and Mrs Jones»):C388 entra con SP5D24,lasciando shift e1 in5D1A/1B e l indirizzo video in5D1C/1D.',0xA990:'Senza grafica,«You go X.» seguito dalla sola frase «You are in/at/on Y.» non scrive sotto5D2A(PUSH DE con SP5D2C).',0xC3B7:'Seed137 senza grafica:lo shift della «s» di «Mrs» resta in5D1A dalle11:37 alla lettura dell attore9 alle16:50.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in portman_notes):
  candidate['sources'].extend([portman_evidence,portman_listing])
  for rr in candidate['rows']:
   note=portman_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Visible NPC departures, seed 137 without graphics: the direction is the last dictionary reference.
departure_evidence=source(ROOT/'results/departure-reference/evidence.json.gz','Seed137 senza grafica fino a mercoledì22:00:tutti gli store A88C/A8B5 di A022 e le letture del generatore')
departure_listing=source(ROOT/'results/departure-reference/departure-reference.asm','Estratti verificati di A37D e A880/A8B5')
departure_notes={0xA3A2:'Partenze visibili «X goes DIR.»:ultima word la direzione(5 casi naturali);Mrs Jones goes south lascia081A dalle14:07 di martedì,letto da Watson(A022=1A)mercoledì16:10.',0xA887:'Partenze fuori scena:5C3C zero,nessuno store;dopo il tick1807 nessuno store fino a mercoledì22:00.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in departure_notes):
  candidate['sources'].extend([departure_evidence,departure_listing])
  for rr in candidate['rows']:
   note=departure_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Portman Street, seed 137 without graphics: the OPEN body keeps the entering IY published by E5DF.
cb2a_evidence=source(ROOT/'results/cb2a-portman/bridge-chronology.json.gz','Seed137 senza grafica da mercoledì15:00 alla lettura di CB2A:tutte le chiamate al ponte CB2C/CB34')
cb2a_listing=source(ROOT/'results/cb2a-portman/cb2a-portman.asm','Estratti verificati di CB2C e DEA4/DEB6')
cb2a_notes={0xCB3B:'Portman Street,mercoledì19:21:E5DF(attore4)pubblica IY=E5D8;attese E5AA,F198 e l OPEN DEA4 del giardiniere lo ripubblicano;la cuoca legge CB2A=D8.',0xDEA4:'116 corpi OPEN/CLOSE su116 da mercoledì15:00 restituiscono l IY ricaricato da CB2C.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in cb2a_notes):
  candidate['sources'].extend([cb2a_evidence,cb2a_listing])
  for rr in candidate['rows']:
   note=cb2a_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Portman Street to Thursday 13:00, seed 137 without graphics: the frames of a visible departure.
reloc_evidence=source(ROOT/'results/relocation-scan/evidence.json.gz','Seed137 senza grafica fino a giovedì13:00:glifi C388,celle 5D2C..5D39 e ultimi scrittori delle letture')
reloc_listing=source(ROOT/'results/relocation-scan/relocation-scan.asm','Estratto verificato di C388..C3D3 per le partenze visibili')
reloc_notes={0xC388:'Partenza visibile con nome di due parole(«Mrs Jones goes south.»):la s del cognome entra con SP=5D38,la s di goes con SP=5D3A;il resto della frase non scende sotto 5D36.',0xC3B8:'Nel frame 5D3A del verbo:AF di scansione 5D2E/2F,BC 5D30/31,HL video 5D32/33,DE 5C0B 5D34/35;nel frame 5D38 del cognome AF 5D2C/2D. Letti giovedì fino alle12:50 dopo la scrittura di martedì14:06.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in reloc_notes):
  candidate['sources'].extend([reloc_evidence,reloc_listing])
  for rr in candidate['rows']:
   note=reloc_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# The Victoria victory with seed 137 and graphics off: proven producers behind each limit.
gov_evidence=source(ROOT/'results/graphics-off-victory/evidence.json.gz','Vittoria a Victoria con seed137 e grafica spenta:ultimi scrittori delle letture e passaggi da B969')
gov_listing=source(ROOT/'results/graphics-off-victory/request-iterator.asm','Estratto verificato di B95C..B9D9:esito della richiesta e store dell iteratore')
gov_notes={0xB969:'Senza grafica,martedì13:36:CLIMB INTO CAB di Mrs Jones fallisce(Z),nessuna scrittura in9779/977A;il cocchiere riesce e scrive. In tutto il percorso nessuna richiesta singola fallita passa da B973/B976.',
 0xB9B4:'Richiesta singola(A01C=0):B9AC/B9CA liberano il record e B9B1 esce con A=0. La collettiva azzera IX+2 e riprende da B93E.',
 0xA9D7:'Anche senza grafica:68ED lascia «enterS.» in5C0B(Watson enters,martedì04:02),i soggetti comuni delle partenze e i qualificatori(inspector,mrs,major)restano minuscoli.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in gov_notes):
  candidate['sources'].append(gov_evidence)
  if any(candidate['start']<=a<candidate['end'] for a in (0xB969,0xB9B4)):candidate['sources'].append(gov_listing)
  for rr in candidate['rows']:
   note=gov_notes.get(rr['a'])
   if note and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Side-by-side comparison of the two engines: the roles of the parser, of the
# resolver and of the printer that it brought to light.
side_evidence=source(ROOT/'COPERTURA-PER-SITUAZIONE.md','Copertura per situazione: confronto affiancato dei due motori su partite casuali')
side_notes={0xAB37:'Punto senza nulla prima: frase vuota (A=2). Fallisce in 992D e il resto della riga cade.',
 0xACFB:'Un verbo dove non era atteso: la riga torna all’AND e la frase nuova riparte da lì; il nodo in corso esce dalla catena.',
 0xAE1F:'Eredità all’indietro: procede un passo oltre la prima frase. Se quella non ha verbo e la sua seconda voce ha una relazione, la copia cade su A000–A009.',
 0xB17E:'Iteratore dell’argomento: B34F lo azzera per le classi sotto 7, le stanze valgono ordinale<<8, gli oggetti 8B6F+3*id. La richiesta lo conserva comunque quando è risolta.',
 0xB095:'La chiusura delle virgolette viene cercata senza guardare la fine della riga: C0 può essere scritto fuori da 5B81–5C00. Di solito la ricerca si ferma in ROM, sullo schermo o a 5CD5 (resto del caricatore BASIC, che nessuno rilegge).',
 0xD026:'Le parole di lavoro passano alla riga dell’attore al primo stadio completato, non al fallimento. Un ordine dato a sé stessi non le cambia.',
 0xD17C:'L’elenco della stanza compare anche dentro un contenitore: D4EF toglie ciò che il contenitore nasconde e ciò che contiene chi guarda. All’arrivo di una carrozza A00A è ancora la stanza lasciata: le altre carrozze ferme lì non sono nominate.',
 0xCB4A:'A036=0 anche per un travestito: «ME» vale solo per il record 0 e il buio è giudicato con gli occhi di Holmes.',
 0x9A90:'Holmes: A027=1 e nessuno lo riporta a 0. I testi che seguono, fino al prossimo annuncio, escono nella finestra dei comandi, in maiuscolo.',
 0xA0EB:'Raggiunto anche da C1D8 quando finisce la memoria degli ordini: da qui si torna al nastro (B0D7) e la partita è persa.',
 0xC1D8:'Memoria degli ordini esaurita (752 byte): stampa dalla ROM 13C5 «Out of memory», aspetta un tasto e salta ad A0EB. Bastano quattro ordini lunghi a Watson.',
 0xCB6E:'HL è l’indirizzo del messaggio di rifiuto. Dopo DEE4 senza posto residuo vale ancora A034: il programma esegue le proprie variabili (FOLLOW di chi siede dove non c’è più posto).',
 0xDEFD:'Senza posto residuo esce con A=0 e HL invariato: nessun messaggio di rifiuto è preparato. Vedi CB6E.',
 0xCBA7:'Chiamata dai predicati, quindi una volta per ogni candidato che arriva al controllo: il rifiuto 681A può ripetersi nella stessa visita.',
 0xB91F:'La ricerca parte sempre dalla testa di 9FEE, cioè dalla richiesta più nuova: un ordine a metà passa davanti ai più vecchi e aspetta i più nuovi.',
 0xB9B1:'Esce con Z anche dopo un rifiuto: CCB9 prosegue nello stesso ciclo con l’istruzione propria del personaggio.',
 0xB980:'La frase esaurita è liberata prima che C4D1 esegua l’azione.',
 0xB9F5:'La richiesta finita è liberata prima che C4D1 esegua l’azione.',
 0xBB73:'Se nessuna formula corrisponde, prosegue con la terna rimasta dall’ultima lettura.',
 0xAD4D:'Dopo AND la frase seguente è letta due volte: il record provvisorio è allocato, liberato e riallocato. I nodi orfani di EXCEPT restano occupati.',
 0xCCC2:'Un ordine a sé stessi usa byte 2 e origine 9937, non 1 e 9941: le frasi rimaste sono eseguite ai turni seguenti, anche mentre si segue qualcuno.',
 0xD46C:'La porta nascosta (29) non è tra le uscite della stanza 13: da dentro la ricerca finisce oltre l’elenco, nel record della stanza seguente.',
 0xD5C9:'La parola in/on/behind/under/tied to dipende solo dai tre bit bassi delle proprietà del contenitore.',
 0xCBEA:'Se Holmes non percepisce l’arrivo, le parole di lavoro restano comunque scritte nel suo contesto (D026): un FOLLOW in corso può cambiare bersaglio.',
 0xA9DF:'Il buffer della parola è uno solo: se la stampa seguente è fuori scena (5C3C=0) anche la parola visibile in attesa va perduta.',
 0xB1C6:'Ogni ricerca di TALK (46), anche quella ripetuta da ALL, scrive in A002 il nome dell’interlocutore; senza un nome lo rilegge da lì.',
 0xD55B:'Dopo l’elenco, il contenuto di ciascun oggetto elencato. Vale anche per INVENTORY: ciò che sta dentro o addosso alle cose portate è nominato.',
 0xE4F0:'Cambia soltanto la stanza (DD0E), non il contenitore: un treno preso in mano parte e resta di chi lo porta.',
 0xE4A6:'Scrive 255 nel contenitore: è l’unico spostamento che libera l’entità da chi la porta.',
 0xBBF0:'72D6 finisce senza punto: il testo che segue continua in minuscolo.',
 0xB2D5:'Mai raggiunto: B29A ha già contato un solo secondo oggetto e B2DF lo riconta nelle stesse condizioni, perciò il testo 687C non risulta stampabile.'}
for candidate in candidates:
 if any(candidate['start']<=a<candidate['end'] for a in side_notes):
  candidate['sources'].append(side_evidence)
  for rr in candidate['rows']:
   for a,note in side_notes.items():
    if rr['a']<=a<rr['a']+rr['n'] and note not in rr['c']:rr['c']=(rr['c']+' '+note).strip()

# Resolve overlap once, deterministically. Smaller typed intervals win within
# a source priority. Grey is not inferred as code or data from its byte values.
owners=[None]*END
for c in candidates:
 rank=(c['priority'],-(c['end']-c['start']),c['id'])
 for a in range(c['start'],c['end']):
  old=owners[a]
  if old is None or rank>(old['priority'],-(old['end']-old['start']),old['id']):owners[a]=c
segments=[];a=0x5B00
while a<END:
 c=owners[a];b=a+1
 while b<END and owners[b]is c:b+=1
 if c is None:segment=dict(start=a,end=b,title='Area non analizzata',kind='unknown',status='unknown',description='Non è stata selezionata alcuna fonte che classifichi questi byte. Non si tenta di disassemblarli come Z80.',rows=[],sources=[])
 else:
  segment={k:v for k,v in c.items()if k not in ['id','priority']};segment.update(start=a,end=b)
  segment['rows']=[r for r in c['rows']if r['a']<b and r['a']+r['n']>a]
  # Include other dossiers that independently document the selected bytes.
  segment['sources']=sorted(set(c['sources']+[r['source']for r in all_rows if r['a']<b and r['a']+r['n']>a]))
 segment['id']=len(segments);segments.append(segment);a=b
assert segments[0]['start']==0x5B00 and segments[-1]['end']==END
for x,y in zip(segments,segments[1:]):assert x['end']==y['start']
for s in segments:
 for r in s['rows']:assert r['n']>0 and r['a']<s['end']and r['a']+r['n']>s['start']
counts=collections.Counter()
for s in segments:
 n=max(0,s['end']-max(BASE,s['start']));counts[s['status']]+=n
assert sum(counts.values())==len(payload)
result=dict(version=1,base=BASE,end=END,workspaceBase=0x5B00,payload_sha256=digest,payload_hex=payload.hex(),scope='Payload statico del TAP, prima dell’inizializzazione. ROM e memoria video escluse. Buffer e stack opzionali, senza valori RAM inventati.',method='Unione degli intervalli sostenuti dai dossier selezionati. Ogni byte dei listati è confrontato con il payload. Gli intervalli tipizzati più specifici prevalgono su quelli generali; le sovrapposizioni non aumentano le percentuali. Un ruolo documentato non certifica tutti i comportamenti del gioco.',sources=sources,segments=segments,counts=dict(counts),listed_bytes_checked_with_duplicates=checks,excluded_source='ai/results/random-input-code.asm: disassemblato usato per gli ingressi casuali, non prova di comprensione funzionale')
out=ROOT/'src';(out/'memory-map-data.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
report=dict(payload_sha256=digest,atlas_sha256=hashlib.sha256((out/'memory-map-data.json').read_bytes()).hexdigest(),payload_bytes=len(payload),unique_counts=dict(counts),segments=len(segments),sources=len(sources),all_listing_bytes_match=True,all_listing_operations_reassemble=True,checked_bytes_with_duplicates=checks,partition_has_no_gaps_or_overlaps=True,video_and_rom_excluded=True,not_gameplay_equivalence=True)
(ROOT/'results/memory-map-verification.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(dict(segments=len(segments),payload_bytes=len(payload),unique_bytes=counts,sources=len(sources),checked_listing_bytes=checks),indent=2))
