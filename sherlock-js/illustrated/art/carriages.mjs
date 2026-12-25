// Two kinds of carriage: the Great Northern's six-wheeled third of 1888 and the
// Metropolitan's "Jubilee" first of 1892. Measures and sources: locations/kings-cross.md.
import { INK, arc, dark, mix, pale, ring } from './kit.mjs';
import { STEEL, Stock, soft, steps } from './stock.mjs';

/** Between one body and the next: two buffers and the coupling. */
const REACH = .45;
export const KINDS = {
  gnr: { length: 11.35, W: 1.31, doors: 5, axles: [-1.75, -5.675, -9.6], floor: 1.12, eaves: 3.02, rise: .4, teak: '#9c5526', line: '#e0b365', sole: '#6e3a2a', iron: '#2c2629', disc: '#8a5a34', buffer: '#6e3a2a' },
  met: { length: 8.38, W: 1.22, doors: 4, axles: [-1.85, -6.53], floor: 1.06, eaves: 2.98, rise: .36, teak: '#8f4a22', line: '#f0c264', sole: '#29262b', iron: '#29262b', disc: '#7c4a2a', buffer: '#29262b' },
};
export const pitch = kind => KINDS[kind].length + 2 * REACH;

/** Carriages coupled one after the other. `from` is where the buffers in front of them
 *  end. `tail` hangs the red lamp on the end that looks at the eye. */
export function carriages(s, place, from, { kind = 'gnr', count = 5, night, tail = false }) {
  const F = new Stock(s, place), K = KINDS[kind], knots = []; let lamp;
  for (let i = count - 1; i >= 0; i--) { const v0 = from - REACH - i * pitch(kind); lamp = coach(F, K, v0, { night, tail: tail && i === 0, first: i === 0, met: kind === 'met', number: kind === 'met' ? 353 - i * 7 : 589 - i * 13 }); F.paint(); knots.push(...F.knots.splice(0)); }
  return { knots, lamp, glow: [0, 1, 2].map(i => { const p = F.at(K.W + 1.2, from - 2 - i * 8, .62); return { at: s.project(p), k: s.scale(p) }; }) };
}

function coach(F, K, v0, { night, tail, first, met, number }) {
  const { W, length, floor, eaves } = K, v1 = v0 - length, k = F.px(v0, 1, 0, W), near = k > 26, fine = k > 48; let lamp;
  // Running gear: both wheels of every axle, the frame, the springs.
  for (const d of K.axles) { const v = v0 + d; F.pair(v, .53, { color: K.disc, disc: true }); if (near) for (const m of [-1, 1]) gear(F, K, v, m); }
  F.part([-.6, .6, v1 + .1, v0 - .05, floor - .28, floor - .02], () => F.box(-.6, .6, v1 + .1, v0 - .05, floor - .28, floor - .02, '#1d181a', { gap: .3 }));
  for (const m of [-1, 1]) { const a = m > 0 ? [W - .14, W - .06] : [.06 - W, .14 - W]; F.part([...a, v1, v0 - .12, floor - .26, floor], () => { F.box(...a, v1, v0 - .12, floor - .26, floor, K.sole, { gap: .3 }); if (fine && m > 0) F.rivets(steps(v0 - .3, v1 + .2, 22).map(v => [a[1] + .002, v, floor - .13]), .02, pale(K.sole, .15)); }); }
  // Two long steps, on their irons, for the platforms that are too low.
  if (near) for (const [h, a] of met ? [[.62, W + .13]] : [[.78, W + .06], [.4, W + .12]]) F.part([W - .05, a, v1 + .15, v0 - .2, h - .05, h], () => { F.box(W - .05, a, v1 + .15, v0 - .2, h - .05, h, met ? '#4b464a' : '#5d4a3a', { gap: .5, hatch: false }); });
  if (near) for (const v of [v0 - .6, ...K.axles.slice(0, -1).map((d, i) => v0 + (d + K.axles[i + 1]) / 2), v1 + .6]) F.part([W - .06, W - .02, v - .03, v + .03, met ? .6 : .38, floor - .05], () => F.box(W - .06, W - .02, v - .03, v + .03, met ? .6 : .38, floor - .05, K.iron, { gap: 1 }));
  // Headstock, buffers and coupling at the end we see; at the other end, the buffers.
  F.part([-1.2, 1.2, v0 - .12, v0 + .01, floor - .3, floor], () => F.box(-1.2, 1.2, v0 - .12, v0 + .01, floor - .3, floor, K.sole, { gap: .3 }));
  F.buffers(v0 + REACH, 1.02 < floor ? .97 : 1, v0 + .01, K.buffer, met ? '#4e4b52' : STEEL); if (first || near) F.coupling(v0 + .01, .97);

  // The body: sides that curve in a little towards the floor, under an arched roof.
  const side = [[W - .07, floor], [W - .02, floor + .28], [W, floor + .6], [W, eaves]], both = l => [...l, ...[...l].reverse().map(([a, h]) => [-a, h])], shell = both([...side, ...arc(0, eaves, W, K.rise, 0, 86, 10).slice(1)]);
  // The roof first: the side and the end stand in front of all of it but its edge.
  const lid = arc(0, eaves - .02, W + .07, K.rise + .08, 0, 180, 26);
  F.part([-W - .07, W + .07, v1 - .04, v0 + .05, floor, eaves + K.rise + .07], () => {
    if (near) for (let d = K.doors - 1; d >= 0; d--) F.s.turned([[.14, 0], [.14, .08], [.08, .11], [.08, .22], [.12, .24], [.12, .27], [.05, .32]], F.at(0, v0 - (d + .5) * length / K.doors, eaves + K.rise), '#9b968d', { hatch: false });
    F.along(v1 - .04, v0 + .05, lid, '#cfc8b8', { gap: 1, crease: .3, capShade: .3 }).along(v1, v0, both(side), K.teak, { gap: .3, crease: .9, capShade: .16 }); flank(F, K, v0, { met, night, number, near, fine });
    end(F, K, v0, { met, shell, k });
  });
  if (tail) lamp = F.lamp(0, v0 + .14, floor + .32, night, '#e0301e');
  return lamp;
}

