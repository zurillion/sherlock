"""Offline original Sherlock1984: ordered CB2C/CB34/CB37 chronology up to the CB29 read.

Starts from the original checkpoint 3203 (results/train-countryside-font/pre-wait-prompt.json.gz),
replays the natural seed1 extra-LOOK route (all 24 actors, native graphics, free initial LOOK,
immediate MORE) and records every rule-bridge call: entry kind, rule header (IY before the
bridge loads anything), IX/IY before the reload, at the handler, after both stores, the stored
words, actor, arguments, tick, caller and handler. Calls are paired by SP so nested bridges keep
their own frame. Every change of CB28..CB2B outside CB37/CB3B is flagged as unclassified.
Writes results/cb29-producer/bridge-chronology.json.gz and chain.json.
"""
import gzip,hashlib,json,sys
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1];project=root.parent;sys.path.insert(0,str(project/'sherlock-analisi/locazioni'))
from explorer import Game
from extract_locations import extract
from native_world import word
outdir=root/'results/cb29-producer';outdir.mkdir(exist_ok=True)
source=root/'results/victory-route/victoria-extra-look-native-seed1.json.gz';ref=json.loads(gzip.decompress(source.read_bytes()))
cache=root/'results/train-countryside-font/pre-wait-prompt.json.gz';s=json.loads(gzip.decompress(cache.read_bytes()));assert s['source_sha256']==hashlib.sha256(source.read_bytes()).hexdigest()
g=Game(project,extract(project),seed=1,active_npcs=None);w=g.world;m=w.m;r=w.sim.registers;R=w.R
m[:]=s['memory'];r[:]=s['registers'];w.input_registers[:]=s['input_registers'];w.input_stack[:]=s['input_stack'];g.explored=set(s['explored']);assert w.clock()==ref['steps'][3203]['clock']
route=[row['command']for row in ref['steps']if row['command']];skip=sum(bool(row['command'])for row in ref['steps'][:3204])
ix=lambda:r[R.IXh]*256+r[R.IXl];iy=lambda:r[R.IYh]*256+r[R.IYl]
events=[];frames={};previous_pc=None;previous_sp=None;pre_load=None;old=bytes(m[0xcb28:0xcb2c]);unclassified=[];initial_returns=0;command=None;bridge_writes=set()
def observe(m,r,R):
 global previous_pc,previous_sp,pre_load,old,initial_returns
 pc=r[R.PC];sp=r[R.SP];now=bytes(m[0xcb28:0xcb2c])
 if now!=old and previous_pc not in (0xcb37,0xcb3b):unclassified.append(dict(pc=f'{previous_pc:04X}',tick=word(m,0x9fdd),before=old.hex(),after=now.hex()))
 old=now
 if pc==0xcb2c:pre_load=dict(sp=sp,ix=ix(),iy=iy())
 if pc==0xcb34:
  via=pre_load if pre_load and pre_load['sp']==sp and previous_pc==0xcb30 else None
  frames[sp]=dict(index=len(events),entry='CB2C' if via else 'CB34',sp=sp,caller=f'{word(m,sp):04X}',header=f"{(via or {}).get('iy',iy()):04X}",
   tick=word(m,0x9fdd),actor=m[0xa036],action=m[0xa033],arguments=list(m[0xa034:0xa036]),command=command,
   before=dict(ix=f"{(via or {}).get('ix',ix()):04X}",iy=f"{(via or {}).get('iy',iy()):04X}"),loaded=dict(ix=f'{ix():04X}',iy=f'{iy():04X}'),
   stored_before=old.hex(),depth=len(frames))
  events.append(frames[sp]);pre_load=None
 if previous_pc==0xcb40:
  f=frames.get(sp+2)
  if f is not None and 'handler' not in f:f['handler']=f'{pc:04X}';f['at_handler']=dict(ix=f'{ix():04X}',iy=f'{iy():04X}')
 if pc==0xcb3f:
  f=frames.pop(sp,None)
  if f is None:initial_returns+=1;events.append(dict(entry='return-without-entry',tick=word(m,0x9fdd),actor=m[0xa036],stored=now.hex()))
  else:f['returned']=dict(ix=f'{ix():04X}',iy=f'{iy():04X}',z=bool(r[R.F]&64));f['stored']=now.hex()
 if pc in (0xd2cb,0xd2d0):
  at=(ix()+(pc==0xd2d0))&65535
  if at==0xcb29 and word(m,0x9fdd)>=3581:finish(dict(tick=word(m,0x9fdd),actor=m[0xa036],address='CB29',value=m[at],command=command))
 previous_pc=pc;previous_sp=sp
def finish(read):
 done=[e for e in events if 'stored' in e]
 # Backward provenance: last stores while the IX word stays the same, up to the store that changed it.
 value=done[-1]['stored'][:4];chain=[]
 for e in reversed(done):
  chain.append(e)
  if e['stored_before'][:4]!=value:break
 chain.reverse()
 protocol='Natural seed1 extra-LOOK route from original checkpoint 3203; all 24 actors, native graphics, free initial LOOK, immediate MORE. Every CB34 call recorded, CB2C entries identified by the CB2C->CB30->CB34 sequence at the same SP; stores include unchanged values. CB28..CB2B are mutable data.'
 full=dict(protocol=protocol,source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),source_cache_sha256=hashlib.sha256(cache.read_bytes()).hexdigest(),read=read,events=events,unclassified_transitions=unclassified,returns_without_recorded_entry=initial_returns)
 (outdir/'bridge-chronology.json.gz').write_bytes(gzip.compress((json.dumps(full,separators=(',',':'))+'\n').encode(),mtime=0))
 summary=dict(protocol=protocol,source_sha256=full['source_sha256'],source_cache_sha256=full['source_cache_sha256'],read=read,bridge_calls=len(events),completed_calls=len(done),returns_without_recorded_entry=initial_returns,unclassified_transitions=unclassified,
  provenance_chain=chain,by_handler={h:sum(1 for e in done if e.get('handler')==h) for h in sorted({e.get('handler','?') for e in done})})
 (outdir/'chain.json').write_text(json.dumps(summary,indent=1)+'\n');print('READ',read,'calls',len(events),'chain',len(chain),flush=True);raise SystemExit()
w.observer=observe
for command in route[skip:]:w.submit(command,g.explored)
print('no CB29 read reached');sys.exit(1)
