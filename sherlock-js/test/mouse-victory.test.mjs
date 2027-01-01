import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { caseOf } from '../illustrated/inquiry.mjs';
import { creditor, menuOf } from '../illustrated/menu.mjs';
import { boarding, offNow, roadNow, thingsNow, waysNow } from '../illustrated/pointing.mjs';
import { RULES, stageOf } from '../illustrated/stage.mjs';

const read = async path => readFile(new URL(path, import.meta.url), 'utf8');
const [data, exits, { scenes }] = (await Promise.all(['../data/game.json', '../illustrated/images/exits.json', '../illustrated/images/scenes.json'].map(read))).map(JSON.parse);
const route = (await read('fixtures/mouse-victory.txt')).split('\n').filter(l => l && !l.startsWith('#')).map(l => { const [, command, n = 1] = l.match(/^(.*?)(?: x(\d+))?$/); return { command, times: Number(n) }; });
const commands = entries => entries.flatMap(e => (e.entries ? commands(e.entries) : e.command ? [e.command] : []));
/** What a picture lets one do here: the clicks, and all the lines of the menus of what one can point at. */
function offered(at) {
  const { state, entities, moving, cabs, stage } = at, scene = scenes.find(s => s.key === stage.key), out = scene.room !== state.room, ways = out ? offNow(exits[scene.room] ?? [], moving) : waysNow(exits[state.room] ?? [], state, entities);
  const road = !out && roadNow(exits[state.room] ?? [], cabs).length ? [{ street: true }] : [], train = stage.trains?.near ? ['CLIMB INTO TRAIN'] : [], found = [...ways, ...road, ...cabs.map(cab => ({ cab })), ...stage.cast.map(({ who }) => ({ who })), ...thingsNow(state, entities).map(id => ({ id })), { who: state.player_id }];
  for (const cabbie of [31, 34]) if (entities[cabbie].parent === entities[state.player_id].parent && entities[cabbie].parent !== null) found.push({ who: cabbie });
  return new Set([...train, ...cabs.map(id => boarding(id, cabs).command), ...found.flatMap(f => [f.command, ...commands(menuOf(f, at).entries)])]);
}

for (const [night, rules] of [['the night of the illustrated version', RULES], ['the night of the original', {}]]) test(`The whole adventure can be won with the mouse alone, with ${night}: every command is in a picture or in a menu when it is needed`, () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute', ...rules }), hints = caseOf(data), quiet = new Set(); let fare = null, last = '', done = 0;
  for (const { command, times } of route) {
    const state = session.request('state'), entities = session.game.world.entities, stage = stageOf(state, entities, scenes), at = { state, entities, stage, moving: stage.moving, cabs: stage.cabs, fare };
    assert(offered({ ...at, hints }).has(command), `${done}, ${state.clock.label}, ${state.name}: ${command}`); if (command.startsWith('SAY') && !offered(at).has(command)) quiet.add(command.match(/"(TELL|[A-Z]+ [A-Z]+|)/)[1]);
    for (let i = 0; i < times; i++) {
      const messages = []; let r = session.request('start-command', { command: `TURBO ${command}` }); for (;;) { messages.push(...r.messages); if (!r.running) break; r = session.request('continue-command', { job: r.job, interrupt: false }); }
      done++; assert(!messages.some(m => m.kind === 'error'), `${command}: ${messages.map(m => m.text)}`); last = messages.map(m => m.text).join(' ').replace(/\s+/g, ' ');
      if (fare !== null || /guv'nor/.test(last)) { const now = session.request('state'); for (const { text } of messages) fare = creditor(text, now, session.game.world.entities, fare); }
    }
  }
  assert.equal(done, 566); assert(session.request('state').game_over); assert.match(last, /you have solved this case/);
  // Without the option only what to say is missing: where to go, what to ask and what to state.
  assert.deepEqual([...quiet].sort(), ['BASIL HAS', 'GO TO', 'MAJOR FFOULKES', 'MRS BROWN', 'MRS JONES', 'SALE LOCATION', 'TELL']);
});