/** What carries the weight: the guide in the frame, the axle box, the spring. */
function gear(F, K, v, m) {
  const a = q => m > 0 ? q : [-q[1], -q[0]], { floor } = K, z = .53;
  F.part([...a([.86, 1.14]), v - .62, v + .62, z - .16, floor - .27], () => {
    F.across(...a([.88, .91]), [[v - .34, floor - .27], [v + .34, floor - .27], [v + .15, z - .13], [v - .15, z - .13]], K.iron, { gap: .5 }).box(...a([.91, 1.08]), v - .11, v + .11, z - .12, z + .12, '#4a4146', { gap: .2 });
    if (m < 0) return; for (let i = 0; i < 4; i++) { const w = .56 - i * .12, h = floor - .36 - i * .035; F.across(.95, 1.04, [...arc(v, h, w, .09, 180, 360, 10), ...arc(v, h + .032, w, .09, 360, 180, 10)], '#57535b', { gap: .9, line: .8 }); } F.box(.94, 1.06, v - .05, v + .05, z + .1, floor - .42, '#4a4146', { gap: .5 });
  });
}

/** The side: doors, windows and panels, each with its own grain and moulding. */
function flank(F, K, v0, { met, night, number, near, fine }) {
  const { W, length, doors, floor, eaves, teak, line } = K, a = W + .004, cell = length / doors, r = F.s.random, k = F.px(v0 - length / 2, 1, 0, W), glass = night ? ['#ffd27c', '#f7bd62'] : ['#58605c', '#474a47'];
  const waist = floor + .72, sill = floor + .96, head = eaves - (met ? .42 : .3), top = eaves - .07, D = met ? .33 : .32, panes = [], shut = [], gold = [], heavy = [], wood = [];
  const bed = (x, h) => h < floor + .6 ? a - .02 - .05 * (1 - (h - floor) / .6) : a, on = l => l.map(([v, h]) => [bed(v, h), v, h]);
  const panel = (p, q, h0, h1, rr) => { shut.push([on(soft(p, q, h0, h1, rr)), mix(teak, r() < .5 ? pale(teak, .16) : dark(teak, .16), r())]); gold.push(on(soft(p, q, h0, h1, rr))); };
  const pane = (p, q, h0, h1, rr) => panes.push(on(soft(p, q, h0, h1, rr)));
  for (let d = 0; d < doors; d++) {
    const c = v0 - (d + .5) * cell, L = c + cell / 2, R = c - cell / 2, u = met ? .05 : .025;
    heavy.push(on([[c + D, floor], [c + D, top]]), on([[c - D, floor], [c - D, top]])); if (d) heavy.push(on([[L, floor], [L, top]]));
    // The door: two panels, the window that drops, the ventilator over it.
    panel(c + D - u, c - D + u, floor + .05, waist - .03, u); panel(c + D - u, c - D + u, waist, sill - .04, u); pane(c + D - .06, c - D + .06, sill, head - .02, .03);
    for (const [p, q] of [[L - .04, c + D + .04], [c - D - .04, R + .04]]) {
      panel(p, q, floor + .05, waist - .03, u); panel(p, q, waist, sill - .04, u); const w = p - q, light = Math.min(w - .1, met ? .46 : .5), door = p === L - .04 ? q : p, s = p === L - .04 ? 1 : -1;
      pane(door + s * .03, door + s * (.03 + light), sill, head - .02, .03); if (w - light > .16) panel(door + s * (.08 + light), s > 0 ? p : q, sill, head - .02, u); if (met) { pane(door + s * .03, door + s * (.03 + light), head + .06, top - .05, .03); if (w - light > .16) panel(door + s * (.08 + light), s > 0 ? p : q, head + .06, top - .05, u); } else panel(p, q, head + .05, top - .03, .02);
    }
    if (met) { const l = [...arc(c, head + .06, D - .03, top - head - .1, 0, 180, 12)]; gold.push(on(l)); shut.push([on(l), pale(teak, .05)]); wood.push(on(arc(c, head + .06, D - .1, top - head - .19, 0, 180, 10))); } else { panel(c + D - .02, c - D + .02, head + .05, top - .03, .02); for (let i = 0; i < 6; i++) wood.push(on([[c + D - .09 - i * .09, head + .09], [c + D - .09 - i * .09, top - .07]])); }
  }
  if (!near) { shut.forEach(([l, c], i) => { if (i % 2) F.many([l], true, { fill: c, stroke: 'none' }); }); F.many(heavy, false, { sw: Math.max(.5, k * .012), op: .8 }).many(gold.filter((_, i) => i % 3 === 0), true, { stroke: line, sw: .5, op: .55 }); }
  else { for (const [l, c] of shut) F.many([l], true, { fill: c, stroke: 'none' }); F.many(gold, true, { stroke: INK, sw: Math.max(.9, k * .03), op: .7 }).many(gold, true, { stroke: line, sw: Math.max(.6, k * .011), op: .95 }).many(heavy, false, { sw: Math.max(.9, k * .014) }).many(wood, false, { sw: .8, op: .7 }); }
  // Varnish: a grain in the wood and the light on the lower curve.
  if (fine) { const g = []; for (const [l] of shut) { const v = l.map(p => p[1]), h = l.map(p => p[2]), [p, q, x, y] = [Math.min(...v), Math.max(...v), Math.min(...h), Math.max(...h)]; for (let i = 0; i < 4; i++) { const z = x + (y - x) * r.range(.15, .85), e = p + (q - p) * r.range(.05, .4); g.push(on([[e, z], [e + (q - e) * r.range(.4, .9), z + .008]])); } } F.many(g, false, { stroke: dark(teak, .5), sw: .7, op: .45 }); }
  if (near) F.many([on([[v0 - .02, floor + .5], [v0 - length + .02, floor + .5], [v0 - length + .02, floor + .56], [v0 - .02, floor + .56]])], true, { fill: '#ffe9c4', op: night ? .08 : .13, stroke: 'none' });
  F.many(panes, true, { fill: glass[0], stroke: near ? line : dark(teak, .3), sw: near ? Math.max(.8, k * .016) : .6 });
  if (near) { // A blind, a seat back and the reflections in the glass.
    const shine = [], dim = []; for (const l of panes) { const v = l.map(p => p[1]), h = l.map(p => p[2]), [p, q, x, y] = [Math.min(...v), Math.max(...v), Math.min(...h), Math.max(...h)]; if (y - x < .4) continue; dim.push([[a, p + .02, x + .02], [a, q - .02, x + .02], [a, q - .02, x + .2], [a, p + .02, x + .2]]); const m = p + (q - p) * .3; shine.push([[a, m, x + .06], [a, m + (q - p) * .22, x + .06], [a, m + (q - p) * .55, y - .05], [a, m + (q - p) * .33, y - .05]]); }
    F.many(dim, true, { fill: night ? '#b4622c' : '#2c2622', stroke: 'none', op: .75 }).many(shine, true, { fill: night ? '#fff3cf' : '#cdd6d0', stroke: 'none', op: .3 });
    const knob = [], grab = []; for (let d = 0; d < doors; d++) { const c = v0 - (d + .5) * cell, e = c - D; knob.push(ring(e + .07, waist + .11, .035, .035, 8).map(([v, h]) => [a + .03, v, h])); grab.push([[a + .04, e - .07, waist - .12], [a + .04, e - .07, sill + .12]]); }
    for (const g of grab) F.bar(g, .028, '#e3bd62'); F.many(knob, true, { fill: '#e3bd62', sw: .8 });
    const gilt = { fill: line, stroke: INK, 'stroke-width': .05, 'paint-order': 'stroke' }, mid = (waist + sill - .04) / 2;
    for (let d = 0; d < doors; d++) { const c = v0 - (d + .5) * cell; if (met) F.letters(a + .002, '1', c, mid - .1, .28, gilt); else F.letters(a + .002, 'THIRD', c, mid - .045, .125, gilt); }
    if (met) { F.letters(a + .002, 'METROPOLITAN RAILWAY', v0 - 2 * cell, waist - .16, .1, gilt); for (const d of [1, 3]) F.letters(a + .002, number, v0 - d * cell, mid - .06, .17, gilt); }
    else for (const [d, t] of [[1, number], [2, 'G. N. R.'], [4, number]]) F.letters(a + .002, t, v0 - d * cell, mid - .05, .14, gilt);
  }
  F.many([on([[v0, top + .02], [v0 - length, top + .02]]), on([[v0, floor + .02], [v0 - length, floor + .02]])], false, { sw: Math.max(.8, k * .02) });
}

