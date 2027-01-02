// The page's session for the original program: the same operations as the
// autonomous engine's ClientSession, answered by the Z80 bridge. Static names
// (rooms, exits, entities, pictures) come from the extracted data bundle; every
// dynamic fact is read from the emulated memory.
import { OriginalGame } from './bridge.mjs';
import { CommandHistory, IDLE_MINUTES, idleText } from '../src/command-history.mjs';

export const ORIGINAL_TAB_KEY = 'sherlock-original-tab-v1';
const BADGES = { 0: 'SH', 1: 'SH', 100: 'SH', 2: 'IL', 3: 'W', 4: 'CS', 5: 'DS', 6: 'BP', 7: 'PF', 8: 'G', 9: 'CK', 10: 'M', 11: 'P1', 12: 'P2', 13: 'TF', 31: 'C1', 34: 'C2', 94: 'MB', 95: 'MJ', 104: 'GA' };
const title = text => text.replace(/\b[a-z]/g, c => c.toUpperCase());
const base64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const bytesOf = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const hex4 = v => v.toString(16).toUpperCase().padStart(4, '0');

export class OriginalSession {
  constructor(data, image, entry, options = {}) {
    this.data = data; this.image = image; this.entry = entry;
    this.rooms = new Map(data.rooms.map(r => [r.id, r])); this.entities = new Map(data.entities.map(e => [e.id, e]));
    this.start({ seed: options.seed ?? 1, start_mode: options.start_mode ?? 'free', native_graphics: false });
  }
  start({ seed = 1, start_mode = 'free', native_graphics = false }) {
    const game = new OriginalGame(this.image, this.entry, { seed, startMode: start_mode, nativeGraphics: Boolean(native_graphics) });
    this.install(game, { openingPending: true });
  }
  install(game, { openingPending = false, analysis = null, endingMessages = [], history = null } = {}) {
    this.game = game; this.job = null; this.serial = 0; this.cached = null; this.tape = null;
    this.openingPending = openingPending; this.analysis = analysis; this.endingMessages = endingMessages;
    this.history = history ?? new CommandHistory({ engine: 'originale Z80 nel browser', seed: game.seed, startMode: game.startMode, profile: 'ponte deterministico', source_sha256: this.data.source_sha256 });
  }
  // CommandHistory records clock and room through this small view.
  get view() { const game = this.game; return { clock: () => game.clock(), roomOf: () => game.room }; }

