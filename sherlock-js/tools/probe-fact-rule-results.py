"""Controlled original EB19/EB11 bodies through CB2C: fact pointer in IX, entering IY kept.

Explicit setup on the original payload: entering CB28/CB2A pairs (including zero and the
natural 84FF/DDBE), selected actor 2/8/104, fact flag byte (+3) with bit1 clear or set and
other bits varied. Source opcodes unchanged; no natural-play claim. Also summarises every
EB19/EB11 bridge call of the natural chronology from probe-cb29-producer.py.
Writes results/cb29-producer/fact-rule-controls.json.
"""
import gzip,json,sys
from pathlib import Path
p=Path(__file__).resolve().parents[2];sys.dont_write_bytecode=True;sys.path[:0]=[str(p/'sherlock-analisi/locazioni')]
from explorer import Game
from extract_locations import extract
from native_world import word
w=Game(p,extract(p),seed=1,active_npcs=None).world;m=w.m;r=w.sim.registers;R=w.R;memory=m[:];registers=r[:];cases=[]
def put(at,v):m[at:at+2]=[v&255,v>>8]
def reg(at,v):r[at]=v>>8;r[at+1]=v&255
for header,target,fact in[(0xeb19,0xeb1b,0x9997),(0xeb11,0xeb13,0x99a9)]:
 for entering in[(0x0000,0x0000),(0x84ff,0xddbe),(0x2468,0x1357),(0xffff,0xffff)]:
  for actor in[2,8,104]:
   for flags in[0x00,0x02,0xa4,0xa6,0xfd,0xff]:
    m[:]=memory;r[:]=registers;put(0xcb28,entering[0]);put(0xcb2a,entering[1]);m[0xa036]=actor;m[0xa034:0xa036]=[255,255];m[fact+3]=flags
    record=bytes(m[fact:fact+14]);reg(R.IYh,header);reg(R.IXh,0x5a5a);reg(R.H,target);result=w.call(0xcb2c)
    cases.append(dict(header=f'{header:04X}',body=f'{target:04X}',fact=f'{fact:04X}',actor=actor,entering=[f'{v:04X}'for v in entering],flags=flags,
     stored=[f'{word(m,0xcb28):04X}',f'{word(m,0xcb2a):04X}'],success=not result['z'],record_unchanged=bytes(m[fact:fact+14])==record))
for c in cases:
 assert c['stored']==[c['fact'],c['entering'][1]],c
 assert c['success']==bool(c['flags']&2) and c['record_unchanged'],c
chronology=json.loads(gzip.decompress((p/'sherlock-js/results/cb29-producer/bridge-chronology.json.gz').read_bytes()))
natural=[dict(tick=e['tick'],actor=e['actor'],header=e['header'],before=e['stored_before'],stored=e['stored'],success=not e['returned']['z'])for e in chronology['events']if e.get('header')in('EB19','EB11')and 'stored'in e]
for e in natural:
 fact={'EB19':'9799','EB11':'a999'}[e['header']];assert e['stored']==fact+e['before'][4:],e
out=dict(protocol='Controlled original CB2C calls of the fact predicates EB19/EB11 (bodies EB1B/EB13+EB1F). Payload memory and registers from a fresh seed1 game, then explicit CB28/CB2A, selected actor, A034/A035=FF and fact flag byte; IX entering the bridge is a 5A5A sentinel that CB2C overwrites. Source opcodes unchanged. No natural-play claim.',
 cases=cases,natural_calls=natural,natural_source_sha256=chronology['source_sha256'])
(p/'sherlock-js/results/cb29-producer/fact-rule-controls.json').write_text(json.dumps(out,indent=1)+'\n');print(len(cases),'controlled',len(natural),'natural')
