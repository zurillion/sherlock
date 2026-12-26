// The catalogue of the characters: every figure of the game, in each of its poses,
// alone on the paper. The drawings are the ones of the scenes: nothing is drawn twice.
// The words are those of `characters.md`, made short.
import './basil.mjs';
import './brown.mjs';
import { DRIVER, PASSENGER, RIDING, STANDING } from './bodies.mjs';
import { sitters } from './cast.mjs';
import { elevenOut } from './constables.mjs';
import { Figure } from './figure.mjs';
import { LIVERY } from './hansom.mjs';
import { armchair } from './house-221b.mjs';
import { DRESS, Interior, cameraOf } from './interior.mjs';
import { INK, Scene, dark, pale } from './kit.mjs';

const svg = ([x, y, w, h], body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}">${defs && `<defs>${defs}</defs>`}${body}</svg>\n`;
const drawn = (draw, grip = 'knob') => { const f = new Figure('f'); f.grip = grip; draw(f); return f.svg(); };
const shadow = (x, w) => `<ellipse cx="${x}" cy="0" rx="${w}" ry="4.6" fill="#100a0c" opacity=".34"/>`;
const rect = (x, y, w, h, fill, sw = .7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;

/** All those who stand share one measure, in centimetres: side by side they show how tall they are. */
export const FEET = [-60, -206, 120, 214];
const standing = (draw, grip) => svg(FEET, shadow(-2, 34) + drawn(draw, grip));
/** In a cab: from the waist up, behind the half doors with their padded rail. */
const riding = draw => svg([-60, -58, 120, 118], drawn(draw) + rect(-62, 44, 124, 20, '#241f27') + rect(-54, 50, 108, 14, '#35303a', .5) + `<rect x="-62" y="39.6" width="124" height="6" rx="3" fill="#5a2a26" stroke="${INK}" stroke-width=".7"/><path d="M-60 41.4H60" stroke="#fff4dc" stroke-width=".7" opacity=".35"/>` + rect(-4, 42, 8, 9, '#c79a3f', .6));
/** On the bench of a train, the measures of the figure from the floor. */
const seated = (draw, grip) => {
  const cloth = '#3f5d43', wood = '#8a4f28', pads = Array.from({ length: 4 }, (_, i) => `<path d="M${-46} ${-62 - i * 17}H-32" stroke="${INK}" stroke-width=".5" opacity=".7"/>`).join('');
  return svg([-62, -152, 124, 168], shadow(8, 46) + `<path d="M-47 -8V-132Q-47 -138 -41 -138H-36Q-31 -138 -31 -132V-46H14Q20 -46 20 -40V-34H-31V-8Z" fill="${cloth}" stroke="${INK}" stroke-width=".8"/>${pads}<path d="M-31 -34H19V-8H-47V-34Z" fill="${dark(wood, .1)}" stroke="${INK}" stroke-width=".8"/><path d="M-47 -34H19M-47 -14H19M-20 -34V-8M4 -34V-8" stroke="${INK}" stroke-width=".5" opacity=".7"/><path d="M-34 -134V-48" stroke="${pale(cloth, .5)}" stroke-width=".8" opacity=".6"/>` + drawn(draw, grip));
};
/** On the box of his cab, behind a panel in the colour of its livery: as high as he would be on his feet. */
const driver = (cab, tall) => { const y = 82 - tall, { panel, driver: id } = LIVERY[cab]; return svg(FEET, shadow(0, 46) + `<g transform="translate(0 ${-tall})">${drawn(DRIVER[id])}</g>` + rect(-44, y - 118, 88, 118 - y, '#241f27', .9) + rect(-37, y - 110, 74, 103 - y, panel) + `<path d="M-37 ${y - 108}L-14 ${y - 108}L-37 ${y - 60}Z" fill="#fff4dc" opacity=".1"/><rect x="-47" y="${y - 121}" width="94" height="6" rx="2.6" fill="#5a2a26" stroke="${INK}" stroke-width=".8"/>`); };

/** A scene that keeps only the figures it is asked for, and shows them. */
function staged(options, wanted) {
  const s = new Scene(options), group = s.group;
  s.group = (attrs, draw) => attrs['data-who'] === undefined ? group.call(s, {}, draw) : wanted.some(([who, pose, paper]) => attrs['data-who'] === who && attrs['data-pose'] === pose && [undefined, paper].includes(attrs['data-paper'])) ? group.call(s, {}, draw) : s;
  return s;
}
/** In an armchair of Baker Street, as the sitting room shows it. */
const chair = (id, ...wanted) => {
  const [at, yaw, color] = id === 23 ? [[-1.42, 3.98], 34, '#6d1f2b'] : [[1.12, 3.5], -44, '#3f5a3a'], s = staged({ camera: { at: [0, 0, 1.55], f: 700, hy: 326 }, seed: 8 }, wanted), over = armchair(s, at, yaw, color, { sitter: (part, frame) => sitters(s, id, at, yaw < 0, part, frame) }); over();
  const [x, y] = s.project([...at, 0]), k = s.scale([...at, 0]); return svg([x - .72 * k, y - 1.72 * k, 1.44 * k, 2.1 * k].map(Math.round), s.out.join(''), s.defs.join(''));
};
/** On a piece of furniture, which is all that stays of the room; `box` is what to show round the point `at`, in metres. */
const alone = (room, piece, wanted, at, box) => {
  const s = staged({ camera: cameraOf(room), seed: room }, [wanted]), v = new Interior(s, room), put = v.put; v.hang = v.rug = () => v; v.put = (name, ...rest) => name === piece ? put.call(v, name, ...rest) : v;
  DRESS[room](v); for (const g of v.shadows) g(); v.pile.paint(); const p = s.project(at), k = s.scale(at), [x, y, w, h] = box; return svg([p[0] + x * k, p[1] + y * k, w * k, h * k].map(Math.round), s.out.join(''), s.defs.join(''));
};
const lounge = pose => alone(67, 'couch', [5, pose], [6.58, -5.03, .945], [-.75, -.7, 2.3, 2.05]);

const S = STANDING, STREET = 'baker-street', sherlock = (who, extra) => ({ holmes: who, ...extra });
const feet = (key, name, draw, see) => ({ key, name, see, feet: true, draw: () => standing(draw) }), cab = (key, draw, see) => ({ key: 'cab', name: 'Dentro un cab', see: { scene: 'hansom-cab', ...see }, draw: () => riding(draw) }), train = (key, draw, see, scene = 'underground-train') => ({ key: 'train', name: 'In treno', see: { scene, ...see }, draw: () => seated(draw) });
/** The same pose with the cane held under its knob, as the page shows it one time in five. */
const rare = (pose, name, draw, on) => ({ ...pose, key: `${pose.key}-shaft`, name: `${name}, una volta su cinque`, see: { ...pose.see, cane: 'shaft' }, draw: () => on(draw, 'shaft') });

/** `short` is the name on a button, `cm` the height without the hat; `see` is where the gallery of the places shows the same pose. */
export const PORTRAITS = [
  { key: 'holmes', who: 0, name: 'Sherlock Holmes', short: 'Holmes', game: 'you', cm: 185, line: 'È chi gioca.',
    poses: [feet('street', 'In strada', S.holmes.street, sherlock(0, { scene: STREET })), rare(feet('street', '', S.holmes.street, sherlock(0, { scene: STREET })), 'In strada', S.holmes.street, standing), feet('home', 'In camera', S.holmes.home, sherlock(0, { scene: 'baker-street-room' })), feet('indoors', 'Sul pianerottolo', S.holmes.indoors, sherlock(0, { scene: 'baker-street-landing' })),
      { key: 'chair', name: 'In poltrona', see: sherlock(0, { scene: 'baker-street-room', at: 23 }), draw: () => chair(23, [0, 'alone']) }, cab('holmes', RIDING.holmes, sherlock(0)), train('holmes', PASSENGER.holmes, sherlock(0)), rare(train('holmes', PASSENGER.holmes, sherlock(0)), 'In treno', PASSENGER.holmes, seated)],
    facts: [['Aspetto', 'Alto e magrissimo, naso da falco, mento squadrato, capelli neri stempiati.'], ['Da dove viene', 'Da Conan Doyle. La sciarpa cremisi è il colore della mantella nella pubblicità del gioco.'], ['Nostro', 'I colori, e gli abiti che cambiano da una stanza all’altra: il gioco non dice che cosa indossa.']] },
  { key: 'china-man', who: 1, name: 'Il cinese', game: 'china man', cm: 185, line: 'È Holmes, travestito.',
    poses: [feet('street', 'In piedi', S['china-man'].street, sherlock(1, { scene: 'baker-street-closet' })), { key: 'chair', name: 'In poltrona', see: sherlock(1, { scene: 'baker-street-room', at: 23 }), draw: () => chair(23, [1, 'alone']) }, cab('china-man', RIDING['china-man'], sherlock(1)), train('china-man', PASSENGER['china-man'], sherlock(1))],
    facts: [['Aspetto', 'Il viso, il naso e la pelle restano quelli di Holmes: cambia solo il costume, con una treccia finta e due baffi incollati.'], ['Nel gioco', 'L’abito è appeso nello sgabuzzino di Baker Street. Quando Holmes lo indossa, sparisce dalla parete.'], ['Nostro', 'L’abito, senza una fonte precisa. È un travestimento e si deve capire: nessuna caricatura.']] },
  { key: 'old-man', who: 100, name: 'Il vecchio', game: 'old man', cm: 175, line: 'È ancora Holmes, piegato sul bastone.',
    poses: [feet('street', 'In piedi', S['old-man'].street, sherlock(100, { scene: 'baker-street-closet' })), { key: 'chair', name: 'In poltrona', see: sherlock(100, { scene: 'baker-street-room', at: 23 }), draw: () => chair(23, [100, 'alone']) }, cab('old-man', RIDING['old-man'], sherlock(100)), train('old-man', PASSENGER['old-man'], sherlock(100))],
    facts: [['Aspetto', 'Schiena curva, barba e capelli finti, occhiali tondi, un cappotto a quadri rattoppato troppo grande.'], ['Nel gioco', 'È il secondo costume dello sgabuzzino.'], ['Da dove viene', 'Dal vecchio libraio curvo di «The Empty House».']] },
  { key: 'watson', who: 3, name: 'Il dottor Watson', short: 'Watson', game: 'watson', cm: 174, line: 'Segue Holmes ovunque, tranne quando è travestito.',
    poses: [feet('street', 'In strada', f => S.watson.street(f, false), { scene: STREET, watson: 'standing', paper: 'no' }), feet('home', 'In casa, con il giornale', f => S.watson.home(f, true), { scene: 'baker-street-room', watson: 'standing' }), { key: 'chair', name: 'In poltrona', see: { scene: 'baker-street-room', watson: 24 }, draw: () => chair(24, [3, 'alone', 'yes']) },
      { key: 'lap', name: 'Sulle ginocchia di Holmes', see: { scene: 'baker-street-room', holmes: 0, at: 23, watson: 23 }, draw: () => chair(23, [0, 'under'], [3, 'lap', 'yes']) }, cab('watson', f => RIDING.watson(f, false), { watson: 'standing', paper: 'no' }), train('watson', f => PASSENGER.watson(f, true), { watson: 'standing' })],
    facts: [['Aspetto', 'Robusto, viso pieno, baffi folti. Tweed castano e panciotto senape; fuori, cappotto blu e bombetta.'], ['Nel gioco', 'Tiene in mano il «Daily Chronicle» finché non lo cede. Una poltrona accetta due persone: se Holmes è già seduto, Watson gli si siede in braccio.'], ['Da dove viene', 'Da Conan Doyle, per corporatura, mascella e baffi. Gli abiti sono nostri.']] },
  { key: 'lestrade', who: 2, name: 'L’ispettore Lestrade', short: 'Lestrade', game: 'inspector lestrade', cm: 165, line: 'Scotland Yard, in gita di lavoro a Leatherhead.',
    poses: [feet('street', 'In piedi', S.lestrade.street, { scene: 'kings-cross-road', lestrade: 'yes' }), cab('lestrade', RIDING.lestrade, { lestrade: 'yes' }), train('lestrade', PASSENGER.lestrade, { lestrade: 'yes' }, 'country-train')],
    facts: [['Aspetto', 'Piccolo, asciutto, giallognolo, naso appuntito. Spolverino chiaro e gambali di cuoio.'], ['Nel gioco', 'Il lunedì mattina va a King’s Cross e prende il treno delle 9.25.'], ['Da dove viene', 'Da Conan Doyle, che lo paragona a un topo e a un furetto; la bombetta è di Paget.'], ['Nostro', 'Il taccuino e i colori.']] },
  { key: 'straker', who: 4, name: 'Straker, capo della polizia', short: 'Straker', game: 'chief constable straker', cm: 172, line: 'Aspetta Lestrade alla stazione di Leatherhead.',
    poses: [feet('street', 'In piedi', S.straker.street, { scene: 'leatherhead-station', straker: 'yes' })],
    facts: [['Aspetto', 'Massiccio, rosso di vento, favoriti bianchi; sta dritto come su un ponte di comando.'], ['Nel gioco', 'Parla spiccio e racconta i fatti in ordine. Alle domande che non lo riguardano non risponde.'], ['Da dove viene', 'È un’invenzione del gioco. L’uniforme è quella degli ufficiali in una fotografia di Hull del 1890.'], ['Nostro', 'Il viso, i guanti bianchi, la catenella del fischietto.']] },
  { key: 'daphne', who: 5, name: 'Daphne Strachan', short: 'Daphne', game: 'daphne strachan', cm: 180, line: 'Altissima, pallida, e sola con il suo dolore.',
    poses: [feet('home', 'In piedi', S.daphne.home, { scene: 'brown-sitting-room', daphne: 'yes' }), feet('sobbing', 'Quando crolla', S.daphne.sobbing, { scene: 'brown-sitting-room', daphne: 'sobbing' }), feet('night', 'La sera', S.daphne.night, { scene: 'brown-sitting-room', light: 'night', daphne: 'yes' }),
      { key: 'sofa', name: 'Sul divano', see: { scene: 'brown-sitting-room', daphne: 'sofa' }, draw: () => lounge('alone') }, { key: 'sofanight', name: 'Sul divano, la sera', see: { scene: 'brown-sitting-room', light: 'night', daphne: 'sofa' }, draw: () => lounge('night') }, { key: 'asleep', name: 'Addormentata', see: { scene: 'brown-daphnes-room', light: 'night', daphne: 'asleep' }, draw: () => alone(74, 'bed', [5, 'asleep'], [-.62, -14.11, .8], [-1, -1, 2.3, 1.8]) }],
    facts: [['Aspetto', 'Molto alta, sottile e fragile. Pelle eburnea, occhi chiari, capelli rosso rame: raccolti di giorno, sciolti la sera. Abito di velluto verde con le maniche di seta dorata.'], ['Nel gioco', 'Sta nel salotto dei Brown, in piedi o sul divano, e piange piano. Se le si chiede che cosa è successo, crolla. Verso le nove di sera va a letto, e diventa un oggetto: «sleeping daphne strachan».'], ['Da dove viene', 'L’altezza, il pallore e i capelli sono un’idea di chi gioca, e ricordano Elizabeth Siddal. L’abito riprende un modello di Liberty del 1894 circa, al Victoria and Albert Museum.'], ['Nostro', 'Tutto l’aspetto, il nastro nero del lutto, la vestaglia della sera: il gioco non dice com’è fatta.']] },
  { key: 'basil', who: 6, name: 'Basil Phipps', game: 'basil phipps', cm: 168, line: 'Un dandy dai nervi tesi.',
    poses: [feet('street', 'Fuori casa', S.basil.street, { scene: 'leatherhead-main-street', basil: 'yes' }), rare(feet('street', '', S.basil.street, { scene: 'leatherhead-main-street', basil: 'yes' }), 'Fuori casa', S.basil.street, standing), feet('home', 'In casa', S.basil.home, { scene: 'brown-sitting-room', basil: 'yes' }), { key: 'asleep', name: 'Addormentato', see: { scene: 'basil-bedroom', basil: 'asleep' }, draw: () => alone(61, 'bed', [6, 'asleep'], [6.12, -5.2, .7], [-1.12, -1, 2.78, 1.95]) }, cab('basil', RIDING.basil, { basil: 'yes' }), train('basil', PASSENGER.basil, { basil: 'yes' }, 'country-train'), rare(train('basil', PASSENGER.basil, { basil: 'yes' }, 'country-train'), 'In treno', PASSENGER.basil, seated)],
    facts: [['Aspetto', 'Magro, minuto e atletico. Capelli neri lucidi, occhi pesanti, un sopracciglio sempre alzato; giacca di velluto in casa, collo di pelliccia e cilindro fuori.'], ['Nel gioco', 'Quando dorme non è più una persona: il gioco lo tratta come un oggetto, «sleeping basil phipps», e non risponde. Succede il lunedì notte, fino alle sette.'], ['Da dove viene', 'Il carattere è un’idea di chi gioca; il taglio del viso guarda ai ritratti maschili di Tamara de Lempicka, di trent’anni dopo.'], ['Nostro', 'Tutto l’aspetto: gardenia, sigaretta, bastone d’argento, pigiama di seta.']] },
  { key: 'major', who: 7, name: 'Il maggiore Ffoulkes', short: 'Ffoulkes', game: 'major percival ffoulkes', cm: 178, line: 'Rumoroso, colorito, e con un bastone pesante.',
    poses: [feet('street', 'In piedi', S.major.street, { scene: 'jones-gate', major: 'yes' }), feet('shaken', 'Nella biblioteca di Mrs Jones', S.major.shaken, { scene: 'jones-library', major: 'yes' }), cab('major', RIDING.major, { major: 'yes' })],
    facts: [['Aspetto', 'Grosso di collo e di pancia, naso all’insù, orecchie piccole, baffi incerati, un dente d’oro. Quadri vistosi e cravatta a farfalla verde.'], ['Nel gioco', 'Compare a Leatherhead il lunedì, verso l’una e mezza. Nella biblioteca di Mrs Jones ciò che vede lo sconvolge: si toglie il cappello.'], ['Da dove viene', 'Il viso prende lo spunto dai caratteristi di Carl Barks, portato in proporzioni umane. Il bastone appesantito col piombo è in «Silver Blaze».'], ['Nostro', 'Tutto l’aspetto. Nel gioco non prende mai un treno: la posa non c’è.']] },
  { key: 'eleven', who: 11, name: 'L’agente 11, al cancello dei Jones', short: 'Agente 11', game: 'local police man', cm: 186, line: 'Vent’anni, e un elmetto troppo grande.',
    poses: [feet('post', 'Al cancello', S.eleven.home, { scene: 'jones-gate', eleven: 'yes' }), { key: 'out', name: 'Dopo il colpo del maggiore', see: { scene: 'jones-gate', eleven: 'out' }, draw: () => svg([-124, -66, 238, 96], `<ellipse cx="0" cy="4" rx="104" ry="13" fill="#100a0c" opacity=".34"/>` + drawn(elevenOut)) }, feet('hurt', 'Dopo le tre', S.eleven.hurt, { scene: 'jones-gate', eleven: 'hurt' })],
    facts: [['Aspetto', 'Altissimo e magro, lentiggini, orecchie grandi, i primi baffi. Le maniche sono corte e l’elmetto gli scende sugli occhi. Sta sull’attenti.'], ['Nel gioco', 'Ferma chi vuole entrare dai Jones. Il lunedì, verso le due e venti, il maggiore lo stordisce da dietro: fino alle tre, quando Straker lo rianima, è un oggetto, «unconscious police man». Poi gira per la casa e torna al posto di polizia.'], ['Da dove viene', 'L’uniforme è quella di due fotografie del 1891. Il gioco conosce i due agenti con i numeri 11 e 12: sono quelli sul colletto e sull’elmetto.'], ['Nostro', 'Il viso, l’età, l’elmetto che gli salva la testa, la fasciatura.']] },
  { key: 'twelve', who: 12, name: 'L’agente 12, al cancello dei Brown', short: 'Agente 12', game: 'local police man', cm: 172, line: 'È lì da ieri sera, e si vede.',
    poses: [feet('post', 'Al cancello', S.twelve.home, { scene: 'brown-gate', twelve: 'yes' })],
    facts: [['Aspetto', 'Largo quanto il cancello. Baffoni grigi, naso a patata, palpebre pesanti, i pollici nella cintura.'], ['Nel gioco', 'Ferma chi vuole entrare dai Brown. Il lunedì alle tre lascia il cancello, passa dal giardino e dal ponte, e se ne va.'], ['Da dove viene', 'Il mantello chiuso da due teste di leone è al museo della polizia di Manchester; la lanterna alla cintura è in una fotografia del 1891.'], ['Nostro', 'Il viso, e l’idea che nessuno gli abbia dato il cambio dopo la notte: per questo ha ancora il mantello e la lanterna.']] },
  { key: 'tricia', who: 13, name: 'Tricia Fender', short: 'Tricia', game: 'tricia fender', cm: 168, line: 'Elegante, disinvolta, e con una fede al dito.',
    poses: [feet('street', 'Fuori casa', S.tricia.street, { scene: STREET, tricia: 'yes' }), feet('home', 'In casa', S.tricia.home, { scene: 'baker-street-room', tricia: 'yes' }), cab('tricia', RIDING.tricia, { tricia: 'yes' }), train('tricia', PASSENGER.tricia, { tricia: 'yes' }, 'country-train')],
    facts: [['Aspetto', 'Non giovanissima e ancora avvenente: bionda, viso largo, occhi azzurri, labbra rosse. Completo color vino, cappello di piume con la veletta, un lungo filo di perle.'], ['Nel gioco', 'Il martedì mattina riceve Holmes a Londra, in Portman Street, e alle due del pomeriggio se ne va per sempre. Se Holmes glielo chiede lo segue, anche in cab e in treno.'], ['Da dove viene', 'Il viso e i capelli sono un’idea di chi gioca, nata dalla copertina di un libro di avventure del 1985. Il completo a giacca, le maniche ampie e il cappello di piume sono dei primi anni Novanta dell’Ottocento.'], ['Nostro', 'Tutto l’aspetto, la veletta, le perle e la fede: il gioco non dice com’è fatta. La sua casa di Londra non è ancora disegnata.']] },
  { key: 'jones', who: 95, name: 'Mrs Jones', game: 'mrs jones', cm: 168, line: 'Attenzione: qui c’è la soluzione di un mistero.',
    poses: [feet('home', 'Dopo la confessione', S.jones.home, { scene: 'baker-street-room', tricia: 'jones' }), cab('jones', RIDING.jones, { tricia: 'jones' }), train('jones', PASSENGER.jones, { tricia: 'jones' }, 'country-train')],
    facts: [['Aspetto', 'È la stessa donna, senza cappello e senza guanti: i capelli sciolti, il trucco colato, la fede in vista. Il viso è quello di Tricia, perché è lei.'], ['Nel gioco', 'Se Holmes le parla e ha con sé gli abiti insanguinati, confessa di essere Mrs Jones: il gioco mette questa persona al posto di Tricia. La vera Tricia Fender è la donna uccisa sul divano di casa Jones: si somigliavano molto.'], ['Da dove viene', 'La somiglianza è nelle parole del gioco. Il corpo nella biblioteca ha gli stessi capelli biondi, e nessun anello.'], ['Nostro', 'I capelli che si sciolgono, le lacrime, il fazzoletto: il gioco racconta la confessione, non come appare.']] },
  { key: 'cabbie-31', who: 31, name: 'Il cabbie del cab verde', short: 'Cabbie, cab verde', game: 'cabbie', cm: 176, line: 'Guida il cab 30, con il cavallo baio.',
    poses: [{ key: 'box', name: 'A cassetta', feet: true, see: { scene: STREET, cabs: 30 }, draw: () => driver(30, 46) }],
    facts: [['Aspetto', 'Corpulento, cilindro consunto, favoriti rossicci, naso rosso, pastrano bruno a più mantelline.'], ['Nel gioco', 'I due cabbie hanno lo stesso nome. Qui si distinguono.'], ['Nostro', 'Tutto, secondo l’uso dell’epoca. Si vede solo dalla vita in su, dietro il tetto della carrozza.']] },
  { key: 'cabbie-34', who: 34, name: 'Il cabbie del cab rosso', short: 'Cabbie, cab rosso', game: 'cabbie', cm: 178, line: 'Guida il cab 33, con il cavallo grigio.',
    poses: [{ key: 'box', name: 'A cassetta', feet: true, see: { scene: STREET, cabs: 33 }, draw: () => driver(33, 48) }],
    facts: [['Aspetto', 'Magro e anziano, bombetta, baffi grigi spioventi, pastrano grigio-verde, sciarpa gialla.'], ['Nostro', 'Tutto, secondo l’uso dell’epoca.']] },
];
/** Who the game moves about and nobody has drawn yet. */
export const UNDRAWN = ['il giardiniere', 'la cuoca', 'la cameriera', 'l’agente tedesco'];


/** The files of the catalogue, in `images/`: a picture for each pose, and what the page has to know. */
export function* catalogue() {
  for (const p of PORTRAITS) for (const q of p.poses) yield [`characters/${p.key}-${q.key}.svg`, q.draw()];
  yield ['characters.json', JSON.stringify({ characters: PORTRAITS.map(p => ({ ...p, poses: p.poses.map(({ draw, ...rest }) => rest) })), undrawn: UNDRAWN }, null, 1) + '\n'];
}
