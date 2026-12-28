// A model made ready for the graphics card: plain numbers, layer after layer, so that a hidden layer
// is a stretch that is not drawn. Nothing here needs a page: the builder of mason.mjs works apart from it.
const KIND = { glass: 1, lit: 2, water: 3, land: 4, ghost: 5 }, STRIDE = 24;
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]), unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** The way a flat face looks; where its first three points are in a row, the fourth tells. */
const facing = p => { const u = sub(p[1], p[0]), n = cross(u, sub(p[2], p[0])); return unit(p.length > 3 && Math.hypot(...n) < 1e-9 ? cross(u, sub(p[3], p[0])) : n); };

/** `faces`: for each corner the point, the way it looks, the colour with the kind, and whose it is, a number in `names` (0 is nobody).
 *  `lines`: the points of the edges. `spans`, `lineSpans`: where each layer begins, and how long it is. */
export function pack({ faces, lines }) {
  const byLayer = new Map(), names = [''], known = new Map(), who = w => { let i = known.get(w); if (i === undefined) { known.set(w, i = names.length); names.push(w); } return i; }, colours = new Map(), colour = c => { let v = colours.get(c); if (!v) colours.set(c, v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))); return v; };
  let count = 0; for (const f of faces) { if (!byLayer.has(f.layer)) byLayer.set(f.layer, { faces: [], lines: [] }); byLayer.get(f.layer).faces.push(f); count += (f.p.length - 2) * 3; }
  let ends = 0; for (const l of lines) { const layer = byLayer.get(l.layer); if (layer) { layer.lines.push(l); ends += 2; } }
  const buffer = new ArrayBuffer(count * STRIDE), F = new Float32Array(buffer), B = new Int8Array(buffer), U = new Uint8Array(buffer), W = new Uint16Array(buffer), edges = new Float32Array(ends * 3), spans = {}, lineSpans = {}; let at = 0, end = 0;
  for (const [layer, own] of byLayer) {
    const first = at, start = end;
    for (const f of own.faces) {
      const flat = f.n ? null : facing(f.p), [r, g, b] = colour(f.c), kind = (KIND[f.kind] ?? 0) + (f.oneway ? 8 : 0), w = who(f.who);
      for (let i = 1; i + 1 < f.p.length; i++) for (const j of [0, i, i + 1]) { const [x, y, z] = f.p[j], n = flat ?? f.n[j], o = at * STRIDE; F[at * 6] = x; F[at * 6 + 1] = y; F[at * 6 + 2] = z; for (let a = 0; a < 3; a++) B[o + 12 + a] = Math.round(n[a] * 127); U[o + 16] = r; U[o + 17] = g; U[o + 18] = b; U[o + 19] = kind; W[at * 12 + 10] = w; at++; }
    }
    for (const l of own.lines) { edges.set(l.p[0], end * 3); edges.set(l.p[1], end * 3 + 3); end += 2; }
    spans[layer] = [first, at - first]; lineSpans[layer] = [start, end - start];
  }
  return { layers: [...byLayer.keys()], names, spans, lineSpans, faces: buffer, lines: edges };
}
