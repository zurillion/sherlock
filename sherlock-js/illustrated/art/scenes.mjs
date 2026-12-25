// Every drawn location: the game's room number, the file key and the drawing.
import { cab } from './cab.mjs';
import { closet } from './closet.mjs';
import { hallway } from './hallway.mjs';
import { landing } from './landing.mjs';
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
];
