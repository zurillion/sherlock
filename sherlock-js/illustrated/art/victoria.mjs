// The booking hall of the District Railway at Victoria: tickets on the right, papers on the left, and in the
// middle of the long wall the way to the bridge over the trains. Walls, doors and windows are those of
// area/victoria.mjs.
import { barrier, bills, circleMap, column, gasolier, plate, scales, stall, ticketOffice, timetable, trunk, wallClock } from './booking.mjs';
import { bench } from './furniture.mjs';
import { DRESS, LOOKS, stand } from './interior.mjs';
import './victoria-street.mjs';

LOOKS[29] = { paper: '#e2cf9e', ink: '#cdb985', motif: 'wash', size: .5, dado: { h: 1.45, kind: 'tile', color: '#3f6270', wood: '#2c3f4c' }, skirting: .22, cornice: .36, dentils: true, plaster: '#efe6c8', ceiling: '#e6dcba', wood: '#4a3a4e', trim: '#efe6cc', frame: .18, floor: 'tiles', ground: '#d8c8a0', ground2: '#46525e', ground3: '#8c3a2e', tile: .34, sash: '#5a3a26', day: '#b5ada6', dusk: '#3e4678' };
DRESS[29] = v => {
  ticketOffice(v, [4.7, -7.5], 180, { w: 6, color: '#5d4030' }); v.hang('S', 4, (p, t) => { timetable(p, t(11) - .42, 1.6, .84, 1.35, { title: 'FARES', head: '#26334f', seed: 9 }); });
  v.hang('E', 0, (p, t) => { plate(p, t(0), 2.94, 'TO THE TRAINS', .42); wallClock(p, t(-2.2), 3.4, .36); timetable(p, t(-4) - .6, 1.6, 1.2, 1.5, { title: 'EASTBOUND', head: '#26334f', seed: 15 }); timetable(p, t(-5.8) - .6, 1.6, 1.2, 1.5, { title: 'WESTBOUND', head: '#26334f', seed: 22 }); circleMap(p, t(-2.4) - .5, 1.6, 1, 1.15); bills(p, t(2.5) - .4, 1.6, [[4, .74, 1.05]]); });
  barrier(v, [11.2, 0], -90, { w: 3.6, gap: 1.2, box: 1 }); stall(v, [11.96, 5.2], -90, { w: 3 }); bench(v, [11.94, -4.9], -90, { w: 2.8 }); scales(v, [11.94, -2.5], -90);
  trunk(v, [5.2, 5.7], -22, { w: 1.1, color: '#6a3f28' }); trunk(v, [5.18, 5.72], -30, { w: .74, d: .42, h: .36, on: .62, color: '#4c5a48' }); trunk(v, [4.6, 4.9], 12, { w: .8, d: .45, h: .5, color: '#8f6a3c' });
  for (const y of [-3.9, 3.9]) column(v, [8.8, y], { color: '#3a2a4a' }); gasolier(v, [5.4, -3.1], { z: 3.3, turn: 180 }); gasolier(v, [5.4, 2], { z: 3.3, turn: 180 });
};
stand(29, [6.6, 0], [5.2, -1], [8.7, 1.6], null, { who: 13, at: [3.4, -3.2] }, { who: 6, at: [9.6, -2.2] }, { who: 104, at: [7.9, -3.2] });
