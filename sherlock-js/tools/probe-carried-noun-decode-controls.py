"""Controlled original LOOKs: does the A97C->A990 decode frame of the final carried noun survive?

Natural base: the original state just before the LOOK at index 3330 (Wed 20:31, Victoria platform
one, Watson carrying the daily chronicle), reached from checkpoint 3203 and the recorded commands.
Controlled setup, declared: Holmes (entity 0, room byte +15 at 8CBA) and optionally Watson
(entity 3 at 8CED) with every entity he carries (parent chain, byte +1) are moved to every room 1..105;
nothing else changes. One ordinary LOOK runs
with all actors. After the whole command, 5D22..5D2B and the dictionary reference A022/A023 are recorded together with the last stack
writer of each byte during the player's LOOK (PUSH/CALL/RST/EX(SP)), the clock and the text.
No natural-play claim. Writes results/extra-look-prolongation/carried-noun-decode-controls.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'sherlock-analisi/locazioni'))
from explorer import Game
from extract_locations import extract
from native_world import word
source=root/'results/victory-route/victoria-extra-look-native-seed1.json.gz';ref=json.loads(gzip.decompress(source.read_bytes()))
extra_path=root/'results/extra-look-prolongation/prolongation-seed1.json.gz';extra=json.loads(gzip.decompress(extra_path.read_bytes()))
cache=root/'results/train-countryside-font/pre-wait-prompt.json.gz';s=json.loads(gzip.decompress(cache.read_bytes()))
g=Game(project,extract(project),seed=1,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R
m[:]=s['memory'];r[:]=s['registers'];w.input_registers[:]=s['input_registers'];w.input_stack[:]=s['input_stack'];g.explored=set(s['explored'])
route=[x['command']for x in ref['steps']if x['command']][sum(bool(x['command'])for x in ref['steps'][:3204]):]+extra['prolongation_commands'][:2]
for c in route:w.submit(c,g.explored)
assert w.clock()==extra['steps'][3329-3312]['clock'],w.clock()
base=dict(memory=m[:],registers=r[:],input_registers=w.input_registers[:],input_stack=w.input_stack[:],explored=set(g.explored))
layout=json.loads((root/'data/game.json').read_text())['randomInputs']['worldLayout']['entities'];starts={e['id']:e['start']for e in layout}
def carried(owner):
 out=[]
 for e,a in starts.items():
  if e!=owner and m[a+1]==owner:out+=[e]+carried(e)
 return out
watson_load=carried(3);print('Watson carries',watson_load)
targets=tuple(range(0x5d22,0x5d2c));pushes={0xc5,0xd5,0xe5,0xf5,0xcd,0xc4,0xcc,0xd4,0xdc,0xe4,0xec,0xf4,0xfc,0xc7,0xcf,0xd7,0xdf,0xe7,0xef,0xf7,0xff}
last={};pending=None
def observe(m,r,R):
 global pending
 pc=r[R.PC];sp=r[R.SP]
 if pending and sp==pending[1]:
  for at in pending[0]:last[at]=dict(pc=f'{pending[2]:04X}',sp=f'{pending[3]:04X}',actor=pending[4],value=m[at])
 pending=None
 op=m[pc];push=op in pushes or op in (0xdd,0xfd)and m[pc+1]==0xe5;b=sp-2 if push else sp if op==0xe3 else None
 if b is not None:
  at=[a for a in (b,b+1)if a in targets]
  if at:pending=(at,sp-2 if push else sp,pc,sp,m[0xa036])
w.observer=observe
cases=[]
for room in range(1,106):
 for watson in (True,False):
  m[:]=base['memory'];r[:]=base['registers'];w.input_registers[:]=base['input_registers'];w.input_stack[:]=base['input_stack'];g.explored=set(base['explored']);last.clear()
  m[0x8cba+15]=room
  if watson:
   for e in [3]+watson_load:m[starts[e]+15]=room
  out=g.command('LOOK')
  text=' '.join(x.get('text','')for x in out.get('messages',[])if isinstance(x,dict)).strip()
  cases.append(dict(room=room,watson=watson,clock=w.clock()['label'],values=[m[a]for a in targets],dictionary=[m[0xa022],m[0xa023]],writers={f'{a:04X}':last.get(a)for a in targets},counter=m[0xa019],narrow=m[0xc128],text=text))
 print(room,cases[-2]['values'],cases[-2]['writers']['5D24'],flush=True)
out=dict(protocol=__doc__.strip(),source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),prolongation_sha256=hashlib.sha256(extra_path.read_bytes()).hexdigest(),base_clock='Wed 08:30pm',watson_load=watson_load,cases=cases)
(root/'results/extra-look-prolongation/carried-noun-decode-controls.json.gz').write_bytes(gzip.compress((json.dumps(out,separators=(',',':'))+'\n').encode(),mtime=0))
print(len(cases))
