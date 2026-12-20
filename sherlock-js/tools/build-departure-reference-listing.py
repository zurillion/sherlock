"""Checked typed excerpts: the A37D action-model formatter and the A880/A887 dictionary-reference stores."""
import json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'skoolkit-10.1'))
from skoolkit.traceutils import disassemble
from skoolkit.z80 import Assembler
memory=bytes(0x5d80)+(project/'sherlock-analisi/block-10.bin').read_bytes();assembler=Assembler()
regions=[
 (0xa37d,0xa3b1,'code','Formatter del modello di azione (annuncio CA76/A323 di una partenza)'),
 (0xa880,0xa8b9,'code','Parola del modello: descrittore in DE, store in A022/A023 e stampa'),
]
notes={
 0xA39E:'Prima word del modello (+6): il verbo, 038D in tutte e cinque le partenze, stampato come «goes».',
 0xA3A2:'Word principale del modello: per le direzioni il riferimento della direzione (SOUTH 081A, WEST 0992, NORTH 05C3).',
 0xA3A5:'C=A01D, flag del modello: per le direzioni il bit 3 è zero: salto a A3E2, nessuna altra parola del dizionario.',
 0xA884:'AND 0F: il contesto del modello è tolto prima dello store.',
 0xA887:'5C3C zero (canale soppresso, partenza fuori scena): ritorno prima dello store, A022 resta invariato.',
 0xA88C:'Primo store: il descrittore della direzione, prima che «goes » sia stampato.',
 0xA8B5:'Secondo store, stesso valore: ultimo prima della lettura di Watson (A022=1A) e del giardiniere (A023=08).',
}
lines=['; Analisi offline Sherlock1984. Dati e codice distinti;nessuna CPU nel motore JS.'];count=total=0
for a,b,kind,label in regions:
 lines+=['',f'    ORG ${a:04X}',f'; {kind.upper()}: {label}'];at=a
 while at<b:
  op,n=disassemble(memory,at);count+=1
  assert at+n<=b;assert bytes(assembler.assemble(op,at))==memory[at:at+n]
  lines.append(f'    {op:<36} ; ${at:04X} {memory[at:at+n].hex(" ")}' + (' | '+notes[at]if at in notes else''));at+=n;total+=n
assert all(any(a<=x<b for a,b,_,_ in regions)for x in notes)
out=root/'results/departure-reference';out.mkdir(exist_ok=True)
(out/'departure-reference.asm').write_text('\n'.join(lines)+'\n')
(out/'listing-verification.json').write_text(json.dumps(dict(instructions=count,bytes_roundtripped=total,roundtrip_equal=True,regions=[dict(start=f'{a:04X}',end_exclusive=f'{b:04X}',kind=k,label=l)for a,b,k,l in regions]),indent=1)+'\n')
print(count,'instructions',total,'bytes')
