"""Offline original Sherlock1984: who publishes the dictionary reference $A022/$A023 (seed 137).

Natural history results/seed-and-saves/brown-prolonged-route.txt (free initial LOOK, all 24 actors,
native graphics off after boot, A011=0), observed from the first command to the end of the route.
For every executed A88C (LD ($A022),DE) and A8B5 store it records the stored word (also when equal to
the previous one), actor A036, clock, DE, SP, the return addresses on the stack and the glyphs printed
by C388 since the previous store and until the next one. Any other transition of the word is reported
separately as unclassified. Every random-draw read of A022/A023 (D2CB/D2D0) keeps the last store.

Controlled part: the complete prompt state of every natural departure notification "X goes DIR." is
not needed: the route is replayed once and nothing is patched. The original runs offline only;
nothing is imported into JS.

Writes results/departure-reference/evidence.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path[:0]=[str(project/'sherlock-analisi/locazioni'),str(root/'tools')]
from explorer import Game
from extract_locations import extract
from native_world import word
route_path=root/'results/seed-and-saves/brown-prolonged-route.txt'
route=[x for x in route_path.read_text().splitlines()if x and not x.startswith('#')]
g=Game(project,extract(project),seed=137,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R;m[0xa011]=0
stores=[];reads=[];unclassified=[];pending=None;old=word(m,0xa022);previous=0;last=None;command=''
def observe(m,r,R):
 global pending,old,previous,last
 pc=r[R.PC];value=word(m,0xa022)
 if pending:
  pending['value']=value;last=pending;stores.append(pending)
 elif value!=old:unclassified.append(dict(pc=f'{previous:04X}',value=value,tick=word(m,0x9fdd),actor=m[0xa036]))
 old=value;pending=None
 if pc in(0xa88c,0xa8b5):
  sp=r[R.SP]
  pending=dict(index=len(stores),pc=f'{pc:04X}',de=r[R.D]*256+r[R.E],actor=m[0xa036],tick=word(m,0x9fdd),command=command,sp=f'{sp:04X}',
   stack=[f'{word(m,a):04X}'for a in range(sp,min(sp+40,0x5d80),2)],before=[],after=[])
 if pc==0xc388:
  c=chr(r[R.A])if 32<=r[R.A]<127 else '~'
  if last is not None and len(last['after'])<40:last['after'].append(c)
 if pc in(0xd2cb,0xd2d0):
  at=(r[R.IXh]*256+r[R.IXl]+int(pc==0xd2d0))&65535
  if at in(0xa022,0xa023):reads.append(dict(address=f'{at:04X}',value=m[at],tick=word(m,0x9fdd),actor=m[0xa036],last_store=None if last is None else last['index']))
 previous=pc
w.observer=observe
for command in route:
 if command.startswith('WAIT UNTIL'):
  out=g.start_command(command)
  while out['running']:out=g.continue_command(out['job'])
 else:g.command(command)
 print(command,w.clock()['label'],len(stores),flush=True)
 if w.ended:break
for s in stores:s['after']=''.join(s['after'])
out=dict(protocol=__doc__.strip(),route_sha256=hashlib.sha256(route_path.read_bytes()).hexdigest(),
 payload_sha256=hashlib.sha256((project/'sherlock-analisi/block-10.bin').read_bytes()).hexdigest(),
 final_clock=w.clock(),stores=stores,reads=reads,unclassified_transitions=unclassified)
target=root/'results/departure-reference';target.mkdir(exist_ok=True)
(target/'evidence.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print('stores',len(stores),'reads',len(reads),'unclassified',len(unclassified))
