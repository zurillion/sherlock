// JS twin of the departure dictionary-reference evidence (seed 137, graphics off).
// The original evidence (tools/probe-departure-reference.py) holds every A88C/A8B5 store of
// $A022/$A023 along the prolonged Brown route. For every visible departure "X goes DIR." the
// direction is the last stored word: A88C stores it before "goes " is flushed, A8B5 stores the
// same descriptor when the direction is flushed with its period. The reads of A022/A023 by the
// random generator must see the last store. The JS formatter must publish the same descriptor.
// `--write` stores results/departure-reference/verification.json.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { ClientSession } from '../src/session.mjs';
import { DIRECTION_NAMES } from '../src/world.mjs';

const root = new URL('../', import.meta.url);
const hex = value => value.toString(16).toUpperCase().padStart(4, '0');

export async function run() {
  const raw = await readFile(new URL('results/departure-reference/evidence.json.gz', root));
  const data = JSON.parse(await readFile(new URL('data/game.json', root)));
  const evidence = JSON.parse(gunzipSync(raw)), stores = evidence.stores;
  const game = new ClientSession(data, { npc_profile: 'world-v5', seed: 137 }).game;
  const departures = [];
  for (let i = 0; i + 1 < stores.length; i++) {
    if (!/goes $/.test(stores[i].after)) continue;
    const flushed = stores[i + 1], match = /^(\w+)\./.exec(flushed.after), direction = match ? DIRECTION_NAMES.indexOf(match[1]) : -1;
    if (direction < 1) continue;
    const subject = stores.slice(Math.max(0, i - 4), i).map(s => s.after).join('').trim().split(' ').filter(Boolean).slice(-3).join(' ');
    const message = game.text.directionalMovement(subject, direction);
    const js = message.scene_trace.findLast(e => e.kind === 'final-dictionary-reference')?.value ?? null;
    departures.push({ tick: flushed.tick, actor: flushed.actor, tail: `${subject} goes ${match[1]}.`,
      a88c: hex(stores[i].value), a8b5: flushed.pc === 'A8B5' ? hex(flushed.value) : null,
      model: hex(data.actions.find(a => a.id === direction).wordReferences[0]), js: js === null ? null : hex(js),
      next_store_tick: stores[i + 2]?.tick ?? null });
  }
  const reads = evidence.reads.map(r => {
    const store = stores[r.last_store];
    const expected = r.address === 'A022' ? store.value & 255 : store.value >>> 8;
    return { address: r.address, tick: r.tick, actor: r.actor, value: r.value, last_store_tick: store.tick, last_store: hex(store.value), agrees: r.value === expected };
  });
  return {
    route_sha256: evidence.route_sha256,
    evidence_sha256: createHash('sha256').update(raw).digest('hex'),
    final_clock: evidence.final_clock.label,
    stores: stores.length,
    last_store_tick: stores.at(-1).tick,
    unclassified_transitions: evidence.unclassified_transitions.length,
    departures,
    reads,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await run();
  const text = JSON.stringify(report, null, 1) + '\n';
  if (process.argv.includes('--write')) await writeFile(new URL('results/departure-reference/verification.json', root), text);
  console.log(text);
}
