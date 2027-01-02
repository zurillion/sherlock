// The drawing of a place is the same at every hour. So each place has one whole picture, the one of the
// morning, and for every other hour a short list of what changes in it: this file writes the lists, and
// from a list makes the picture again, letter by letter.

/** The hour that is kept whole, and the file of each. */
export const WHOLE = 'morning', fileOf = (scene, light) => `${scene}-${light}.${light === WHOLE ? 'svg' : 'json'}`;

/** A picture as words: what is between the quotation marks, and what is not. */
const words = svg => svg.split('"');

/** What to do to `from` to have `to`: [keep, drop, [put…], keep, drop, [put…]…], counted in words. */
export function changes(from, to) {
  const a = words(from), b = words(to), pairs = anchors(a, b), list = []; let i = 0, j = 0, kept = 0;
  const step = (n, put) => { if (n || put.length) { list.push(kept, n, put); kept = 0; } };
  for (const [p, q] of [...pairs, [a.length, b.length]]) {
    while (i < p && j < q && a[i] === b[j]) { i++; j++; kept++; }
    let tail = 0; while (p - tail > i && q - tail > j && a[p - tail - 1] === b[q - tail - 1]) tail++;
    const m = p - tail - i, n = q - tail - j;
    // As many words on both sides: most of the time only a colour is another.
    if (m === n) for (let k = 0; k < m;) { if (a[i + k] === b[j + k]) { kept++; k++; continue; } let e = k; while (e < m && a[i + e] !== b[j + e]) e++; step(e - k, b.slice(j + k, j + e)); k = e; }
    else step(m, b.slice(j, q - tail));
    kept += tail; i = p; j = q; if (p < a.length) { kept++; i++; j++; }
  }
  return list;
}

/** The long words that are once in each, in the longest order they have in common: there the two pictures surely agree. */
function anchors(a, b) {
  const once = l => { const m = new Map(); l.forEach((w, i) => { if (w.length > 24) m.set(w, m.has(w) ? -1 : i); }); return m; }, A = once(a), B = once(b), pairs = [];
  for (const [w, i] of A) if (i >= 0 && B.get(w) >= 0) pairs.push([i, B.get(w)]);
  const ends = [], before = []; pairs.forEach(([, j], n) => { let lo = 0, hi = ends.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pairs[ends[m]][1] < j) lo = m + 1; else hi = m; } before[n] = lo ? ends[lo - 1] : -1; ends[lo] = n; });
  const out = []; for (let n = ends.at(-1) ?? -1; n >= 0; n = before[n]) out.push(pairs[n]); return out.reverse();
}

/** The picture of another hour. */
export function changed(from, list) {
  const a = words(from), b = []; let i = 0;
  for (let n = 0; n < list.length; n += 3) { for (const e = i + list[n]; i < e; i++) b.push(a[i]); i += list[n + 1]; for (const w of list[n + 2]) b.push(w); }
  for (; i < a.length; i++) b.push(a[i]); return b.join('"');
}

/** Who has the lamp is drawn the same in every place: these figures are in a file of their own, and a picture only says where they go.
 *  `shared` marks one in a drawing; `apart` takes them out, into `figures`; `together` puts them back. */
export const FIGURES = 'lamp.json', shared = (name, svg) => `<!--figure ${name}-->${svg}<!--end-->`;
export const apart = (svg, figures) => svg.replace(/<!--figure (\w+)-->([^]*?)<!--end-->/g, (_, name, body) => { if ((figures[name] ??= body) !== body) throw Error(`Two drawings of ${name}`); return `<!--figure ${name}-->`; });
const together = (svg, figures) => svg.replace(/<!--figure (\w+)-->/g, (_, name) => figures[name] ?? '');

/** The picture of a place at an hour. `read(name, kind)` gives a file of images/, its "text" or its "json". */
export async function pictureOf(scene, light, read) {
  const whole = read(fileOf(scene, WHOLE), 'text'); if (light === WHOLE) return whole;
  const [from, list, figures] = await Promise.all([whole, read(fileOf(scene, light), 'json'), light === 'gloom' ? read(FIGURES, 'json') : null]), svg = changed(from, list); return figures ? together(svg, figures) : svg;
}
