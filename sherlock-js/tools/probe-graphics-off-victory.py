"""Offline original Sherlock1984: producers behind the graphics-off Victoria victory under seed 137.

Natural history results/victory-route/victoria-full-route.txt: free initial LOOK, all 24 actors,
native graphics off after boot (A011=0), uppercase keys, immediate MORE. The original runs offline
only; nothing is imported into JS.

For every random read (D2CB/D2D0) of a watched cell the last writer is recorded: tick, actor, PC,
value, the entry SP of the active C388 glyph (its frame) when the write happens inside C388..C3D4,
that glyph's character (C388..C3D3 is the listed glyph routine) and the twelve preceding glyphs. Identical-value PUSH/CALL stores count as
writes. Watched cells: the word buffer 5C0B..5C1A, the low stack 5D0C..5D2D, the final dictionary
reference A022/A023 and the request record bytes 9770..978F.

Every entry to B969 (JR Z after CALL B191, the NPC's requested action) is recorded with A, the Z
flag, the collective flag A01C, the actor, the record pointer and whether B973/B976 (the iterator store) executes before B985.
Every C388 entry with A=0 (the lexical terminator glyph) is recorded.

Writes results/graphics-off-victory/evidence.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path[:0]=[str(project/'sherlock-analisi/locazioni'),str(root/'tools')]
from explorer import Game
from extract_locations import extract
from native_world import word
route_path=root/'results/victory-route/victoria-full-route.txt'
route=[x for x in route_path.read_text().splitlines()if x and not x.startswith('#')]
g=Game(project,extract(project),seed=137,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R;m[0xa011]=0
RANGES=[(0x5c0b,0x5c1b),(0x5d0c,0x5d2e),(0xa022,0xa024),(0x9770,0x9790)]
WATCH=[a for lo,hi in RANGES for a in range(lo,hi)]
pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
def watched(a):return any(lo<=a<hi for lo,hi in RANGES)
last={};reads=[];requests=[];zero=[];glyphs=[];frame=None;pending=None;prev=None;request=None;step=None
def snapshot():return b''.join(bytes(m[lo:hi])for lo,hi in RANGES)
def record(at,pc,sp,value,same=False):
 inside=0xc388<=pc<0xc3d4 and frame is not None
 last[at]=dict(tick=word(m,0x9fdd),actor=m[0xa036],pc=f'{pc:04X}',sp=f'{sp:04X}',value=value,step=step,
  frame=f'{frame:04X}'if inside else None,glyph=glyphs[-1]if inside and glyphs else None,context=''.join(glyphs[-12:]),**({'same':True}if same else{}))
def observe(m,r,R):
 global pending,prev,frame,request
 pc=r[R.PC];sp=r[R.SP];cur=snapshot()
 if prev is not None and cur!=prev[0]:
  for i,(a,b)in enumerate(zip(cur,prev[0])):
   if a!=b:record(WATCH[i],prev[1],prev[2],a)
 if pending and sp==pending['after']:
  for at in pending['cells']:
   if last.get(at,{}).get('pc')!=f"{pending['pc']:04X}"or last[at]['tick']!=word(m,0x9fdd):record(at,pending['pc'],pending['sp'],m[at],True)
 pending=None
 op=m[pc];push=op in pushes or op in(0xdd,0xfd)and m[pc+1]==0xe5
 if push:
  cells=[a for a in(sp-2,sp-1)if watched(a)]
  if cells:pending=dict(cells=cells,after=sp-2,pc=pc,sp=sp)
 if pc==0xc388:
  frame=sp;c=r[R.A];glyphs.append(chr(c)if 32<=c<127 else '~')
  if c==0:zero.append(dict(tick=word(m,0x9fdd),step=step,actor=m[0xa036],sp=f'{sp:04X}',hl=f'{r[R.H]*256+r[R.L]:04X}'))
 if pc==0xb969:request=dict(tick=word(m,0x9fdd),step=step,actor=m[0xa036],a=r[R.A],zero=bool(r[R.F]&0x40),collective=m[0xa01c],ix=f'{r[R.IXh]*256+r[R.IXl]:04X}',stored=False);requests.append(request)
 elif pc in(0xb973,0xb976)and request:request['stored']=True
 elif pc==0xb985:request=None
 if pc in(0xd2cb,0xd2d0):
  at=(r[R.IXh]*256+r[R.IXl]+int(pc==0xd2d0))&65535
  if watched(at):reads.append(dict(tick=word(m,0x9fdd),step=step,actor=m[0xa036],at=f'{at:04X}',value=m[at],writer=last.get(at)))
 prev=(cur,pc,sp)
w.observer=observe
steps=[]
for i,c in enumerate(route):
 step=i;start=word(m,0x9fdd)
 if c.startswith('WAIT UNTIL'):
  out=g.start_command(c)
  while out['running']:out=g.continue_command(out['job'])
 else:out=g.command(c)
 steps.append(dict(index=i,input=c,start_tick=start,end_tick=word(m,0x9fdd),clock=w.clock()['label']))
 print(i,c,w.clock()['label'],len(reads),flush=True)
w.observer=None
document=dict(protocol='Natural seed-137 Victoria route from boot; free initial LOOK; all 24 actor slots; native graphics off after boot (A011=0); uppercase keys; immediate MORE. Original executes offline only.',
 route_sha256=hashlib.sha256(route_path.read_bytes()).hexdigest(),ending=w.ended,final_clock=w.clock()['label'],watched=[f'{lo:04X}-{hi-1:04X}'for lo,hi in RANGES],
 steps=steps,reads=reads,requests=requests,zero_glyphs=zero)
target=root/'results/graphics-off-victory/evidence.json.gz';target.parent.mkdir(parents=True,exist_ok=True)
target.write_bytes(gzip.compress(json.dumps(document,separators=(',',':')).encode(),mtime=0))
print(target,len(reads),len(requests),len(zero),w.ended)
