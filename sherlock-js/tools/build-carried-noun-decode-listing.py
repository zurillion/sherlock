"""Checked typed excerpts: dictionary decode frame left by a LOOK ending with the carried chronicle."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xa8e0,0xa92f,'code','Prima lettera, ricerca del record e stampa della coda decodificata'),
 (0xa95b,0xa9b5,'code','Decodifica del record del dizionario in 5C42'),
 (0xa9b7,0xa9df,'code','Accodamento del carattere nel buffer della parola'),
]
notes={
 0xA8EA:'La lettera iniziale esce qui, prima della decodifica: la coda in 5C42 non la contiene.',
 0xA8FB:'Lascia il ritorno A8FE in 5D28/29 nel LOOK che termina con il chronicle portato.',
 0xA95B:'PUSH BC: base del dizionario 5DBF in 5D26/27.',
 0xA97C:'Ritorno A97F in 5D24/25. A990 salva poi il record(DE=5F6A per chronicle) in 5D22/23.',
 0xA91C:'Ciclo di stampa della coda da 5C42; HL avanza di un carattere per chiamata.',
 0xA9C0:'HL del chiamante: sull ultima lettera vale 5C42+lunghezza-2(5C49 per chronicle) e resta in 5D2A/2B.',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  if kind=='data':n=b-at;op='DEFB '+','.join(f'${v:02X}'for v in memory[at:at+n])
  else:op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
out=root/'results/extra-look-prolongation';(out/'carried-noun-decode.asm').write_text('\n'.join(lines)+'\n');(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l,atlas_priority=98)for a,b,k,l in regions]),indent=2)+'\n');print(count,total)
