// Every drawn location: the game's room number, the file key and the drawing.
import './basil.mjs';
import './brown.mjs';
import { cab } from './cab.mjs';
import './aldersgate.mjs';
import { aldersgate1, aldersgate2, aldersgateStreet } from './aldersgate-street.mjs';
import './camden.mjs';
import './paddington.mjs';
import { bishopsRoad, paddington1, paddington2 } from './paddington-street.mjs';
import './victoria.mjs';
import { palaceRoad, victoria1, victoria2 } from './victoria-street.mjs';
import './sidmouth.mjs';
import { parliamentStreet, scotlandYard } from './parliament-street.mjs';
import './den.mjs';
import { slaterStreet } from './slater-street.mjs';
import { sidmouthStreet } from './sidmouth-street.mjs';
import { backYard, camdenStreet, frontYard } from './camden-street.mjs';
import { closet } from './closet.mjs';
import { compartment } from './compartment.mjs';
import { outdoors } from './country.mjs';
import { hallway } from './hallway.mjs';
import { roomScene } from './interior.mjs';
import './jones.mjs';
import { hall, road } from './kings-cross.mjs';
import { landing } from './landing.mjs';
import { station } from './leatherhead.mjs';
import { leatherhead } from './leatherhead-platforms.mjs';
import { mainStreet } from './leatherhead-street.mjs';
import { platform } from './platforms.mjs';
import { oldMillRoad } from './old-mill.mjs';
import { policeCab } from './police-cab.mjs';
import { policeStation } from './police-station.mjs';
import './portman.mjs';
import { portmanStreet } from './portman-street.mjs';
import { sittingRoom } from './sitting-room.mjs';
import { LIGHTS, within } from './light.mjs';
import { street } from './street.mjs';
export { LIGHTS };
/** The places that are never dark for the rules, by room: they are the ones with the flag 128 in the data. Four of them are out of doors, in the fog like the others. */
const LIT = [1, 2, 3, 4, 6, 7, 8, 9, 11, 13, 15, 16, 17, 19, 20, 21, 22, 23, 25, 26, 27, 29, 30, 31, 41, 43, 53, 54, 55, 56, 64, 65, 69, 70, 96, 100, 105], FOGGY = [11, 53, 54, 55];
/** How a place is in the night without lamps: "dark", in "fog" with its lamps lit, or as in every other night. */
const gloomOf = room => FOGGY.includes(room) ? 'fog' : LIT.includes(room) ? undefined : 'dark';
export const SCENES = [
  { key: 'baker-street-room', room: 8, name: 'Your room', draw: sittingRoom },
  { key: 'baker-street-closet', room: 9, name: 'Small closet', draw: closet },
  { key: 'baker-street-landing', room: 7, name: 'Hall', draw: landing },
  { key: 'baker-street-hallway', room: 6, name: 'Entrance hallway', draw: hallway },
  { key: 'baker-street', room: 5, name: 'Baker Street', draw: street },
  { key: 'hansom-cab', room: 1, name: 'Hansom cab', draw: cab },
  { key: 'portman-street', room: 45, name: 'Portman Street', draw: portmanStreet },
  { key: 'tricia-hall', room: 46, name: 'Tricia’s entrance hall', draw: roomScene(46, 'Tricia’s entrance hall') },
  { key: 'tricia-lounge', room: 47, name: 'Tricia’s lounge', draw: roomScene(47, 'Tricia’s lounge') },
  { key: 'tricia-kitchen', room: 48, name: 'Tricia’s kitchen', draw: roomScene(48, 'Tricia’s kitchen') },
  { key: 'tricia-bedroom', room: 49, name: 'Tricia’s bedroom', draw: roomScene(49, 'Tricia’s bedroom') },
  { key: 'kings-cross-road', room: 18, name: 'King’s Cross Road', draw: road },
  { key: 'kings-cross-station', room: 19, name: 'King’s Cross Station', draw: hall },
  ...['one', 'two', 'three', 'four'].map((n, i) => ({ key: `kings-cross-platform-${n}`, room: 20 + i, name: `Platform ${n}`, draw: platform(i + 1) })),
  { key: 'underground-train', room: 2, name: 'Underground train', draw: compartment('met') },
  { key: 'country-train', room: 3, name: 'Country train', draw: compartment('gnr') },
  { key: 'leatherhead-platform-one', room: 54, name: 'Leatherhead, platform one', draw: leatherhead(1) },
  { key: 'leatherhead-platform-two', room: 55, name: 'Leatherhead, platform two', draw: leatherhead(2) },
  { key: 'leatherhead-station', room: 53, name: 'Leatherhead Station', draw: station },
  { key: 'leatherhead-main-street', room: 50, name: 'Main Street', draw: mainStreet },
  { key: 'leatherhead-police-station', room: 104, name: 'Leatherhead Police Station', draw: policeStation },
  { key: 'basil-hall', room: 56, name: 'Basil’s entrance hall', draw: roomScene(56, 'Basil’s entrance hall') },
  { key: 'basil-lounge', room: 57, name: 'Basil’s lounge room', draw: roomScene(57, 'Basil’s lounge room') },
  { key: 'basil-library', room: 58, name: 'Basil’s library', draw: roomScene(58, 'Basil’s library') },
  { key: 'basil-kitchen', room: 59, name: 'Basil’s kitchen', draw: roomScene(59, 'Basil’s kitchen') },
  { key: 'basil-bedroom', room: 61, name: 'Basil’s bedroom', draw: roomScene(61, 'Basil’s bedroom') },
  { key: 'brown-hall', room: 64, name: 'The Browns’ entrance hall', draw: roomScene(64, 'The Browns’ entrance hall') },
  { key: 'brown-kitchen', room: 65, name: 'The Browns’ large kitchen', draw: roomScene(65, 'The Browns’ large kitchen') },
  { key: 'brown-pantry', room: 66, name: 'The Browns’ pantry', draw: roomScene(66, 'The Browns’ pantry') },
  { key: 'brown-sitting-room', room: 67, name: 'The Browns’ sitting room', draw: roomScene(67, 'The Browns’ sitting room') },
  { key: 'brown-dining-room', room: 68, name: 'The Browns’ dining room', draw: roomScene(68, 'The Browns’ dining room') },
  { key: 'brown-passage-west', room: 69, name: 'Long passage, west', draw: roomScene(69, 'Long passage, west') },
  { key: 'brown-passage-east', room: 70, name: 'Long passage, east', draw: roomScene(70, 'Long passage, east') },
  { key: 'brown-library', room: 71, name: 'The Browns’ library', draw: roomScene(71, 'The Browns’ library') },
  { key: 'brown-study', room: 72, name: 'Major Brown’s study', draw: roomScene(72, 'Major Brown’s study') },
  { key: 'brown-master-bedroom', room: 73, name: 'Master bed room', draw: roomScene(73, 'Master bed room') },
  { key: 'brown-daphnes-room', room: 74, name: 'Daphne’s room', draw: roomScene(74, 'Daphne’s room') },
  { key: 'brown-guest-room', room: 75, name: 'Guest room', draw: roomScene(75, 'Guest room') },
  { key: 'jones-library', room: 94, name: 'Mrs Jones’ library', draw: roomScene(94, 'Mrs Jones’ library') },
  { key: 'jones-secret-room', room: 95, name: 'Small secret room', draw: roomScene(95, 'Small secret room') },
  { key: 'jones-hall', room: 96, name: 'Mrs Jones’ entrance hall', draw: roomScene(96, 'Mrs Jones’ entrance hall') },
  { key: 'jones-sitting-room', room: 97, name: 'Mrs Jones’ sitting room', draw: roomScene(97, 'Mrs Jones’ sitting room') },
  { key: 'jones-kitchen', room: 98, name: 'Mrs Jones’ kitchen', draw: roomScene(98, 'Mrs Jones’ kitchen') },
  { key: 'jones-dining-room', room: 99, name: 'Mrs Jones’ dining room', draw: roomScene(99, 'Mrs Jones’ dining room') },
  { key: 'jones-passage', room: 100, name: 'Mrs Jones’ small passage', draw: roomScene(100, 'Mrs Jones’ small passage') },
  { key: 'jones-bedroom', room: 101, name: 'Mrs Jones’ room', draw: roomScene(101, 'Mrs Jones’ room') },
  { key: 'cobden-lane', room: 51, name: 'Cobden Lane', draw: outdoors(51, 'Cobden Lane') },
  { key: 'small-lane', room: 52, name: 'Small Lane', draw: outdoors(52, 'Small Lane') },
  { key: 'basil-yard', room: 60, name: 'Basil’s small yard', draw: outdoors(60, 'Basil’s small yard') },
  { key: 'brown-gate', room: 62, name: 'The Browns’ front gate', draw: outdoors(62, 'The Browns’ front gate') },
  { key: 'brown-door', room: 63, name: 'The Browns’ front door', draw: outdoors(63, 'The Browns’ front door') },
  { key: 'garden-path', room: 76, name: 'Garden path', draw: outdoors(76, 'Garden path') },
  { key: 'garden-west-side', room: 77, name: 'Winding garden path, west side', draw: outdoors(77, 'Winding garden path, west side') },
  { key: 'garden-fork', room: 78, name: 'Winding garden path, the hut', draw: outdoors(78, 'Winding garden path, the hut') },
  { key: 'garden-pool', room: 79, name: 'Winding garden path, the pool', draw: outdoors(79, 'Winding garden path, the pool') },
  { key: 'garden-beech', room: 80, name: 'Winding garden path, the beech', draw: outdoors(80, 'Winding garden path, the beech') },
  { key: 'garden-hedge', room: 81, name: 'Winding garden path, the hedge', draw: outdoors(81, 'Winding garden path, the hedge') },
  { key: 'garden-sundial', room: 82, name: 'Winding garden path, the sundial', draw: outdoors(82, 'Winding garden path, the sundial') },
  { key: 'garden-seat', room: 83, name: 'Winding garden path, the seat', draw: outdoors(83, 'Winding garden path, the seat') },
  { key: 'garden-arch', room: 84, name: 'Winding garden path, the arch', draw: outdoors(84, 'Winding garden path, the arch') },
  { key: 'garden-roses', room: 85, name: 'Winding garden path, the roses', draw: outdoors(85, 'Winding garden path, the roses') },
  { key: 'garden-east-drive', room: 86, name: 'Winding garden path, the drive', draw: outdoors(86, 'Winding garden path, the drive') },
  { key: 'garden-island', room: 87, name: 'Winding garden path, the stream', draw: outdoors(87, 'Winding garden path, the stream') },
  { key: 'bridge-east', room: 88, name: 'East side of the bridge', draw: outdoors(88, 'East side of the bridge') },
  { key: 'bridge-west', room: 89, name: 'West side of the bridge', draw: outdoors(89, 'West side of the bridge') },
  { key: 'footbridge-south', room: 90, name: 'South side of the footbridge', draw: outdoors(90, 'South side of the footbridge') },
  { key: 'footbridge-north', room: 91, name: 'North side of the footbridge', draw: outdoors(91, 'North side of the footbridge') },
  { key: 'jones-gate', room: 92, name: 'Mrs Jones’ front gate', draw: outdoors(92, 'Mrs Jones’ front gate') },
  { key: 'jones-door', room: 93, name: 'Mrs Jones’ front door', draw: outdoors(93, 'Mrs Jones’ front door') },
  { key: 'parliament-street', room: 10, name: 'Parliament Street', draw: parliamentStreet },
  { key: 'scotland-yard', room: 11, name: 'Scotland Yard', draw: scotlandYard },
  { key: 'slater-street', room: 12, name: 'Slater Street', draw: slaterStreet },
  { key: 'opium-den', room: 13, name: 'The opium den', draw: roomScene(13, 'The opium den') },
  { key: 'aldersgate-street', room: 14, name: 'Aldersgate Street', draw: aldersgateStreet },
  { key: 'aldersgate-station', room: 15, name: 'Aldersgate station', draw: roomScene(15, 'Aldersgate station, the booking hall') },
  { key: 'aldersgate-platform-one', room: 16, name: 'Aldersgate station, platform one', draw: aldersgate1 },
  { key: 'aldersgate-platform-two', room: 17, name: 'Aldersgate station, platform two', draw: aldersgate2 },
  { key: 'bishops-road', room: 24, name: 'Bishop’s Road', draw: bishopsRoad },
  { key: 'paddington-station', room: 25, name: 'Paddington station', draw: roomScene(25, 'Paddington station, the booking hall') },
  { key: 'paddington-platform-one', room: 26, name: 'Paddington station, platform one', draw: paddington1 },
  { key: 'paddington-platform-two', room: 27, name: 'Paddington station, platform two', draw: paddington2 },
  { key: 'buckingham-palace-road', room: 28, name: 'Buckingham Palace Road', draw: palaceRoad },
  { key: 'victoria-station', room: 29, name: 'Victoria station', draw: roomScene(29, 'Victoria station, the booking hall') },
  { key: 'victoria-platform-one', room: 30, name: 'Victoria station, platform one', draw: victoria1 },
  { key: 'victoria-platform-two', room: 31, name: 'Victoria station, platform two', draw: victoria2 },
  { key: 'police-cab', room: 105, name: 'Inside the cab of the police', draw: policeCab },
  { key: 'old-mill-road', room: 103, name: 'Old Mill Road', draw: oldMillRoad },
  { key: 'camden-street', room: 32, name: 'Camden Street', draw: camdenStreet },
  { key: 'camden-front-yard', room: 102, name: 'Basil’s front yard', draw: frontYard },
  { key: 'camden-back-yard', room: 39, name: 'Basil’s back yard', draw: backYard },
  { key: 'camden-hall', room: 33, name: 'Basil’s entrance hall', draw: roomScene(33, 'Basil’s entrance hall') },
  { key: 'camden-passage', room: 34, name: 'Basil’s passage', draw: roomScene(34, 'Basil’s passage') },
  { key: 'camden-bedroom', room: 35, name: 'Basil’s bedroom', draw: roomScene(35, 'Basil’s bedroom') },
  { key: 'camden-kitchen', room: 36, name: 'Basil’s kitchen', draw: roomScene(36, 'Basil’s kitchen') },
  { key: 'camden-dining-room', room: 37, name: 'Basil’s dining room', draw: roomScene(37, 'Basil’s dining room') },
  { key: 'camden-library', room: 38, name: 'Basil’s library', draw: roomScene(38, 'Basil’s library') },
  { key: 'sidmouth-street', room: 40, name: 'Sidmouth Street', draw: sidmouthStreet },
  { key: 'sidmouth-hall', room: 41, name: 'The passage of the boarding-house', draw: roomScene(41, 'The passage of the boarding-house') },
  { key: 'sidmouth-lounge', room: 42, name: 'The reading lounge', draw: roomScene(42, 'The reading lounge') },
  { key: 'sidmouth-landing', room: 43, name: 'The first-floor passage of the boarding-house', draw: roomScene(43, 'The first-floor passage of the boarding-house') },
  { key: 'major-room', room: 44, name: 'Major Ffoulkes’ room', draw: roomScene(44, 'Major Ffoulkes’ room') },
].map(scene => ({ ...scene, gloom: gloomOf(scene.room), draw: light => within(light === 'gloom' && gloomOf(scene.room) === 'fog' ? 'fog' : light, base => scene.draw(base)) }));
