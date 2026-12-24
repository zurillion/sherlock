// The measure behind COPERTURA-PER-SITUAZIONE.md: a fixed set of games, played on
// the original and on the rebuilt engine side by side. From `rooms` on, the sets
// are constructed situations (sweep-lockstep, rare-lockstep). Six parts together:
//   for k in 0 1 2 3 4 5; do node tools/measure-lockstep.mjs --part $k --dir DIR & done; wait
//   node tools/measure-lockstep.mjs --merge --dir DIR
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playGame } from './fuzz-lockstep.mjs';
import { commandsOf, data } from './lockstep.mjs';
import { sweep, beside, theories } from './sweep-lockstep.mjs';
import { RARE, playRare } from './rare-lockstep.mjs';

const ROOT = new URL('../results/', import.meta.url), PARTS = 6;
const ROUTES = ['final-solution/major-witness', 'final-solution/major-arrest-present', 'final-solution/late-sale-both-murders', 'random-statistics/greetings', 'random-statistics/statements', 'random-statistics/watson-reading-away', 'random-statistics/watson-reading-present', 'objects/inputs', 'murder-ending/jones-monday', 'murder-ending/to-tricia-full', 'lestrade/natural-prefix', 'other-endings/restricted-basil-inputs', 'victory-route/monday-corpse-to-cab', 'victory-route/victoria-full-route', 'victory-route/through-leatherhead-train', 'brown-to-ending/camden-efc7-route', 'brown-to-ending/dawn-full-route', 'seed-and-saves/brown-thursday-route', 'special-objects/clues-inputs', 'special-objects/disguises-inputs', 'natural-loss/meet-straker-inputs', 'fact-boundary/user-natural-inputs'];
// With the dice of seed 0 the long routes all stop on Tuesday at 01:02am. These
// (route, seeds) pairs go on: to Wednesday evening, the victory, or Thursday.
const LONG = [['victory-route/victoria-full-route', [1, 3, 5, 8]], ['victory-route/victoria-extra-look-route', [1, 2, 4]], ['brown-to-ending/camden-efc7-route', [1, 3, 5, 8]], ['final-solution/late-sale-both-murders', [1, 3, 5, 8]], ['brown-to-ending/dawn-full-route', [6]], ['murder-ending/portman-full', [6]], ['seed-and-saves/brown-thursday-route', [6]]];
const LATE = LONG.filter(([route]) => !/extra-look|portman/.test(route)).flatMap(([route, seeds]) => seeds.map(seed => ({ route, seed })));
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);
// The moments of the story where the systematic rounds are made.
const VICTORIA = 'victory-route/victoria-full-route', MOMENTS = [{ id: 0 }, { id: 1, route: VICTORIA, lead: 132 }, { id: 3, route: VICTORIA, lead: 150 }, { id: 3, route: VICTORIA, lead: 270 }, { id: 6, route: 'seed-and-saves/brown-thursday-route' }];
const PEOPLE = data.entities.filter(e => e.id && e.person).map(e => e.id);
export const GAMES = [
  ...ROUTES.map(route => ({ set: 'whole', id: 0, route })),
  ...LONG.flatMap(([route, seeds]) => seeds.map(id => ({ set: 'whole', id, route }))),
  ...ROUTES.flatMap((route, k) => range(4000 + 10 * k, 3).map(id => ({ set: 'from-route', id, route, turns: 25, odd: 10 }))),
  ...ROUTES.flatMap((route, k) => range(5000 + 10 * k, 5).map(id => ({ set: 'orders', id, route, turns: 30, orders: 85 }))),
  ...range(30, 6).flatMap(n => LATE.map(({ route, seed }) => ({ set: 'late', id: 256 * n + seed, route, from: 132, turns: 30, ...[{ odd: 0 }, { odd: 25 }, { orders: 80 }][n % 3] }))),
  ...range(3000, 120).map(id => ({ set: 'random', id, turns: 40, odd: 0 })),
  ...range(3200, 120).map(id => ({ set: 'words', id, turns: 40, odd: 70 })),
  ...['rooms', 'objects', 'held', 'pairs', 'people'].flatMap(set => MOMENTS.flatMap(moment => range(0, 6).map(part => ({ set, ...moment, part })))),
  ...[MOMENTS[0], MOMENTS[2], { id: 3, route: 'brown-to-ending/camden-efc7-route', lead: 200 }].flatMap(moment => PEOPLE.map(person => ({ set: 'beside', ...moment, person }))),
  ...range(0, 120).map(id => ({ set: 'theories', id })),
  ...Object.keys(RARE).map((name, id) => ({ set: 'rare', id, name })),
];

