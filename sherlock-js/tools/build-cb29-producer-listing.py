"""Checked typed excerpts: the fact tests that publish IX in CB28/CB29 and the bridge that keeps it."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xcb28,0xcb2c,'data','IX e IY temporanei delle regole'),
 (0xcb2c,0xcb41,'code','Chiamata del predicato/corpo e salvataggio degli indici'),
 (0xddb8,0xddbe,'code','Predicato DDB8 via CBA7 (non analizzato): IX osservato sul record della stanza dell argomento'),
 (0xddbe,0xddc2,'data','Intestazione della regola DDBE: bit6 predicato, costo0, predicato DDB8'),
 (0xddc2,0xddcb,'code','Corpo DDC2: argomento in A01F, indici invariati'),
 (0xe5a8,0xe5aa,'data','Intestazione dell’attesa di un tick'),
 (0xe5aa,0xe5ad,'code','Attesa di un tick: OR1 e ritorno, indici invariati'),
 (0xeb11,0xeb13,'data','Intestazione del test sul luogo della vendita'),
 (0xeb13,0xeb19,'code','EB11: fatto99A9 in IX, poi test comune'),
 (0xeb19,0xeb1b,'data','Intestazione del test sul possesso dei piani'),
 (0xeb1b,0xeb28,'code','EB19: fatto9997 in IX e test del bit1 dei flag'),
]
notes={
 0xCB28:'Dati mutabili. Al3581 CB37 salva IX9997 dopo EB1B di Lestrade(attore2); le attese E5AA degli attori6 e104 lo ripubblicano; il giardiniere8 legge CB29=99.',
 0xCB2C:'Ingresso corpo: ricarica IX e IY salvati. EB1B sovrascrive IX, IY resta quello caricato.',
 0xCB37:'Salva IX anche per un test falso. Nessuna variazione di CB28..CB2B fuori da CB37/CB3B nelle 2844 chiamate osservate.',
 0xDDB8:'Natural3580: treni38/39/40 restituiscono il record della stanza dell’argomento(8509,84EB,84FF) con IY=DDBE. Non ancora proiettato nel motore JS.',
 0xDDC2:'Il corpo non tocca IX/IY: il loro valore resta quello del predicato.',
 0xE5AA:'Non modifica IX/IY: ripubblica il risultato precedente(preserve in RuleResults).',
 0xEB13:'Stesso contratto di EB1B con il record99A9.',
 0xEB1B:'Produttore di CB29=99: IX=9997 sempre, vero o falso. 144 casi controllati e 83 chiamate naturali.',
 0xEB23:'Esito=bit1 del byte+3 del fatto; il record non cambia.',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  if kind=='data':n=b-at;op='DEFB '+','.join(f'${v:02X}'for v in memory[at:at+n])
  else:op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
out=root/'results/cb29-producer';(out/'cb29-producer.asm').write_text('\n'.join(lines)+'\n');(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l,atlas_priority=98)for a,b,k,l in regions]),indent=2)+'\n');print(count,total)
