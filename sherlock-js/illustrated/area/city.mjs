// What the plans of the London areas have in common. Each area is measured in its own frame, square to
// its street: `turn` is how far that frame is turned from the compass, in degrees, anticlockwise. The
// frame is what the drawings use; the game, the model and the test want the compass, and get it here.
const rad = Math.PI / 180;
export const HEIGHT = 1.62;

/**
 * The functions that every plan answers with (see plans.mjs).
 * houses: as in portman.mjs, already put in the area (at, turn). eyes: { in | nothing, at, to | yaw, f, hy, cx }, in the frame,
 * or in the plan of the house. spots: the places in the open air, { id: [x, y] } in the frame. grounds: flat pieces, the later over
 * the earlier, { rect, z }. barred(p): why one cannot stand on a point of the frame.
 */
export function city({ houses = {}, turn = 0, eyes, spots = {}, grounds = [], base = 0, barred = () => null, off = {} }) {
  const c = Math.cos(turn * rad), s = Math.sin(turn * rad), T = ([p, q]) => [p * c - q * s, p * s + q * c], back = ([x, y]) => [x * c + y * s, y * c - x * s];
  const place = house => { const { at: [x, y], turn: t } = houses[house], a = Math.cos(t * rad), b = Math.sin(t * rad); return ([p, q]) => [x + p * a - q * b, y + p * b + q * a]; };
  const level = ([x, y]) => { let z = base; for (const g of grounds) { const [x0, y0, x1, y1] = g.rect; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) z = g.z ?? 0; } return z; };
  const rooms = Object.entries(houses).flatMap(([house, H]) => H.floors.flatMap((f, floor) => f.rooms.filter(r => r.id).map(r => ({ r, f, floor, house, H }))));
  function places() {
    const all = {}; for (const [id, at] of Object.entries(spots)) all[id] = { id: +id, at: T(at), z: level(at) + (off[id] ?? 0) };
    for (const { r, f, floor, house, H } of rooms) { const [x0, y0, x1, y1] = r.rects[0]; all[r.id] = { id: r.id, house, floor, at: place(house)([(x0 + x1) / 2, (y0 + y1) / 2]), z: H.z + f.z, area: r.rects.reduce((a, [p, q, m, n]) => a + (m - p) * (n - q), 0) }; } return all;
  }
  /** The camera of a place in the frame of what it is drawn with: the plan of its house, or the street. */
  function view(id) { const { in: house, at, to, yaw, f = 680, hy = 400, cx = 800, z = HEIGHT } = eyes[id], own = house && rooms.find(q => q.r.id === +id); return { at: [...at, (own ? own.H.z + own.f.z : level(at)) + z], yaw: yaw ?? Math.atan2(to[0] - at[0], to[1] - at[1]) / rad, f, hy, cx }; }
  /** The same camera on the compass, ready for the model. */
  function eye(id) { const v = view(id), h = eyes[id].in, [x, y] = (h ? place(h) : T)(v.at.slice(0, 2)); return { ...v, at: [x, y, v.at[2]], yaw: v.yaw - (h ? houses[h].turn : turn) }; }
  return { T, back, place, places, view, eye, foot: id => places()[id], ground: (x, y) => level(back([x, y])), level, barred: p => barred(back(p)) };
}
