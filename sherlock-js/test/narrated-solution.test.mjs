import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { caseOf, questions } from '../illustrated/inquiry.mjs';

const read = async path => readFile(new URL(path, import.meta.url), 'utf8');
const data = JSON.parse(await read('../data/game.json')), story = await read('../SOLUZIONE-RACCONTATA.md');
const route = (await read('fixtures/narrated-solution.txt')).split('\n').filter(l => l && !l.startsWith('#')).flatMap(l => { const [, command, n = 1] = l.match(/^(.*?)(?: x(\d+))?$/); return Array(+n).fill(command); });

test('Every command quoted in the story is one that the verified game types', () => {
  const told = story.slice(story.indexOf('\n## Lunedì'), story.indexOf('\n## La storia, in ordine')).replace(/\s+/g, ' ');
  const quoted = [...told.matchAll(/`([A-Z][A-Z0-9 ]+(?:"[^"`]+")?)`/g)].map(m => m[1]), typed = new Set(route);
  assert(quoted.length >= 30, `only ${quoted.length} commands found in the story`);
  assert.deepEqual(quoted.filter(c => !typed.has(c) && !['USH', 'DSWYP'].includes(c)), []);
});

// With the night of the original too: the small room behind the bookcase needs the lamp.
for (const [night, darkness] of [['by the light of the illustrated version', false], ['with the darkness of the original', true]]) test(`The story told in SOLUZIONE-RACCONTATA.md is won, ${night}`, () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute', darkness }); let last = ''; const hints = caseOf(data);
  for (const command of route) {
    // Holmes asks nothing about what he does not know of yet: the menu of the questions has every one of his, when he puts it.
    const [, name] = command.match(/^SAY TO (.*) "TELL ME ABOUT/) ?? []; if (name) { const state = session.request('state'), { entities } = session.game.world, who = entities.find(e => e?.person && e.name.toUpperCase() === name).id; assert(questions(who, name, { state, entities, hints }).some(q => q.command === command), `${state.clock.label} ${command}`); }
    assert(!session.request('state').game_over, `over before ${command}`);
    const messages = []; let r = session.request('start-command', { command: `TURBO ${command}` }); for (;;) { messages.push(...r.messages); if (!r.running) break; r = session.request('continue-command', { job: r.job, interrupt: false }); }
    last = messages.map(m => m.text).join(' ').replace(/\s+/g, ' '); assert(!messages.some(m => m.kind === 'error'), `${session.request('state').clock.label} ${command}: ${last}`);
  }
  const { game_over: end, clock } = session.request('state'); assert.equal(end?.text_pointer, '6AF3'); assert.match(clock.label, /^Wed 0?8:12pm/); assert.match(last, /you have solved this case/);
});