  publicData() { return { rooms: this.data.rooms.map(r => ({ ...r, name_hint: r.name })), edges: this.data.rooms.flatMap(r => r.exits), pictures: this.data.pictures, cab_stops: this.data.cab.streets }; }
  locations(id) { const g = this.game, m = g.m, p = g.record(id); return [...new Set(m.subarray(p + 15, p + 15 + m[p]))].filter(room => room && this.rooms.has(room)); }
  characters() {
    const g = this.game, m = g.m, player = g.playerId, out = [];
    for (const [id, e] of this.entities) {
      if (!e.person && id !== player) continue;
      if ([0, 1, 100].includes(id) && id !== player) continue;
      const p = g.record(id), name = id === player ? 'Sherlock Holmes' + (id ? ` (${title(e.name)})` : '') : title(e.name);
      out.push({ id, key: id === player ? 'player' : String(id), name, badge: BADGES[id] ?? String(id), rooms: this.locations(id), parent_id: m[p + 1] === 255 ? null : m[p + 1], is_player: id === player, visible_flag: Boolean(m[p + 5] & 128) });
    }
    return out;
  }
  trains() {
    const g = this.game, m = g.m;
    return this.data.entities.filter(e => e.name === 'steam train').map(e => ({ id: e.id, name: e.name, rooms: m[g.record(e.id) + 5] & 128 ? this.locations(e.id).filter(room => /^platform /.test(this.rooms.get(room).name)) : [] }));
  }
  // The 24 rows of the actor table at 9860, as the original keeps them.
  scheduler() {
    const m = this.game.m, actors = [];
    for (let row = 0x9860; row < 0x9920; row += 8) if (m[row] !== 255) actors.push({ id: m[row], name: this.entities.get(m[row])?.name ?? null, action: m[row + 3], due: m[row + 6] | m[row + 7] << 8, row: hex4(row) });
    return { actors };
  }
  state() {
    const g = this.game, m = g.m;
    if (this.job) return { ...this.cached, clock: g.clock(), characters: this.characters(), trains: this.trains(), command_running: true, job: this.job.id };
    const room = this.rooms.get(g.room), ended = Boolean(g.ended), dark = ended ? false : g.dark(), scene = ended ? { text: '', screen_events: [] } : g.scene();
    const exits = room.exits.map(edge => {
      const gate = edge.gate ? m[g.record(edge.gate) + 5] : null;
      return { ...edge, target_name: this.rooms.get(edge.target)?.name, status: !edge.target ? 'senza destinazione' : gate === null ? 'libera' : gate & 40 ? 'aperta / attraversabile' : 'chiusa / ostacolo' };
    });
    const opening = this.openingPending ? g.openingText : null;
    return this.cached = {
      engine: 'original', room: g.room, name: room.name, clock: g.clock(), player_id: g.playerId, seed: g.seed, start_mode: g.startMode, ...(g.nativeGraphics ? { native_graphics: true } : {}),
      visited: [...g.explored].sort((a, b) => a - b), exits, dark, objects: g.listed.map(id => ({ id, name: this.entities.get(id)?.name ?? String(id) })),
      visible: dark || ended ? [] : this.data.entities.filter(e => e.id !== g.playerId && g.perceived(e.id)).map(e => ({ id: e.id, name: e.name })),
      trains: this.trains(), characters: this.characters(), scheduler: this.scheduler(), random_state: { seed: m[0xA037], cursor: hex4(m[0xA039] | m[0xA03A] << 8) },
      initial: scene.text, initial_screen: scene.screen_events, opening, opening_screen: this.openingPending ? g.openingScreen : null,
      analysis: this.analysis, game_over: ended, ending: g.ended, ending_messages: this.endingMessages, command_running: false,
    };
  }
  finish(text, out, entry) {
    const g = this.game, tape = g.takeTape();
    this.analysis = { input: text, normalised: text, outcome: out.gameOver ? 'game_over' : out.outcome, units: [], actions: out.actions ?? [], controls: tape ? ['save'] : [] };
    if (tape) this.tape = tape;
    if (out.gameOver && out.messages.length) this.endingMessages = out.messages;
    if (entry) this.history.finish(entry, this.view, { outcome: this.analysis.outcome, errors: out.messages.filter(m => ['error', 'system'].includes(m.kind)).map(m => m.text) });
    this.job = null;
    return { running: false, state: this.state(), messages: out.messages };
  }
  advance(interrupt) {
    const job = this.job, step = job.run.next(interrupt), out = step.value;
    if (!out.complete) return { running: true, job: job.id, clock: out.clock, state: this.state(), messages: out.messages, can_interrupt: this.game.m[0x9863] === 50 };
    return this.finish(job.text, out, job.entry);
  }
  request(operation, body = {}) {
    const g = this.game;
    if (operation === 'printer') return { svg: '' };
    if (operation === 'data') return this.publicData();
    if (operation === 'state') return this.state();
    if (operation === 'reset') { this.start(body); return { state: this.state(), messages: [{ kind: 'narrative', text: this.game.openingText, screen_events: this.game.openingScreen, image_room: this.game.room }] }; }
    if (this.job && operation !== 'continue-command') throw Error('Un comando è già in corso.');
    if (operation === 'teleport') {
      const room = body.room; if (g.ended) return { state: this.state(), messages: [] };
      if (!Number.isInteger(room) || room < 1 || !this.rooms.has(room)) throw Error('Locazione non esplorabile');
      const entry = this.history.begin('teleport', String(room).padStart(3, '0') + ' · ' + this.rooms.get(room).name + (body.watson === true ? ' · con Watson' : ''), this.view);
      this.openingPending = false; const scene = g.teleport(room, { watson: body.watson === true }), events = scene.screen_events;
      if (scene.first && !events.some(e => e.op === 'picture')) events.splice(events[0]?.op === 'word' && !events[0].text && events[0].delimiter === '\r' ? 1 : 0, 0, { op: 'picture', room });
      this.history.finish(entry, this.view);
      return { state: this.state(), messages: [{ kind: 'narrative', text: scene.text, screen_events: events, image_room: scene.first ? room : null }] };
    }
    // Save and load go through the game's own SAVE and LOAD and a TAP file.
    if (operation === 'save') {
      let messages = [];
      if (!this.tape) { const entry = this.history.begin('command', 'SAVE', this.view); let out;
        try { out = g.saveTape(); } catch (error) { this.history.finish(entry, this.view, { outcome: 'exception', errors: [error.message] }); throw error; }
        this.openingPending = false; messages = this.finish('SAVE', out, entry).messages; this.tape = out.tap;
      }
      const tap = this.tape, clock = g.clock(); this.tape = null;
      return { file: { name: `sherlock-${clock.label.replace(/[ :]/g, '-')}.tap`, type: 'application/octet-stream', bytes: tap }, state: this.state(), messages };
    }
    if (operation === 'load') {
      const seed = body.seed ?? Math.floor(Math.random() * 256), out = g.loadTape(body.tape, { seed });
      this.install(g, { history: new CommandHistory({ engine: 'originale Z80 nel browser', seed, startMode: g.startMode, profile: 'ponte deterministico · dopo LOAD da nastro', source_sha256: this.data.source_sha256 }, { complete: false, origin: 'tape' }) });
      const scene = g.scene();
      return { state: this.state(), presentation: null, seed, messages: [...out.messages.filter(m => m.text), { kind: 'narrative', text: scene.text, screen_events: scene.screen_events, image_room: g.room }] };
    }
    if (operation === 'command' || operation === 'start-command') {
      const idle = body.idle === true, text = idle ? '' : body.command, line = text.trim().toUpperCase().replace(/\.$/, '');
      if (line === 'LOAD' && !g.m[0xA01B]) { this.analysis = { input: text, normalised: text, outcome: 'ok', units: [], actions: [], controls: ['load'] }; return { running: false, state: this.state(), messages: [] }; }
      this.state(); this.openingPending = false;
      this.job = { id: String(++this.serial), text, run: idle ? g.run(null, { minutes: body.minutes === undefined ? IDLE_MINUTES : body.minutes }) : g.run(text), entry: this.history.begin(idle ? 'idle' : 'command', idle ? idleText(body.minutes) : text, this.view) };
      let reply = this.advance(false);
      if (operation === 'command') { const messages = [...reply.messages]; while (reply.running) { reply = this.advance(false); messages.push(...reply.messages); } return { ...reply, messages }; }
      return reply;
    }
    if (operation === 'continue-command') {
      if (!this.job || this.job.id !== body.job) throw Error('Comando non più attivo.');
      return this.advance(Boolean(body.interrupt));
    }
    throw Error('Operazione del motore sconosciuta: ' + operation);
  }

