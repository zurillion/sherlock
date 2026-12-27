// The booking hall of the station in Bishop's Road, between its two pavilions: the ticket office at one end,
// and in the middle of the long wall the way to the bridge over the trains. Walls, doors and windows are
// those of area/paddington.mjs.
import { barrier, bills, circleMap, gasolier, plate, scales, stall, ticketOffice, timetable, trunk, wallClock } from './booking.mjs';
import { bench } from './furniture.mjs';
import { DRESS, LOOKS, stand } from './interior.mjs';
import './paddington-street.mjs';

LOOKS[25] = { paper: '#c9caa4', ink: '#b4b68e', motif: 'wash', size: .5, dado: { h: 1.35, kind: 'board', color: '#5f7358', wood: '#46563f' }, skirting: .22, cornice: .34, dentils: true, plaster: '#ece4c6', ceiling: '#e2dabb', wood: '#6a4a2c', trim: '#efe6cc', frame: .18, floor: 'tiles', ground: '#d2c197', ground2: '#7a4a38', tile: .3, sash: '#5a3a26', day: '#b9b2a6', dusk: '#3e4678' };
DRESS[25] = v => {
  ticketOffice(v, [4.3, 8], 0, { w: 5.6, color: '#7a5230' }); v.hang('N', 4, (p, t) => { timetable(p, t(9.95) - .45, 1.55, .9, 1.35, { title: 'FARES', head: '#2f4a3a', seed: 4 }); });
  v.hang('E', 0, (p, t) => { plate(p, t(0), 3.02, 'TO THE TRAINS', .42); wallClock(p, t(2.2), 3.3, .36); timetable(p, t(4.2) - .6, 1.5, 1.2, 1.5, { title: 'UP TRAINS', head: '#2f4a3a', seed: 5 }); circleMap(p, t(2.35) - .5, 1.5, 1, 1.15); timetable(p, t(6.1) - .6, 1.5, 1.2, 1.5, { title: 'DOWN TRAINS', head: '#2f4a3a', seed: 12 }); bills(p, t(-2.6) - .4, 1.55, [[7, .72, 1.05]]); });
  v.hang('S', 5, (p, t) => { bills(p, t(9.7) - .45, 1.6, [[2, .8, 1.15]]); });
  barrier(v, [10.2, 0], -90, { w: 3.6, gap: 1.2, box: -1 }); stall(v, [10.96, -5.5], -90, { w: 2.8 }); bench(v, [10.94, 4.9], -90, { w: 2.6 }); scales(v, [10.94, 7.1], -90);
  trunk(v, [5.7, -4.9], 28, { w: 1.1, color: '#4c5a48' }); trunk(v, [5.72, -4.88], 20, { w: .72, d: .42, h: .4, on: .62, color: '#8f6a3c' }); trunk(v, [4.7, -4.15], -14, { w: .8, d: .45, h: .5 }); bench(v, [6.9, 3.4], 0, { w: 2.2 });
  gasolier(v, [5.5, 3.6], { z: 3.2 }); gasolier(v, [5.5, -2.4], { z: 3.2 });
};
stand(25, [5.4, -1], [4.2, -.5], [7.6, -2.6], null, { who: 13, at: [3.4, 2.6] });
