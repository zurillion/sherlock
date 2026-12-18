"""Offline original Sherlock1984: prolong the seed1 extra-LOOK native route beyond Wed 20:13.

Restarts from the original checkpoint 3203 (results/train-countryside-font/pre-wait-prompt.json.gz),
replays the recorded commands of steps 3204..3311 and checks every recorded field against the
existing corpus (a self-test of this harness), then plays the natural prolongation below and
records it with the same fields as tools/probe-native-picture-window.py: clock, room, outcome,
video hash (144x32 pixels then 18x32 attributes), counter, window mode, ending, running and every
random draw with its reads. All 24 actors, native graphics, immediate MORE, no teleport.
Writes results/extra-look-prolongation/prolongation-seed1.json.gz.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'sherlock-analisi/locazioni'))
from explorer import Game
from extract_locations import extract
from native_world import word
PROLONGATION=['LOOK','WAIT UNTIL 8:30PM','LOOK','WAIT UNTIL 11:00PM','LOOK','WAIT UNTIL 6:00AM','LOOK','WAIT UNTIL 10:30AM']
source=root/'results/victory-route/victoria-extra-look-native-seed1.json.gz';ref=json.loads(gzip.decompress(source.read_bytes()))
cache=root/'results/train-countryside-font/pre-wait-prompt.json.gz';s=json.loads(gzip.decompress(cache.read_bytes()));assert s['source_sha256']==hashlib.sha256(source.read_bytes()).hexdigest()
g=Game(project,extract(project),seed=1,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers
m[:]=s['memory'];r[:]=s['registers'];w.input_registers[:]=s['input_registers'];w.input_stack[:]=s['input_stack'];g.explored=set(s['explored']);assert w.clock()==ref['steps'][3203]['clock']
def picture(m):
 bitmap=bytearray()
 for y in range(144):
  start=0x4000|((y&192)<<5)|((y&7)<<8)|((y&56)<<2);bitmap.extend(m[start:start+32])
 bitmap.extend(m[0x5800:0x5A40]);return hashlib.sha256(bitmap).hexdigest()
pending=None;draws=[];steps=[];texts=[]
def observe(m,r,R):
 global pending
 pc=r[R.PC]
 if pc==0xD2AD:pending=dict(actor=m[0xA036],width=r[R.A],mixOffset=(r[R.D]<<8)|r[R.E],seed=m[0xA037],cursor=word(m,0xA039),reads=[],video=picture(m),counter=m[0xA019],narrow=m[0xC128])
 elif pending is not None and pc in (0xD2CB,0xD2D0):
  address=(((r[R.IXh]<<8)|r[R.IXl])+(pc==0xD2D0))&0xFFFF;pending['reads'].append(dict(address=address,value=m[address]))
 elif pending is not None and pc==0xD2EC:
  v=r[R.A];pending.update(result=abs(v if v<128 else v-256),next_seed=m[0xA037],next_cursor=word(m,0xA039));draws.append(pending);pending=None
w.observer=observe
def record(command,out):
 steps.append(dict(command=command,clock=w.clock(),room=w.room,outcome=out.get('state',{}).get('analysis',{}).get('outcome'),video=picture(w.m),counter=w.m[0xA019],narrow=w.m[0xC128],draws=draws[:],ending=w.ended,running=bool(out.get('running'))))
 texts.extend(dict(step=len(steps)-1+3204,text=x.get('text',''))for x in out.get('messages',[])if isinstance(x,dict)and x.get('text','').strip())
 draws.clear()
def play(command):
 if command.startswith('WAIT UNTIL'):
  out=g.start_command(command);record(command,out)
  while out['running']:out=g.continue_command(out['job']);record(None,out)
 else:out=g.command(command);record(command,out)
 print(command,w.clock()['label'],w.room,w.ended,len(steps),flush=True)
route=[row['command']for row in ref['steps']if row['command']];skip=sum(bool(row['command'])for row in ref['steps'][:3204])
for command in route[skip:]:play(command)
assert len(steps)==len(ref['steps'])-3204
for i,(a,b) in enumerate(zip(steps,ref['steps'][3204:])):
 b={k:v for k,v in b.items()if k in a};assert a==b,(3204+i,[k for k in a if a[k]!=b.get(k)])
known=len(steps)
for command in PROLONGATION:
 if w.ended:break
 play(command)
outdir=root/'results/extra-look-prolongation';outdir.mkdir(exist_ok=True)
report=dict(protocol='Original seed1 extra-LOOK route, native graphics, all 24 actors, free initial LOOK, uppercase input, immediate MORE, no teleport. Restarted from original checkpoint 3203; steps 3204..3311 re-recorded and checked equal to the source corpus, then the natural prolongation commands. Hash covers row-major upper pixels (144 x 32) then 18 x 32 attributes.',
 seed=1,source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),source_cache_sha256=hashlib.sha256(cache.read_bytes()).hexdigest(),first_index=3312,prolongation_commands=PROLONGATION,steps=steps[known:],texts=[t for t in texts if t['step']>=3312])
(outdir/'prolongation-seed1.json.gz').write_bytes(gzip.compress((json.dumps(report,separators=(',',':'))+'\n').encode(),mtime=0))
print('recorded',len(steps)-known,'new steps; ending',w.ended)