  // The tab checkpoint: the whole machine, only between commands.
  dump() {
    if (this.job) throw Error('Completa il comando prima di conservare la partita.');
    const s = this.game.snapshot();
    return { format: 'sherlock-original-snapshot', version: 1, source_sha256: this.data.source_sha256, machine: { ...s, ram: base64(s.ram), inputStack: base64(s.inputStack) }, openingPending: this.openingPending, analysis: this.analysis, endingMessages: this.endingMessages, history: this.history.dump() };
  }
  load(saved) {
    if (saved?.format !== 'sherlock-original-snapshot' || saved.version !== 1 || saved.source_sha256 !== this.data.source_sha256) throw Error('Istantanea di un’altra versione.');
    const s = saved.machine, game = new OriginalGame(this.image, this.entry, { seed: 1, startMode: s.startMode });
    game.restore({ ...s, ram: bytesOf(s.ram), inputStack: bytesOf(s.inputStack) });
    this.install(game, { openingPending: Boolean(saved.openingPending), analysis: saved.analysis ?? null, endingMessages: saved.endingMessages ?? [], history: CommandHistory.load(saved.history, saved.history?.meta) });
  }
  remember(storage, presentation) { storage.setItem(ORIGINAL_TAB_KEY, JSON.stringify({ engine: 'original-z80', game: this.dump(), presentation })); }
  recall(storage, validatePresentation) {
    const text = storage.getItem(ORIGINAL_TAB_KEY); if (!text) return null;
    const saved = JSON.parse(text); if (saved.engine !== 'original-z80') throw Error('Sessione di un altro motore.');
    validatePresentation(saved.presentation); this.load(saved.game); return { presentation: saved.presentation };
  }
  forget(storage) { storage.removeItem(ORIGINAL_TAB_KEY); }
}

export function originalStatus(state) {
  return `Programma originale eseguito da un emulatore Z80 nel browser · seed ${state.seed ?? '?'} · stato casuale ${state.random_state.seed}/${state.random_state.cursor}. SAVE e LOAD usano file TAP compatibili con lo Spectrum.`;
}
