// The models on the screen, one area at a time: WebGL without libraries. What there is of an area
// comes from areas.mjs, the names and the exits from the data of the game. Who and what is where
// comes from the game that is open (live.mjs), and gets its body from cast.mjs. The area is the one
// where Holmes is, or the one chosen in the menu.
import { AREAS, START } from './areas.mjs';
import { PEOPLE, THINGS, arrange, bodies } from './cast.mjs';
import { LIGHT, LIGHTS } from './lights.mjs';
import { listener, snapshot } from './live.mjs';
import { cross, pack, sub, unit } from './pack.mjs';
import { areaOf } from './plans.mjs';
import { lightOf } from '../stage.mjs';

const $ = id => document.getElementById(id), rad = Math.PI / 180;
const DIR = { N: 'nord', NE: 'nord-est', E: 'est', SE: 'sud-est', S: 'sud', SW: 'sud-ovest', W: 'ovest', NW: 'nord-ovest', UP: 'su', DOWN: 'giù' };

const VS = `#version 300 es
in vec3 p; in vec3 n; in vec4 c; in float who; uniform float base; uniform mat4 view, sun; out vec3 vn, vp; out vec3 vc; out vec4 vs; flat out float vk; flat out float vw;
void main() { gl_Position = view * vec4(p, 1.); vp = p; vn = n; vc = c.rgb; vk = floor(c.a * 255. + .5); vw = who + base; vs = sun * vec4(p, 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vn, vp; in vec3 vc; in vec4 vs; flat in float vk; flat in float vw; uniform int mode; uniform bool lamps; uniform vec3 toSun, at, air, low, high, beam; uniform vec4 pane, water, fire; uniform float soft, fog, haze, warm, mine; uniform sampler2DShadow dark; out vec4 o;
void main() {
  if (vw == mine) discard; if (mod(vk, 8.) == 5. && (mode == 1 || mode == 0 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) < 1.)) discard; bool oneway = vk >= 8.; float k = oneway ? vk - 8. : vk; if (oneway && !gl_FrontFacing) discard; if (mode == 1) { if (oneway) discard; o = vec4(1.); return; }
  if (mode == 2) { o = vec4(mod(vw, 256.) / 255., floor(vw / 256.) / 255., 0., 1.); return; }
  vec3 n = normalize(vn); if (!gl_FrontFacing) n = -n; float d = max(dot(n, toSun), 0.), s = 0.; vec3 q = vs.xyz * .5 + .5; q.z -= .0009 + .0012 * (1. - d); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) s += texture(dark, vec3(q.xy + vec2(i, j) / 4096., q.z)); s /= 9.; } else s = 1.;
  float up = n.z * .5 + .5, far = distance(vp, at); vec3 c = vc, l; if (k == 4.) c = mix(c, vec3(.55, .46, .32), smoothstep(.1, .3, 1. - n.z) * smoothstep(-.7, -1.4, vp.z));
  bool glass = k == 1. || k == 2.; if (glass) c = mix(c, pane.rgb, pane.a); if (k == 3.) c = mix(c, water.rgb, water.a);
  l = mix(low, high, up) + beam * pow(d, soft) * s; if (warm > 0.) l += vec3(1., .74, .42) * .62 * warm / (1. + far * far * .02); c *= l;
  if (glass) c = mix(c, fire.rgb, fire.a * smoothstep(.25, .75, d) * s); if (lamps && k == 2.) c = vec3(1., .83, .5); if (k == 3.) c += vec3(.05) * s; o = vec4(mix(c, air, haze * (1. - exp(-far * fog / 260.))), 1.);
}`;
// The sky, for who stands in the model: one triangle over the whole view, and for each point where the eye looks.
const SV = `#version 300 es
uniform vec3 right, ahead, scale; out vec3 ray; void main() { vec2 q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(q, 1., 1.); ray = ahead + right * q.x / scale.x + vec3(0., 0., (q.y - scale.z) / scale.y); }`;
const SF = `#version 300 es
precision highp float; in vec3 ray; uniform vec3 above, middle, horizon, disc, glow, toSun; uniform float sun; out vec4 o;
void main() { vec3 r = normalize(ray); float h = r.z, near = max(dot(r, toSun), 0.); vec3 c = mix(mix(horizon, middle, smoothstep(0., .2, h)), above, smoothstep(.16, .62, h)); c = mix(c, glow, sun * (.55 * pow(near, 60.) + .3 * pow(near, 8.) * step(0., h))); o = vec4(mix(c, disc, sun * smoothstep(.9994, .9997, near)), 1.); }`;
const LV = `#version 300 es
in vec3 p; uniform mat4 view; uniform vec3 at; out float far; void main() { gl_Position = view * vec4(p, 1.); gl_Position.z -= .00035 * gl_Position.w; far = distance(p, at); }`;
const LF = `#version 300 es
precision highp float; in float far; uniform float reach; out vec4 o; void main() { o = vec4(.09, .06, .05, .75 * clamp(reach / far, 0., 1.)); }`;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Column by column, for a camera with its three axes; fx, fy, oy are those of the screen. */
function matrix(at, right, up, ahead, fx, fy, oy, near, far) { const a = (far + near) / (far - near), b = -2 * far * near / (far - near), t = v => -dot(v, at), rows = [[...right.map(v => v * fx), t(right) * fx], [...up.map((v, i) => v * fy + ahead[i] * oy), t(up) * fy + t(ahead) * oy], [...ahead.map(v => v * a), t(ahead) * a + b], [...ahead, t(ahead)]]; return new Float32Array([0, 1, 2, 3].flatMap(c => rows.map(r => r[c]))); }

