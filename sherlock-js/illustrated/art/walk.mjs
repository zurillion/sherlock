// How far Holmes can go to look at something from near by: to the left and to the right of where he stands,
// always at the same distance from the eye, before he walks into a piece of furniture, a wall or a hedge, or
// behind something that is nearer to us. The plans of the places say it; the page only reads the two numbers.
import { rests } from './pile.mjs';

/** In points of the picture, by room: the place of his feet, the first and the last one he can reach. The six that are here have no plan with their
 * furniture and their pavements, and the numbers were taken from the pictures; where there is nothing at all he stays where he is. */
export const WALKS = { 7: [560, 860], 8: [560, 1330], 12: [780, 900], 39: [640, 1000], 40: [890, 980], 45: [413, 620] };
const STEP = .05, MOST = 3.2, RADIUS = .24;
/** Notes it for a room: `parts` is what stands there, as a pile keeps it, `at` where Holmes is. */
export function walk(s, room, parts, at, z = 0) {
  const eye = s.camera.at, [x0, d] = s.view([...at, z]), point = t => { const p = x0 + t; return [eye[0] + p * s.cos + d * s.sin, eye[1] - p * s.sin + d * s.cos]; }, solids = parts.flatMap(p => p.all ?? [p]).filter(p => p.z[0] < z + 1.6 && p.z[1] > z + .06);
  const px = t => s.flat([x0 + t, d, 0])[0], body = t => ({ foot: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const [x, y] = point(t); return [x + a * RADIUS, y + b * RADIUS]; }), z: [z + .02, z + 1.8] });
  const seen = p => { const v = p.foot.flatMap(([x, y]) => p.z.map(h => s.view([x, y, h]))); return v.every(q => q[1] < .12) ? null : v.map(q => s.flat([q[0], Math.max(q[1], .05), q[2]])); }, boxes = new Map(solids.map(p => [p, seen(p)]));
  const free = t => { const [x, y] = point(t), me = body(t), k = s.camera.f / d, X = px(t), foot = s.flat([0, d, z])[1]; if (X < 0 || X > s.width) return false;
    return solids.every(p => { if (away(p.foot, [x, y]) < RADIUS) return false; const q = boxes.get(p); if (!q) return true; const xs = q.map(v => v[0]), ys = q.map(v => v[1]);
      return Math.min(...xs) > X + .3 * k || Math.max(...xs) < X - .3 * k || Math.min(...ys) > foot || Math.max(...ys) < foot - 1.8 * k || rests(p, me, eye); }); };
  const go = side => { let t = 0; while (Math.abs(t + side * STEP) <= MOST && free(t + side * STEP)) t += side * STEP; return Math.round(px(t)); };
  WALKS[room] = [go(-1), go(1)];
}
/** From a point to an outline, or to the two ends of a wall: nothing if it is inside. */
function away(foot, [x, y]) {
  let least = Infinity, left = 0, right = 0; foot.forEach(([a, b], i) => { const [c, e] = foot[(i + 1) % foot.length], u = [c - a, e - b], l = u[0] * u[0] + u[1] * u[1], t = l ? Math.max(0, Math.min(1, ((x - a) * u[0] + (y - b) * u[1]) / l)) : 0; least = Math.min(least, Math.hypot(x - a - u[0] * t, y - b - u[1] * t)); const side = u[0] * (y - b) - u[1] * (x - a); if (side > 0) left++; else right++; });
  return foot.length > 2 && !(left && right) ? 0 : least;
}
