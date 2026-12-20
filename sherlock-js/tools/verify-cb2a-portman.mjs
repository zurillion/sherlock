// Original evidence for the CB2A read at Portman Street (seed 137, graphics off, Wed 19:21).
// tools/probe-cb2a-portman.py records every CB2C/CB34 rule-bridge call from Wed 15:00 until the
// cook's read. The read must come from the chain samePlace E5DF -> preserving waits/F198 -> the
// gardener's OPEN body DEA4, which returns the IY CB2C reloaded. Every OPEN/CLOSE body
// (DEA4/DEB6) of the window must leave the entering IY. A JS run of the same corpus must expose
// the same CB28..CB2B words at the read.
// `--write` stores results/cb2a-portman/verification.json.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);

export async function run() {
  const raw = await readFile(new URL('results/cb2a-portman/bridge-chronology.json.gz', root));
  const data = JSON.parse(gunzipSync(raw));
  const done = data.events.filter(e => e.stored);
  const value = done.at(-1).stored.slice(4), chain = [];
  for (const e of [...done].reverse()) { chain.push(e); if (e.stored_before.slice(4) !== value) break; }
  chain.reverse();
  const bodies = done.filter(e => ['DEA4', 'DEB6'].includes(e.handler));
  return {
    route_sha256: data.route_sha256,
    chronology_sha256: createHash('sha256').update(raw).digest('hex'),
    start_clock: data.start_clock.label,
    read: data.read,
    bridge_calls: data.events.length,
    unclassified_transitions: data.unclassified_transitions.length,
    returns_without_recorded_entry: data.returns_without_recorded_entry,
    chain: chain.map(e => ({ tick: e.tick, actor: e.actor, action: e.action, arguments: e.arguments, entry: e.entry, header: e.header,
      handler: e.handler, loaded: e.loaded, returned: e.returned, stored_before: e.stored_before, stored: e.stored })),
    open_close_bodies: bodies.length,
    open_close_keep_entering_iy: bodies.filter(e => e.returned.iy === e.loaded.iy && e.stored.slice(4) === e.stored_before.slice(4)).length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await run();
  const text = JSON.stringify(report, null, 1) + '\n';
  if (process.argv.includes('--write')) await writeFile(new URL('results/cb2a-portman/verification.json', root), text);
  console.log(text);
}