/** The end: upright boards, and what the men who couple the train need. */
function end(F, K, v, { met, shell, k }) {
  const { W, floor, eaves, rise, teak, line } = K, q = v + .004, up = a => eaves + rise * Math.sqrt(Math.max(0, 1 - (a / W) ** 2)), n = met ? 8 : 13, w = 2 * (W - .06) / n, r = F.s.random, b = [], g = [];
  for (let i = 0; i < n; i++) { const a = -W + .06 + i * w, l = [[a, floor + .06], [a + w, floor + .06], [a + w, up(a + w) - .07], [a + w / 2, up(a + w / 2) - .07], [a, up(a) - .07]]; F.front(q, l, { fill: mix(dark(teak, .24), dark(teak, r() * .2), .7), sw: k > 30 ? .9 : .5 }); b.push(l); g.push([[a + w * r.range(.2, .8), floor + .2], [a + w * r.range(.2, .8), up(a + w / 2) - .3]]); }
  F.many(g.map(l => l.map(([a, h]) => [a, q, h])), false, { stroke: dark(teak, .6), sw: .7, op: .5 }); if (met) F.fronts(q, b.map(([p, s, t, , u]) => { const m = .02; return [[p[0] + m, p[1] + m], [s[0] - m, s[1] + m], [t[0] - m, t[1] - m], [u[0] + m, u[1] - m]]; }), { stroke: line, sw: Math.max(.6, k * .008), op: .55 });
  F.fronts(q, [shell.map(([a, h]) => [a * .985, floor + (h - floor) * .99])], { stroke: dark(teak, .45), sw: Math.max(1, k * .035) }); if (k < 22) return;
  if (!met) for (const [a, h] of [[.62, 1.55], [.62, 2.05], [.62, 2.55], [.62, 3.0]]) F.box(a - .16, a + .16, v, v + .13, h, h + .035, '#7a4526', { gap: .4 }).box(a - .1, a - .07, v, v + .09, h - .1, h, '#2c2629', { gap: 1 }).box(a + .07, a + .1, v, v + .09, h - .1, h, '#2c2629', { gap: 1 });
  // The gas pipe up to the roof, the brake pipe with its hose.
  F.bar([[-.72, v + .03, floor], [-.72, v + .03, up(-.72) - .02]], .035, '#5b4a40'); const hose = [[-.3, floor - .1], [-.3, floor + .34], ...arc(-.42, floor + .34, .12, .14, 0, 180, 8), [-.55, floor + .1], [-.5, floor - .16]].map(([a, h]) => [a, v + .1, h]);
  F.line(hose, { sw: F.px(v, .07) + 1.6 }).line(hose, { sw: F.px(v, .07), stroke: '#37333a' }); if (k > 40) F.line(hose.slice(3), { sw: F.px(v, .07), stroke: '#141012', dash: `1.2 ${F.px(v, .03, 2).toFixed(1)}`, cap: 'butt' });
}
