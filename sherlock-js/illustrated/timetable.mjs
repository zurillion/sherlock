// The sheet with the times of the trains and the streets of the stations, which came in the box of the game with the
// manual (`Sherlock manual.txt`, at the end). It is how one learned that for Leatherhead one goes to Kings Cross
// Road. Both pages always offer it: it is not one of the hints. The times are the printed ones, with what our copy has lost put
// back; the trains, in the original too, go by some two minutes earlier, and the note says it.

const two = n => String(n).padStart(2, '0'), hour = m => `${Math.floor(m / 60) % 12 || 12}:${two(m % 60)}`, past = m => `:${two(m % 60)}`, times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

/** Minutes after noon, or after midnight: from both ends together a train leaves every hour and a half, and takes 65 minutes. */
export const LEATHERHEAD = times(8, i => { const out = 26 + 90 * i; return { out, there: out + 65, back: out + 90, home: out + 155 }; });
/** Minutes past every hour, arrival and departure: each train goes round the four stations, and there is one every ten minutes. */
export const UNDERGROUND = [['Aldergate', 1, 4], ['King’s Cross', 7, 10], ['Paddington', 13, 16], ['Victoria', 22, 26], ['Aldergate', 31, 34]].map(([name, arrives, leaves]) => ({ name, arrives, leaves }));
export const EVERY = 10;
export const STATIONS = [['King’s Cross', 'Kings Cross Road'], ['Aldergate', 'Aldergate Street'], ['Paddington', 'Bishops Road'], ['Victoria', 'Buckingham Palace Road']];

const row = list => `<tr>${list.map(text => `<td>${text}</td>`).join('')}</tr>`;
export const sheet = () => `<div class="paper" lang="en">
<table><caption>Leatherhead Line</caption><thead><tr><th scope="col">King’s Cross</th><th scope="colgroup" colspan="2">Leatherhead</th><th scope="col">King’s Cross</th></tr>
<tr><th scope="col">Dep.</th><th scope="col">Arr.</th><th scope="col">Dep.</th><th scope="col">Arr.</th></tr></thead>
<tbody>${LEATHERHEAD.map(t => row([t.out, t.there, t.back, t.home].map(hour))).join('')}</tbody></table>
<section><h3>The Stations</h3><dl>${STATIONS.map(([station, street]) => `<div><dt>${station}</dt><dd>${street}</dd></div>`).join('')}</dl>
<p>A cabbie knows the names of the streets, and of nothing else.</p></section>
<table class="round"><caption>Metropolitan Underground <small>minutes past every hour</small></caption><thead><tr>${UNDERGROUND.map(s => `<th scope="colgroup" colspan="2">${s.name}</th>`).join('')}</tr>
<tr>${UNDERGROUND.map(() => '<th scope="col">Arr.</th><th scope="col">Dep.</th>').join('')}</tr></thead>
<tbody>${times(60 / EVERY, i => row(UNDERGROUND.flatMap(s => [s.arrives, s.leaves].map(m => past(m + EVERY * i))))).join('')}</tbody></table>
</div>
<p class="note">Ridisegnato dal foglio che stava nella scatola del gioco, col manuale. Gli orari valgono di giorno e di notte. Attenzione: i treni passano circa due minuti prima dell’ora stampata, come nell’originale.</p>`;

/** The button opens the sheet over the page; ESC, the cross and a click beside it close it. `closed` is what the page does then. */
export function timetableButton(button, closed = () => {}) {
  let dialog = null; button.setAttribute('aria-haspopup', 'dialog');
  button.onclick = () => {
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.className = 'timetable'; dialog.setAttribute('aria-label', 'Orari dei treni');
      dialog.innerHTML = `<button type="button" class="shut" aria-label="Chiudi">×</button>${sheet()}`;
      dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('.shut')) dialog.close(); }); dialog.addEventListener('close', () => closed()); document.body.append(dialog);
    }
    dialog.showModal();
  };
}
