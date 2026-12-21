"""Checked typed excerpt: the C388 glyph routine as it saves the frames of a visible departure."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xc388,0xc3d4,'code','Glifo del canale superiore: salva AF,BC,DE,HL del chiamante e lo stato della scansione sotto il frame di ingresso'),
]
notes={
 0xC388:'«Mrs Jones goes south.»: la s di Jones entra con SP=5D38, la s di goes con SP=5D3A. Il frame del verbo copre 5D2E..5D39.',
 0xC38A:'PUSH DE a frame-6: per il verbo salva il descrittore del buffer di parola 5C0B in 5D34/5D35.',
 0xC398:'PUSH HL a frame-8: indirizzo video del glifo, 502B per la colonna 13 di goes, in 5D32/5D33.',
 0xC3B7:'PUSH BC a frame-10: scansione finale (shift,1) in 5D30/5D31.',
 0xC3B8:'PUSH AF a frame-12: flag dell ultima scansione e riga 8 del font in 5D2E/5D2F (5D2C/5D2D per il cognome). Le letture di giovedì risalgono qui, martedì 14:06.',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/relocation-scan';out.mkdir(exist_ok=True)
(out/'relocation-scan.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
