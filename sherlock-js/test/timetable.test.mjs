import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { EVERY, LEATHERHEAD, STATIONS, UNDERGROUND, sheet } from '../illustrated/timetable.mjs';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const data = JSON.parse(await read('../data/game.json')), manual = await read('../../Sherlock manual.txt');
const minutes = text => { const [h, m] = text.trim().split(':').map(Number); return (h || 0) % 12 * 60 + m; };

test('The sheet says what the printed one says, wherever our copy of it can be read', () => {
  // King's Cross arrival and departure, Leatherhead arrival and departure, King's Cross arrival. One column repeats the arrival in place of the departure, in some lines.
  const lines = manual.split('LEATHERHEAD LINE')[1].split('stations are situated')[0].split('\n').filter(l => /\d:\d\d/.test(l)).map(l => l.split('|').slice(1, 6).map(c => (/^\s*\d+:\d\d\s*$/.test(c) ? minutes(c) : null))), half = 720, spoiled = []; assert.equal(lines.length, 9); let read = 0;
  for (const [, out, there, back, home] of lines) {
    if (out !== null && there !== null) { read++; assert(LEATHERHEAD.some(t => t.out % half === out && t.there % half === there), `${out} ${there}`); }
    if (back !== null && home !== null) { if (back === there) { spoiled.push(back); continue; } read++; assert(LEATHERHEAD.some(t => t.back % half === back && t.home % half === home), `${back} ${home}`); }
  }
  assert.deepEqual([read, spoiled], [11, [271, 361]]);
  const round = manual.split('METROPOLITAN UNDERGROUND')[1].split('REGULATIONS')[0].split('\n').filter(l => /:\d\d/.test(l)).flatMap(l => l.split('|').slice(1, 11).map((c, i) => [i, c.trim()])).filter(([, c]) => c); const wrong = round.filter(([i, c]) => { const stop = UNDERGROUND[i >> 1]; return (Number(c.slice(1)) - (i % 2 ? stop.leaves : stop.arrives)) % EVERY; }); assert.equal(round.length, 70); assert.deepEqual(wrong, [[8, ':46']], 'a misprint for :41');
  for (const [station, street] of STATIONS) assert.match(manual.toLowerCase().replace(/ +/g, ' '), new RegExp(`${station.replace('’', '').toLowerCase()} ?: located in ${street.toLowerCase()}\\.`));
});

test('The streets of the sheet are those where the cabbie goes, and the stations are behind them', () => {
  const room = id => data.rooms.find(r => r.id === id), streets = data.cab.streets.map(room);
  for (const [station, name] of STATIONS) { const street = streets.find(r => r.name.toLowerCase() === name.toLowerCase()); assert(street, name); assert(street.exits.some(e => room(e.target)?.name.toLowerCase().includes(station.replace('’', '').toLowerCase().slice(0, 7))), `${station}: ${street.exits.map(e => room(e.target)?.name)}`); }
});

test('The trains of the game keep to the sheet, some two minutes before the printed time, as its note says', () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }), at = {}; let before = new Set();
  // From eight to a quarter past eleven, minute by minute: two rounds of the line.
  for (let i = 0; i < 195; i++) {
    const r = session.request('start-command', { command: 'TURBO INVENTORY' }), { clock, trains } = r.state, now = new Set(trains.flatMap(t => t.rooms)), time = (clock.hour % 12) * 60 + Number(clock.minute);
    for (const id of new Set([...now, ...before])) if (i && now.has(id) !== before.has(id)) (at[id] ??= { comes: [], goes: [] })[now.has(id) ? 'comes' : 'goes'].push(time); before = now;
  }
  const early = (real, printed, by = 2) => { assert(real.length > 1); for (const t of real) assert(printed.some(p => p % 720 === t + by), `${t}`); };
  // Platform three of King's Cross and one of Leatherhead, then two of Leatherhead and four of King's Cross.
  early(at[22].goes, LEATHERHEAD.map(t => t.out)); early(at[54].comes, LEATHERHEAD.map(t => t.there)); early(at[55].goes, LEATHERHEAD.map(t => t.back)); early(at[23].comes, LEATHERHEAD.map(t => t.home));
  for (const [i, id] of [16, 20, 26, 30].entries()) { const { name, arrives, leaves } = UNDERGROUND[i], print = first => Array.from({ length: 78 }, (_, k) => first + EVERY * k); early(at[id].comes, print(arrives)); early(at[id].goes, print(leaves), name === 'Paddington' ? 1 : 2); }
  assert.match(sheet(), /circa due minuti prima/);
});

test('Both pages have the sheet, whatever the options, and a turn does not go by itself while one reads it', async () => {
  const [play, page, html, general, build] = await Promise.all(['../illustrated/play.mjs', '../illustrated/page.mjs', '../illustrated/index.html', '../src/app.mjs', '../tools/build-pages.mjs'].map(read));
  assert.match(html, /<button type="button" id="times"[^>]*>Orari</); assert.match(play, /timetableButton\(\$\('times'\), focus\)/); assert.match(page, /timetableButton\(button/); assert.match(build, /'illustrated\/timetable\.mjs'/); for (const text of [play, general]) assert.match(text, /ready: ?\(\) ?=>[^\n]*dialog\[open\]/);
  const text = sheet(); assert.equal(text.match(/<tr>/g).length, 2 + LEATHERHEAD.length + 2 + 60 / EVERY); for (const [, tag] of text.matchAll(/<(table|tr|td|th|dl|div|section|p)\b/g)) assert.equal(text.match(new RegExp(`<${tag}\\b`, 'g')).length, text.match(new RegExp(`</${tag}>`, 'g')).length, tag);
});
