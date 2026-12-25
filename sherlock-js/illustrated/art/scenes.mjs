// Every drawn location: the game's room number, the file key and the drawing.
import { cab } from './cab.mjs';
import { closet } from './closet.mjs';
import { compartment } from './compartment.mjs';
import { hallway } from './hallway.mjs';
import { hall, road } from './kings-cross.mjs';
import { landing } from './landing.mjs';
import { platform } from './platforms.mjs';
import { sittingRoom } from './sitting-room.mjs';
import { street } from './street.mjs';
export const LIGHTS = [{ key: 'morning', name: 'Mattina' }, { key: 'night', name: 'Notte' }];
export const SCENES = [
  { key: 'baker-street-room', room: 8, name: 'Your room', draw: sittingRoom },
  { key: 'baker-street-closet', room: 9, name: 'Small closet', draw: closet },
  { key: 'baker-street-landing', room: 7, name: 'Hall', draw: landing },
  { key: 'baker-street-hallway', room: 6, name: 'Entrance hallway', draw: hallway },
  { key: 'baker-street', room: 5, name: 'Baker Street', draw: street },
  { key: 'hansom-cab', room: 1, name: 'Hansom cab', draw: cab },
  { key: 'kings-cross-road', room: 18, name: 'King’s Cross Road', draw: road },
  { key: 'kings-cross-station', room: 19, name: 'King’s Cross Station', draw: hall },
  ...['one', 'two', 'three', 'four'].map((n, i) => ({ key: `kings-cross-platform-${n}`, room: 20 + i, name: `Platform ${n}`, draw: platform(i + 1) })),
  { key: 'underground-train', room: 2, name: 'Underground train', draw: compartment('met') },
  { key: 'country-train', room: 3, name: 'Country train', draw: compartment('gnr') },
];