const SETS = [...new Set(GAMES.map(game => game.set))];
function built(game, after) {
  const row = game.set === 'rare' ? playRare(game.name) : game.set === 'theories' ? theories(game.id) : game.set === 'beside' ? beside(game.person, { seed: game.id, after }) : ['rooms', 'objects', 'held', 'pairs', 'people'].includes(game.set) ? sweep(game.set, { seed: game.id, part: game.part, parts: 6, after }) : null;
  if (!row) return null;
  const { found, declared, ...rest } = row, [first = null] = Array.isArray(found) ? found : [found];
  const reasons = typeof declared === 'string' ? [declared] : Object.keys(declared ?? {});
  return { ...rest, id: game.id, ...(game.lead ? { lead: game.lead } : {}), found: first ?? (row.missing?.length ? { missing: row.missing } : null), ...(first ? { command: first.command } : {}), ...(reasons.length ? { declared: reasons.join(', ') } : {}) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; }, dir = arg('dir');
  if (arg('part') !== null) {
    // --redo: after a correction, only what had come out different is played again.
    const part = Number(arg('part')), kept = process.argv.includes('--redo') ? new Map(JSON.parse(readFileSync(`${dir}/part-${part}.json`)).filter(r => !r.found).map(r => [r.i, r])) : new Map(), rows = [];
    const save = () => writeFileSync(`${dir}/part-${part}.json`, JSON.stringify(rows));
    for (const [i, game] of GAMES.entries()) if (i % PARTS === part) {
      if (kept.has(i)) { rows.push(kept.get(i)); save(); continue; }
      const after = game.route ? commandsOf(new URL(game.route + '.txt', ROOT)).slice(0, game.lead ?? Infinity) : [];
      const row = built(game, after) ?? playGame(game.id, { ...game, turns: game.turns ?? 0, whole: game.set === 'whole', after });
      rows.push({ i, set: game.set, ...(game.route ? { route: game.route } : {}), ...row });
      if (row.found) console.log(game.set, game.route ?? '', game.id, JSON.stringify(row.command), JSON.stringify(row.found).slice(0, 500));
      save();
    }
  } else {
    const rows = range(0, PARTS).flatMap(k => JSON.parse(readFileSync(`${dir}/part-${k}.json`))).sort((a, b) => a.i - b.i);
    if (rows.length !== GAMES.length) throw Error(`${rows.length} games of ${GAMES.length}`);
    const union = key => [...new Set(rows.flatMap(r => r[key]))].sort(), texts = union('texts'), actions = union('actions');
    const sets = Object.fromEntries(SETS.map(name => { const own = rows.filter(r => r.set === name); return [name, { games: own.length, same: own.filter(r => !r.found).length, declared: own.filter(r => r.declared).length, outside: own.reduce((n, r) => n + (r.outside ?? 0), 0), commands: own.reduce((n, r) => n + r.commands, 0) }]; }));
    const summary = { sets, texts: { of: Object.keys(data.texts).length, seen: texts.length, unseen: Object.keys(data.texts).filter(t => !texts.includes(t)) }, actions: { player: actions.filter(a => a.startsWith('player')).map(a => +a.split(' ')[1]).sort((a, b) => a - b), others: actions.filter(a => a.startsWith('other')).map(a => +a.split(' ')[1]).sort((a, b) => a - b) },
      games: rows.map(({ i, texts: t, actions: a, found, history, ...r }) => ({ ...r, same: !found })) };
    mkdirSync(new URL('lockstep/', ROOT), { recursive: true });
    writeFileSync(new URL('lockstep/summary.json', ROOT), '{\n' + Object.entries(summary).map(([k, v]) => ` "${k}": ` + (k === 'games' ? '[\n  ' + v.map(r => JSON.stringify(r)).join(',\n  ') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n');
    console.log(JSON.stringify(sets), texts.length, 'texts; unseen', summary.texts.unseen.join(' '));
  }
}
