// The two dead women in the arms of the constables who take them to the mortuary: the real Tricia, from
// the library of Mrs Jones, with the sheet of the sofa round her, and Mrs Brown, from under the bridge, in
// her shawl. Who carries stands behind them, one arm under the back and one under the knees; the
// head lies on his shoulder, and the face is turned to him: nobody sees it. In the space of who carries.
import { VIEW, hand, BUILD } from './hands.mjs';
import { triciaFallen } from './tricia.mjs';

const DARK = '#1a0f1c';
/** What each of them wears: the dress with its shade, the hair, what covers her from the waist down. */
const WEAR = {
  tricia: { dress: '#7c7390', fold: '#4f4862', skin: '#e6ccb8', hair: ['#e6bb4e', '#b98330', '#6d4312', '#f8e59c'], skirt: '#ece4d0', line: '#8d8168', boots: '#211c24', cuff: '#eee6d6', long: 9 },
  brown: { dress: '#8d8a94', fold: '#5f4a63', skin: '#dcb596', hair: ['#5b4030', '#4a3427', '#2c1d16', '#8a6449'], skirt: '#5d3a55', line: '#2f1c2c', boots: '#352c2c', cuff: '#5a3a52', shawl: true, long: 0 },
};
/** `arms`: his sleeves, that end under her; they are seen where she leaves them room, in the bend of the knees and under the shoulder. */
export function carried(f, who, arms) {
  const w = WEAR[who];
  // The boots, that hang from under the hem, their points down.
  for (const [x, y, turn] of [[39.6, 76, -58], [33, 74, -66]]) f.put({ x, y, turn }, () => { const b = f.shape([[-7, 3.6, 1], [0, 3.8], [6, 2.6], [13, 1], [16.4, -1.6], [15.4, -3.6], [5, -3.6], [1.6, -5.8], [-3, -6.2], [-7, -4.4, 1]], w.boots); f.shade(b, [[-9, -2], [4, -1.6], [17, -2.6], [17, -8], [-9, -8]], { op: 0, tone: .3 }); f.line([[1, 2], [6, .8], [12, -.4]], { sw: .4, stroke: '#8b8f9c' }); });
  // The skirt, or the sheet, over the knees and down: what is behind the legs hangs in a fold of its own.
  const L = w.long, back = f.shape([[2, 98], [6, 84], [8, 72 - L, 1], [15, 69 - L], [25, 72 - L, 1], [30, 92], [26, 108]], w.skirt); f.inside(back, () => { f.shape([[-2, 110], [34, 110], [30, 90], [16, 84], [13, 60], [-2, 60]], DARK, { sw: 0, op: .3 }); f.lines([[[12, 92], [12.6, 80], [12, 66]], [[19, 94], [18.6, 80], [19.4, 66]], [[25, 96], [24.4, 82], [25, 68]]], { sw: .5, stroke: w.line }); }, { sw: .62 }); arms();
  const s = f.shape([[2, 121, 1], [12, 120], [24, 124.6], [33, 127.6], [39.4, 125.4], [42, 117], [43.4, 104], [47.6, 76 - L * .3, 1], [39, 72.6 - L * .3], [26.4, 73.4 - L * .3, 1], [25, 88], [23.4, 99], [14, 92.4], [2, 92.4], [-5, 99, 1]], w.skirt);
  f.inside(s, () => { f.shape([[-8, 104], [6, 101], [20, 106], [27, 104], [31, 88], [31, 60], [-8, 60]], DARK, { sw: 0, op: .2 }); f.lines([[[37, 124], [36.4, 110], [39, 92], [40, 76]], [[33.4, 122], [30.6, 106], [32, 90], [32, 74]], [[40.4, 119], [41, 104], [44, 84]], [[30, 123], [21, 116], [10, 105]], [[22, 121.4], [13, 115], [6, 106]], [[28, 112], [20, 106], [13, 98]]], { sw: .5, stroke: w.line }); }, { sw: .62 });
  // The body, from the shoulders down to the lap: on her back, and sunk between his arms, so that her front is flat.
  const t = f.shape([[-12.6, 143.6], [-8, 139.2], [-3.6, 133], [1.2, 126.6], [8.6, 119.6, 1], [6, 110], [1, 98, 1], [-8, 102], [-17, 110.4], [-24.4, 120], [-28.6, 131], [-26, 138.6], [-20, 142.6]], w.dress);
  f.inside(t, () => { f.shape([[-34, 136], [-22, 128], [-12, 115], [2, 105], [10, 108], [10, 90], [-34, 90]], DARK, { sw: 0, op: .24 }); f.lines(w.shawl ? [[[-22, 141], [-12, 126], [4, 112]], [[-14, 143], [-5, 131], [7, 118]], [[-27, 133], [-18, 119], [-4, 104]], [[-4, 140], [-10, 130], [-20, 120]], [[3, 131], [-4, 121], [-13, 110]], [[-10, 143.4], [-17, 135], [-26, 126]]] : [[[-13.4, 141.6], [-8.4, 133], [-3.4, 121]], [[-.4, 125], [-2.4, 117], [-2, 108]], [[4.6, 120], [2.4, 113]], [[-22, 126], [-15, 116], [-7, 108]]], w.shawl ? { sw: 1.5, stroke: w.fold, op: .6 } : { sw: .5, stroke: '#2e2838' }); });
  if (L) { const e = f.shape([[9.6, 121.6], [4.6, 122.4], [.6, 113], [-5.8, 99.4], [-1.6, 96.4], [4.4, 106]], w.skirt, { sw: .5 }); f.shade(e, [[-8, 106], [4, 108], [4, 94], [-8, 94]], { tone: .2, op: 0, sw: .5 }); }
  else f.lines(Array.from({ length: 11 }, (_, i) => { const a = i / 10, x = 8.4 - 8.4 * a, y = 119 - 21.6 * a; return [[x, y], [x + 1.6, y - 2], [x + 1.8 + i % 2, y - 4.6]]; }), { sw: .8, stroke: w.fold });
  // The head, on his shoulder.
  f.put({ x: -19.6, y: 141, turn: -54, flip: true }, () => triciaFallen(f, { hair: w.hair, collar: w.dress, skin: w.skin, lying: false }));
  // The hair that has come out of the knot, and hangs.
  const h = f.shape([[-25.4, 143.4], [-28.6, 145.6], [-31.8, 142.4], [-33, 135], [-32, 128], [-34, 120.6, 1], [-30.8, 123], [-29.4, 118, 1], [-28, 125], [-28, 133], [-25, 139.6]], w.hair[0]); f.inside(h, () => { f.shape([[-34, 146], [-30.4, 142], [-31, 130], [-29.6, 120], [-31, 112], [-36, 112]], w.hair[1], { sw: 0, op: .7 }); f.lines([[[-27.6, 144], [-30, 138.6], [-30.4, 130], [-31.8, 123]], [[-26.6, 142], [-28.8, 136], [-29.2, 128], [-29.6, 121]]], { sw: .4, stroke: w.hair[2] }); f.line([[-28.8, 143.6], [-31.2, 138], [-31.2, 131]], { sw: .8, stroke: w.hair[3] }); });
  // The arm on our side has slipped down.
  f.put({ x: -9.6, y: 84 }, () => {
    hand(f, { ...VIEW.hangNear, build: BUILD.tricia, size: .84, skin: w.skin, sw: .5, at: [0, .6], elbow: [-1, 24, -1] });
    const a = f.shape([[-8.4, 48], [-8.4, 36], [-6.4, 24], [-3.8, 1.6, 1], [3.4, 1.6, 1], [4, 24], [3.6, 38], [2.4, 47], [-3, 51]], w.dress); f.shade(a, [[-12, 52], [-5, 48], [-4.4, 30], [-1.4, 0], [-12, 0]], { tone: .24, op: .4 }); f.lines([[[-7.4, 27], [-3, 25], [1, 26.4]], [[3.8, 30], [0, 28.6]], [[-7.6, 37], [-4, 33]]], { sw: .42, op: .8 });
    f.shape([[-3.9, 3.6, 1], [3.6, 3.6, 1], [3.4, .6, 1], [-3.7, .6, 1]], w.cuff, { sw: .5 });
  });
}