function machine(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true }); if (!gl) throw Error('questo browser non offre WebGL 2');
  const program = (v, f) => { const g = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(g, h); } gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(g)); const u = {}; for (let i = 0; i < gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(g, i).name; u[n] = gl.getUniformLocation(g, n); } return { g, u }; };
  // What pack.mjs has made ready goes to the graphics card.
  const upload = ({ faces, lines, ...rest }) => { const f = array(body.g, faces, [['p', 3, gl.FLOAT, false, 24, 0], ['n', 3, gl.BYTE, true, 24, 12], ['c', 4, gl.UNSIGNED_BYTE, true, 24, 16], ['who', 1, gl.UNSIGNED_SHORT, false, 24, 20]]), l = array(ink.g, lines, [['p', 3, gl.FLOAT, false, 12, 0]]); return { ...rest, faces: f.v, edges: l.v, free() { for (const q of [f, l]) { gl.deleteVertexArray(q.v); gl.deleteBuffer(q.data); } } }; };
  const body = program(VS, FS), ink = program(LV, LF), sky = program(SV, SF), array = (g, bytes, list) => { const v = gl.createVertexArray(), data = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, data); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW); for (const [name, size, type, norm, stride, off] of list) { const a = gl.getAttribLocation(g, name); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, type, norm, stride, off); } } return { v, data }; };
  // The mesh of an area is made once. What moves has one of its own, made again when something moves.
  let area = null, still = null, live = null, turn = 0; const made = new Map(), ready = new Map();
  // The map of the shadows takes a lot of memory: it is made when there is something to paint.
  let depth = null, shade = null; const shadows = () => { depth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4096, 4096); for (const [a, b] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); shade = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shade); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); };
  const pick = { w: 0, h: 0, f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
  let mine = -1; const draw = (seen, view, mode) => { gl.useProgram(body.g); gl.uniform1f(body.u.mine, mode === 1 ? -1 : mine); gl.uniformMatrix4fv(body.u.view, false, view); gl.uniform1i(body.u.mode, mode); for (const m of [still, live]) if (m) { gl.uniform1f(body.u.base, m === live ? still.names.length : 0); gl.bindVertexArray(m.faces); for (const l of m.layers) if (seen(l) && m.spans[l][1]) gl.drawArrays(gl.TRIANGLES, ...m.spans[l]); } };
  let sun = null, last = '';
  return {
    /** Another area, still empty of people. */
    enter(next) { area = next; if (!made.has(area)) { made.set(area, upload(ready.get(area.key) ?? pack(area.solids()))); ready.delete(area.key); } still = made.get(area); live?.free(); live = null; turn++; },
    /** Models made elsewhere, for when they are wanted. */
    keep(key, model) { if (!made.has(AREAS[key])) ready.set(key, model); }, has: key => made.has(AREAS[key]) || ready.has(key),
    /** The people and the things of the moment, in place of those of before. */
    live(model) { live?.free(); live = upload(pack(model)); turn++; },
    /** The pawn whose eyes these are is not in the way. */
    be(id) { mine = id === null ? -1 : still.names.indexOf(`#${id}`); },
    /** seen: which layers; cam: {view, at}; the shadows are made again only when something changes. */
    paint(seen, cam, { light, warm, ink: reach }) {
      if (!shade) shadows(); const toSun = unit(light.sun), key = light.key + still.layers.filter(seen).join() + turn + live?.layers.filter(seen).join(); gl.enable(gl.DEPTH_TEST);
      if (key !== last) { last = key; const right = unit(cross([0, 0, 1], toSun)), up = cross(toSun, right), [o, r] = area.shade, m = [right, up, toSun.map(v => -v)].map((v, i) => { const k = i < 2 ? 1 / r : 1 / 170; return [...v.map(x => x * k), -dot(v, o) * k]; }); sun = new Float32Array([0, 1, 2, 3].flatMap(c => [m[0][c], m[1][c], m[2][c], c === 3 ? 1 : 0])); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); /* What is being written must not be there to be read: the browser would draw no shadow at all. */ gl.bindFramebuffer(gl.FRAMEBUFFER, shade); gl.viewport(0, 0, 4096, 4096); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); draw(l => seen(l) && l !== 'land', sun, 1); gl.disable(gl.POLYGON_OFFSET_FILL); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...light.table, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (cam.sky) { gl.disable(gl.DEPTH_TEST); gl.useProgram(sky.g); gl.bindVertexArray(null); const [above, middle, horizon] = light.sky, [disc, glow] = light.disc ?? [horizon, horizon]; for (const [k, v] of Object.entries({ above, middle, horizon, disc, glow, toSun, right: cam.right, ahead: cam.ahead, scale: cam.sky })) gl.uniform3fv(sky.u[k], v); gl.uniform1f(sky.u.sun, light.disc ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); }
      gl.useProgram(body.g); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, depth); gl.uniform1i(body.u.dark, 0); gl.uniformMatrix4fv(body.u.sun, false, sun); gl.uniform1i(body.u.lamps, light.lamps); gl.uniform3fv(body.u.toSun, toSun); gl.uniform3fv(body.u.at, cam.at); for (const k of ['air', 'low', 'high', 'beam']) gl.uniform3fv(body.u[k], light[k]); for (const k of ['pane', 'water', 'fire']) gl.uniform4fv(body.u[k], light[k]); gl.uniform1f(body.u.soft, light.soft); gl.uniform1f(body.u.fog, light.haze); gl.uniform1f(body.u.haze, cam.sky ? .6 : 0); gl.uniform1f(body.u.warm, warm); draw(seen, cam.view, 0);
      gl.useProgram(ink.g); gl.uniformMatrix4fv(ink.u.view, false, cam.view); gl.uniform3fv(ink.u.at, cam.at); gl.uniform1f(ink.u.reach, reach); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); for (const m of [still, live]) if (m) { gl.bindVertexArray(m.edges); for (const l of m.layers) if (seen(l) && m.lineSpans[l][1]) gl.drawArrays(gl.LINES, ...m.lineSpans[l]); } gl.disable(gl.BLEND);
    },
    /** What each point of the view belongs to: for the clicks, and to say what is in sight. */
    look(seen, view, w, h, x = 0, y = 0, dx = w, dy = h) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, pick.f); if (pick.w !== w || pick.h !== h) { Object.assign(pick, { w, h }); for (const [r, k, a] of [[pick.c, gl.RGBA8, gl.COLOR_ATTACHMENT0], [pick.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); } }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); draw(seen, view, 2); const q = new Uint8Array(dx * dy * 4); gl.readPixels(x, y, dx, dy, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const n = {}, own = still.names.length; for (let i = 0; i < q.length; i += 4) { const w = q[i] + q[i + 1] * 256, k = w < own ? still.names[w] : live.names[w - own]; n[k] = (n[k] ?? 0) + 4 / q.length; } return n;
    },
  };
}

