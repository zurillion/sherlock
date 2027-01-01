// Two buttons by the clock that let time go by: one minute, or five. The game has one WAIT, of five minutes; for one it is told the hour to wait for.
const MINUTES = [1, 5];
/** What makes the game wait so many minutes, from the time of this clock. */
export function waitCommand(minutes, { hour, minute, period }) {
  if (minutes === 5) return 'WAIT'; const day = 1440, at = ((hour % 12 + (period === 'pm' ? 12 : 0)) * 60 + minute + minutes) % day, h = Math.floor(at / 60);
  return `WAIT UNTIL ${h % 12 || 12}:${String(at % 60).padStart(2, '0')}${h < 12 ? 'AM' : 'PM'}`;
}
/** Puts them before the clock. `wait` gets the minutes. The result says if they can be pressed. */
export function waitButtons(clock, wait) {
  const group = document.createElement('span'); group.className = 'wait'; group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Attendi');
  group.innerHTML = '<svg viewBox="0 0 16 20" aria-hidden="true"><title>Attendi</title><path d="M2 1.5h12M2 18.5h12M3.5 1.5v3.2c0 2.4 3.6 3.6 3.6 5.3s-3.6 2.9-3.6 5.3v3.2M12.5 1.5v3.2c0 2.4-3.6 3.6-3.6 5.3s3.6 2.9 3.6 5.3v3.2"/><path class="sand" d="M5.2 5.6h5.6L8 8.6zM4.9 17.6c.3-2 1.8-2.6 3.1-3.8 1.3 1.2 2.8 1.8 3.1 3.8z"/></svg>';
  const buttons = MINUTES.map(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${n} min`; b.title = n === 1 ? 'Lascia passare un minuto' : 'Lascia passare cinque minuti, come WAIT'; b.setAttribute('aria-label', n === 1 ? 'Attendi un minuto' : 'Attendi cinque minuti'); b.disabled = true; b.onmousedown = e => e.preventDefault(); b.onclick = () => wait(n); group.append(b); return b; });
  clock.before(group); return on => { for (const b of buttons) b.disabled = !on; };
}
