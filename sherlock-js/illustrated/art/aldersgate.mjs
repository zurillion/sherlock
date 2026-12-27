// The booking hall of Aldersgate station: ticket office on the left, and at the end the arch through which one
// sees the gallery and the roof over the trains. Walls, doors and windows are those of area/aldersgate.mjs.
import { barrier, bills, circleMap, column, gasolier, plate, scales, stall, ticketOffice, timetable, wallClock } from './booking.mjs';
import { bench } from './furniture.mjs';
import { DRESS, LOOKS, stand } from './interior.mjs';
import './aldersgate-street.mjs';
import { INK } from './kit.mjs';

LOOKS[15] = { paper: '#d3bd8c', ink: '#bfa674', motif: 'wash', size: .5, dado: { h: 1.35, kind: 'tile', color: '#7d4a34', wood: '#4a2c20' }, skirting: .22, cornice: .3, dentils: true, plaster: '#e8dcb8', ceiling: '#dccfa8', wood: '#5a3424', trim: '#efe6cc', frame: .16, floor: 'flags', ground: '#c2b390', ground2: '#8c7a5a', sash: '#efe6cc', day: '#b3a6a2', dusk: '#3e4678' };
DRESS[15] = v => {
  ticketOffice(v, [4.4, 5], 90, { w: 5.6 }); v.hang('W', 5, (p, t) => { timetable(p, t(1.6) - .55, 1.55, 1.1, 1.5, { title: 'DOWN TRAINS', seed: 3 }); });
  v.hang('N', 10.9, (p, t) => { plate(p, t(10.9), 3.34, 'TO THE TRAINS', .42); wallClock(p, t(13.4), 3.3, .34); circleMap(p, t(12.95), 1.55, .95, 1.1); });
  v.hang('N', 5, (p, t) => { timetable(p, t(4.75), 1.55, .75, 1.35, { title: 'FARES', head: '#7a2f28', seed: 6 }); bills(p, t(8.0), 1.55, [[1, .62, .95], [3, .62, .95]]); });
  v.hang('E', 5, (p, t) => { bills(p, t(6.8), 1.6, [[0, .8, 1.15], [6, .8, 1.15], [5, .8, 1.15]]); });
  barrier(v, [10.9, 10.2], 0, { w: 3.6, gap: 1.2 }); scales(v, [8.7, 10.94], 0); bench(v, [6.7, 10.96], 0, { w: 1.7 }); stall(v, [15.7, 10.96], 0, { w: 2.8 }); v.put('trunk', [9, 3.1], 24, [-.5, -.3, .5, .3], .62, q => { q.box([-.5, -.3, 0], [1, .6, .56], '#6a3f28', { faces: { front: (f, a, b) => { for (const x of [.2, .74]) f.rect(x, 0, .07, b, { fill: '#3f2418', stroke: INK, sw: .8 }); f.rect(0, b * .7, a, .03, { fill: '#3f2418', stroke: INK, sw: .7 }).rect(a / 2 - .05, b * .56, .1, .1, { fill: '#d0a444', stroke: INK, sw: .8 }); }, right: (f, a, b) => f.rect(0, b * .7, a, .03, { fill: '#3f2418', stroke: INK, sw: .7 }).rect(a / 2 - .08, b * .3, .16, .05, { fill: '#3f2418', stroke: INK, sw: .7 }) } }); q.box([-.5, -.3, .56], [1, .6, .05], '#7a4a30'); });
  for (const at of [[7.6, 7.6], [14.2, 7.6]]) column(v, at); gasolier(v, [10.9, 7.4], { z: 3.1 }); gasolier(v, [7.4, 5], { z: 3.1 }); gasolier(v, [13.7, 4.7], { z: 3.1 });
};
stand(15, [11.6, 6.2], [10.1, 6.9], [13, 7.6], null, { who: 13, at: [8.2, 4.4] });