export async function start(data) {
  let area, HOUSES, EYES, eye, all, TONE, NOTES, GROUPS, VIEWS, tags = [], signs = [];
  const canvas = $('model'), stage = $('stage'), rooms = new Map(data.rooms.map(r => [r.id, r])), things = new Map(data.entities.map(e => [e.id, e])), query = new URLSearchParams(location.search), engine = machine(canvas), game = query.get('game'), embed = query.has('embed');
  const S = { room: null, eye: false, level: 2, light: query.get('light') in LIGHT ? query.get('light') : 'morning', trees: true, town: true, pins: true, folk: true, follow: query.get('follow') !== 'no', turn: 0, lift: 0 }; let dirty = true, view = null, sight = {}, word = null, shot = null, everybody = [], placed = [], drawn = '', link = null, later = null; const aim = view => { const { text, ...v } = VIEWS[view]; Object.assign(S, v); };
  const title = id => { const n = rooms.get(id).name; return n[0].toUpperCase() + n.slice(1); }, name = id => `${id} ${title(id)}`;
  // The pawns are never drawn: they only say which places are in sight from an eye.
  const seen = l => { const [head, floor, what] = l.split('/'); if (l === 'tree') return S.trees; if (l === 'town') return S.town || S.eye; if (l === 'spot') return S.pins; if (l === 'live') return S.folk; if (l === 'pawn' || what === 'pawn') return false; if (head in HOUSES) { if (what === 'spot') return S.pins && (S.eye || S.level < 2 && +floor === S.level); return (what !== 'live' || S.folk) && (S.eye || S.level === 2 || +floor <= S.level); } return true; }, wide = l => /(^|\/)pawn$/.test(l) || seen(l);
  const camera = () => {
    const w = canvas.width / canvas.height;
    if (S.eye) { const e = eye(S.room), a = (e.yaw + S.turn) * rad, right = [Math.cos(a), -Math.sin(a), 0], ahead = [Math.sin(a), Math.cos(a), 0], sky = [e.f / 800, e.f / 360, 1 - (e.hy + S.lift) / 360]; return { at: e.at, right, ahead, sky, view: matrix(e.at, right, [0, 0, 1], ahead, ...sky, .1, 420) }; }
    const a = S.yaw * rad, b = S.pitch * rad, ahead = [-Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), -Math.sin(b)], right = [-Math.cos(a), Math.sin(a), 0], up = cross(right, ahead), at = S.at.map((v, i) => v - ahead[i] * S.far), fy = 2.1; return { at, right, up, ahead, view: matrix(at, right, up, ahead, fy / w, fy, 0, Math.max(.4, S.far * .02), S.far + 330) };
  };
  const project = ([x, y, z]) => { const m = view, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w < .1 ? null : [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2, w]; };

  // The numbers over the pawns, and the names of the houses.
  const plates = () => { for (const { b } of [...tags, ...signs]) b.remove(); tags = Object.values(all).map(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.textContent = p.id; b.title = name(p.id); b.style.background = TONE(p.id); b.addEventListener('click', () => choose(p.id)); $('tags').append(b); return { p, b }; }); signs = [...Object.values(HOUSES).map(h => ({ text: h.name, at: [h.at[0] + 2, h.at[1] - 6, 17] })), ...area.signs].map(s => { const b = document.createElement('span'); b.className = 'sign'; b.textContent = s.text; $('tags').append(b); return { ...s, b }; }); };
  // A tag for everybody and everything; where two would cover each other one moves to the nearest free place, rather up than down.
  const SHIFTS = Array.from({ length: 19 * 17 }, (_, n) => [n % 19 - 9, Math.floor(n / 19) - 12]).map(([i, j]) => [i / 2, j]).sort((a, b) => { const far = ([i, j]) => Math.abs(i) * 2.2 + (j > 0 ? j * 1.6 : -j); return far(a) - far(b); });
  const TOP = { 46: .5, 47: .45, 60: 1.05, 61: 1, 66: 2.2, 67: .4, 71: 1, 72: .8, 76: 1.3, 77: 1.4, 78: 1.7, 89: 1.75, 92: .6 }, badges = new Map(), sizes = new Map(), colour = p => p.me ? '#85602d' : `hsl(${(p.id * 67 + 190) % 360} 42% 36%)`, capital = t => t[0].toUpperCase() + t.slice(1);
  const height = p => p.kind === 'train' ? 3.9 : p.kind === 'thing' ? TOP[p.id] ?? .4 : p.pose === 'aboard' ? 2.6 : p.pose === 'sit' ? 1.5 : (PEOPLE[p.id]?.h ?? 1.75) + .2;
  const dress = () => { for (const b of badges.values()) b.remove(); badges.clear(); for (const p of placed) { const b = document.createElement('button'), add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; b.append(e); }; b.type = 'button'; b.className = p.kind === 'who' ? `who${p.me ? ' me' : ''}` : `thing${p.ghost ? ' ghost' : ''}`; if (p.kind === 'who') { b.style.background = colour(p); add('b', p.badge); add('span', capital(p.name)); for (const id of p.sub) if (THINGS[id].main) add('i', THINGS[id].name); } else add('span', p.name); b.title = `${capital(p.name)}: ${name(p.room)}`; b.addEventListener('click', () => choose(p.room)); $('tags').append(b); badges.set(p.key, b); } };
  const label = () => {
    const W = stage.clientWidth, H = stage.clientHeight, fits = q => q && q[0] > 0 && q[0] < 1 && q[1] > .02 && q[1] < 1, done = [[W - 36, 64, 56, 56]], far = !S.eye && S.far > 80; stage.classList.toggle('far', far);
    const put = (b, q, show, lift) => { b.hidden = !show; if (!show) return; let x = q[0] * W, y = q[1] * H; if (lift !== undefined) { const k = `${b.className}${far}${b.textContent}`; if (!sizes.has(k)) sizes.set(k, [b.offsetWidth, b.offsetHeight]); const [w, h] = sizes.get(k); x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)); if (b.classList.contains('tag')) y += h + 3; if (lift) { const o = SHIFTS.map(([i, j]) => [x + i * (w / 2 + 3), y + j * (h / 2 + 1)]).find(([a, b]) => a - w / 2 > 1 && a + w / 2 < W - 1 && b - h > 1 && b < H - 1 && !done.some(o => Math.abs(o[0] - a) < (o[2] + w) / 2 && b - h < o[1] && b > o[1] - o[3])); if (o) [x, y] = o; } done.push([x, y, w, h]); } b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; };
    // The compass and the number of the chosen place stay where they are; the names of the houses make room for them.
    const number = ({ p, b }) => { const q = project([p.at[0], p.at[1], p.z]), show = S.pins && fits(q) && !(far && W < 760 && p.id !== S.room) && (S.eye ? (sight[`#${p.id}`] ?? 0) > .00004 : !p.house || p.floor === S.level); b.classList.toggle('on', p.id === S.room); put(b, q, show, false); if (show) b.style.zIndex = 900 - Math.round(q[2]); };
    tags.filter(t => t.p.id === S.room).forEach(number); for (const s of signs) { const q = project(s.at); put(s.b, q, !S.eye && S.level === 2 && S.far > 45 && fits(q), true); } tags.filter(t => t.p.id !== S.room).forEach(number);
    for (const p of [...placed].sort((a, b) => (a.kind !== 'who') - (b.kind !== 'who') || (b.main ?? 0) - (a.main ?? 0) || !a.me - !b.me)) { const b = badges.get(p.key), q = project([p.at[0], p.at[1], p.at[2] + height(p)]), { house, floor } = all[p.room], roofed = !S.eye && house && S.level === 2, show = S.folk && fits(q) && (S.eye ? p.pose === 'aboard' ? S.room === p.room : (sight[p.key] ?? 0) > .00006 && (p.kind !== 'train' || q[2] < 45) : !house || roofed || floor === S.level) && (p.kind === 'who' || p.main || S.eye || !roofed && S.far < 60); b.classList.toggle('roofed', Boolean(roofed)); put(b, q, show, true); if (show) b.style.zIndex = (p.me ? 1090 : 1000) - Math.round(Math.min(q[2], 80)); }
  };
  const paint = () => { if (!dirty || !stage.clientWidth) return; engine.be(S.eye ? S.room : null); dirty = false; const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(stage.clientWidth * k), h = Math.round(stage.clientHeight * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const cam = camera(), indoors = S.eye && (all[S.room].house || area.under?.includes(S.room)); view = cam.view; engine.paint(seen, cam, { light: LIGHT[S.light], warm: indoors ? LIGHT[S.light].lamp : 0, ink: (S.eye ? 26 : 70) * k }); label(); $('needle').style.transform = `rotate(${S.eye ? -(eye(S.room).yaw + S.turn) : 180 - S.yaw}deg)`; };
  const refresh = () => { dirty = true; requestAnimationFrame(paint); };

  const inSight = () => { sight = {}; if (!S.eye) return []; engine.be(S.room); const cam = camera(); sight = engine.look(wide, cam.view, 800, 360); const own = all[S.room].house ? HOUSES[all[S.room].house].name : ''; return Object.entries(sight).filter(([k, v]) => k && !/^(@|#|\*|terreno|strada|sentiero|alberi|muri)/.test(k) && k !== own && v > .0012).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v]); };
  const card = () => {
    const box = $('card'); box.replaceChildren(); const add = (tag, text, into = box) => { const e = document.createElement(tag); if (text) e.textContent = text; into.append(e); return e; };
    if (S.room === null) { add('h2', area.name); add('p', NOTES[0]); return; } const id = S.room, group = GROUPS.find(g => g[1].includes(id)); add('h2', name(id)); add('p', group[0]).className = 'where'; add('p', NOTES[id]);
    const go = add('button', S.eye ? 'Torna al modellino' : 'Guarda da qui'); go.type = 'button'; go.className = 'main'; go.addEventListener('click', () => { S.eye ? leave() : stand(id); });
    if (word?.can && !word.gone && !shot.over && shot.room !== id) { const b = add('button', 'Porta qui Holmes'); b.type = 'button'; b.className = 'second'; b.title = 'Come un clic sul grafo del gioco'; b.addEventListener('click', () => link.go(id)); }
    const here = placed.filter(p => p.room === id), folk = here.filter(p => p.kind === 'who'), stuff = here.filter(p => p.kind === 'thing');
    if (folk.length) { add('h3', 'Chi c’è adesso'); const ul = add('ul'); for (const p of folk) { const li = add('li', '', ul), i = add('i', p.badge, li); i.style.background = colour(p); add('span', capital(p.name) + (p.pose === 'aboard' ? ', in treno' : ''), li).className = 'wide'; if (p.sub.length) add('em', 'Con sé: ' + p.sub.map(k => THINGS[k].name.toLowerCase()).join(', '), li); } }
    if (stuff.length) { add('h3', 'Che cosa c’è'); for (const p of stuff) for (const [k, e] of [p.id, ...p.sub ?? []].entries()) { const T = THINGS[e], q = add('p'); q.className = k ? 'item inner' : 'item'; add('b', T.name, q); q.append(`${T.as && k ? ` ${T.as}` : ''}. ${T.note ?? ''}`); } }
    if (S.eye) { const list = inSight(), pawns = Object.entries(sight).filter(([k, v]) => k[0] === '#' && v > .00004 && +k.slice(1) !== id).map(([k]) => +k.slice(1)); add('h3', 'In vista da qui'); add('p', list.length ? list.map(([k]) => k[0].toUpperCase() + k.slice(1)).join(', ') + '.' : 'Niente oltre a questo posto.'); if (pawns.length) add('p', 'Si scorgono anche questi posti: ' + pawns.map(name).join(', ') + '.'); if (EYES[id].drawn) { const a = add('a', 'Il disegno già fatto di questa locazione', add('p')); a.href = `./gallery.html?scene=${EYES[id].drawn}&light=${S.light}`; } }
    add('h3', 'Uscite nel gioco'); const ul = add('ul'); for (const e of rooms.get(id).exits) { const li = add('li', '', ul), gate = e.gate ? things.get(e.gate)?.name : ''; add('span', DIR[e.direction] ?? e.direction, li); if (all[e.target]) { const b = add('button', name(e.target), li); b.type = 'button'; b.addEventListener('click', () => choose(e.target)); } if (gate) add('em', gate, li); }
  };
  const marks = () => { stage.dataset.light = $('light').value = S.light; for (const b of document.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', !S.eye && +b.dataset.level === S.level); for (const b of document.querySelectorAll('#places button')) b.setAttribute('aria-current', +b.dataset.room === S.room); $('area').value = area.key; $('follow').checked = S.follow; stage.classList.toggle('eye', S.eye); const q = new URLSearchParams(); if (game) q.set('game', game); if (embed) q.set('embed', ''); q.set('area', area.key); if (!S.follow) q.set('follow', 'no'); if (S.room !== null) q.set('room', S.room); if (S.eye) q.set('view', 'eye'); else if (S.level < 2) q.set('level', S.level); if (shot && S.light !== lightOf(shot.clock)) q.set('light', S.light); history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`); };
  const show = () => { marks(); requestAnimationFrame(() => { card(); refresh(); }); };
  const stand = id => { Object.assign(S, { room: id, eye: true, turn: 0, lift: 0 }); show(); }, leave = () => { S.eye = false; show(); };
  function choose(id) { if (!(id in all)) { const was = S.eye; enter(areaOf(id)); aim('all'); S.eye = was; } const p = all[id], h = p.house; S.room = id; if (S.eye) return stand(id); S.level = h ? p.floor : area.under?.includes(id) ? 0 : 2; S.at = [...p.at, p.z]; S.far = h ? area.far[1] : id >= 76 && id <= 91 ? 60 : area.far[0]; over(); show(); }
  /** Without the roofs one looks down into the rooms. */
  function over() { if (S.level < 2 && S.pitch < 48) S.pitch = 56; }
  /** Another model on the same table: its buttons, its numbers, its list of places. */
  function enter(key) {
    area = AREAS[key]; ({ houses: HOUSES, eyes: EYES, eye, all, tone: TONE, notes: NOTES, groups: GROUPS, views: VIEWS } = area); Object.assign(S, { room: null, eye: false }); sight = {}; engine.enter(area); plates();
    document.title = `Sherlock illustrato: il modellino di ${area.name}`; $('title').textContent = area.title; canvas.setAttribute('aria-label', `Modellino tridimensionale: ${area.name}`);
    const button = (text, data, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; Object.assign(b.dataset, data); b.addEventListener('click', act); return b; };
    $('levels').replaceChildren(...area.levels.map(([level, text]) => button(text, { level }, () => { S.eye = false; S.level = level; over(); show(); }))); $('views').replaceChildren(...Object.entries(VIEWS).map(([view, { text }]) => button(text, { view }, () => { S.eye = false; aim(view); over(); show(); })));
    for (const k of ['trees', 'town']) { const l = $(k).parentElement; l.hidden = !area.boxes[k]; l.lastChild.textContent = ` ${area.boxes[k] ?? ''}`; }
    $('places').replaceChildren(...GROUPS.map(([head, ids]) => { const d = document.createElement('details'), s = document.createElement('summary'); s.textContent = head; d.open = innerWidth > 900; d.append(s); for (const id of ids) { const b = button('', { room: id }, () => choose(id)), n = document.createElement('i'); n.textContent = id; n.style.background = TONE(id); b.append(n, title(id)); d.append(b); } return d; }));
    if (shot) stay();
  }
  /** An area chosen by hand, or a place in another one. Where Holmes is not he is no longer followed: his next step would take the model away. */
  function visit(key, id = null) { const his = shot && areaOf(shot.room) === key; if (word?.game && !his) S.follow = false; if (id !== null) return choose(id); if (word?.game && his && S.follow) return choose(shot.room); if (key !== area.key) enter(key); Object.assign(S, { room: null, eye: false }); aim('all'); show(); }
  $('area').append(...Object.values(AREAS).map(a => Object.assign(document.createElement('option'), { value: a.key, textContent: a.name }))); $('area').addEventListener('change', e => visit(e.target.value));
  $('light').append(...LIGHTS.map(l => new Option(l.name, l.key))); $('light').addEventListener('change', e => { S.light = e.target.value; show(); }); for (const k of ['trees', 'town', 'pins', 'folk', 'follow']) $(k).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'follow' && S.follow && word?.game && areaOf(shot.room)) return choose(shot.room); show(); });

  // Drag to turn, Shift or the right button to move, wheel or two fingers for the distance.
  const hands = new Map(); let moved = 0; const pan = (dx, dy) => { const c = camera(), k = S.far / 2.1 * 2 / stage.clientHeight, f = S.pitch > 80 ? c.up : unit([c.ahead[0], c.ahead[1], 0]); S.at = S.at.map((v, i) => i < 2 ? Math.max(-120, Math.min(100, v - c.right[i] * dx * k + f[i] * dy * k / Math.max(.45, Math.sin(S.pitch * rad)))) : v); }, zoom = k => { S.far = Math.max(8, Math.min(300, S.far * k)); };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); hands.set(e.pointerId, [e.clientX, e.clientY]); moved = hands.size > 1 ? 99 : 0; }); canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointermove', e => { const p = hands.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], q = [...hands.entries()].find(([k]) => k !== e.pointerId)?.[1]; moved += Math.abs(dx) + Math.abs(dy); if (S.eye) { S.turn -= dx * .12; S.lift = Math.max(-420, Math.min(420, S.lift + dy)); } else if (q) { zoom(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(20, Math.hypot(e.clientX - q[0], e.clientY - q[1]))); pan(dx / 2, dy / 2); } else if (e.shiftKey || e.buttons & 6) pan(dx, dy); else { S.yaw += dx * .3; S.pitch = Math.max(6, Math.min(89.9, S.pitch + dy * .25)); } hands.set(e.pointerId, [e.clientX, e.clientY]); if (S.eye) sight = engine.look(wide, camera().view, 800, 360); refresh(); });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (n === 'pointerup' && moved < 5 && hands.size === 1) { const b = canvas.getBoundingClientRect(), k = canvas.width / b.width, x = Math.round((e.clientX - b.left) * k), y = canvas.height - 1 - Math.round((e.clientY - b.top) * k), hit = Object.keys(engine.look(seen, camera().view, canvas.width, canvas.height, x, y, 1, 1))[0]; const live = placed.find(p => p.key === hit); if (live) choose(live.room); else if (/^[#@]\d/.test(hit ?? '')) choose(+hit.slice(1)); refresh(); } hands.delete(e.pointerId); });
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (S.eye) return; zoom(Math.exp(e.deltaY * .0012)); refresh(); }, { passive: false });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (k) { if (S.eye) S.turn += k[0]; else { S.yaw -= k[0]; S.pitch = Math.max(6, Math.min(89.9, S.pitch + k[1])); } } else if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? .88 : 1.14); else if (e.key === 'Escape' && S.eye) return leave(); else return; e.preventDefault(); refresh(); });

  // --- The game. Where a thing is, in words; the two lists; and what changes when the game speaks.
  const place = r => r in all ? name(r) : areaOf(r) ? `${AREAS[areaOf(r)].name}, ${name(r)}` : rooms.get(r) ? `${r < 50 ? 'Londra, ' : ''}${rooms.get(r).name}` : 'fuori scena';
  const whereabouts = t => { const T = THINGS[t.id]; if (T.lair && t.hidden) return [T.room, `nascosta nel ruscello, ${name(T.room)}`]; const r = t.rooms.includes(T.room) ? T.room : t.rooms[0]; if (t.holder !== null) return [r, `con ${PEOPLE[t.holder]?.name ?? 'qualcuno'}, ${place(r)}`]; return [r, `${T.as && T.in === t.up[0] ? T.as + ', ' : ''}${place(r)}`]; };
  const lists = () => {
    const row = (box, room, text, where, mark) => { const b = document.createElement('button'), add = (tag, t) => { const e = document.createElement(tag); e.textContent = t; b.append(e); return e; }; b.type = 'button'; if (mark) add('i', mark[0]).style.background = mark[1]; add('span', text); add('em', where); b.disabled = !areaOf(room); b.addEventListener('click', () => room in all ? choose(room) : visit(areaOf(room), room)); box.append(b); };
    const folk = $('folk-list'), stuff = $('stuff-list'); folk.replaceChildren(); stuff.replaceChildren(); for (const c of [...shot.who].sort((a, b) => b.me - a.me || (b.room in all) - (a.room in all) || a.id - b.id)) row(folk, c.room, capital(PEOPLE[c.id]?.name ?? c.name), place(c.room) + (shot.trains.some(t => t.id === c.parent) ? ', in treno' : ''), [c.badge, colour(c)]);
    for (const t of Object.keys(THINGS).map(id => shot.things.find(t => t.id === +id)).filter(Boolean)) { const [r, text] = whereabouts(t); if (THINGS[t.id].room in all || r in all && !t.hidden) row(stuff, r, THINGS[t.id].name, text); }
  };
  const status = () => { const p = $('live'); p.replaceChildren(); p.className = !word.game ? 'none' : word.gone ? 'gone' : 'on'; const his = areaOf(shot.room), holmes = his === area.key ? `Holmes è qui: ${name(shot.room)}` : his ? `Holmes è ${AREAS[his].at}: ${name(shot.room)}` : `Holmes è in un posto che non ha ancora un plastico: ${place(shot.room)}`; if (word.game) p.append(word.gone ? `La partita è stata chiusa. Questa è l’ultima situazione vista: ${shot.clock.label}.` : `Collegato alla partita: ${shot.clock.label}. ${holmes}.`); else { p.append('Nessuna partita aperta: si vede la situazione all’inizio, lunedì alle 8. '); const a = document.createElement('a'); a.href = '../?engine=illustrated'; a.target = '_blank'; a.textContent = 'Apri il gioco in un’altra finestra'; p.append(a, ' e il plastico lo segue.'); } };
  /** Nobody looks at a model that is not on the screen: it hears the last word when it comes back. */
  const listen = next => { if (stage.clientWidth) hear(next); else later = next; }, back = () => { if (later && stage.clientWidth) { const next = later; later = null; hear(next); } refresh(); };
  function hear(next) {
    const was = shot, other = !word || word.game !== next.game; word = next; shot = next.shot; const hour = lightOf(shot.clock); if (was && !other ? lightOf(was.clock) !== hour : !query.has('light')) S.light = hour;
    everybody = arrange(shot, everybody); const his = areaOf(shot.room), asked = !embed && (query.has('room') || query.has('area'));
    // A page opened on a place, or on an area, stays there; if Holmes is in another one, he is not followed.
    if (word.game && other && asked && his && his !== area.key) S.follow = false;
    if (S.follow && word.game && his && (other ? !asked : was.room !== shot.room)) { if (his === area.key) stay(); choose(shot.room); if (!S.eye && !all[shot.room].house) S.far = Math.min(S.far, 40); return; } stay(); marks(); card(); refresh();
  }
  /** Who and what is in this area, and the words that tell of it. */
  function stay() { placed = everybody.filter(p => p.room in all); const text = area.key + JSON.stringify(placed); if (text !== drawn) { drawn = text; engine.live(bodies(placed)); dress(); } for (const o of $('area').options) o.textContent = AREAS[o.value].name + (word.game && !word.gone && o.value === areaOf(shot.room) ? ' (qui c’è Holmes)' : ''); status(); lists(); }
  // Where to begin: at the place or the area of the address, or else where Holmes is. If a game is open, it answers at once.
  const first = +query.get('room'); let early = null, begun = false; link = listener(game, next => begun ? listen(next) : early = next); for (let i = 0; i < 12 && !early; i++) await new Promise(done => setTimeout(done, 10));
  // With no game open there is still something to show: how things are when it begins.
  if (!early) { const { ClientSession } = await import('../../src/session.mjs'), fresh = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }); early ??= { game: null, shot: snapshot(await fresh.request('state'), fresh.game.world.entities) }; }
  enter(areaOf(first) ?? (query.get('area') in AREAS ? query.get('area') : (game || early.game) && areaOf(early.shot.room) || START)); aim(query.get('from') in VIEWS ? query.get('from') : 'all'); if (all[first]) { choose(first); if (query.get('view') === 'eye') S.eye = true; } if (query.has('level')) S.level = Math.min(2, Math.max(0, +query.get('level') || 0)); over(); show();
  const face = { S, show, now() { dirty = true; paint(); }, get places() { return Object.keys(all).map(Number); }, visit, look(id) { Object.assign(S, { room: id, eye: true, turn: 0, lift: 0 }); marks(); const list = inSight(); this.now(); return { list, pawns: Object.keys(sight).filter(k => k[0] === '#' && sight[k] > .00004).map(k => +k.slice(1)) }; } };
  begun = true; hear(early); new ResizeObserver(back).observe(stage);
  // The other areas are built meanwhile, the largest first. Without the mason each is built when it is wanted.
  try { const mason = new Worker(new URL('./mason.mjs', import.meta.url), { type: 'module' }); mason.onmessage = ({ data: { key, made } }) => engine.keep(key, made); mason.onerror = () => mason.terminate(); mason.postMessage(['leatherhead', ...Object.keys(AREAS)].filter((k, i, l) => l.indexOf(k) === i && !engine.has(k))); } catch { /* An old browser. */ }
  return Object.defineProperties(face, { hear: { value: hear }, placed: { get: () => placed }, area: { get: () => area.key }, has: { value: engine.has } });
}
