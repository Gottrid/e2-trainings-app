// Übungsbibliothek. Jede Übung: Texte + animierte Grafik (anim).
// Neue Übung: Objekt in DRILLS ergänzen, id muss eindeutig sein.
// neu: 'JJJJ-MM-TT' = Tag, an dem die Übung dazukam. Neueste stehen in der Bibliothek oben, 4 Wochen lang mit „Neu“.
import { COL, el, lerp, kf, k1, spline, ospline, ballOf, mv, seq, at, once, cone, gate, zone, line, ballIcon, txt, arrow, curve, trail } from './engine.js';

export const CATS = {
  'Aufwärmen': COL.green,
  'Technik': COL.violet,
  '1 gegen 1': COL.red,
  'Passspiel': COL.blue,
  'Spielform': '#4FC3E8',
  'Torschuss': COL.orange,
  'Spiel': COL.yellow
};

/* ================= Animationen ================= */

function A_ampel() {
  const loop = 8;
  const prog = t => t < 3 ? t : t < 4 ? 3 : t < 7 ? 3 - (t - 4) : 0;
  const sgn = t => t < 4 ? 1 : -1;
  const ph = t => t < 3 ? 'g' : t < 4 ? 'r' : t < 7 ? 'y' : 'r';
  const cc = { g: COL.green, r: COL.red, y: COL.yellow };
  const kids = [[150, 62, 24, 1, 0], [252, 62, 24, -1, 1.2], [200, 100, 18, 1, 2.4], [150, 140, 24, -1, 3.1], [252, 140, 24, 1, 4.2], [200, 42, 13, -1, 5], [200, 158, 13, 1, .6], [128, 100, 12, -1, 2]];
  const actors = [];
  kids.forEach(([cx, cy, r, dir, p0], i) => actors.push({ kind: 'p', color: 'blue', label: String(i + 1), pos: t => { const a = p0 + dir * prog(t) * 1.05; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; } }));
  actors.push({ kind: 'coach', label: 'T', pos: at([200, 192]) });
  actors.push({ kind: 'card', pos: at([213, 185]), fill: t => cc[ph(t)] });
  kids.forEach(([cx, cy, r, dir, p0]) => actors.push({ kind: 'ball', pos: t => { const a = p0 + dir * prog(t) * 1.05, s = dir * sgn(t); const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); return [x - Math.sin(a) * s * 5.5, y + Math.cos(a) * s * 5.5]; } }));
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => { zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1])); txt(g, 286, 176, '20 × 20 m', 6, 'end'); },
    hud: t => { const p = ph(t); return { txt: { g: 'GRÜN · Dribbeln mit Tempo', r: 'ROT · Stopp, Sohle auf den Ball', y: 'GELB · Richtungswechsel' }[p], col: cc[p] }; },
    actors
  };
}

function A_tore() {
  const loop = 12;
  const P1 = [[120, 55], [145, 55], [172, 58], [200, 78], [200, 100], [200, 122], [228, 142], [255, 145], [282, 145], [283, 110], [276, 66], [255, 55], [228, 48], [200, 35], [160, 32], [125, 40]];
  const P2 = P1.map(([x, y]) => [x, 200 - y]);
  const P3 = P1.map(([x, y]) => [400 - x, y]);
  const f = [spline(P1, loop, 0), spline(P2, loop, .34), spline(P3, loop, .67)];
  const actors = f.map((fn, i) => ({ kind: 'p', color: 'blue', label: String(i + 1), pos: fn }));
  f.forEach(fn => actors.push({ kind: 'ball', pos: ballOf(fn, 5) }));
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1]));
      f.forEach(fn => trail(g, fn, loop));
      [[145, 55, 'v'], [255, 55, 'v'], [200, 100, 'h'], [145, 145, 'v'], [255, 145, 'v'], [200, 165, 'v']].forEach(([x, y, o]) => gate(g, x, y, o, 7.5));
      txt(g, 286, 176, '6 Tore à 1,5 m', 6, 'end');
    },
    hud: t => { const rem = Math.max(0, Math.ceil(45 * (1 - t / loop))); return { txt: 'Runde 3 · Finte vor jedem Tor · 0:' + String(rem).padStart(2, '0'), col: COL.violet }; },
    actors
  };
}

function A_duell() {
  const loop = 8;
  const R1 = kf([[0, 26, 70], [.2, 26, 70], [1.5, 92, 64], [2.6, 114, 63], [3.0, 118, 76], [3.3, 128, 58], [4.4, 170, 63], [6.2, 174, 63], [6.21, 26, 70], [8, 26, 70]]);
  const B1 = kf([[0, 174, 70], [.2, 174, 70], [1.5, 126, 70], [2.6, 128, 66], [3.0, 127, 77], [3.3, 125, 79], [4.4, 152, 72], [6.2, 150, 72], [6.21, 174, 70], [8, 174, 70]]);
  const op = k1([[0, 1], [5.6, 1], [6.2, 0], [7.4, 0], [8, 1]]);
  const bR = ballOf(R1, 5.5);
  const ball = seq([[.9, mv([100, 14], [100, 62], 0, .9)], [1.5, at([100, 62])], [4.4, bR], [6.2, once(() => bR(4.38))], [99, at([100, 14])]]);
  const bop = k1([[0, 1], [5.6, 1], [6.2, 0], [7.3, 0], [7.7, 1], [8, 1]]);
  return {
    loop, vb: '-12 -16 224 166',
    statics: g => {
      zone(g, 40, 20, 120, 100); [[40, 20], [160, 20], [40, 120], [160, 120]].forEach(p => cone(g, p[0], p[1]));
      line(g, 40, 55, 40, 85); line(g, 160, 55, 160, 85);
      [[40, 55], [40, 85], [160, 55], [160, 85]].forEach(p => cone(g, p[0], p[1]));
      arrow(g, 'pass', [[100, 20], [100, 55]]); arrow(g, 'run', [[34, 70], [85, 65]]); arrow(g, 'drib', [[99, 64], [114, 63], [119, 73], [128, 60], [166, 63]]);
      [[90, 6], [85, 10], [93, 11]].forEach(p => ballIcon(g, p[0], p[1]));
      txt(g, 8, 90, 'TEAM ROT', 6); txt(g, 192, 90, 'TEAM BLAU', 6); txt(g, 100, 134, '12 × 10 m · Feld 2 identisch daneben', 6);
    },
    hud: t => t < 1.5 ? { txt: 'Pass vom Trainer · beide starten', col: COL.orange } : t < 2.6 ? { txt: 'Rot hat den Ball und dribbelt an', col: COL.red } : t < 3.3 ? { txt: 'Finte!', col: COL.yellow } : t < 5.4 ? { txt: 'Durchs Hütchentor = Punkt für Rot', col: COL.green } : { txt: 'Nächstes Paar', col: COL.blue },
    actors: [
      { kind: 'p', color: 'red', label: '2', pos: at([12, 70]) }, { kind: 'p', color: 'red', label: '3', pos: at([-2, 70]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([188, 70]) }, { kind: 'p', color: 'blue', label: '3', pos: at([202, 70]) },
      { kind: 'coach', label: 'T', pos: at([100, 8]) },
      { kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'red', label: '1', pos: R1, op },
      { kind: 'ball', pos: ball, op: bop }]
  };
}

function A_rondo() {
  const loop = 6;
  const ball = kf([[0, 30, 62], [.7, 60, 30], [1.4, 66, 30], [2.1, 90, 58], [2.8, 90, 66], [3.5, 30, 72], [4.2, 30, 64], [4.9, 58, 30], [5.4, 54, 30], [6, 30, 62]], 'out');
  const A = kf([[0, 24, 62], [3.3, 24, 72], [3.5, 24, 72], [4.2, 24, 64], [6, 24, 62]]);
  const B = kf([[0, 60, 24], [.7, 60, 24], [1.4, 66, 24], [4.2, 62, 24], [4.9, 58, 24], [5.4, 54, 24], [6, 60, 24]]);
  const C = kf([[0, 96, 60], [2.1, 96, 58], [2.8, 96, 66], [6, 96, 60]]);
  const D = t => { const b = ball(((t - .4) % loop + loop) % loop); return [60 + .62 * (b[0] - 60), 60 + .62 * (b[1] - 60)]; };
  const arr = [.7, 2.1, 3.5, 4.9];
  return {
    loop, vb: '0 -14 120 132',
    statics: g => { zone(g, 25, 25, 70, 70); [[25, 25], [95, 25], [25, 95], [95, 95]].forEach(p => cone(g, p[0], p[1])); txt(g, 60, 104, '7 × 7 m · 3 Quadrate parallel', 4.6); },
    hud: t => { if (t > 5.6) return { txt: '5 Pässe = 1 Punkt!', col: COL.green }; const n = arr.filter(a => t >= a).length; return { txt: 'Pässe am Stück: ' + n, col: COL.blue }; },
    actors: [{ kind: 'p', color: 'blue', label: '1', pos: A }, { kind: 'p', color: 'blue', label: '2', pos: B }, { kind: 'p', color: 'blue', label: '3', pos: C }, { kind: 'p', color: 'red', label: 'K', pos: D }, { kind: 'ball', pos: ball }]
  };
}

function A_funino() {
  const loop = 9;
  const R1 = kf([[0, 70, 90], [1.6, 118, 64], [2.0, 121, 60], [4, 130, 72], [6, 130, 80], [9, 70, 90]]);
  const R2 = kf([[0, 95, 42], [1.6, 150, 38], [4, 160, 42], [6, 150, 50], [9, 95, 42]]);
  const R3 = kf([[0, 90, 135], [1.6, 122, 140], [2.6, 140, 138], [3.2, 156, 128], [4.4, 190, 148], [5, 206, 150], [6.5, 206, 150], [9, 90, 135]]);
  const B1 = kf([[0, 150, 80], [1.6, 146, 64], [2.6, 150, 82], [4, 165, 95], [6, 165, 95], [9, 150, 80]]);
  const B2 = kf([[0, 172, 45], [1.6, 166, 40], [4, 176, 46], [9, 172, 45]]);
  const B3 = kf([[0, 170, 125], [1.6, 168, 104], [2.6, 162, 120], [3.2, 170, 122], [4.4, 178, 134], [6, 182, 140], [9, 170, 125]]);
  const b1 = ballOf(R1, 5.5), b3 = ballOf(R3, 5.5);
  const ball = seq([[1.7, b1], [2.6, mv(() => b1(1.69), [145, 137], 1.7, 2.6)], [5, b3], [6.5, once(() => b3(4.98))], [99, once(() => b1(.02))]]);
  const bop = k1([[0, 1], [6, 1], [6.5, 0], [8.4, 0], [9, 1]]);
  return {
    loop, vb: '-4 -14 228 196',
    statics: g => {
      zone(g, 20, 20, 180, 140);
      [[20, 20], [20, 40], [20, 140], [20, 160], [200, 20], [200, 40], [200, 140], [200, 160]].forEach(p => cone(g, p[0], p[1]));
      [[20, 20, 40], [20, 140, 160], [200, 20, 40], [200, 140, 160]].forEach(([x, y1, y2]) => line(g, x, y1, x, y2));
      arrow(g, 'drib', [[76, 88], [116, 66]]); arrow(g, 'pass', [[122, 66], [141, 132]]); arrow(g, 'drib', [[146, 136], [156, 129], [192, 147]]);
      txt(g, 110, 174, '18 × 14 m · Feld 2 daneben · Rot spielt nach rechts', 6);
    },
    hud: t => { const h = t < 1.6 ? { txt: 'Rot greift an, Blau verschiebt', col: COL.red } : t < 2.6 ? { txt: 'Seitenwechsel aufs freie Tor', col: '#fff' } : t < 3.4 ? { txt: '1 gegen 1!', col: COL.yellow } : t < 6 ? { txt: 'Durchs Tor gedribbelt = Punkt', col: COL.green } : { txt: 'Blau startet an der Grundlinie', col: COL.blue }; h.score = t >= 4.8 ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU'; return h; },
    actors: [{ kind: 'p', color: 'blue', label: '1', pos: B1 }, { kind: 'p', color: 'blue', label: '2', pos: B2 }, { kind: 'p', color: 'blue', label: '3', pos: B3 },
    { kind: 'p', color: 'red', label: '1', pos: R1 }, { kind: 'p', color: 'red', label: '2', pos: R2 }, { kind: 'p', color: 'red', label: '3', pos: R3 }, { kind: 'ball', pos: ball, op: bop }]
  };
}

function pairActors(P, off, loop, col, label) {
  const [A0, B0, A2, B2] = P;
  const u = (p, q, d) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / L * d, p[1] + (q[1] - p[1]) / L * d]; };
  const Ak = kf([[0, A0[0], A0[1]], [.6, A0[0], A0[1]], [2.0, A2[0], A2[1]], [2.6, A2[0], A2[1]], [4.4, A0[0], A0[1]], [loop, A0[0], A0[1]]]);
  const Bk = kf([[0, B0[0], B0[1]], [.6, B0[0], B0[1]], [2.0, B2[0], B2[1]], [2.6, B2[0], B2[1]], [4.4, B0[0], B0[1]], [loop, B0[0], B0[1]]]);
  const bB = ballOf(Bk, 5), bA = ballOf(Ak, 5);
  const ball = seq([[.6, mv(u(A0, B0, 6), u(B0, A0, 5.5), 0, .6)], [2.0, bB], [2.6, mv(() => bB(1.99), u(A2, B2, 5.5), 2.0, 2.6)], [4.3, bA], [99, mv(() => bA(4.29), u(A0, B0, 6), 4.3, loop)]]);
  const w = t => ((t + off) % loop + loop) % loop;
  return [{ kind: 'p', color: col, label, pos: t => Ak(w(t)) }, { kind: 'p', color: col, label, pos: t => Bk(w(t)) }, { kind: 'ball', pos: t => ball(w(t)) }];
}
function A_passjagd() {
  const loop = 4.8;
  const P1 = [[60, 50], [100, 50], [140, 76], [140, 124]];
  const P2 = P1.map(([x, y]) => [400 - x, 200 - y]);
  const P3 = [[180, 172], [220, 172], [200, 103], [200, 147]];
  const pr = [pairActors(P1, 0, loop, 'blue', '1'), pairActors(P2, 1.6, loop, 'red', '2'), pairActors(P3, 3.2, loop, 'yellow', '3')];
  const actors = []; pr.forEach(p => actors.push(p[0], p[1])); pr.forEach(p => actors.push(p[2]));
  return {
    loop, vb: '-14 -12 428 216', hall: true, scale: 1.35,
    statics: g => {
      [[80, 50, 'v'], [140, 100, 'h'], [320, 150, 'v'], [260, 100, 'h'], [200, 172, 'v'], [200, 125, 'h'], [80, 150, 'v'], [320, 50, 'v']].forEach(([x, y, o]) => gate(g, x, y, o, 8));
      arrow(g, 'pass', [[70, 50], [92, 50]]); arrow(g, 'drib', [[104, 56], [136, 118]]); arrow(g, 'run', [[64, 56], [134, 76]]); arrow(g, 'pass', [[140, 116], [140, 84]]);
    },
    hud: t => t < 2.4 ? { txt: 'Pass durchs Tor = 1 Punkt', col: COL.blue } : { txt: 'Annehmen, nächstes freies Tor suchen', col: COL.yellow },
    actors
  };
}

function A_abschluss() {
  const loop = 5.5;
  const P = kf([[0, 240, 160], [.8, 262, 148], [2.0, 326, 118], [2.3, 332, 114], [3.2, 340, 110], [3.6, 340, 110], [3.61, 240, 160], [5.5, 240, 160]]);
  const bP = ballOf(P, 5);
  const ball = seq([[.8, bP], [1.3, mv(() => bP(.79), [304, 163], .8, 1.3)], [1.5, at([304, 163])], [2.0, mv([304, 163], [329, 117], 1.5, 2.0)], [2.2, mv([329, 117], [334, 112], 2.0, 2.2, 'lin')], [2.6, mv([334, 112], [398, 93], 2.2, 2.6, 'lin')], [2.75, mv([398, 93], [405, 95], 2.6, 2.75)], [3.6, at([405, 95])], [99, once(() => bP(0))]]);
  const op = k1([[0, 1], [3.3, 1], [3.6, 0], [4.8, 0], [5.5, 1]]);
  const GK = kf([[0, 391, 100], [2.2, 391, 100], [2.6, 393, 110], [3.6, 393, 110], [5.5, 391, 100]]);
  return {
    loop, vb: '196 -14 222 222', hall: true,
    statics: g => { arrow(g, 'drib', [[246, 157], [260, 149]]); arrow(g, 'pass', [[266, 150], [300, 162]]); arrow(g, 'run', [[266, 145], [322, 120]]); arrow(g, 'pass', [[306, 160], [327, 121]]); arrow(g, 'shot', [[336, 111], [396, 94]]); txt(g, 212, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start'); },
    hud: t => t < .8 ? { txt: 'Andribbeln', col: COL.blue } : t < 1.5 ? { txt: 'Pass auf den Wandspieler', col: '#fff' } : t < 2.2 ? { txt: 'Steil gehen, Rückpass in den Lauf', col: COL.yellow } : t < 3.4 ? { txt: 'Abschluss: flach ins Eck!', col: COL.orange } : { txt: 'Rollen tauschen, hinten anstellen', col: COL.blue },
    actors: [{ kind: 'p', color: 'blue', label: '3', pos: at([226, 171]) }, { kind: 'p', color: 'blue', label: '4', pos: at([214, 182]) }, { kind: 'p', color: 'blue', label: '5', pos: at([202, 193]) },
    { kind: 'p', color: 'blue', label: 'W', pos: at([310, 167]) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
    { kind: 'p', color: 'blue', label: '1', pos: P, op }, { kind: 'ball', pos: ball, op }]
  };
}

function A_rennen() {
  const loop = 6.2;
  const R1 = kf([[0, 214, 78], [.3, 214, 78], [1.4, 292, 94], [2.2, 320, 100], [2.6, 330, 104], [4, 336, 104], [4.5, 336, 104], [4.51, 214, 78], [6.2, 214, 78]]);
  const B1 = kf([[0, 214, 122], [.3, 214, 122], [1.4, 284, 110], [2.2, 312, 110], [2.6, 322, 114], [4, 328, 112], [4.5, 328, 112], [4.51, 214, 122], [6.2, 214, 122]]);
  const op = k1([[0, 1], [4, 1], [4.5, 0], [5.6, 0], [6.2, 1]]);
  const bR = ballOf(R1, 5.5);
  const ball = seq([[1.4, mv([210, 100], [296, 100], 0, 1.4)], [2.6, bR], [3.0, mv(() => bR(2.59), [397, 92], 2.6, 3.0, 'lin')], [3.15, mv([397, 92], [405, 94], 3.0, 3.15)], [4.5, at([405, 94])], [99, at([210, 100])]]);
  const GK = kf([[0, 391, 100], [2.6, 391, 100], [3.0, 393, 110], [4, 393, 110], [6.2, 391, 100]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'pass', [[216, 100], [290, 100]]); arrow(g, 'run', [[221, 80], [284, 92]]); arrow(g, 'run', [[221, 120], [278, 108]]); arrow(g, 'drib', [[299, 97], [326, 103]]); arrow(g, 'shot', [[334, 103], [396, 93]]);
      [[200, 108], [196, 114]].forEach(p => ballIcon(g, p[0], p[1]));
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => t < .3 ? { txt: 'Trainer ruft eine Nummer: Los!', col: COL.orange } : t < 1.4 ? { txt: 'Wettrennen zum Ball', col: '#fff' } : t < 2.6 ? { txt: 'Rot schirmt ab und zieht zum Tor', col: COL.red } : t < 4 ? { txt: 'Abschluss flach ins Eck!', col: COL.orange } : { txt: 'Nächstes Paar', col: COL.blue },
    actors: [{ kind: 'p', color: 'red', label: '2', pos: at([214, 64]) }, { kind: 'p', color: 'red', label: '3', pos: at([214, 50]) }, { kind: 'p', color: 'blue', label: '2', pos: at([214, 136]) },
    { kind: 'coach', label: 'T', pos: at([202, 100]) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
    { kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'ball', pos: ball, op }]
  };
}

function A_bande() {
  const loop = 7;
  const W = [[268, 32], [279.5, 48.3], [305.5, 41.7], [309.5, 68.3], [335.5, 61.7], [346, 84]];
  const P = seq([[1.4, kf([[0, 220, 36], [.3, 220, 36], [1.4, 268, 32]])], [3.6, ospline(W, 1.4, 3.6)], [99, kf([[3.6, 346, 84], [4.2, 350, 90], [4.8, 350, 90], [4.81, 220, 36], [7, 220, 36]])]]);
  const bP = ballOf(P, 5);
  const ball = seq([[.3, at([225, 34])], [.8, mv([225, 34], [252, -1], .3, .8, 'lin')], [1.4, mv([252, -1], [270, 36], .8, 1.4)], [3.6, bP], [4.0, mv(() => bP(3.59), [398, 108], 3.6, 4.0, 'lin')], [4.15, mv([398, 108], [405, 109], 4.0, 4.15)], [4.8, at([405, 109])], [99, at([225, 34])]]);
  const op = k1([[0, 1], [4.6, 1], [5.0, 0], [6.4, 0], [7, 1]]);
  const GK = kf([[0, 391, 100], [3.6, 391, 100], [4.0, 392, 91], [4.8, 392, 91], [7, 391, 100]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      el('rect', { x: 192, y: -11, width: 226, height: 7, fill: '#3a3f4b' }, g); txt(g, 412, -5.6, 'BANDE / HALLENWAND', 4.6, 'end', 'rgba(255,255,255,.85)');
      [[285, 40], [300, 50], [315, 60], [330, 70]].forEach(c => cone(g, c[0], c[1]));
      arrow(g, 'pass', [[227, 31], [250, 3]]); arrow(g, 'pass', [[255, 3], [268, 30]]); arrow(g, 'run', [[221, 44], [262, 38]]);
      curve(g, ospline(W, 0, 1));
      arrow(g, 'shot', [[350, 90], [396, 107]]);
      txt(g, 210, 206, 'Zweiter Parcours spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => t < .8 ? { txt: 'Pass an die Bande', col: '#fff' } : t < 1.4 ? { txt: 'Abpraller in den Lauf mitnehmen', col: COL.yellow } : t < 3.6 ? { txt: 'Slalom: Ball eng am Fuß', col: COL.blue } : t < 4.8 ? { txt: 'Abschluss flach ins Eck!', col: COL.orange } : { txt: 'Nächster startet', col: COL.blue },
    actors: [{ kind: 'p', color: 'blue', label: '2', pos: at([220, 54]) }, { kind: 'p', color: 'blue', label: '3', pos: at([220, 70]) }, { kind: 'p', color: 'blue', label: '4', pos: at([220, 86]) },
    { kind: 'p', color: 'yellow', label: 'TW', pos: GK }, { kind: 'p', color: 'blue', label: '1', pos: P, op }, { kind: 'ball', pos: ball, op }]
  };
}

function A_spiel() {
  const loop = 9;
  const R1 = kf([[0, 120, 140], [1.2, 166, 146], [2.4, 180, 135], [5.5, 200, 130], [9, 120, 140]]);
  const R2 = kf([[0, 170, 60], [1.8, 212, 64], [2.6, 246, 70], [3.6, 262, 78], [5.5, 280, 80], [9, 170, 60]]);
  const R3 = kf([[0, 230, 120], [1.6, 260, 130], [3.3, 298, 124], [3.9, 322, 115], [4.4, 330, 112], [5.5, 336, 106], [9, 230, 120]]);
  const RG = kf([[0, 12, 100], [1.8, 14, 96], [3.8, 14, 104], [9, 12, 100]]);
  const B1 = kf([[0, 195, 125], [1.2, 190, 138], [1.9, 200, 100], [3.3, 240, 95], [5.5, 250, 100], [9, 195, 125]]);
  const B2 = kf([[0, 250, 55], [1.8, 236, 62], [2.6, 244, 58], [3.6, 262, 70], [5.5, 285, 88], [9, 250, 55]]);
  const B3 = kf([[0, 320, 100], [2.6, 312, 108], [3.3, 306, 118], [3.9, 310, 124], [5.5, 330, 115], [9, 320, 100]]);
  const BG = kf([[0, 389, 100], [3, 389, 100], [3.9, 389, 108], [4.3, 391, 110], [5.5, 389, 104], [9, 389, 100]]);
  const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5), b3 = ballOf(R3, 5.5);
  const ball = seq([[1.2, b1], [1.8, mv(() => b1(1.19), [214, 66], 1.2, 1.8)], [2.6, b2], [3.3, mv(() => b2(2.59), [302, 123], 2.6, 3.3)], [3.9, b3], [4.3, mv(() => b3(3.89), [398, 93], 3.9, 4.3, 'lin')], [4.45, mv([398, 93], [405, 95], 4.3, 4.45)], [6, at([405, 95])], [99, once(() => b1(.02))]]);
  const bop = k1([[0, 1], [5.5, 1], [6, 0], [8.4, 0], [9, 1]]);
  const bench = [150, 176, 202, 228];
  const actors = [{ kind: 'p', color: 'red', label: 'TW', pos: RG }, { kind: 'p', color: 'red', label: '1', pos: R1 }, { kind: 'p', color: 'red', label: '2', pos: R2 }, { kind: 'p', color: 'red', label: '3', pos: R3 },
  { kind: 'p', color: 'blue', label: '1', pos: B1 }, { kind: 'p', color: 'blue', label: '2', pos: B2 }, { kind: 'p', color: 'blue', label: '3', pos: B3 }, { kind: 'p', color: 'blue', label: 'TW', pos: BG }];
  bench.forEach((x, i) => actors.push({ kind: 'p', color: 'yellow', label: String(i + 1), pos: at([x, 226]) }));
  bench.forEach((x, i) => actors.push({ kind: 'ball', pos: t => [x + 6, 218 - Math.abs(Math.sin(t * 2.8 + i * 1.3)) * 7] }));
  actors.push({ kind: 'ball', pos: ball, op: bop });
  return {
    loop, vb: '-14 -12 428 250', hall: true, scale: 1.4,
    statics: g => {
      arrow(g, 'drib', [[126, 140], [164, 145]]); arrow(g, 'pass', [[172, 143], [211, 68]]); arrow(g, 'drib', [[218, 66], [244, 70]]); arrow(g, 'pass', [[251, 73], [297, 121]]); arrow(g, 'drib', [[304, 122], [320, 116]]); arrow(g, 'shot', [[328, 113], [396, 94]]);
      el('rect', { x: 132, y: 210, width: 250, height: 30, rx: 6, fill: 'rgba(20,33,58,.12)', stroke: 'rgba(20,33,58,.35)', 'stroke-width': .7, 'stroke-dasharray': '3 2' }, g);
      txt(g, 250, 229, 'PAUSE · JONGLIER-REKORD', 6.5, 'start');
    },
    hud: t => {
      const h = t < 1.8 ? { txt: 'Rot baut auf', col: COL.red } : t < 3.3 ? { txt: 'Pass in die Tiefe', col: '#fff' } : t < 3.9 ? { txt: '1 gegen 1 gewonnen!', col: COL.yellow } : t < 6 ? { txt: 'Sonderregel erfüllt: Tor zählt doppelt', col: COL.orange } : { txt: 'Nächstes Spiel: neue Teams', col: COL.yellow };
      h.score = t >= 4.4 ? 'ROT 2 : 0 BLAU' : 'ROT 0 : 0 BLAU'; if (t >= 4.4 && t < 5.9) h.big = 'TOR!'; return h;
    },
    actors
  };
}

function A_spiegel() {
  const loop = 8;
  const lines = [60, 100, 140];
  const P = [[28, 10, 1], [-24, 12, -1], [20, -14, 1]];
  const f = (a, b) => t => 200 + a * Math.sin(2 * Math.PI * t / 2.5) + b * Math.sin(2 * Math.PI * t / 1.25);
  const actors = [], balls = [];
  lines.forEach((y, i) => {
    const [a, b, dir] = P[i]; const m = f(a, b); const gx = dir > 0 ? 270 : 130; const fl0 = m(-.25);
    const L = t => t < 5 ? [m(t), y - 10] : t < 6 ? [lerp(200, gx + dir * 10, (t - 5)), y - 10] : [lerp(gx + dir * 10, 200, Math.min(1, (t - 6) / 2)), y - 10];
    const F = t => t < 5 ? [m(t - .25), y + 10] : t < 6.25 ? [lerp(fl0, gx + dir * 10, (t - 5) / 1.25), y + 10] : [lerp(gx + dir * 10, fl0, Math.min(1, (t - 6.25) / 1.75)), y + 10];
    actors.push({ kind: 'p', color: 'blue', label: String(i + 1), pos: L }, { kind: 'p', color: 'red', label: String(i + 1), pos: F });
    balls.push({ kind: 'ball', pos: t => { const p = L(t); return [p[0], p[1] + 6]; } }, { kind: 'ball', pos: t => { const p = F(t); return [p[0], p[1] - 6]; } });
  });
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      [130, 270].forEach(x => [36, 80, 120, 164].forEach(y => cone(g, x, y)));
      lines.forEach(y => el('line', { x1: 150, y1: y, x2: 250, y2: y, stroke: 'rgba(20,33,58,.55)', 'stroke-width': .9, 'stroke-dasharray': '3 2.5' }, g));
      txt(g, 200, 182, 'Blau führt, Rot spiegelt · Sprinttore links und rechts', 6);
    },
    hud: t => t < 5 ? { txt: 'Spiegeln: Partner macht alles nach', col: COL.blue } : t < 6.3 ? { txt: 'Pfiff! Wer ist zuerst durchs Tor?', col: COL.orange } : { txt: 'Zurück zur Linie, Rollen tauschen', col: COL.green },
    actors: actors.concat(balls)
  };
}

function kegelCycle(ry, by, cA, cB, off, loop) {
  const m1 = (cA + by) / 2, m2 = (cB + ry) / 2;
  const R = kf([[0, 120, ry], [3.6, 120, ry], [4.3, 156, m2], [5.4, 120, ry], [6, 120, ry]]);
  const B = kf([[0, 280, by], [1.0, 280, by], [1.7, 244, m1], [2.6, 282, by], [6, 280, by]]);
  const bR = ballOf(R, 6), bB = ballOf(B, 6);
  const ball = seq([[.3, at([126, ry])], [.75, mv([126, ry], [200, cA], .3, .75, 'lin')], [1.7, mv([200, cA], [238, m1], .75, 1.7)],
    [2.0, mv([238, m1], () => 0, 1.7, 2.0)], [2.6, bB], [2.9, mv(() => bB(2.59), [274, by], 2.6, 2.9)], [3.35, mv([274, by], [200, cB], 2.9, 3.35, 'lin')],
    [4.2, mv([200, cB], [162, m2], 3.35, 4.2)], [4.5, mv([162, m2], () => 0, 4.2, 4.5)], [5.4, bR], [99, mv(() => bR(5.39), [126, ry], 5.4, 6)]]);
  // Übergänge, deren Ziel ein Spielerball ist, nachträglich setzen
  const fix = (t0, t1, from, to) => t => { const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); const b = to(t1); return [lerp(from[0], b[0], u), lerp(from[1], b[1], u)]; };
  const ballFixed = t => t >= 1.7 && t < 2.0 ? fix(1.7, 2.0, [238, m1], bB)(t) : t >= 4.2 && t < 4.5 ? fix(4.2, 4.5, [162, m2], bR)(t) : ball(t);
  const coneA = { pos: kf([[0, 200, cA], [.75, 200, cA], [1.2, 224, cA - 6], [1.4, 226, cA - 7], [1.41, 200, cA], [6, 200, cA]]), op: k1([[0, 1], [1.0, 1], [1.4, 0], [5.4, 0], [6, 1]]) };
  const coneB = { pos: kf([[0, 200, cB], [3.35, 200, cB], [3.8, 176, cB + 6], [4.0, 174, cB + 7], [4.01, 200, cB], [6, 200, cB]]), op: k1([[0, 1], [3.6, 1], [4.0, 0], [5.6, 0], [6, 1]]) };
  const w = t => ((t + off) % loop + loop) % loop;
  return {
    players: [{ kind: 'p', color: 'red', label: off ? '2' : '1', pos: t => R(w(t)) }, { kind: 'p', color: 'blue', label: off ? '2' : '1', pos: t => B(w(t)) }],
    cones: [{ kind: 'cone', pos: t => coneA.pos(w(t)), op: t => coneA.op(w(t)) }, { kind: 'cone', pos: t => coneB.pos(w(t)), op: t => coneB.op(w(t)) }],
    ball: { kind: 'ball', pos: t => ballFixed(w(t)) }
  };
}
function A_kegeln() {
  const loop = 6;
  const c1 = kegelCycle(72, 78, 75, 95, 0, loop), c2 = kegelCycle(128, 122, 125, 105, 3, loop);
  const score = t => { const r = (t >= .75) + (t >= 3.75), b = (t >= .35) + (t >= 3.35); return 'ROT ' + r + ' : ' + b + ' BLAU'; };
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      el('rect', { x: 194, y: 58, width: 12, height: 84, rx: 2, fill: '#8a5a2b', stroke: '#5e3b1a', 'stroke-width': 1 }, g);
      el('line', { x1: 194, y1: 100, x2: 206, y2: 100, stroke: '#5e3b1a', 'stroke-width': 1 }, g);
      [65, 85, 115, 135].forEach(y => cone(g, 200, y));
      [120, 280].forEach(x => el('line', { x1: x, y1: 40, x2: x, y2: 160, stroke: 'rgba(20,33,58,.55)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g));
      txt(g, 120, 172, 'SCHUSSLINIE', 5.5); txt(g, 280, 172, 'SCHUSSLINIE', 5.5); txt(g, 160, 36, '8 m', 5.5); txt(g, 240, 36, '8 m', 5.5); txt(g, 200, 152, 'LANGBÄNKE', 5.5);
      arrow(g, 'shot', [[128, 72], [194, 75]]); arrow(g, 'shot', [[272, 122], [206, 125]]);
    },
    hud: t => ({ txt: (t % 3) < 1.6 ? 'Treffer = 1 Punkt fürs Team' : 'Rübergerollte Bälle zurückschießen', col: COL.orange, score: score(t) }),
    actors: [{ kind: 'p', color: 'red', label: '3', pos: at([106, 100]) }, { kind: 'p', color: 'blue', label: '3', pos: at([294, 100]) },
      ...c1.players, ...c2.players, ...c1.cones, ...c2.cones, c1.ball, c2.ball]
  };
}

function A_konter() {
  const loop = 7;
  const R1 = kf([[0, 205, 70], [.6, 212, 72], [1.6, 262, 84], [1.9, 268, 86], [3.2, 280, 88], [4.7, 282, 88], [4.71, 205, 70], [7, 205, 70]]);
  const R2 = kf([[0, 205, 130], [.6, 215, 134], [1.8, 296, 140], [2.3, 308, 136], [2.8, 330, 128], [4.2, 336, 124], [4.7, 336, 124], [4.71, 205, 130], [7, 205, 130]]);
  const B = kf([[0, 300, 100], [.6, 296, 98], [1.8, 284, 96], [2.3, 292, 110], [2.9, 312, 118], [4.7, 318, 118], [4.71, 300, 100], [7, 300, 100]]);
  const GK = kf([[0, 391, 100], [2.9, 391, 100], [3.25, 392, 91], [4.7, 392, 91], [7, 391, 100]]);
  const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5);
  const ball = seq([[.6, mv([212, 106], [219, 76], 0, .6)], [1.8, b1], [2.3, mv(() => b1(1.79), [303, 137], 1.8, 2.3)], [2.8, b2], [2.9, once(() => b2(2.78))],
    [3.25, mv(() => b2(2.78), [398, 110], 2.9, 3.25, 'lin')], [3.4, mv([398, 110], [405, 111], 3.25, 3.4)], [4.7, at([405, 111])], [99, at([212, 106])]]);
  const op = k1([[0, 1], [4.2, 1], [4.7, 0], [6.4, 0], [7, 1]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'pass', [[213, 102], [218, 81]]); arrow(g, 'drib', [[224, 75], [258, 83]]); arrow(g, 'run', [[214, 136], [290, 140]]);
      arrow(g, 'pass', [[268, 88], [299, 133]]); arrow(g, 'drib', [[312, 134], [328, 128]]); arrow(g, 'shot', [[334, 126], [396, 110]]);
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => t < .6 ? { txt: 'Trainer spielt an: 2 gegen 1!', col: COL.orange } : t < 1.8 ? { txt: 'Andribbeln und Verteidiger binden', col: COL.red } : t < 2.3 ? { txt: 'Querpass zum freien Mann', col: '#fff' } : t < 3.4 ? { txt: 'Abschluss!', col: COL.orange } : { txt: 'Rollen tauschen, nächste drei', col: COL.blue },
    actors: [{ kind: 'p', color: 'red', label: '3', pos: at([214, 28]) }, { kind: 'p', color: 'red', label: '4', pos: at([230, 28]) },
      { kind: 'coach', label: 'T', pos: at([204, 114]) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'blue', label: '1', pos: B, op }, { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'ball', pos: ball, op }]
  };
}

function duoCycle(y, off, loop) {
  const A = kf([[0, 134, y], [1.2, 182, y - 4], [1.6, 176, y], [3.4, 140, y], [3.9, 120, y + 2], [4.4, 122, y + 2], [4.9, 146, y + 6], [5.6, 136, y + 2], [6, 134, y]]);
  const B = kf([[0, 266, y], [1.4, 266, y], [1.75, 276, y + 6], [2.4, 294, y - 8], [3.0, 262, y], [3.6, 220, y + 4], [3.9, 224, y], [4.6, 258, y], [6, 266, y]]);
  const bA = ballOf(A, 5), bB = ballOf(B, 5);
  const ball = seq([[1.2, bA], [1.6, mv(() => bA(1.19), [292, y - 9], 1.2, 1.6, 'lin')], [2.4, mv([292, y - 9], [296, y - 9], 1.6, 2.4)], [3.6, bB],
    [3.9, mv(() => bB(3.59), [124, y + 2], 3.6, 3.9, 'lin')], [4.4, mv([124, y + 2], [151, y + 6], 3.9, 4.4)], [4.9, at([151, y + 6])], [99, t => { const p = A(t); return [p[0] + 6, p[1]]; }]]);
  const w = t => ((t + off) % loop + loop) % loop;
  return [{ kind: 'p', color: 'red', label: off ? '2' : '1', pos: t => A(w(t)) }, { kind: 'p', color: 'blue', label: off ? '2' : '1', pos: t => B(w(t)) }, { kind: 'ball', pos: t => ball(w(t)) }];
}
function A_schussduell() {
  const loop = 6;
  const p1 = duoCycle(60, 0, loop), p2 = duoCycle(140, 3, loop);
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      [60, 140].forEach(y => { gate(g, 116, y, 'v', 15); gate(g, 284, y, 'v', 15); line(g, 116, y - 15, 116, y + 15); line(g, 284, y - 15, 284, y + 15); });
      el('line', { x1: 200, y1: 36, x2: 200, y2: 164, stroke: COL.orange, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', opacity: .8 }, g);
      txt(g, 200, 30, 'SCHUSSLINIE', 5.5); txt(g, 200, 180, 'Tore 3 m breit · Abstand 17 m', 6);
      arrow(g, 'drib', [[140, 60], [178, 57]]); arrow(g, 'shot', [[188, 56], [282, 52]]);
    },
    hud: t => { const u = t % 3; return u < 1.2 ? { txt: 'Andribbeln bis zur Schusslinie', col: COL.red } : u < 2 ? { txt: 'Schuss! Abwehr nur mit den Füßen', col: COL.orange } : { txt: 'Ball holen, jetzt schießt der Partner', col: COL.blue }; },
    actors: [p1[0], p1[1], p2[0], p2[1], p1[2], p2[2]]
  };
}

function A_freieecke() {
  const S = 1.3, loop = 6 * S;
  // Ecken: 0 oben links, 1 oben rechts, 2 unten rechts, 3 unten links.
  // Pässe nur zum Nachbarn. Wer diagonal zum Ball steht, läuft in die freie Ecke.
  const STEPS = [[0, 1, 2, 3, 2], [1, 2, 0, 0, 3], [2, 3, 1, 1, 0], [3, 2, 1, 0, 1], [2, 1, 0, 3, 0], [1, 0, 2, 2, 3]];
  const square = (x0, y0, col, off) => {
    const O = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const C = [[x0, y0], [x0 + 60, y0], [x0 + 60, y0 + 60], [x0, y0 + 60]];
    const P = C.map((c, i) => [c[0] + O[i][0] * 6.5, c[1] + O[i][1] * 6.5]);
    const B = C.map((c, i) => [c[0] - O[i][0] * 2.5, c[1] - O[i][1] * 2.5]);
    const start = [0, 1, 3];
    const players = start.map((c0, pi) => {
      const k = [[0, P[c0][0], P[c0][1]]]; let c = c0;
      STEPS.forEach(([, , who, from, to], si) => {
        if (who !== pi) return;
        const ts = si * S; c = to;
        k.push([ts + .1, P[from][0], P[from][1]], [ts + 1.05, P[to][0], P[to][1]]);
      });
      k.push([loop, P[c][0], P[c][1]]);
      return kf(k);
    });
    const parts = [];
    STEPS.forEach(([a, b], si) => {
      const ts = si * S;
      parts.push([ts + .1, at(B[a])], [ts + .55, mv(B[a], B[b], ts + .1, ts + .55)]);
    });
    parts.push([99, at(B[0])]);
    const ball = seq(parts);
    const w = t => ((t + off) % loop + loop) % loop;
    return {
      actors: players.map((fn, i) => ({ kind: 'p', color: col, label: String(i + 1), pos: t => fn(w(t)) })),
      ball: { kind: 'ball', pos: t => ball(w(t)) },
      passes: t => STEPS.filter((s, si) => ((si * S + .55 - off) % loop + loop) % loop <= t).length,
      statics: g => { zone(g, x0, y0, 60, 60); C.forEach(c => cone(g, c[0], c[1])); }
    };
  };
  const red = square(35, 32, 'red', 0), blue = square(135, 32, 'blue', S / 2);
  return {
    loop, vb: '0 -14 230 150',
    statics: g => {
      red.statics(g); blue.statics(g);
      txt(g, 65, 117, 'TEAM ROT', 6); txt(g, 165, 117, 'TEAM BLAU', 6);
      txt(g, 115, 130, '6 × 6 m · 4 Quadrate, 2 Rot und 2 Blau', 6);
    },
    hud: t => ({ txt: t < 2.6 ? 'Pass nur zum Nachbarn' : t < 5.2 ? 'Diagonal? Ab in die freie Ecke!' : 'Jeder Pass ist ein Punkt', col: t < 2.6 ? '#fff' : t < 5.2 ? COL.yellow : COL.green, score: 'ROT ' + red.passes(t) + ' : ' + blue.passes(t) + ' BLAU' }),
    actors: [...red.actors, ...blue.actors, red.ball, blue.ball]
  };
}

function A_welle() {
  const loop = 7.5;
  const R1 = kf([[0, 206, 100], [.3, 210, 100], [1.8, 262, 100], [2.4, 268, 99], [3.4, 292, 90], [5.1, 296, 88], [5.11, 206, 100], [loop, 206, 100]]);
  const R2 = kf([[0, 206, 42], [.3, 210, 42], [1.8, 288, 46], [2.3, 300, 52], [3.0, 318, 64], [5.1, 322, 66], [5.11, 206, 42], [loop, 206, 42]]);
  const R3 = kf([[0, 206, 158], [.3, 210, 158], [1.8, 278, 152], [2.6, 318, 138], [3.4, 338, 122], [3.6, 342, 120], [5.1, 344, 118], [5.11, 206, 158], [loop, 206, 158]]);
  const D1 = kf([[0, 305, 86], [.3, 305, 86], [1.8, 282, 100], [2.4, 290, 104], [3.2, 322, 112], [5.1, 324, 112], [5.11, 305, 86], [loop, 305, 86]]);
  const D2 = kf([[0, 305, 122], [.3, 305, 122], [1.8, 298, 122], [2.3, 308, 100], [3.0, 316, 84], [5.1, 316, 86], [5.11, 305, 122], [loop, 305, 122]]);
  const GK = kf([[0, 391, 100], [3.55, 391, 100], [3.85, 392, 90], [5.2, 392, 90], [6.6, 391, 100], [loop, 391, 100]]);
  const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5), b3 = ballOf(R3, 5.5);
  const ball = seq([[1.8, b1], [2.3, mv(b1(1.79), b2(2.3), 1.8, 2.3)], [3.0, b2], [3.4, mv(b2(2.99), b3(3.4), 3.0, 3.4)], [3.6, b3],
    [3.9, mv(b3(3.59), [398, 110], 3.6, 3.9, 'lin')], [4.05, mv([398, 110], [405, 111], 3.9, 4.05)], [5.1, at([405, 111])], [99, at(b1(0))]]);
  const op = k1([[0, 1], [4.6, 1], [5.1, 0], [6.8, 0], [7.3, 1], [loop, 1]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'drib', [[214, 100], [254, 100]]); arrow(g, 'run', [[214, 44], [282, 46]]); arrow(g, 'run', [[214, 157], [276, 151], [330, 128]]);
      arrow(g, 'pass', [[268, 96], [298, 58]]); arrow(g, 'pass', [[322, 71], [339, 112]]); arrow(g, 'shot', [[350, 118], [396, 111]]);
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const h = t < 1.8 ? { txt: 'Andribbeln und breit machen', col: COL.red } : t < 3.0 ? { txt: 'Pass zum freien Mann', col: '#fff' } : t < 3.6 ? { txt: 'In die Lücke laufen, Querpass', col: COL.yellow } : t < 5.1 ? { txt: 'Abschluss flach ins Eck!', col: COL.orange } : { txt: 'Nächster Angriff', col: COL.blue };
      h.score = t >= 3.95 ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU'; if (t >= 3.95 && t < 5) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'coach', label: 'T', pos: at([214, 189]) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'blue', label: '1', pos: D1, op }, { kind: 'p', color: 'blue', label: '2', pos: D2, op },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'p', color: 'red', label: '3', pos: R3, op },
      { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Bibliothek: Aufwärmen und Technik ---------- */
// Weitere Übungen: Aufwärmen und Technik (Halle, E-Jugend)

/* ---------- Hilfen ---------- */
// Punkt seitlich neben dem Spieler (rechts in Laufrichtung)
function sideOf(fn, d) {
  return t => {
    const p = fn(t), q = fn(t + .12); let dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / L * d, p[1] + dx / L * d];
  };
}
// Ball vor dem Fuß, im Stand zur Mitte gedreht (keine Sprünge zwischen Laufen und Stehen)
function ballFace(fn, c, dist) {
  return t => {
    const p = fn(t), a = fn(t - .15), b = fn(t + .15);
    const cx = c[0] - p[0], cy = c[1] - p[1], cl = Math.hypot(cx, cy) || 1;
    const vx = (b[0] - a[0]) + 1.5 * cx / cl, vy = (b[1] - a[1]) + 1.5 * cy / cl, L = Math.hypot(vx, vy) || 1;
    return [p[0] + vx / L * dist, p[1] + vy / L * dist];
  };
}
const TAIL = '#2CC46E';

/* ================= Animationen ================= */

function A_schwaenzchen() {
  const loop = 10;
  const up = [], lo = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * Math.PI;
    up.push([200 + 62 * Math.cos(a), 62 + 30 * Math.sin(a) + (i % 2 ? 2 : -2)]);
    lo.push([200 + 62 * Math.cos(-a), 138 + 30 * Math.sin(-a) + (i % 2 ? -2 : 2)]);
  }
  const fU = o => spline(up, loop, o), fL = o => spline(lo, loop, o);
  const V1 = fU(0), C1 = fU(-.09), U3 = fU(.5), U4 = fU(.41);
  const V2 = fL(.2), C2 = fL(.11), L3 = fL(.7), L4 = fL(.61);
  const tail = fn => ballOf(fn, -9);
  const steal = (V, C, t0) => {
    const tv = tail(V), sc = sideOf(C, 9);
    return t => { if (t < t0 || t > t0 + 2) return tv(t); const k = Math.min(1, (t - t0) / .4); const a = tv(t), b = sc(t); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  };
  const opS = (t0, back) => k1([[0, 1], [t0 + 1.2, 1], [t0 + 1.6, 0], [back, 0], [back + .6, 1], [loop, 1]]);
  const players = [
    { kind: 'p', color: 'blue', label: '1', pos: V1 }, { kind: 'p', color: 'red', label: '1', pos: C1 },
    { kind: 'p', color: 'blue', label: '2', pos: U3 }, { kind: 'p', color: 'red', label: '2', pos: U4 },
    { kind: 'p', color: 'red', label: '3', pos: V2 }, { kind: 'p', color: 'blue', label: '3', pos: C2 },
    { kind: 'p', color: 'red', label: '4', pos: L3 }, { kind: 'p', color: 'blue', label: '4', pos: L4 }];
  const cards = [
    { kind: 'card', fill: () => TAIL, pos: steal(V1, C1, 3), op: opS(3, 8) },
    { kind: 'card', fill: () => TAIL, pos: steal(V2, C2, 5.5), op: opS(5.5, 9.2) }];
  [C1, U3, U4, C2, L3, L4].forEach(fn => cards.push({ kind: 'card', fill: () => TAIL, pos: tail(fn) }));
  const balls = [V1, C1, U3, U4, V2, C2, L3, L4].map(fn => ({ kind: 'ball', pos: ballOf(fn, 5) }));
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => { zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1])); txt(g, 286, 192, '20 × 18 m', 6, 'end'); },
    hud: t => {
      const h = t >= 3 && t < 4.6 ? { txt: 'Rot klaut ein Leibchen!', col: COL.red } : t >= 5.5 && t < 7.1 ? { txt: 'Blau schlägt zurück!', col: COL.blue } : t >= 8 ? { txt: 'Leibchen wieder hinten rein', col: COL.green } : { txt: 'Dribbeln und Leibchen jagen', col: COL.yellow };
      h.score = 'ROT ' + (t >= 3.4 ? 1 : 0) + ' : ' + (t >= 5.9 ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [...cards, ...players, ...balls]
  };
}

function A_zahlentore() {
  const loop = 8, pts = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; pts.push([200 + 58 * Math.sin(a), 100 + 40 * Math.cos(a)]); }
  const cols = ['blue', 'red', 'yellow', 'green'];
  const kids = cols.map((c, k) => spline(pts, loop, -(1.5 + .5 * k) / loop));
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 120, 26, 160, 150);
      gate(g, 200, 60, 'v', 10); gate(g, 282, 60, 'h', 8); gate(g, 200, 140, 'v', 10); gate(g, 118, 140, 'h', 8);
      txt(g, 200, 44, '1', 10, 'middle', '#14213a'); txt(g, 282, 52, '2', 10, 'middle', '#14213a'); txt(g, 200, 166, '3', 10, 'middle', '#14213a'); txt(g, 118, 156, '4', 10, 'middle', '#14213a');
    },
    hud: t => t < 4 ? { txt: 'Trainer ruft: Drei!', col: COL.yellow, big: t < .8 ? '3' : '' } : { txt: 'Trainer ruft: Eins!', col: COL.green, big: t < 4.8 ? '1' : '' },
    actors: [{ kind: 'coach', label: 'T', pos: at([200, 188]) },
      ...kids.map((fn, i) => ({ kind: 'p', color: cols[i], label: String(i + 1), pos: fn })),
      ...kids.map(fn => ({ kind: 'ball', pos: ballOf(fn, 5) }))]
  };
}

function A_brueckenwaechter() {
  const loop = 9;
  const B1 = kf([[0, 130, 60], [.4, 130, 60], [1.4, 170, 56], [2.2, 200, 48], [3.0, 232, 52], [3.8, 268, 60], [5.6, 270, 60], [5.61, 130, 60], [loop, 130, 60]]);
  const B3 = kf([[0, 130, 140], [1.0, 130, 140], [2.0, 170, 145], [2.8, 200, 152], [3.6, 232, 148], [4.4, 268, 140], [5.6, 270, 140], [5.61, 130, 140], [loop, 130, 140]]);
  const B2 = kf([[0, 130, 100], [2.6, 130, 100], [3.8, 176, 100], [4.3, 184, 100], [4.6, 182, 92], [5.4, 176, 60], [5.6, 176, 60], [5.61, 130, 100], [loop, 130, 100]]);
  const G1 = kf([[0, 200, 80], [1.2, 200, 70], [2.2, 202, 68], [3.2, 200, 82], [4.0, 204, 98], [4.5, 204, 98], [5.5, 200, 90], [loop, 200, 80]]);
  const G2 = kf([[0, 200, 120], [1.8, 200, 130], [2.8, 198, 134], [3.6, 200, 124], [loop, 200, 120]]);
  const b1 = ballOf(B1, 5.5), b2 = ballOf(B2, 5.5), b3 = ballOf(B3, 5.5);
  const ball1 = seq([[.4, at([135.5, 60])], [5.6, b1], [99, at([135.5, 60])]]);
  const ball3 = seq([[1.0, at([135.5, 140])], [5.6, b3], [99, at([135.5, 140])]]);
  const ball2 = seq([[2.6, at([135.5, 100])], [4.3, b2], [4.9, mv(b2(4.29), [188, 26], 4.3, 4.9)], [5.6, at([188, 26])], [99, at([135.5, 100])]]);
  const op = k1([[0, 1], [5.0, 1], [5.5, 0], [8.2, 0], [8.8, 1], [loop, 1]]);
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      el('rect', { x: 175, y: 30, width: 50, height: 140, fill: 'rgba(255,200,61,.16)', stroke: 'rgba(20,33,58,.45)', 'stroke-width': .8, 'stroke-dasharray': '4 3' }, g);
      zone(g, 110, 30, 180, 140); [[110, 30], [290, 30], [110, 170], [290, 170], [175, 30], [225, 30], [175, 170], [225, 170]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 140, 186, 'START', 6); txt(g, 200, 186, 'WÄCHTERZONE', 6); txt(g, 260, 186, 'ZIEL', 6);
      arrow(g, 'drib', [[138, 60], [168, 56], [198, 48], [230, 52], [262, 59]]);
    },
    hud: t => {
      const h = t < 2.6 ? { txt: 'Durch die Wächterzone!', col: COL.blue } : t < 4.3 ? { txt: 'Kopf hoch, Lücke suchen', col: COL.yellow } : t < 5.6 ? { txt: 'Ball weg: du wirst Wächter!', col: COL.red } : { txt: 'Neue Runde, alle zurück', col: COL.green };
      h.score = 'DURCH ' + (t < 5.5 ? (t >= 3.8 ? 1 : 0) + (t >= 4.4 ? 1 : 0) : 2); return h;
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'W', pos: G1 }, { kind: 'p', color: 'yellow', label: 'W', pos: G2 },
      { kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'blue', label: '2', pos: B2, op }, { kind: 'p', color: 'blue', label: '3', pos: B3, op },
      { kind: 'ball', pos: ball1, op }, { kind: 'ball', pos: ball2, op }, { kind: 'ball', pos: ball3, op }]
  };
}

function A_bankparcours() {
  const loop = 8;
  const lane = (y, s, col, extra) => {
    const sl = ospline([[234, y], [246, y], [256, y + 11], [268, y], [278, y - 11], [289, y], [300, y + 11], [314, y]], 0, 2.6);
    const ret = ospline([[338, y], [358, y], [370, y + s * 12], [360, y + s * 28], [320, y + s * 28], [280, y + s * 28], [250, y + s * 28], [228, y + s * 22], [220, y + s * 10], [224, y + s * 2], [234, y]], 3.2, loop);
    const R = seq([[2.6, sl], [3.2, kf([[2.6, 314, y], [3.2, 338, y]], 'lin')], [99, ret]]);
    const bR = ballOf(R, 5);
    const ball = seq([[2.6, bR], [2.95, mv(bR(2.59), [343, y], 2.6, 2.95, 'lin')], [3.2, at([343, y])], [99, bR]]);
    const mk = off => { const w = t => ((t + off) % loop + loop) % loop; return [{ kind: 'p', color: col, label: '', pos: t => R(w(t)) }, { kind: 'ball', pos: t => ball(w(t)) }]; };
    const a = mk(extra), b = mk(extra + loop / 2);
    return { runners: [a[0], b[0]], balls: [a[1], b[1]], R, w: t => ((t + extra) % loop + loop) % loop };
  };
  const red = lane(55, -1, 'red', 0), blue = lane(145, 1, 'blue', .5);
  red.runners[0].label = '1'; red.runners[1].label = '2'; blue.runners[0].label = '1'; blue.runners[1].label = '2';
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      [55, 145].forEach(y => {
        [256, 278, 300].forEach(x => cone(g, x, y)); cone(g, 374, y); cone(g, 234, y);
        el('rect', { x: 322, y: y - 18, width: 8, height: 36, rx: 1.5, fill: '#8a5a2b', stroke: '#5e3b1a', 'stroke-width': 1 }, g);
      });
      txt(g, 326, 89, 'LANGBANK', 5.5); txt(g, 326, 120, 'LANGBANK', 5.5);
      arrow(g, 'pass', [[320, 58], [340, 58]]);
      txt(g, 210, 206, 'Rot gegen Blau: jede fertige Runde ist ein Punkt', 6, 'start');
    },
    hud: t => { const u = red.w(t); return u < 2.6 ? { txt: 'Slalom, Ball eng am Fuß', col: COL.blue } : u < 3.2 ? { txt: 'Ball unter der Bank, selbst drüber', col: COL.yellow } : u < 4.4 ? { txt: 'Sohle-Stopp am Hütchen, Wende', col: COL.orange } : { txt: 'Außen zurück, der Nächste läuft', col: COL.green }; },
    actors: [{ kind: 'p', color: 'red', label: '3', pos: at([214, 80]) }, { kind: 'p', color: 'blue', label: '3', pos: at([214, 120]) },
      ...red.runners, ...blue.runners, ...red.balls, ...blue.balls]
  };
}

function A_sohlenschule() {
  const loop = 6;
  const kid = (cx, cy, ax, ay) => {
    const px = -ay, py = ax, s = (cx + cy) % 2 ? 1 : -1;
    const pos = t => {
      if (t < 1.2) { const u = t / 1.2; return [cx - ax * 20 + ax * 40 * u, cy - ay * 20 + ay * 40 * u]; }
      if (t < 1.5) return [cx + ax * 20, cy + ay * 20];
      if (t < 2.5) { const u = (t - 1.5); return [cx + ax * 20 * (1 - u), cy + ay * 20 * (1 - u)]; }
      if (t < 3.0) return [cx, cy];
      if (t < 4.2) { const u = (t - 3) / 1.2; return [cx - ax * 20 * u, cy - ay * 20 * u]; }
      if (t < 5.4) { const r = Math.sin((t - 4.2) / 1.2 * Math.PI) * 10 * s; return [cx - ax * 20 + px * r, cy - ay * 20 + py * r]; }
      return [cx - ax * 20, cy - ay * 20];
    };
    const ang = t => t < 2.5 ? 0 : t < 3.0 ? Math.PI * (t - 2.5) / .5 : t < 5.4 ? Math.PI : Math.PI + Math.PI * (t - 5.4) / .6;
    const ball = t => { const p = pos(t), a = ang(t), c = Math.cos(a), sn = Math.sin(a); const dx = ax * c - ay * sn, dy = ax * sn + ay * c; return [p[0] + dx * 6, p[1] + dy * 6]; };
    return { pos, ball };
  };
  const K = [[150, 50, 1, 0], [250, 50, -1, 0], [150, 100, -1, 0], [250, 100, 1, 0], [150, 150, 1, 0], [250, 150, -1, 0]].map(a => kid(...a));
  const cols = ['blue', 'red', 'yellow', 'green', 'violet', 'blue'];
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => { zone(g, 110, 22, 180, 156); [[110, 22], [290, 22], [110, 178], [290, 178]].forEach(p => cone(g, p[0], p[1])); txt(g, 200, 192, 'Jedes Kind mit Ball · alle gleichzeitig', 6); },
    hud: t => t < 1.2 ? { txt: 'Dribbeln mit der Sohle', col: COL.blue } : t < 1.5 ? { txt: 'Stopp: Sohle auf den Ball', col: COL.red } : t < 2.5 ? { txt: 'Sohle zurückziehen', col: COL.yellow } : t < 3.0 ? { txt: 'Wende mit der Sohle', col: COL.orange } : t < 4.2 ? { txt: 'In die neue Richtung', col: COL.blue } : t < 5.4 ? { txt: 'Ball seitlich rollen', col: COL.violet } : { txt: 'Wende und von vorn', col: COL.orange },
    actors: [...K.map((k, i) => ({ kind: 'p', color: cols[i], label: String(i + 1), pos: k.pos })), ...K.map(k => ({ kind: 'ball', pos: k.ball }))]
  };
}

function A_jonglier() {
  const loop = 8;
  const h = u => { u = ((u % .8) + .8) % .8 / .8; return u < .5 ? 4 * 16 * (u / .5) * (1 - u / .5) : 4 * 3 * ((u - .5) / .5) * (1 - (u - .5) / .5); };
  const pair = (y, off, n) => {
    const A = [172, y], B = [228, y];
    const ball = t => {
      if (t < 3.6) return [180, y + 3 - h(t)];
      if (t < 4.0) { const k = (t - 3.6) / .4; return [lerp(180, 220, k), y + 3]; }
      if (t < 7.6) return [220, y + 3 - h(t - 4)];
      const k = (t - 7.6) / .4; return [lerp(220, 180, k), y + 3];
    };
    const w = t => ((t + off) % loop + loop) % loop;
    return [{ kind: 'p', color: 'blue', label: n, pos: at(A) }, { kind: 'p', color: 'red', label: n, pos: at(B) }, { kind: 'ball', pos: t => ball(w(t)) }];
  };
  const P = [pair(55, 0, '1'), pair(100, .3, '2'), pair(145, .6, '3')];
  const cnt = t => t < 3.6 ? Math.floor(t / .8) + 1 : t >= 4 && t < 7.6 ? Math.floor((t - 4) / .8) + 1 : t < 4 ? 5 : 5;
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 140, 30, 120, 140); [[140, 30], [260, 30], [140, 170], [260, 170]].forEach(p => cone(g, p[0], p[1]));
      [55, 100, 145].forEach(y => el('line', { x1: 186, y1: y + 10, x2: 214, y2: y + 10, stroke: 'rgba(20,33,58,.4)', 'stroke-width': .8, 'stroke-dasharray': '2 2' }, g));
      txt(g, 200, 186, 'Aufprall erlaubt · Partner zählt laut', 6);
    },
    hud: t => { const x = t < 3.6 ? { txt: 'Blau jongliert, Rot zählt', col: COL.blue } : t < 4 ? { txt: 'Fehler? Ball zum Partner', col: COL.yellow } : t < 7.6 ? { txt: 'Rot jongliert, Blau zählt', col: COL.red } : { txt: 'Wechsel', col: COL.yellow }; x.score = 'ZÄHLEN ' + cnt(t); return x; },
    actors: [P[0][0], P[0][1], P[1][0], P[1][1], P[2][0], P[2][1], P[0][2], P[1][2], P[2][2]]
  };
}

function A_wandannahme() {
  const loop = 6.4;
  const rep = (x0, d) => {
    const ret = ospline([[x0 + 44 * d, 152], [x0 + 48 * d, 138], [x0 + 30 * d, 130], [x0 + 10 * d, 132], [x0, 138], [x0, 150]], 2.0, 3.2);
    const drib = ospline([[x0 + 10 * d, 160], [x0 + 30 * d, 155], [x0 + 44 * d, 152]], 1.25, 2.0);
    const P = seq([[.4, at([x0, 150])], [1.0, kf([[.4, x0, 150], [1.0, x0, 156]])], [1.25, kf([[1.0, x0, 156], [1.25, x0 + 10 * d, 160]], 'lin')], [2.0, drib], [99, ret]]);
    const bP = ballOf(P, 5.5);
    const B = seq([[.25, at([x0, 155.5])], [.6, mv([x0, 155.5], [x0, 196], .25, .6, 'lin')], [1.0, mv([x0, 196], [x0 + 4 * d, 166], .6, 1.0)],
      [1.25, mv([x0 + 4 * d, 166], [x0 + 15.5 * d, 161], 1.0, 1.25)], [99, bP]]);
    return { P, B };
  };
  const st = (x0, off) => {
    const r1 = rep(x0, 1), r2 = rep(x0, -1);
    const w = t => ((t + off) % loop + loop) % loop;
    const P = t => { const u = w(t); return u < 3.2 ? r1.P(u) : r2.P(u - 3.2); };
    const B = t => { const u = w(t); return u < 3.2 ? r1.B(u) : r2.B(u - 3.2); };
    return [P, B];
  };
  const S = [st(110, 0), st(200, .35), st(290, .7)];
  return {
    loop, vb: '50 96 300 126', hall: true,
    statics: g => {
      el('rect', { x: 50, y: 200, width: 300, height: 10, fill: '#3a3f4b' }, g); txt(g, 200, 207.5, 'HALLENWAND ODER UMGEDREHTE LANGBANK', 5, 'middle', 'rgba(255,255,255,.85)');
      [110, 200, 290].forEach(x => { gate(g, x - 30, 155, 'v', 8); gate(g, x + 30, 155, 'v', 8); });
      arrow(g, 'pass', [[110, 158], [110, 194]]); arrow(g, 'pass', [[112, 194], [114, 168]]); arrow(g, 'drib', [[122, 160], [148, 154]]);
    },
    hud: t => { const u = t % 3.2; return u < .6 ? { txt: 'Fester Pass an die Wand', col: '#fff' } : u < 1.25 ? { txt: 'Annahme gleich zur Seite', col: COL.yellow } : u < 2.0 ? { txt: 'Durchs Tor dribbeln', col: COL.blue } : { txt: 'Zurück, jetzt zur anderen Seite', col: COL.green }; },
    actors: [...S.map((s, i) => ({ kind: 'p', color: ['red', 'blue', 'yellow'][i], label: String(i + 1), pos: s[0] })), ...S.map(s => ({ kind: 'ball', pos: s[1] }))]
  };
}

function A_fintenkreuz() {
  const T = 3.2, loop = 4 * T, C = [200, 100];
  const rot = (p, k) => { let x = p[0] - C[0], y = p[1] - C[1]; for (let i = 0; i < k; i++) { const nx = -y; y = x; x = nx; } return [C[0] + x, C[1] + y]; };
  const F = [138, 100], Bk = [120, 100];
  const RUN = [[138, 100], [160, 100], [174, 95], [186, 110], [200, 118], [214, 114], [238, 106], [258, 116], [274, 113], [280, 100]];
  const runFn = k => ospline(RUN.map(p => rot(p, k)), .2, 2.8);
  const upFn = k => { const b = rot(Bk, k), f = rot(F, k); return kf([[0, b[0], b[1]], [.3, b[0], b[1]], [.9, f[0], f[1]], [T, f[0], f[1]]]); };
  const actors = [], balls = [], cols = ['red', 'yellow', 'blue', 'green'];
  for (let side = 0; side < 4; side++) for (const front of [true, false]) {
    const segs = []; let k = side, fr = front;
    for (let c = 0; c < 4; c++) { segs.push(fr ? runFn(k) : upFn(k)); if (fr) { k = (k + 2) % 4; fr = false; } else fr = true; }
    const pos = t => { t = ((t % loop) + loop) % loop; const c = Math.min(3, Math.floor(t / T)); return segs[c](t - c * T); };
    actors.push({ kind: 'p', color: cols[side], label: '', pos });
    balls.push({ kind: 'ball', pos: ballFace(pos, C, 6) });
  }
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      el('circle', { cx: 200, cy: 100, r: 22, fill: 'none', stroke: 'rgba(20,33,58,.35)', 'stroke-width': .8, 'stroke-dasharray': '3 3' }, g);
      cone(g, 200, 100); txt(g, 200, 196, 'Alle laufen gleichzeitig · immer rechts vorbei', 6);
    },
    hud: t => { const u = t % T; return u < .9 ? { txt: 'Andribbeln aufs Hütchen', col: COL.blue } : u < 1.4 ? { txt: 'Finte!', col: COL.yellow } : u < 2.8 ? { txt: 'Rechts vorbei, zur Gruppe gegenüber', col: COL.green } : { txt: 'Hinten anstellen', col: COL.orange }; },
    actors: actors.concat(balls)
  };
}


/* ---------- Bibliothek: Passspiel und Torschuss ---------- */
// Zusatz-Übungen: Passspiel und Torschuss (Halle, E-Jugend)

const md = (a, n) => ((a % n) + n) % n;
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
const add = (p, u, d) => [p[0] + u[0] * d, p[1] + u[1] * d];

/* ---------- Hütchen-Treffpass ---------- */
function A_passtreffer() {
  const loop = 4, ys = [40, 64, 88, 112, 136, 160], HIT = .41;
  const players = [], cones = [], balls = [];
  ys.forEach((y, i) => {
    const col = i % 2 ? 'blue' : 'red', off = i * .67, w = t => md(t + off, loop);
    const ball = seq([[.2, at([165, y])], [.9, mv([165, y], [235, y], .2, .9)], [2.0, at([235, y])], [2.7, mv([235, y], [165, y], 2.0, 2.7)], [99, at([165, y])]]);
    const cp = kf([[0, 200, y], [HIT, 200, y], [.8, 211, y - 5], [2.9, 211, y - 5], [2.91, 200, y], [loop, 200, y]]);
    const cop = k1([[0, 1], [.5, 1], [.9, 0], [3.0, 0], [3.5, 1], [loop, 1]]);
    players.push({ kind: 'p', color: col, label: String(Math.floor(i / 2) + 1), pos: at([158, y]) }, { kind: 'p', color: col, label: String(Math.floor(i / 2) + 1), pos: at([242, y]) });
    cones.push({ kind: 'cone', pos: t => cp(w(t)), op: t => cop(w(t)) });
    balls.push({ kind: 'ball', pos: t => ball(w(t)) });
  });
  const hits = (t, par) => ys.filter((y, i) => i % 2 === par && md(HIT - i * .67, loop) <= t).length;
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      [170, 230].forEach(x => { el('line', { x1: x, y1: 32, x2: x, y2: 168, stroke: 'rgba(20,33,58,.55)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g); txt(g, x, 26, 'PASSLINIE', 5); });
      txt(g, 200, 186, '6 Paare · 8 m Abstand · Hütchen in der Mitte', 6);
    },
    hud: t => ({ txt: t < 2 ? 'Pass aufs Hütchen in der Mitte' : 'Treffer = 1 Punkt fürs Team', col: t < 2 ? '#fff' : COL.orange, score: 'ROT ' + hits(t, 0) + ' : ' + hits(t, 1) + ' BLAU' }),
    actors: [...cones, ...players, ...balls]
  };
}

/* ---------- Banden-Doppelpass-Lauf ---------- */
function A_bandenpass() {
  const loop = 6, lane = 32, cs = [110, 210, 310];
  const K = [[0, 40, lane], [.8, 88, lane]];
  cs.forEach((c, i) => {
    const t0 = .8 + i * 1.6;
    K.push([t0 + .3, c, lane + 14], [t0 + .6, c + 20, lane]);
    K.push(i < 2 ? [t0 + 1.6, cs[i + 1] - 22, lane] : [5.0, 356, lane]);
  });
  K.push([5.3, 356, lane], [5.31, 40, lane], [loop, 40, lane]);
  const P = kf(K, 'lin'), bP = ballOf(P, 6);
  const parts = [[.8, bP]];
  cs.forEach((c, i) => {
    const t0 = .8 + i * 1.6;
    parts.push([t0 + .25, mv(bP(t0 - .01), [c - 3, 1], t0, t0 + .25, 'lin')], [t0 + .6, mv([c - 3, 1], bP(t0 + .6), t0 + .25, t0 + .6)], [i < 2 ? t0 + 1.6 : 5.0, bP]);
  });
  parts.push([5.31, at(bP(4.99))], [99, at(bP(0))]);
  const ball = seq(parts);
  const op = k1([[0, 1], [5.0, 1], [5.3, 0], [5.6, 0], [loop, 1]]);
  const mir = f => t => { const p = f(t); return [400 - p[0], 200 - p[1]]; };
  const actors = [], balls = [];
  [['red', 0, x => x], ['blue', 1.5, mir]].forEach(([col, base, tf]) => {
    [0, 3].forEach((o, k) => {
      const w = t => md(t + base + o, loop);
      actors.push({ kind: 'p', color: col, label: String(k + 1), pos: tf(t => P(w(t))), op: t => op(w(t)) });
      balls.push({ kind: 'ball', pos: tf(t => ball(w(t))), op: t => op(w(t)) });
    });
    actors.push({ kind: 'p', color: col, label: '3', pos: tf(at([40, 62])) }, { kind: 'p', color: col, label: '4', pos: tf(at([40, 88])) });
  });
  const runs = t => [0, 1.5].map(b => [0, 3].filter(o => md(5.0 - b - o, loop) <= t).length);
  return {
    loop, vb: '-14 -50 428 264', hall: true, scale: 1.3,
    statics: g => {
      el('rect', { x: -14, y: -11, width: 428, height: 9, fill: '#3a3f4b' }, g); txt(g, 408, -4.4, 'BANDE / HALLENWAND', 6, 'end', 'rgba(255,255,255,.85)');
      el('rect', { x: -14, y: 202, width: 428, height: 9, fill: '#3a3f4b' }, g); txt(g, -8, 208.6, 'BANDE / HALLENWAND', 6, 'start', 'rgba(255,255,255,.85)');
      cs.forEach(c => { cone(g, c, lane); cone(g, 400 - c, 200 - lane); });
      arrow(g, 'drib', [[48, lane], [82, lane]]); arrow(g, 'pass', [[94, lane - 4], [107, 4]]); arrow(g, 'pass', [[113, 4], [128, lane - 6]]); arrow(g, 'run', [[92, lane + 6], [110, lane + 16], [124, lane + 8]]);
      txt(g, 200, 128, 'Rot oben, Blau unten · Hütchen alle 10 m', 8);
    },
    hud: t => { const r = runs(t); return { txt: md(t, 3) < 1.5 ? 'Pass an die Bande' : 'Abpraller mitnehmen, weiter!', col: md(t, 3) < 1.5 ? '#fff' : COL.yellow, score: 'ROT ' + r[0] + ' : ' + r[1] + ' BLAU' }; },
    actors: [...actors, ...balls]
  };
}

/* ---------- Dreieck-Passen mit Nachlaufen ---------- */
function A_dreieck() {
  const S = 1.0, loop = 12 * S;
  const tri = (cx, cy, col, off) => {
    const F = [[cx, cy - 34.6], [cx + 30, cy + 17.3], [cx - 30, cy + 17.3]];
    const W = F.map((p, c) => { const q = F[(c + 1) % 3], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return add(m, unit([cx, cy], m), 14); });
    const kid = j => t => {
      t = md(t + off, loop);
      let s = Math.floor((t - .1) / S); s -= md(s - j, 4);
      const c = md(s, 3), t0 = s * S + .1, t1 = (s + 1) * S + .75;
      if (t >= t1) return F[(c + 1) % 3];
      return ospline([F[c], W[c], F[(c + 1) % 3]], t0, t1)(t);
    };
    const rel = c => add(F[c], unit(F[c], F[(c + 1) % 3]), 6);
    const arr = c => add(F[(c + 1) % 3], unit(F[c], F[(c + 1) % 3]), -6);
    const ball = t => {
      t = md(t + off, loop);
      const s = Math.floor((t - .1) / S), c = md(s, 3), t0 = s * S + .1;
      return t < t0 + .4 ? mv(rel(c), arr(c), t0, t0 + .4)(t) : mv(arr(c), rel((c + 1) % 3), t0 + .4, t0 + S, 'ease')(t);
    };
    return {
      actors: [0, 1, 2, 3].map(j => ({ kind: 'p', color: col, label: String(j + 1), pos: kid(j) })),
      ball: { kind: 'ball', pos: ball },
      statics: g => { el('path', { d: 'M' + F.map(p => p.join(',')).join(' L') + 'Z', fill: 'rgba(255,255,255,.06)', stroke: 'rgba(20,33,58,.45)', 'stroke-width': .9, 'stroke-dasharray': '4 3' }, g); F.forEach(p => cone(g, p[0], p[1])); }
    };
  };
  const T = [tri(100, 100, 'red', 0), tri(200, 100, 'blue', S / 3), tri(300, 100, 'yellow', 2 * S / 3)];
  return {
    loop, vb: '40 14 320 152',
    statics: g => { T.forEach(x => x.statics(g)); txt(g, 200, 158, '3 Dreiecke · Seiten 6 m · je 4 Kinder', 7); },
    hud: t => (t < loop / 2 ? { txt: 'Pass spielen und hinterherlaufen', col: '#fff' } : { txt: 'Außen herum zur nächsten Ecke', col: COL.yellow }),
    actors: [...T.flatMap(x => x.actors), ...T.map(x => x.ball)]
  };
}

/* ---------- Pass-Golf ---------- */
function A_passgolf() {
  const P = 2.0, loop = 6 * P;
  const R = []; for (let k = 0; k < 6; k++) { const a = Math.PI + k * Math.PI / 3; R.push([200 + 120 * Math.cos(a), 100 + 56 * Math.sin(a)]); }
  const r = k => R[md(k, 6)];
  const pair = (col, off) => {
    const kid = par => t => {
      t = md(t + off, loop);
      let m = Math.floor((t - .1) / P); m -= md(m - par, 2);
      const t0 = m * P + .15, t1 = m * P + 1.85;
      if (t >= t1) return r(m + 2);
      return mv(r(m), r(m + 2), t0, t1, 'ease')(t);
    };
    const ball = t => {
      t = md(t + off, loop);
      const m = Math.floor((t - .1) / P), t0 = m * P + .1, u = unit(r(m), r(m + 1)), u2 = unit(r(m + 1), r(m + 2));
      const a = add(r(m), u, 7), b = add(r(m + 1), u, -7), c = add(r(m + 1), u2, 7);
      return t < t0 + .6 ? mv(a, b, t0, t0 + .6)(t) : mv(b, c, t0 + .6, t0 + P, 'ease')(t);
    };
    return [{ kind: 'p', color: col, label: '1', pos: kid(0) }, { kind: 'p', color: col, label: '2', pos: kid(1) }, { kind: 'ball', pos: ball }];
  };
  const A = pair('red', 0), B = pair('blue', 3 * P);
  return {
    loop, vb: '-14 -12 428 216', hall: true, scale: 1.3,
    statics: g => {
      for (let k = 0; k < 6; k++) {
        const a = R[k], b = R[(k + 1) % 6], G = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b), n = [-u[1], u[0]];
        cone(g, G[0] + n[0] * 10, G[1] + n[1] * 10); cone(g, G[0] - n[0] * 10, G[1] - n[1] * 10);
        const o = add(G, unit([200, 100], G), 17);
        txt(g, o[0], o[1] + 3, String(k + 1), 10, 'middle', '#fff');
      }
      arrow(g, 'pass', [add(R[0], unit(R[0], R[1]), 12), add(R[1], unit(R[0], R[1]), -12)]);
      arrow(g, 'run', [add(R[0], unit(R[0], R[2]), 14), add(R[2], unit(R[0], R[2]), -14)]);
      txt(g, 200, 186, 'Jedes Paar spielt alle 6 Tore · so wenig Pässe wie möglich', 8);
    },
    hud: t => { const m = md(Math.floor((t - .1) / P), 6); return { txt: 'Rot passt durch Tor ' + (m + 1), col: COL.red, score: 'SCHLÄGE ' + Math.max(0, Math.floor((t - .7) / P) + 1) }; },
    actors: [A[0], A[1], B[0], B[1], A[2], B[2]]
  };
}

/* ---------- Schuss-Biathlon ---------- */
function A_biathlon() {
  const loop = 8, START = [226, 160];
  const D = ospline([[226, 160], [250, 139], [274, 163], [298, 139], [318, 142]], 0, 2.2);
  const afterA = kf([[2.2, 318, 142], [2.6, 326, 138], [3.6, 326, 138]]);
  const A = t => (t < 2.2 ? D(t) : t < 3.6 ? afterA(t) : START);
  const pen = ospline([[318, 142], [314, 163], [310, 182], [296, 190], [286, 176], [298, 164], [314, 168]], 6.25, 7.4);
  const B = t => (t < 4 ? START : t < 6.2 ? D(t - 4) : t < 6.25 ? D(2.2) : t < 7.6 ? pen(t) : START);
  const bA = ballOf(A, 5.5), bB = ballOf(B, 5.5);
  const ballA = seq([[2.3, bA], [2.65, mv(bA(2.19), [398, 96], 2.3, 2.65, 'lin')], [2.8, mv([398, 96], [405, 97], 2.65, 2.8)], [3.6, at([405, 97])], [99, at(bA(0))]]);
  const ballB = seq([[4.0, at(bB(4.0))], [6.2, bB], [6.6, mv(bB(6.19), [398, 124], 6.2, 6.6, 'lin')], [7.0, mv([398, 124], [384, 142], 6.6, 7.0)], [7.45, at([384, 142])], [99, at(bB(4.0))]]);
  const opA = k1([[0, 1], [3.2, 1], [3.6, 0], [7.6, 0], [loop, 1]]);
  const opB = k1([[0, 0], [3.6, 0], [4.0, 1], [7.2, 1], [7.6, 0], [loop, 0]]);
  const opBallB = k1([[0, 0], [3.6, 0], [4.0, 1], [7.0, 1], [7.4, 0], [loop, 0]]);
  const GK = kf([[0, 391, 100], [2.35, 391, 100], [2.65, 392, 110], [3.4, 392, 110], [4.6, 391, 100], [6.3, 391, 100], [6.6, 392, 108], [7.2, 392, 108], [loop, 391, 100]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      [250, 274, 298].forEach(x => cone(g, x, 151)); cone(g, 298, 177); txt(g, 316, 192, 'STRAFRUNDE', 5, 'start');
      el('line', { x1: 326, y1: 40, x2: 326, y2: 168, stroke: 'rgba(20,33,58,.55)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g); txt(g, 326, 34, 'SCHUSSLINIE', 5);
      arrow(g, 'drib', [[230, 157], [250, 140], [274, 161], [298, 140], [314, 142]]); arrow(g, 'shot', [[330, 137], [396, 98]]);
      txt(g, 228, 206, 'Zweites Team spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const h = t < 2.3 ? { txt: 'Dribbelrunde durch den Slalom', col: COL.blue } : t < 3.6 ? { txt: 'Treffer! Zurück zum Start', col: COL.green } : t < 6.2 ? { txt: 'Der Nächste startet', col: COL.blue } : { txt: 'Daneben: Strafrunde!', col: COL.red };
      h.score = 'TREFFER ' + (t >= 2.75 ? 1 : 0); if (t >= 2.75 && t < 3.5) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'p', color: 'blue', label: '3', pos: at([206, 180]) }, { kind: 'p', color: 'blue', label: '4', pos: at([206, 196]) },
      { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'blue', label: '1', pos: A, op: opA }, { kind: 'p', color: 'blue', label: '2', pos: B, op: opB },
      { kind: 'ball', pos: ballA, op: opA }, { kind: 'ball', pos: ballB, op: opBallB }]
  };
}

/* ---------- Abstauber ---------- */
function A_nachschuss() {
  const loop = 7;
  const S = kf([[0, 296, 82], [.8, 318, 86], [1.6, 330, 84], [4.5, 332, 84], [4.51, 296, 82], [loop, 296, 82]]);
  const N = kf([[0, 290, 140], [.8, 316, 130], [1.65, 344, 122], [1.8, 347, 121], [2.4, 352, 121], [4.5, 352, 121], [4.51, 290, 140], [loop, 290, 140]]);
  const GK = kf([[0, 391, 100], [.9, 391, 100], [1.15, 389, 100], [1.6, 390, 96], [1.9, 392, 90], [4.0, 392, 90], [5.5, 391, 100], [loop, 391, 100]]);
  const bS = ballOf(S, 5.5);
  const ball = seq([[.8, bS], [1.15, mv(bS(.79), [382, 100], .8, 1.15, 'lin')], [1.65, mv([382, 100], [356, 119], 1.15, 1.65)], [1.8, at([356, 119])],
    [2.1, mv([356, 119], [398, 111], 1.8, 2.1, 'lin')], [2.25, mv([398, 111], [405, 112], 2.1, 2.25)], [4.6, at([405, 112])], [99, at(bS(0))]]);
  const op = k1([[0, 1], [4.0, 1], [4.5, 0], [6.4, 0], [loop, 1]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'shot', [[326, 88], [380, 99]]); arrow(g, 'pass', [[380, 104], [360, 116]]); arrow(g, 'run', [[296, 137], [340, 124]]); arrow(g, 'shot', [[360, 117], [396, 111]]);
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const h = t < 1.15 ? { txt: 'Fernschuss aufs Tor', col: COL.orange } : t < 1.8 ? { txt: 'Abpraller! Nachsetzen', col: COL.yellow } : t < 4.0 ? { txt: 'Abstauber ins leere Eck', col: COL.green } : { txt: 'Neues Paar, Rollen tauschen', col: COL.blue };
      h.score = 'TORE ' + (t >= 2.2 ? 1 : 0); if (t >= 2.2 && t < 3.4) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '3', pos: at([214, 66]) }, { kind: 'p', color: 'red', label: '4', pos: at([214, 86]) }, { kind: 'p', color: 'red', label: '5', pos: at([214, 136]) },
      { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '1', pos: S, op }, { kind: 'p', color: 'red', label: '2', pos: N, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Torschuss-Kreisel ---------- */
function A_torkreisel() {
  const loop = 6, W = [300, 48];
  const A = kf([[0, 214, 150], [.9, 256, 138], [1.85, 318, 112], [2.1, 326, 108], [2.6, 330, 106], [3.6, 330, 106], [3.61, 214, 150], [loop, 214, 150]]);
  const bA = ballOf(A, 6);
  const ball = seq([[.9, bA], [1.35, mv(bA(.89), [300, 61], .9, 1.35)], [1.5, at([300, 61])], [1.85, mv([300, 61], bA(1.85), 1.5, 1.85)], [2.1, bA],
    [2.4, mv(bA(2.09), [398, 96], 2.1, 2.4, 'lin')], [2.55, mv([398, 96], [405, 97], 2.4, 2.55)], [3.6, at([405, 97])], [99, at(bA(0))]]);
  const GK = kf([[0, 391, 100], [2.15, 391, 100], [2.45, 392, 111], [3.4, 392, 111], [4.6, 391, 100], [loop, 391, 100]]);
  const op = k1([[0, 1], [3.2, 1], [3.6, 0], [5.4, 0], [loop, 1]]);
  const mx = f => t => { const p = f(t); return [400 - p[0], p[1]]; };
  const side = (col, tf) => [
    { kind: 'p', color: 'yellow', label: 'TW', pos: tf(GK) }, { kind: 'p', color: col, label: 'W', pos: tf(at(W)) },
    { kind: 'p', color: col, label: '2', pos: tf(at([226, 172])) }, { kind: 'p', color: col, label: '3', pos: tf(at([240, 188])) },
    { kind: 'p', color: col, label: '1', pos: tf(A), op }];
  const arrows = (g, f) => {
    arrow(g, 'drib', [f([220, 148]), f([252, 139])]); arrow(g, 'pass', [f([262, 133]), f([298, 68])]); arrow(g, 'run', [f([264, 140]), f([314, 116])]);
    arrow(g, 'pass', [f([303, 68]), f([320, 104])]); arrow(g, 'shot', [f([334, 106]), f([396, 97])]);
  };
  return {
    loop, vb: '-14 -12 428 216', hall: true, scale: 1.3,
    statics: g => { arrows(g, p => p); arrows(g, p => [400 - p[0], p[1]]); txt(g, 200, 76, 'Danach: andere Seite', 7); },
    hud: t => {
      const h = t < .9 ? { txt: 'Andribbeln Richtung Tor', col: COL.blue } : t < 1.85 ? { txt: 'Pass zur Wand, steil gehen', col: '#fff' } : t < 2.6 ? { txt: 'Abschluss!', col: COL.orange } : { txt: 'Ball holen, andere Seite anstellen', col: COL.green };
      if (t >= 2.55 && t < 3.4) h.big = 'TOR!'; return h;
    },
    actors: [...side('blue', f => f), ...side('red', mx), { kind: 'ball', pos: ball, op }, { kind: 'ball', pos: mx(ball), op }]
  };
}

/* ---------- Aufdrehen und Schießen ---------- */
function A_aufdrehen() {
  const loop = 8, PS = [244, 100], DS = [318, 96];
  const dreh = o => [[o, 318, 96], [o + .6, 312, 96], [o + .8, 312, 96], [o + 1.3, 318, 108], [o + 1.75, 322, 110], [o + 1.9, 322, 110], [o + 2.7, 278, 128], [o + 3.3, 240, 118], [o + 3.6, 244, 100]];
  const pass = o => [[o, 244, 100], [o + 1.9, 244, 100], [o + 2.7, 282, 78], [o + 3.6, 318, 96]];
  const X = kf([...pass(0), ...dreh(4), [loop, 244, 100]]);
  const Y = kf([...dreh(0), ...pass(4), [loop, 318, 96]]);
  const parts = [];
  [0, 4].forEach(o => parts.push([o + .3, at([250, 100])], [o + .8, mv([250, 100], [305, 96], o + .3, o + .8)], [o + 1.35, ospline([[305, 96], [307, 109], [318, 117], [328, 114]], o + .8, o + 1.35)],
    [o + 1.75, mv([328, 114], [398, 92], o + 1.35, o + 1.75, 'lin')], [o + 1.9, mv([398, 92], [405, 92], o + 1.75, o + 1.9)], [o + 3.0, at([405, 92])], [o + 4, at([250, 100])]));
  const ball = seq(parts);
  const bop = k1([[0, 1], [2.6, 1], [3.0, 0], [3.1, 0], [3.6, 1], [6.6, 1], [7.0, 0], [7.1, 0], [7.6, 1], [loop, 1]]);
  const GK = kf([[0, 391, 100], [1.4, 391, 100], [1.7, 393, 108], [2.6, 393, 108], [3.6, 391, 100], [5.4, 391, 100], [5.7, 393, 108], [6.6, 393, 108], [7.6, 391, 100], [loop, 391, 100]]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'pass', [[254, 100], [300, 96]]); arrow(g, 'drib', [[306, 101], [311, 112], [324, 115]]); arrow(g, 'shot', [[334, 112], [396, 93]]);
      [[236, 92], [231, 98], [237, 105]].forEach(p => ballIcon(g, p[0], p[1]));
      txt(g, 252, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const u = t % 4;
      const h = u < .8 ? { txt: 'Pass in den Fuß', col: '#fff' } : u < 1.35 ? { txt: 'Aufdrehen mit der Annahme', col: COL.yellow } : u < 2.6 ? { txt: 'Schuss aufs Tor!', col: COL.orange } : { txt: 'Rollen tauschen', col: COL.blue };
      h.score = 'TORE ' + ((t >= 1.9) + (t >= 5.9)); if (u >= 1.9 && u < 2.6) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '3', pos: at([226, 176]) }, { kind: 'p', color: 'red', label: '4', pos: at([242, 176]) }, { kind: 'p', color: 'red', label: '5', pos: at([234, 191]) },
      { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '1', pos: X }, { kind: 'p', color: 'red', label: '2', pos: Y }, { kind: 'ball', pos: ball, op: bop }]
  };
}


/* ---------- Bibliothek: 1 gegen 1 und Spielform ---------- */
// Weitere Übungen: 1 gegen 1 und Spielformen (Halle)

const fadeOp = (a, b, c, d, loop) => k1([[0, 1], [a, 1], [b, 0], [c, 0], [d, 1], [loop, 1]]);

/* ---------- Linien-Duell ---------- */
function A_linienduell() {
  const loop = 6;
  const field = (yc, off, flip) => {
    const X = x => (flip ? 220 - x : x);
    const P = pts => kf(pts.map(([t, x, y]) => [t, X(x), y]));
    const att = P([[0, 28, yc], [.8, 28, yc], [1.6, 70, yc], [2.2, 100, yc - 2], [2.5, 104, yc + 8], [2.8, 112, yc - 10], [3.6, 180, yc - 8], [4.0, 190, yc - 8], [4.6, 190, yc - 8], [4.61, 28, yc], [loop, 28, yc]]);
    const def = P([[0, 192, yc], [.3, 192, yc], [1.6, 140, yc], [2.2, 120, yc], [2.5, 122, yc + 6], [2.8, 120, yc + 8], [3.6, 150, yc + 6], [4.6, 152, yc + 6], [4.61, 192, yc], [loop, 192, yc]]);
    const bA = ballOf(att, 5.5);
    const ball = seq([[.3, at([X(186), yc])], [.8, mv([X(186), yc], [X(34), yc], .3, .8)], [3.9, bA], [4.6, at(bA(3.89))], [99, at([X(186), yc])]]);
    const op = fadeOp(4.2, 4.6, 5.4, 6, loop);
    const w = t => ((t + off) % loop + loop) % loop;
    const ac = flip ? 'blue' : 'red', dc = flip ? 'red' : 'blue';
    return {
      wait: [{ kind: 'p', color: 'red', label: '2', pos: at([12, yc]) }, { kind: 'p', color: 'blue', label: '2', pos: at([208, yc]) }],
      play: [{ kind: 'p', color: dc, label: '1', pos: t => def(w(t)), op: t => op(w(t)) }, { kind: 'p', color: ac, label: '1', pos: t => att(w(t)), op: t => op(w(t)) }],
      ball: { kind: 'ball', pos: t => ball(w(t)), op: t => op(w(t)) }
    };
  };
  const f1 = field(50, 0, false), f2 = field(115, 3, true);
  return {
    loop, vb: '0 -14 220 176',
    statics: g => {
      [[25, 'ROT'], [90, 'BLAU']].forEach(([y]) => {
        zone(g, 35, y, 150, 50); line(g, 35, y, 35, y + 50); line(g, 185, y, 185, y + 50);
        [[35, y], [35, y + 50], [185, y], [185, y + 50]].forEach(p => cone(g, p[0], p[1]));
      });
      arrow(g, 'pass', [[182, 50], [40, 50]]); arrow(g, 'drib', [[44, 52], [96, 50], [106, 58], [114, 42], [176, 42]]);
      txt(g, 110, 156, '15 × 5 m · 3 Felder nebeneinander', 6);
    },
    hud: t => {
      const h = t < .8 ? { txt: 'Pass zum Gegner', col: '#fff' } : t < 2.3 ? { txt: 'Andribbeln mit Tempo', col: COL.red } : t < 2.9 ? { txt: 'Finte!', col: COL.yellow } : t < 4.4 ? { txt: 'Über die Linie, Sohle drauf', col: COL.green } : { txt: 'Nächstes Paar', col: COL.blue };
      h.score = 'ROT ' + (t >= 4.0 ? 1 : 0) + ' : ' + (t >= 1.0 ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [...f1.wait, ...f2.wait, ...f1.play, ...f2.play, f1.ball, f2.ball]
  };
}

/* ---------- Rücken zum Gegner ---------- */
function A_abschirmen() {
  const loop = 6;
  const A = kf([[0, 98, 100], [.7, 98, 100], [1.2, 96, 100], [1.6, 104, 86], [2.2, 130, 70], [3.2, 180, 60], [3.6, 196, 58], [4.3, 196, 58], [4.31, 98, 100], [loop, 98, 100]]);
  const D = kf([[0, 114, 100], [.7, 114, 100], [1.2, 110, 112], [1.6, 112, 108], [2.2, 128, 90], [3.2, 166, 76], [3.6, 172, 74], [4.3, 172, 74], [4.31, 114, 100], [loop, 114, 100]]);
  const bA = ballOf(A, 5.5);
  const ball = seq([[.2, at([37, 100])], [.7, mv([37, 100], [91, 100], .2, .7)], [1.2, at([91, 100])], [1.6, mv([91, 100], bA(1.6), 1.2, 1.6)], [3.6, bA], [4.3, at(bA(3.59))], [99, at([37, 100])]]);
  const op = fadeOp(3.8, 4.3, 5.2, 5.8, loop);
  return {
    loop, vb: '0 -14 220 210',
    statics: g => {
      zone(g, 20, 30, 170, 140);
      gate(g, 180, 60, 'v', 12); gate(g, 180, 140, 'v', 12);
      arrow(g, 'pass', [[40, 100], [86, 100]]); arrow(g, 'drib', [[100, 92], [118, 74], [176, 61]]); arrow(g, 'run', [[120, 104], [160, 82]]);
      txt(g, 196, 40, 'TOR 1', 5.5, 'end'); txt(g, 196, 166, 'TOR 2', 5.5, 'end');
      txt(g, 105, 188, 'je 3 Kinder: Passgeber, Angreifer, Verteidiger', 6);
    },
    hud: t => t < .7 ? { txt: 'Pass in den Fuß', col: '#fff' } : t < 1.3 ? { txt: 'Abschirmen: Körper dazwischen', col: COL.red } : t < 2.3 ? { txt: 'Aufdrehen, weg vom Gegner', col: COL.yellow } : t < 4.2 ? { txt: 'Durchs Hütchentor = Punkt', col: COL.green } : { txt: 'Rollen tauschen', col: COL.blue },
    actors: [{ kind: 'p', color: 'yellow', label: 'P', pos: at([30, 100]) }, { kind: 'p', color: 'red', label: '2', pos: at([36, 150]) },
      { kind: 'p', color: 'blue', label: '1', pos: D, op }, { kind: 'p', color: 'red', label: '1', pos: A, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Ballräuber ---------- */
function A_ballraeuber() {
  const loop = 8;
  const D1 = spline([[150, 58], [170, 88], [165, 120], [152, 142], [140, 148], [132, 128], [139, 95], [143, 72]], loop);
  const R1 = spline([[130, 100], [146, 112], [150, 128], [138, 152], [122, 142], [118, 118], [122, 104], [126, 96]], loop);
  const bD = ballOf(D1, 5.5), bR = ballOf(R1, 5.5);
  const ball = seq([[2.0, bD], [2.3, mv(bD(2.0), bR(2.3), 2.0, 2.3)], [6.0, bR], [6.3, mv(bR(6.0), bD(6.3), 6.0, 6.3)], [99, bD]]);
  const orb = (cx, cy, r, dir, p0) => t => { const a = p0 + dir * 2 * Math.PI * t / loop; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const orbBall = (cx, cy, r, dir, p0) => t => { const a = p0 + dir * 2 * Math.PI * t / loop; return [cx + r * Math.cos(a) - Math.sin(a) * dir * 5.5, cy + r * Math.sin(a) + Math.cos(a) * dir * 5.5]; };
  const O = [[240, 60, 28, 1, 0, '3'], [250, 145, 26, -1, 0, '4'], [250, 145, 26, -1, Math.PI, '5'], [275, 100, 10, 1, 0, '6']];
  const robbers = [[240, 60, 28, 1, -1.0, '7'], [250, 145, 26, -1, 1.1, '8']];
  const off = p => [p[0] + 8, p[1] - 10];
  // Leibchen wandert beim Ballgewinn zum neuen Räuber
  const card = t => {
    if (t < 2.0 || t >= 6.4) return off(R1(t));
    if (t < 2.4) { const u = (t - 2.0) / .4, a = off(R1(t)), b = off(D1(t)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    if (t < 6.0) return off(D1(t));
    const u = (t - 6.0) / .4, a = off(D1(t)), b = off(R1(t)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  };
  const actors = [];
  O.forEach(([cx, cy, r, d, p0, l]) => actors.push({ kind: 'p', color: 'blue', label: l, pos: orb(cx, cy, r, d, p0) }));
  robbers.forEach(([cx, cy, r, d, p0, l]) => actors.push({ kind: 'p', color: 'blue', label: l, pos: orb(cx, cy, r, d, p0) }));
  actors.push({ kind: 'p', color: 'blue', label: '1', pos: D1 }, { kind: 'p', color: 'blue', label: '2', pos: R1 });
  robbers.forEach(([cx, cy, r, d, p0]) => { const f = orb(cx, cy, r, d, p0); actors.push({ kind: 'card', pos: t => off(f(t)), fill: () => COL.yellow }); });
  actors.push({ kind: 'card', pos: card, fill: () => COL.yellow });
  O.forEach(([cx, cy, r, d, p0]) => actors.push({ kind: 'ball', pos: orbBall(cx, cy, r, d, p0) }));
  actors.push({ kind: 'ball', pos: ball });
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 286, 176, '20 × 20 m', 6, 'end'); txt(g, 114, 176, 'GELB = RÄUBER', 6, 'start');
    },
    hud: t => t < 2.0 ? { txt: 'Räuber jagt den Ball', col: COL.yellow } : t < 2.8 ? { txt: 'Geklaut! Leibchen wechselt', col: COL.red } : t < 6.0 ? { txt: 'Jetzt jagt Nummer 1 den Ball', col: COL.yellow } : t < 6.8 ? { txt: 'Zurückerobert!', col: COL.green } : { txt: 'Ball eng am Fuß, Kopf hoch', col: COL.blue },
    actors
  };
}

/* ---------- Duell aus der Ecke ---------- */
function A_eckenduell() {
  const loop = 7;
  const R = kf([[0, 214, 26], [.3, 214, 26], [1.4, 270, 80], [2.2, 300, 96], [2.6, 306, 88], [2.9, 318, 110], [3.3, 334, 116], [4.4, 338, 118], [4.41, 214, 26], [loop, 214, 26]]);
  const B = kf([[0, 382, 182], [.3, 382, 182], [1.4, 352, 140], [2.2, 330, 112], [2.6, 330, 100], [2.9, 330, 90], [3.3, 334, 98], [4.4, 338, 100], [4.41, 382, 182], [loop, 382, 182]]);
  const GK = kf([[0, 391, 100], [3.3, 391, 100], [3.65, 392, 90], [4.6, 392, 90], [6.2, 391, 100], [loop, 391, 100]]);
  const bR = ballOf(R, 5.5);
  const ball = seq([[.3, at([300, 182])], [1.4, mv([300, 182], bR(1.4), .3, 1.4)], [3.3, bR], [3.65, mv(bR(3.29), [398, 110], 3.3, 3.65, 'lin')], [3.8, mv([398, 110], [405, 111], 3.65, 3.8)], [4.6, at([405, 111])], [99, at([300, 182])]]);
  const op = fadeOp(4.2, 4.6, 6.4, 7, loop);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'pass', [[298, 178], [274, 92]]); arrow(g, 'run', [[219, 31], [262, 72]]); arrow(g, 'run', [[376, 176], [356, 146]]);
      arrow(g, 'drib', [[278, 84], [300, 94], [308, 90], [320, 110]]); arrow(g, 'shot', [[338, 117], [396, 110]]);
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const h = t < 1.4 ? { txt: 'Pass vom Trainer: Los!', col: COL.orange } : t < 2.4 ? { txt: 'Rot nimmt mit, Blau kommt', col: COL.red } : t < 3.3 ? { txt: 'Finte und vorbei!', col: COL.yellow } : t < 4.6 ? { txt: 'Abschluss flach ins Eck!', col: COL.orange } : { txt: 'Nächstes Paar', col: COL.blue };
      h.score = t >= 3.7 ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU'; if (t >= 3.7 && t < 4.5) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '2', pos: at([206, 44]) }, { kind: 'p', color: 'red', label: '3', pos: at([206, 60]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([366, 192]) }, { kind: 'p', color: 'blue', label: '3', pos: at([350, 192]) },
      { kind: 'coach', label: 'T', pos: at([300, 192]) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'blue', label: '1', pos: B, op }, { kind: 'p', color: 'red', label: '1', pos: R, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- 2 gegen 2 auf Linientore ---------- */
function A_linientore() {
  const loop = 7;
  const field = (x0, off, flip) => {
    const P = pts => kf(pts.map(([t, x, y]) => [t, x0 + x, flip ? 200 - y : y]));
    const R1 = P([[0, 40, 62], [1.3, 50, 98], [2.0, 54, 104], [4.6, 56, 108], [4.61, 40, 62], [loop, 40, 62]]);
    const R2 = P([[0, 86, 70], [1.3, 92, 100], [1.8, 98, 118], [2.3, 108, 140], [3.1, 104, 176], [3.5, 102, 192], [4.6, 102, 192], [4.61, 86, 70], [loop, 86, 70]]);
    const B1 = P([[0, 50, 130], [1.3, 50, 118], [2.0, 60, 124], [4.6, 62, 126], [4.61, 50, 130], [loop, 50, 130]]);
    const B2 = P([[0, 90, 150], [1.3, 92, 142], [1.8, 88, 138], [2.3, 86, 148], [3.1, 90, 160], [3.5, 94, 168], [4.6, 94, 168], [4.61, 90, 150], [loop, 90, 150]]);
    const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5);
    const ball = seq([[1.3, b1], [1.8, mv(b1(1.29), b2(1.8), 1.3, 1.8)], [3.5, b2], [4.6, at(b2(3.49))], [99, at(b1(0))]]);
    const op = fadeOp(4.2, 4.6, 6.4, 7, loop);
    const w = t => ((t + off) % loop + loop) % loop;
    const ac = flip ? 'blue' : 'red', dc = flip ? 'red' : 'blue';
    const W = f => t => f(w(t)), O = t => op(w(t));
    return [{ kind: 'p', color: dc, label: '1', pos: W(B1), op: O }, { kind: 'p', color: dc, label: '2', pos: W(B2), op: O },
      { kind: 'p', color: ac, label: '1', pos: W(R1), op: O }, { kind: 'p', color: ac, label: '2', pos: W(R2), op: O }, { kind: 'ball', pos: W(ball), op: O }];
  };
  const F = [[10, 0, false, 'FELD 3'], [140, 2.3, true, 'FELD 2'], [270, 4.6, false, 'FELD 1 · KÖNIGSFELD']];
  const all = F.map(([x0, off, fl]) => field(x0, off, fl));
  const actors = [];
  all.forEach(a => actors.push(...a.slice(0, 4))); all.forEach(a => actors.push(a[4]));
  return {
    loop, vb: '-14 -40 428 262', hall: true, scale: 1.3,
    statics: g => {
      F.forEach(([x0, , , l]) => {
        zone(g, x0, 15, 120, 170); line(g, x0, 15, x0 + 120, 15); line(g, x0, 185, x0 + 120, 185);
        [[x0, 15], [x0 + 120, 15], [x0, 185], [x0 + 120, 185]].forEach(p => cone(g, p[0], p[1]));
        txt(g, x0 + 60, 217, l, 10);
      });
      arrow(g, 'pass', [[51, 104], [95, 122]]); arrow(g, 'drib', [[101, 124], [118, 142], [114, 176], [112, 190]]);
    },
    hud: t => t < 1.6 ? { txt: '2 gegen 2: Mitspieler suchen', col: COL.red } : t < 3.6 ? { txt: 'Über die Linie dribbeln = Tor', col: COL.green } : t < 5.4 ? { txt: 'Sieger steigen ein Feld auf', col: COL.yellow } : { txt: 'Nach 3 Minuten wechseln', col: COL.blue },
    actors
  };
}

/* ---------- Banden-Fußball ---------- */
function A_bandenfussball() {
  const loop = 7;
  const R1 = kf([[0, 236, 146], [1.2, 276, 152], [2.0, 282, 150], [4.6, 286, 146], [4.61, 236, 146], [loop, 236, 146]]);
  const R2 = kf([[0, 260, 80], [1.2, 300, 100], [2.0, 336, 140], [2.4, 344, 144], [4.6, 348, 140], [4.61, 260, 80], [loop, 260, 80]]);
  const R3 = kf([[0, 226, 60], [1.2, 250, 64], [2.4, 286, 80], [4.6, 290, 84], [4.61, 226, 60], [loop, 226, 60]]);
  const B1 = kf([[0, 320, 150], [1.2, 302, 150], [2.0, 304, 152], [4.6, 306, 156], [4.61, 320, 150], [loop, 320, 150]]);
  const B2 = kf([[0, 330, 80], [1.2, 318, 96], [2.0, 330, 110], [4.6, 332, 112], [4.61, 330, 80], [loop, 330, 80]]);
  const B3 = kf([[0, 362, 96], [2.0, 366, 104], [2.6, 370, 116], [4.6, 370, 116], [4.61, 362, 96], [loop, 362, 96]]);
  const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5);
  const ball = seq([[1.2, b1], [1.55, mv(b1(1.19), [308, 196], 1.2, 1.55, 'lin')], [2.0, mv([308, 196], b2(2.0), 1.55, 2.0)], [2.4, b2],
    [2.75, mv(b2(2.39), [381, 108], 2.4, 2.75, 'lin')], [3.0, mv([381, 108], [370, 92], 2.75, 3.0)], [4.6, at([370, 92])], [99, at(b1(0))]]);
  const op = fadeOp(4.2, 4.6, 6.4, 7, loop);
  const bench = (g, x) => { el('rect', { x, y: 78, width: 8, height: 44, rx: 2, fill: '#8a5a2b', stroke: '#5e3b1a', 'stroke-width': 1 }, g); };
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      bench(g, 206); bench(g, 384);
      txt(g, 374, 72, 'LANGBANK = TOR', 5.5, 'end');
      arrow(g, 'drib', [[242, 146], [272, 151]]); arrow(g, 'pass', [[282, 154], [306, 194]]); arrow(g, 'pass', [[310, 194], [338, 148]]);
      arrow(g, 'run', [[266, 84], [330, 136]]); arrow(g, 'shot', [[350, 140], [380, 110]]);
      txt(g, 210, 206, 'Zweites Spiel in der anderen Hallenhälfte', 6, 'start');
    },
    hud: t => {
      const h = t < 1.2 ? { txt: 'Rot dribbelt an', col: COL.red } : t < 2.0 ? { txt: 'Pass über die Bande', col: '#fff' } : t < 2.75 ? { txt: 'Mitnehmen und schießen', col: COL.yellow } : t < 4.6 ? { txt: 'Treffer an die Bank = Tor', col: COL.orange } : { txt: 'Blau spielt weiter', col: COL.blue };
      h.score = t >= 2.75 ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU'; if (t >= 2.75 && t < 3.8) h.big = 'TOR!'; return h;
    },
    actors: [{ kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'blue', label: '2', pos: B2, op }, { kind: 'p', color: 'blue', label: '3', pos: B3, op },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'p', color: 'red', label: '3', pos: R3, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Umschalt-Spiel ---------- */
function A_umschalten() {
  const loop = 8;
  const R1 = kf([[0, 236, 100], [1.4, 290, 100], [1.8, 296, 100], [2.4, 298, 108], [3.6, 290, 118], [5.6, 280, 120], [5.61, 236, 100], [loop, 236, 100]]);
  const R2 = kf([[0, 240, 44], [1.4, 300, 52], [2.0, 322, 64], [3.0, 312, 60], [5.6, 300, 60], [5.61, 240, 44], [loop, 240, 44]]);
  const R3 = kf([[0, 240, 156], [1.4, 298, 150], [2.0, 308, 132], [2.8, 286, 124], [3.6, 240, 106], [4.4, 236, 118], [5.6, 226, 130], [5.61, 240, 156], [loop, 240, 156]]);
  const B1 = kf([[0, 318, 88], [1.4, 304, 84], [2.0, 306, 76], [2.6, 292, 84], [3.4, 266, 96], [3.8, 258, 100], [5.6, 246, 100], [5.61, 318, 88], [loop, 318, 88]]);
  const B2 = kf([[0, 330, 128], [1.4, 322, 140], [2.0, 322, 148], [2.8, 300, 156], [3.6, 268, 156], [4.0, 256, 154], [4.6, 232, 152], [5.0, 212, 150], [5.6, 204, 150], [5.61, 330, 128], [loop, 330, 128]]);
  const GK = kf([[0, 391, 100], [1.4, 391, 96], [2.6, 388, 100], [loop, 391, 100]]);
  const bR1 = ballOf(R1, 5.5), bB1 = ballOf(B1, 5.5), bB2 = ballOf(B2, 5.5);
  const ball = seq([[1.8, bR1], [2.1, mv(bR1(1.79), bB1(2.1), 1.8, 2.1)], [3.8, bB1], [4.15, mv(bB1(3.79), bB2(4.15), 3.8, 4.15)], [5.2, bB2], [6.1, at(bB2(5.19))], [99, at(bR1(0))]]);
  const op = fadeOp(5.6, 6.1, 7.4, 8, loop);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      gate(g, 212, 50, 'v', 12); gate(g, 212, 150, 'v', 12);
      arrow(g, 'drib', [[242, 100], [286, 100]]); arrow(g, 'drib', [[300, 82], [266, 96]]); arrow(g, 'pass', [[256, 104], [254, 146]]); arrow(g, 'drib', [[250, 152], [216, 150]]);
      txt(g, 226, 34, 'KONTERTOR', 5.5, 'start'); txt(g, 226, 172, 'KONTERTOR', 5.5, 'start');
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => {
      const h = t < 1.8 ? { txt: 'Rot greift an: 3 gegen 2', col: COL.red } : t < 2.5 ? { txt: 'Ballgewinn Blau!', col: COL.blue } : t < 4.0 ? { txt: 'Umschalten: Konter 2 gegen 1', col: COL.yellow } : t < 5.8 ? { txt: 'Durchs Hütchentor = Punkt', col: COL.green } : { txt: 'Neuer Angriff', col: COL.red };
      h.score = t >= 5.0 ? 'ROT 0 : 1 BLAU' : 'ROT 0 : 0 BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'p', color: 'red', label: '3', pos: R3, op },
      { kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'blue', label: '2', pos: B2, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Endzonen-Spiel ---------- */
function A_endzone() {
  const loop = 7;
  const R1 = kf([[0, 248, 100], [1.0, 268, 104], [2.0, 280, 100], [4.4, 284, 98], [4.41, 248, 100], [loop, 248, 100]]);
  const R2 = kf([[0, 276, 46], [1.0, 286, 42], [1.5, 294, 44], [2.2, 300, 48], [4.4, 304, 50], [4.41, 276, 46], [loop, 276, 46]]);
  const R3 = kf([[0, 300, 156], [1.2, 316, 160], [2.0, 346, 150], [2.6, 372, 130], [2.9, 376, 128], [4.4, 378, 126], [4.41, 300, 156], [loop, 300, 156]]);
  const B1 = kf([[0, 296, 104], [1.0, 288, 108], [2.0, 296, 90], [4.4, 300, 88], [4.41, 296, 104], [loop, 296, 104]]);
  const B2 = kf([[0, 326, 64], [1.5, 316, 62], [2.2, 324, 50], [4.4, 326, 52], [4.41, 326, 64], [loop, 326, 64]]);
  const B3 = kf([[0, 332, 134], [1.2, 334, 140], [2.0, 342, 128], [2.6, 352, 124], [4.4, 354, 124], [4.41, 332, 134], [loop, 332, 134]]);
  const b1 = ballOf(R1, 5.5), b2 = ballOf(R2, 5.5), b3 = ballOf(R3, 5.5);
  const ball = seq([[1.0, b1], [1.5, mv(b1(.99), b2(1.5), 1.0, 1.5)], [2.2, b2], [2.6, mv(b2(2.19), b3(2.6), 2.2, 2.6)], [2.9, b3], [4.4, at(b3(2.89))], [99, at(b1(0))]]);
  const op = fadeOp(4.0, 4.4, 6.4, 7, loop);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      el('rect', { x: 204, y: 10, width: 30, height: 180, fill: 'rgba(236,68,82,.16)', stroke: 'rgba(236,68,82,.7)', 'stroke-width': .9, 'stroke-dasharray': '4 3' }, g);
      el('rect', { x: 362, y: 10, width: 30, height: 180, fill: 'rgba(58,130,255,.16)', stroke: 'rgba(58,130,255,.7)', 'stroke-width': .9, 'stroke-dasharray': '4 3' }, g);
      [[204, 10], [234, 10], [204, 190], [234, 190], [362, 10], [392, 10], [362, 190], [392, 190]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 219, 104, 'ZONE', 5.5); txt(g, 377, 74, 'ZONE', 5.5);
      arrow(g, 'pass', [[273, 102], [290, 52]]); arrow(g, 'run', [[306, 160], [342, 152], [368, 134]]); arrow(g, 'pass', [[306, 54], [372, 126]]);
      txt(g, 210, 206, 'Zweites Spiel in der anderen Hallenhälfte', 6, 'start');
    },
    hud: t => {
      const h = t < 1.0 ? { txt: 'Rot baut auf', col: COL.red } : t < 2.2 ? { txt: 'Freilaufen in die Endzone', col: COL.yellow } : t < 2.9 ? { txt: 'Pass in den Lauf', col: '#fff' } : t < 4.2 ? { txt: 'Sohle drauf = Punkt', col: COL.green } : { txt: 'Blau startet', col: COL.blue };
      h.score = t >= 2.9 ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU'; if (t >= 2.9 && t < 3.9) h.big = 'PUNKT!'; return h;
    },
    actors: [{ kind: 'p', color: 'blue', label: '1', pos: B1, op }, { kind: 'p', color: 'blue', label: '2', pos: B2, op }, { kind: 'p', color: 'blue', label: '3', pos: B3, op },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'p', color: 'red', label: '3', pos: R3, op }, { kind: 'ball', pos: ball, op }]
  };
}


function A_abpraller() {
  const L = 12;
  const C1 = [50, 60], N1 = [.63, .777], AX1 = [.777, -.63];          // Bank 1, Fläche zeigt zur Schussposition
  const HIT = [C1[0] + N1[0] * 3.5, C1[1] + N1[1] * 3.5], SHOT = [71, 94];
  const SLALOM = [[94, 180], [104, 164], [114, 176], [124, 188], [134, 176], [144, 164], [154, 176], [164, 188], [176, 176], [180, 160]];
  const P = seq([
    [0.8, kf([[0, 176, 40], [.8, 156, 40]])],
    [1.5, kf([[.8, 156, 40], [1.5, 123, 40]])],
    [2.25, kf([[1.5, 123, 40], [1.6, 121, 40], [2.25, 78, 40]])],
    [3.7, ospline([[78, 40], [88, 54], [94, 72], [88, 86]], 2.25, 3.7)],
    [4.3, kf([[3.7, 88, 86], [4.3, 78, 96]])],
    [5.5, kf([[4.3, 78, 96], [4.7, 72, 100], [5.5, 22, 124]])],
    [6.7, ospline([[22, 124], [28, 156], [46, 180], [74, 188], [94, 180]], 5.5, 6.7)],
    [8.7, ospline(SLALOM, 6.7, 8.7)],
    [10, kf([[8.7, 180, 160], [9.2, 162, 128], [9.7, 154, 92], [10, 158, 70]])],
    [99, kf([[10, 158, 70], [11, 176, 40], [L, 176, 40]])]
  ]);
  const bP = ballOf(P, 5.5);
  const ball = seq([
    [.8, bP], [1.15, mv(bP(.79), [136, 1], .8, 1.15, 'lin')], [1.5, mv([136, 1], bP(1.5), 1.15, 1.5)],
    [1.55, bP], [1.9, mv(bP(1.54), [96, 1], 1.55, 1.9, 'lin')], [2.25, mv([96, 1], bP(2.25), 1.9, 2.25)],
    [3.7, bP], [4.0, mv(bP(3.69), HIT, 3.7, 4.0, 'lin')], [4.35, mv(HIT, SHOT, 4.0, 4.35)],
    [4.6, mv(SHOT, [-1, 110], 4.35, 4.6, 'lin')], [4.75, mv([-1, 110], [-5, 110.5], 4.6, 4.75)], [5.0, at([-5, 110.5])],
    [5.5, mv([-5, 110.5], bP(5.5), 5.0, 5.5)],
    [8.7, bP], [9.1, mv(bP(8.69), [181, 104], 8.7, 9.1)], [9.4, at([181, 104])], [10, mv([181, 104], bP(10), 9.4, 10)],
    [11, bP], [99, mv(bP(10.99), bP(0), 11, 11.6)]
  ]);
  const runner = (off, label) => {
    const w = t => ((t + off) % L + L) % L;
    return [{ kind: 'p', color: 'blue', label, pos: t => P(w(t)) }, { kind: 'ball', pos: t => ball(w(t)) }];
  };
  const A = runner(0, '1'), B = runner(L / 2, '2');
  const GK = kf([[0, 8, 100], [4.3, 8, 100], [4.6, 9, 88], [5.3, 9, 88], [6, 8, 100], [10.3, 8, 100], [10.6, 9, 88], [11.3, 9, 88], [L, 8, 100]]);
  const benchAt = (g, c, a, len) => el('rect', { x: -len / 2, y: -3, width: len, height: 6, rx: 1.5, fill: '#8a5a2b', stroke: '#5e3b1a', 'stroke-width': 1, transform: `translate(${c[0]},${c[1]}) rotate(${a})` }, g);
  return {
    loop: L, vb: '-14 -32 228 240', hall: true,
    statics: g => {
      el('rect', { x: -14, y: -11, width: 228, height: 7, fill: '#3a3f4b' }, g); txt(g, 210, -5.6, 'BANDE / HALLENWAND', 4.6, 'end', 'rgba(255,255,255,.85)');
      [96, 116, 136, 156].forEach(x => cone(g, x, 22)); [104, 124, 144, 164].forEach(x => cone(g, x, 176));
      benchAt(g, C1, Math.atan2(AX1[1], AX1[0]) * 180 / Math.PI, 36); benchAt(g, [58, 152], 45, 40);
      txt(g, 26, 52, 'BANK', 5); txt(g, 84, 150, 'BANK', 5, 'start');
      el('path', { d: 'M170,72 L192,72 L192,120 L170,120', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .9 }, g); txt(g, 181, 66, '2. TOR', 5);
      arrow(g, 'pass', [[150, 37], [137, 5]]); arrow(g, 'pass', [[135, 5], [121, 36]]); arrow(g, 'pass', [[114, 37], [97, 5]]); arrow(g, 'pass', [[95, 5], [84, 38]]);
      arrow(g, 'drib', [[82, 46], [92, 63], [91, 80]]); arrow(g, 'pass', [[83, 87], [58, 66]]); arrow(g, 'shot', [[66, 96], [4, 109]]);
      arrow(g, 'drib', [[25, 132], [31, 160], [48, 180], [76, 186]]); curve(g, ospline(SLALOM, 0, 1));
      arrow(g, 'pass', [[181, 152], [182, 112]]); arrow(g, 'pass', [[176, 101], [162, 76]]); arrow(g, 'drib', [[161, 64], [171, 48]]);
      txt(g, -8, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => t < 2.25 ? { txt: 'Wand-Slalom: Ball an die Bande', col: '#fff' } : t < 3.7 ? { txt: 'Zur Mitte dribbeln', col: COL.blue } : t < 4.35 ? { txt: 'Pass gegen die Bank', col: COL.yellow }
      : t < 5.3 ? { txt: 'Abpraller direkt aufs Tor!', col: COL.orange, big: t >= 4.65 ? 'TOR!' : '' } : t < 6.7 ? { txt: 'Eigenen Ball holen, hinten herum', col: COL.blue } : t < 8.7 ? { txt: 'Slalom durch die Hütchen', col: COL.violet }
      : t < 10 ? { txt: 'Pass zum 2. Tor, Ball kommt zurück', col: '#fff' } : { txt: 'An der Wand wieder anstellen', col: COL.green },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK }, { kind: 'p', color: 'green', label: 'P', pos: at([182, 96]) },
      { kind: 'p', color: 'blue', label: '3', pos: at([198, 28]) }, { kind: 'p', color: 'blue', label: '4', pos: at([200, 52]) },
      { kind: 'ball', pos: at([198, 37]) }, { kind: 'ball', pos: at([200, 61]) },
      A[0], B[0], A[1], B[1]]
  };
}

function A_klatschwechsel() {
  const loop = 8, Y1 = 44, Y2 = 146;
  const fA = y => [46, y], fB = y => [154, y];
  // Gruppe oben: Schritt 2, ein Ball, Kommando „Klatsch!“ oder „Wechsel!“
  const M1 = kf([[0, 100, Y1], [.8, 92, Y1], [1.35, 92, Y1], [1.8, 100, Y1], [2.8, 94, Y1], [3.3, 102, Y1], [3.85, 102, Y1], [4.3, 100, Y1], [4.8, 108, Y1], [5.35, 108, Y1], [5.8, 100, Y1], [6.8, 106, Y1], [7.3, 98, Y1], [7.85, 98, Y1], [loop, 100, Y1]]);
  const b1 = seq([[.3, at(fA(Y1))], [.8, mv(fA(Y1), [86, Y1], .3, .8)], [.85, at([86, Y1])], [1.35, mv([86, Y1], fA(Y1), .85, 1.35)],
    [2.3, at(fA(Y1))], [2.8, mv(fA(Y1), [88, Y1], 2.3, 2.8)], [3.3, ospline([[88, Y1], [94, Y1 + 9], [102, Y1 + 10], [108, Y1]], 2.8, 3.3)], [3.35, at([108, Y1])], [3.85, mv([108, Y1], fB(Y1), 3.35, 3.85)],
    [4.3, at(fB(Y1))], [4.8, mv(fB(Y1), [114, Y1], 4.3, 4.8)], [4.85, at([114, Y1])], [5.35, mv([114, Y1], fB(Y1), 4.85, 5.35)],
    [6.3, at(fB(Y1))], [6.8, mv(fB(Y1), [112, Y1], 6.3, 6.8)], [7.3, ospline([[112, Y1], [106, Y1 + 9], [98, Y1 + 10], [92, Y1]], 6.8, 7.3)], [7.35, at([92, Y1])], [7.85, mv([92, Y1], fA(Y1), 7.35, 7.85)], [99, at(fA(Y1))]]);
  // Gruppe unten: Schritt 3, zwei Bälle, die Mitte läuft entgegen und lässt klatschen
  const u = t => t % 4;
  const M2k = kf([[0, 100, Y2], [.6, 82, Y2], [1.4, 82, Y2], [1.9, 100, Y2], [2.5, 118, Y2], [3.4, 118, Y2], [4, 100, Y2]]);
  const bA2 = seq([[.5, at(fA(Y2))], [.9, mv(fA(Y2), [76, Y2], .5, .9)], [.95, at([76, Y2])], [1.35, mv([76, Y2], fA(Y2), .95, 1.35)], [99, at(fA(Y2))]]);
  const bB2 = seq([[2.4, at(fB(Y2))], [2.8, mv(fB(Y2), [124, Y2], 2.4, 2.8)], [2.85, at([124, Y2])], [3.25, mv([124, Y2], fB(Y2), 2.85, 3.25)], [99, at(fB(Y2))]]);
  const ph = t => Math.floor(t / 2) % 4;
  return {
    loop, vb: '0 -16 200 196',
    statics: g => {
      [Y1, Y2].forEach(y => [40, 100, 160].forEach(x => cone(g, x, y - 12)));
      txt(g, 100, 22, 'SCHRITT 2 · EIN BALL', 5.5); txt(g, 100, 124, 'SCHRITT 3 · ZWEI BÄLLE', 5.5);
      arrow(g, 'pass', [[52, Y1 - 4], [84, Y1 - 4]]); arrow(g, 'pass', [[84, Y1 + 5], [52, Y1 + 5]]); arrow(g, 'pass', [[112, Y1 + 5], [148, Y1 + 5]]);
      txt(g, 68, Y1 + 15, 'KLATSCH', 4.6); txt(g, 130, Y1 + 15, 'WECHSEL', 4.6);
      arrow(g, 'run', [[96, Y2 + 10], [84, Y2 + 10]]); arrow(g, 'run', [[104, Y2 + 10], [116, Y2 + 10]]);
      arrow(g, 'pass', [[52, Y2 - 4], [74, Y2 - 4]]); arrow(g, 'pass', [[148, Y2 - 4], [126, Y2 - 4]]);
      txt(g, 100, 174, 'Abstand je 6 m · 4 Gruppen parallel', 5.5);
    },
    hud: t => { const p = ph(t), k = p % 2 === 0; return { txt: (p < 2 ? 'A' : 'B') + (k ? ' ruft: direkt zurück' : ' ruft: aufdrehen, weiter'), col: k ? COL.yellow : COL.green, score: k ? '„KLATSCH!“' : '„WECHSEL!“' }; },
    actors: [
      { kind: 'p', color: 'blue', label: 'A', pos: at([40, Y1]) }, { kind: 'p', color: 'blue', label: 'B', pos: at([160, Y1]) }, { kind: 'p', color: 'red', label: 'M', pos: M1 },
      { kind: 'p', color: 'blue', label: 'A', pos: at([40, Y2]) }, { kind: 'p', color: 'blue', label: 'B', pos: at([160, Y2]) }, { kind: 'p', color: 'red', label: 'M', pos: t => M2k(u(t)) },
      { kind: 'ball', pos: b1 }, { kind: 'ball', pos: t => bA2(u(t)) }, { kind: 'ball', pos: t => bB2(u(t)) }]
  };
}

function A_ballschule() {
  const T = 2.5, loop = 6 * T;
  // Pendel zu dritt: Durchgang k läuft nach rechts (k gerade) oder links, Technik wechselt alle 2 Durchgänge
  const lane = (y, col, base) => {
    const F = { L: [46, y], R: [154, y] }, BALL = { L: [70, y], R: [130, y] };
    const dirOf = k => (k % 2 === 0 ? 1 : -1), tau = k => Math.floor(k / 2);
    const off = (k) => { const d = dirOf(k), m = tau(k); return m === 0 ? [0, 8] : m === 1 ? [d * 7, 0] : [-d * 7, 0]; };
    const from = k => (dirOf(k) > 0 ? 'L' : 'R'), to = k => (dirOf(k) > 0 ? 'R' : 'L');
    const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
    const bodyStart = k => add(BALL[from(k)], off(k)), bodyEnd = k => add(BALL[to(k)], off(k));
    const players = [0, 1, 2].map(p => {
      const ks = [0, 1, 2, 3, 4, 5].filter(k => k % 3 === p);
      const last = ks[ks.length - 1];
      const init = last === 5 ? bodyEnd(5) : F[from(ks[0])];
      const pts = [[0, init[0], init[1]]];
      const exit = (k, ts) => { const e = bodyEnd(k), f = F[to(k)]; pts.push([ts, e[0], e[1]], [ts + .25, e[0] - (f[0] - e[0]) * .1, y + 25], [ts + .7, f[0], y + 25], [ts + 1.0, f[0], f[1]]); };
      if (last === 5) exit(5, 0);
      ks.forEach(k => {
        const ts = k * T, f = F[from(k)], b = bodyStart(k), e = bodyEnd(k);
        pts.push([ts + .15, f[0], f[1]]);
        if (tau(k) === 1) pts.push([ts + .4, BALL[from(k)][0], y - 13]);
        pts.push([ts + .6, b[0], b[1]], [ts + 2.2, e[0], e[1]]);
        if (k < 5) exit(k, (k + 1) * T);
      });
      const fin = pts[0]; pts.push([loop, fin[1], fin[2]]);
      return kf(pts);
    });
    const ball = t => {
      const k = Math.min(5, Math.floor(t / T)), u = t - k * T, P = players[k % 3];
      if (u < .6) return BALL[from(k)];
      if (u > 2.2) return BALL[to(k)];
      const b = P(t), o = off(k), z = tau(k) === 2 ? 3 * Math.sin(Math.PI * 8 * (u - .6) / 1.6) : 0;
      return [b[0] - o[0], b[1] - o[1] + z];
    };
    return { players: players.map((fn, i) => ({ kind: 'p', color: col, label: String(base + i), pos: fn })), ball: { kind: 'ball', pos: ball } };
  };
  const l1 = lane(48, 'blue', 1), l2 = lane(116, 'red', 4);
  const H = [{ txt: 'Sohle rollt den Ball seitlich', score: '„BALLROLLE!“', col: COL.violet }, { txt: 'Rückwärts, Sohle zieht', score: '„BALL ZIEHEN!“', col: COL.yellow }, { txt: 'Zwischen den Füßen, ganz eng', score: '„ZWISCHEN!“', col: COL.green }];
  return {
    loop, vb: '0 -16 200 182',
    statics: g => { [48, 116].forEach(y => { cone(g, 60, y); cone(g, 140, y); }); txt(g, 100, 156, '8 m · 4 Bahnen à 3 Kinder · Trainer ruft die Technik', 5.5); },
    hud: t => H[Math.min(2, Math.floor(t / (2 * T)))],
    actors: [{ kind: 'coach', label: 'T', pos: at([100, 82]) }, ...l1.players, ...l2.players, l1.ball, l2.ball]
  };
}

function A_luftpost() {
  const loop = 5;
  // Paar: Werfer W wirft von unten, Annehmer A zähmt den Ball, passt flach zurück. dir = Wurfrichtung
  const pair = (x0, y0, dir, col, off) => {
    const X = d => x0 + dir * d;
    const w = t => ((t - off) % loop + loop) % loop;
    const A = kf([[0, X(52), y0], [.6, X(52), y0], [1.2, X(47), y0], [2.4, X(47), y0], [3.2, X(52), y0], [loop, X(52), y0]]);
    const fly = t => { const u = Math.max(0, Math.min(1, (t - .5) / .8)); return [lerp(X(6), X(40), u), y0 - 16 * Math.sin(Math.PI * u)]; };
    const B = seq([[.5, at([X(6), y0])], [1.3, fly], [1.6, kf([[1.3, X(40), y0], [1.45, X(41.5), y0 + 1.2], [1.6, X(40), y0]])],
      [2.4, at([X(40), y0])], [3.0, mv([X(40), y0], [X(7), y0 + 1], 2.4, 3.0)], [3.4, at([X(7), y0 + 1])], [3.9, mv([X(7), y0 + 1], [X(6), y0], 3.4, 3.9)], [99, at([X(6), y0])]]);
    return {
      actors: [{ kind: 'p', color: col, label: 'W', pos: at([x0, y0]) }, { kind: 'p', color: col, label: 'A', pos: t => A(w(t)) }],
      ball: { kind: 'ball', pos: t => B(w(t)) },
      draw: g => {
        let d = '';
        for (let i = 0; i <= 30; i++) { const p = fly(.5 + .8 * i / 30); d += (i ? ' L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }
        el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1, 'stroke-dasharray': '2.5 2', opacity: .8, 'marker-end': 'url(#ahW)' }, g);
        arrow(g, 'pass', [[X(38), y0 + 9], [X(9), y0 + 9]]);
      }
    };
  };
  const P = [pair(118, 64, 1, 'red', 0), pair(288, 64, -1, 'blue', .4), pair(118, 148, 1, 'blue', .8), pair(288, 148, -1, 'red', 1.2)];
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => { P.forEach(p => p.draw(g)); txt(g, 143, 88, 'ca. 5 m', 5.5); txt(g, 206, 192, 'Paare in der ganzen Halle', 5.5, 'start'); },
    hud: t => t < 1.3 ? { txt: 'Wurf von unten, Bauchhöhe', col: COL.yellow } : t < 1.7 ? { txt: 'Annahme mit dem Oberschenkel', col: COL.violet }
      : t < 2.4 ? { txt: 'Ball liegt ruhig: Punkt!', col: COL.green, big: t > 1.75 && t < 2.35 ? '+1' : '' } : t < 3.1 ? { txt: 'Flach zurückpassen', col: COL.blue } : { txt: 'Sohle drauf, aufnehmen, nächster Wurf', col: '#fff' },
    actors: [{ kind: 'coach', label: 'T', pos: at([200, 106]) }, ...P.flatMap(p => p.actors), ...P.map(p => p.ball)]
  };
}

function A_druckannahme() {
  const C = 5, loop = 2 * C;
  const RQ0 = [120, 36], RQ1 = [120, 17], BQ0 = [182, 150], BQ1 = [182, 174];
  // Rot: entgegenkommen, erster Kontakt Richtung Tor, Abschluss, zurück ans Ende der Reihe
  const RA = kf([[0, ...RQ0], [.4, ...RQ0], [1.1, 114, 50], [1.5, 100, 63], [2.4, 70, 88], [2.8, 67, 90], [3.6, 78, 42], [4.3, 100, 20], [4.8, ...RQ1], [C, ...RQ1]]);
  const RI = kf([[C, ...RQ1], [C + 1.0, ...RQ1], [C + 1.8, ...RQ0], [loop, ...RQ0]]);
  const R = w => (w < C ? RA(w) : RI(w));
  // Blau: passt, jagt hinterher, bekommt den Ball vom Torwart, zurück ans Ende der Reihe
  const BA = kf([[0, ...BQ0], [.5, ...BQ0], [1.1, 152, 122], [1.7, 114, 104], [2.4, 86, 104], [2.8, 84, 106], [3.7, 100, 138], [4.3, 132, 168], [4.8, 166, 182], [C, ...BQ1]]);
  const BI = kf([[C, ...BQ1], [C + 1.0, ...BQ1], [C + 1.8, ...BQ0], [loop, ...BQ0]]);
  const D = w => (w < C ? BA(w) : BI(w));
  const rB = ballOf(RA, 5.5), dB = ballOf(BA, 5.5), OFF = [-5, -4];
  const GOAL = [-1, 108], NET = [-5, 108.5], GKH = [12, 96];
  const ballA = seq([
    [.4, at([BQ0[0] + OFF[0], BQ0[1] + OFF[1]])], [1.1, mv([BQ0[0] + OFF[0], BQ0[1] + OFF[1]], rB(1.1), .4, 1.1, 'lin')],
    [2.4, rB], [2.65, mv(rB(2.4), GOAL, 2.4, 2.65, 'lin')], [2.8, mv(GOAL, NET, 2.65, 2.8)], [3.0, at(NET)],
    [3.15, mv(NET, GKH, 3.0, 3.15)], [3.7, mv(GKH, dB(3.7), 3.15, 3.7)], [4.9, dB], [C, mv(dB(4.9), [BQ1[0] + OFF[0], BQ1[1] + OFF[1]], 4.9, C)]
  ]);
  const ballI = t => { const p = BI(t); return [p[0] + OFF[0], p[1] + OFF[1]]; };
  const ball = w => (w < C ? ballA(w) : ballI(w));
  const GK = kf([[0, 8, 100], [2.4, 8, 100], [2.65, 10, 90], [3.0, 10, 90], [3.15, 10, 96], [3.6, 8, 100], [C, 8, 100]]);
  const run = (fn, off) => t => fn(((t + off) % loop + loop) % loop);
  const c = t => t % C;
  return {
    loop, vb: '-14 -32 228 240', hall: true,
    statics: g => {
      el('rect', { x: -14, y: -11, width: 228, height: 7, fill: '#3a3f4b' }, g); txt(g, 210, -5.6, 'HALLENWAND', 4.6, 'end', 'rgba(255,255,255,.85)');
      cone(g, 132, 44); cone(g, 194, 160);
      gate(g, 196, 70, 'v', 9); gate(g, 196, 120, 'v', 9); txt(g, 190, 98, 'KONTERTORE', 4.6, 'end');
      arrow(g, 'pass', [[172, 142], [119, 58]]); arrow(g, 'run', [[172, 138], [150, 120], [96, 98]]);
      arrow(g, 'drib', [[108, 60], [96, 70], [76, 84]]); arrow(g, 'shot', [[64, 92], [3, 107]]);
      txt(g, 140, 30, 'ROT', 5.5, 'start'); txt(g, 197, 193, 'BLAU', 5.5, 'end');
      txt(g, -8, 205, 'Andere Hallenhälfte spiegelverkehrt', 6, 'start');
    },
    hud: t => {
      const u = c(t);
      return u < 1.1 ? { txt: 'Blau passt, Rot kommt entgegen', col: COL.blue } : u < 1.6 ? { txt: 'Erster Kontakt weg vom Gegner', col: COL.red }
        : u < 2.45 ? { txt: 'Blau jagt hinterher', col: COL.blue } : u < 3.1 ? { txt: 'Abschluss!', col: COL.orange, big: u > 2.65 ? 'TOR!' : '' }
          : { txt: 'Torwart rollt zu Blau, nächstes Paar', col: COL.green };
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: t => GK(c(t)) },
      { kind: 'p', color: 'red', label: '1', pos: run(R, 0) }, { kind: 'p', color: 'red', label: '2', pos: run(R, C) },
      { kind: 'p', color: 'blue', label: '1', pos: run(D, 0) }, { kind: 'p', color: 'blue', label: '2', pos: run(D, C) },
      { kind: 'ball', pos: run(ball, 0) }, { kind: 'ball', pos: run(ball, C) }]
  };
}

function A_turmbau() {
  const loop = 15, H = 2.8, SX = 120, WX = 186;
  const team = (y, col, starts, throwAt, hit) => {
    const T = [250, y], S = [[SX, y - 17], [SX, y], [SX, y + 17]];
    const LOOSE = [[228, y - 18], [276, y - 16], [270, y + 20]];
    const lvl = k => [T[0], T[1] - H * (k + 1)];
    const FALL = [[258, y + 8], [266, y - 8], [244, y + 16], [276, y + 10]];
    const BACK0 = 11.5, BACK1 = 13;
    // Kinder: Stapel-Lauf, Kind 0 wirft danach
    const kids = S.map((s, i) => {
      const t0 = starts[i], L = LOOSE[i];
      const pts = [[0, ...s], [t0, ...s], [t0 + 1.0, L[0] - 8, L[1]], [t0 + 1.45, T[0] - 9, T[1]], [t0 + 2.45, ...s]];
      if (i === 0) {
        const wy = y - 6;
        if (hit) pts.push([throwAt - .8, ...s], [throwAt, WX, wy], [throwAt + 1.8, WX, wy], [throwAt + 2.6, 256, y + 14], [throwAt + 4.2, ...s]);
        else pts.push([throwAt - .8, ...s], [throwAt, WX, wy], [throwAt + .2, WX, wy], [throwAt + 1.4, 292, y - 26], [throwAt + 3.2, ...s]);
      }
      pts.push([loop, ...s]);
      return kf(pts);
    });
    // Hütchen: Boden + 3 lose, die auf den Turm kommen
    const cones = [];
    const backFrom = p => mv(p, T, BACK0, BACK1, 'ease');
    cones.push(hit ? seq([[throwAt + .5, at(T)], [throwAt + .8, mv(T, FALL[0], throwAt + .5, throwAt + .8)], [BACK0, at(FALL[0])], [99, mv(FALL[0], T, BACK0, BACK1, 'ease')]]) : at(T));
    LOOSE.forEach((L, i) => {
      const t0 = starts[i], top = lvl(i);
      const parts = [[t0 + 1.0, at(L)], [t0 + 1.45, mv(L, top, t0 + 1.0, t0 + 1.45, 'ease')]];
      if (hit) parts.push([throwAt + .5, at(top)], [throwAt + .8, mv(top, FALL[i + 1], throwAt + .5, throwAt + .8)], [BACK0, at(FALL[i + 1])], [99, mv(FALL[i + 1], L, BACK0, BACK1, 'ease')]);
      else parts.push([BACK0, at(top)], [99, mv(top, L, BACK0, BACK1, 'ease')]);
      cones.push(seq(parts));
    });
    // Ball: liegt bei Kind 0, wird getragen, geworfen
    const K0 = kids[0], hand = t => { const p = K0(t); return [p[0] + 7, p[1]]; }, rest = at([S[0][0] + 7, S[0][1]]);
    const arc = (a, b, t0, t1, h) => t => { const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - h * Math.sin(Math.PI * u)]; };
    const from = [WX + 7, y - 6];
    const ball = hit
      ? seq([[throwAt - .8, rest], [throwAt, hand], [throwAt + .5, arc(from, [T[0] - 3, T[1] - 4], throwAt, throwAt + .5, 14)], [throwAt + .9, mv([T[0] - 3, T[1] - 4], [262, y + 14], throwAt + .5, throwAt + .9)],
        [throwAt + 2.6, at([262, y + 14])], [99, hand]])
      : seq([[throwAt - .8, rest], [throwAt, hand], [throwAt + .5, arc(from, [258, y - 14], throwAt, throwAt + .5, 14)], [throwAt + 1.0, mv([258, y - 14], [300, y - 26], throwAt + .5, throwAt + 1.0)],
        [throwAt + 1.4, at([300, y - 26])], [99, hand]]);
    return {
      actors: [...kids.map((k, i) => ({ kind: 'p', color: col, label: String(i + 1), pos: k })), ...cones.map(c => ({ kind: 'cone', pos: c })), { kind: 'ball', pos: ball }],
      done: starts[2] + 1.45
    };
  };
  const R = team(50, 'red', [0, 2.5, 5.0], 8.25, true);
  const B = team(150, 'blue', [0, 2.3, 4.6], 7.85, false);
  const HIT = 8.25 + .5;
  return {
    loop, vb: '70 -14 270 216',
    statics: g => {
      const vline = (x, s) => { el('line', { x1: x, y1: 22, x2: x, y2: 178, stroke: '#fff', 'stroke-width': 1.4, 'stroke-dasharray': s ? '5 4' : '', opacity: .9 }, g); };
      vline(SX + 10); vline(WX, true);
      txt(g, SX + 10, 194, 'START', 7); txt(g, WX, 194, 'WURFLINIE', 7);
      txt(g, 250, 194, 'TURM, 11 m', 7);
      [50, 150].forEach(y => { arrow(g, 'run', [[SX + 12, y - 2], [240, y - 2]]); el('line', { x1: 80, y1: y + 30, x2: 330, y2: y + 30, stroke: 'rgba(20,33,58,.35)', 'stroke-width': .8 }, g); });
      el('line', { x1: 80, y1: 100, x2: 330, y2: 100, stroke: 'rgba(20,33,58,.5)', 'stroke-width': .9, 'stroke-dasharray': '4 3' }, g);
      txt(g, 80, 16, 'ROT', 7, 'start'); txt(g, 80, 116, 'BLAU', 7, 'start');
    },
    hud: t => {
      const sc = t >= HIT ? 'ROT 1 : 0 BLAU' : 'ROT 0 : 0 BLAU';
      if (t < Math.min(R.done, B.done)) return { txt: 'Einzeln laufen, stapeln', col: COL.green, score: sc };
      if (t < HIT) return { txt: 'Turm steht: abwechselnd werfen', col: COL.yellow, score: sc };
      if (t < 11) return { txt: 'Turm fällt: Punkt für Rot!', col: COL.red, score: sc, big: t < 10.3 ? 'TREFFER!' : '' };
      return { txt: 'Hütchen neu verteilen', col: '#fff', score: sc };
    },
    actors: [...R.actors, ...B.actors]
  };
}

/* ---------- Ball-Sumo ---------- */
function A_ballsumo() {
  const loop = 10;
  // Vier Kinder kreisen links, zwei oben rechts, unten rechts das Duell
  const ring = (cx, cy, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a) + (i % 2 ? 3 : -3)]; });
  const LA = ring(165, 100, 38, 52, 12), LB = ring(252, 58, 22, 13, 8);
  const fA = o => spline(LA, loop, o), fB = o => spline(LB, loop, o);
  const bg = [['red', '2', fA(0)], ['blue', '1', fA(.25)], ['red', '3', fA(.5)], ['blue', '3', fA(.75)], ['red', '4', fB(0)], ['blue', '4', fB(.5)]];
  // Rot 1 spitzelt Blau 2 den Ball aus dem Feld
  const R1 = kf([[0, 228, 112], [1.2, 238, 114], [2.4, 250, 110], [2.8, 256, 110], [4.2, 240, 100], [6.5, 226, 130], [8.5, 222, 120], [loop, 228, 112]]);
  const B2 = kf([[0, 240, 150], [1.2, 262, 142], [2.4, 272, 124], [2.8, 272, 120], [3.4, 290, 116], [4.0, 308, 113], [6.0, 308, 113], [7.0, 278, 136], [8.5, 252, 154], [loop, 240, 150]]);
  const wrap = fn => t => fn(((t % loop) + loop) % loop);
  const bB = ballOf(wrap(B2), 5.5), OUT = [299, 113];
  const tip = t => [299, 113 + 2.5 * Math.sin((t - 4.0) * Math.PI * 4)];
  const ballB = seq([[2.8, bB], [3.3, mv(bB(2.79), OUT, 2.8, 3.3)], [4.0, at(OUT)], [6.0, tip], [6.3, mv([299, 113], bB(6.3), 6.0, 6.3)], [99, bB]]);
  return {
    loop, vb: '86 -14 236 216', hall: true,
    statics: g => {
      zone(g, 110, 30, 180, 140); [[110, 30], [290, 30], [110, 170], [290, 170]].forEach(p => cone(g, p[0], p[1]));
      trail(g, fA(0), loop); trail(g, fB(0), loop);
      arrow(g, 'pass', [[278, 118], [297, 113]]);
      txt(g, 316, 98, 'RAUS = PUNKT', 5, 'end');
      txt(g, 286, 186, '18 × 14 m', 6, 'end');
    },
    hud: t => {
      const h = t < 2.4 ? { txt: 'Alle dribbeln, Ball am Fuß', col: COL.yellow } : t < 4.0 ? { txt: 'Rot spitzelt den Ball raus!', col: COL.red, big: t > 2.9 && t < 3.7 ? 'RAUS!' : '' }
        : t < 6.0 ? { txt: 'Ball holen, 5 Sohlen-Tipps', col: COL.blue } : t < 8.5 ? { txt: 'Sofort wieder rein', col: COL.green } : { txt: 'Kopf hoch: Wer kommt?', col: COL.yellow };
      h.score = 'ROT ' + (t >= 3.2 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [...bg.map(([c, l, fn]) => ({ kind: 'p', color: c, label: l, pos: fn })),
      { kind: 'p', color: 'red', label: '1', pos: R1 }, { kind: 'p', color: 'blue', label: '2', pos: B2 },
      ...bg.map(([, , fn]) => ({ kind: 'ball', pos: ballOf(fn, 5) })), { kind: 'ball', pos: ballOf(wrap(R1), 5.5) }, { kind: 'ball', pos: ballB }]
  };
}

/* ---------- Mitte zu! ---------- */
function A_mittezu() {
  const loop = 12;
  const RS = [36, 80], BS = [178, 80];
  // Duell 1: Blau macht die Mitte zu, Rot muss durchs Außentor. Duell 2: Blau erobert den Ball und kontert.
  const R = kf([[0, ...RS], [.4, ...RS], [1.6, 92, 80], [2.3, 110, 90], [3.2, 150, 112], [3.8, 186, 115], [5.39, 186, 115], [5.4, ...RS],
    [6.4, ...RS], [7.6, 90, 80], [8.2, 106, 72], [8.6, 104, 76], [9.0, 104, 72], [9.8, 74, 72], [10.4, 52, 70], [11.39, 52, 70], [11.4, ...RS], [loop, ...RS]]);
  const B = kf([[0, ...BS], [.4, ...BS], [1.3, 132, 80], [1.7, 124, 82], [2.3, 128, 78], [3.2, 144, 92], [3.8, 170, 98], [5.39, 170, 98], [5.4, ...BS],
    [6.4, ...BS], [7.3, 134, 80], [7.7, 124, 78], [8.2, 122, 66], [8.6, 112, 54], [9.6, 70, 52], [10.4, 26, 56], [11.39, 26, 56], [11.4, ...BS], [loop, ...BS]]);
  const bR = ballOf(R, 5.5), bB = ballOf(B, 5.5), REST = [43, 80];
  const ball = seq([[.4, at(REST)], [3.8, bR], [4.1, mv(bR(3.79), [197, 115], 3.8, 4.1)], [5.4, at([197, 115])],
    [6.4, at(REST)], [8.2, bR], [8.5, mv(bR(8.19), bB(8.5), 8.2, 8.5)], [10.4, bB], [10.7, mv(bB(10.39), [18, 56], 10.4, 10.7)], [11.4, at([18, 56])], [99, at(REST)]]);
  const op = k1([[0, 1], [4.8, 1], [5.4, 0], [6.0, 1], [10.8, 1], [11.4, 0], [loop, 1]]);
  return {
    loop, vb: '-12 -16 236 180',
    statics: g => {
      zone(g, 30, 30, 150, 100);
      [[30, 30], [30, 130], [180, 30], [180, 60], [180, 100], [180, 130]].forEach(p => cone(g, p[0], p[1]));
      [[48, '1'], [84, '2'], [119, '1']].forEach(([y, s]) => txt(g, 171, y, s, 8, 'middle', 'rgba(20,33,58,.5)'));
      arrow(g, 'drib', [[46, 80], [92, 80], [110, 90], [150, 110], [180, 114]]); arrow(g, 'run', [[170, 80], [130, 80]]);
      txt(g, 8, 66, 'ROT', 5.5); txt(g, 205, 66, 'BLAU', 5.5); txt(g, 30, 21, 'START', 5);
      txt(g, 220, 146, 'Mitteltor 2 Punkte · Außentor 1 Punkt · Ballgewinn 2 Punkte', 5.5, 'end');
      txt(g, 220, 157, '15 × 10 m · Feld 2 in der anderen Hallenhälfte', 5.5, 'end');
    },
    hud: t => {
      const sc = 'ROT ' + (t >= 3.9 ? 1 : 0) + ' : ' + (t >= 10.5 ? 2 : 0) + ' BLAU';
      const h = t < .4 ? { txt: 'Blau steht im Mitteltor', col: COL.blue } : t < 1.8 ? { txt: 'Anlaufen, dann abbremsen', col: COL.blue }
        : t < 3.3 ? { txt: 'Seitlich stellen: Mitte zu!', col: COL.yellow } : t < 5.2 ? { txt: 'Außentor: 1 Punkt für Rot', col: COL.red }
          : t < 7.6 ? { txt: 'Nächstes Paar', col: '#fff' } : t < 8.2 ? { txt: 'Auf den Ball schauen', col: COL.yellow }
            : t < 9.0 ? { txt: 'Ball erobert!', col: COL.green, big: 'BALL!' } : t < 11.2 ? { txt: 'Konter: 2 Punkte für Blau', col: COL.blue } : { txt: 'Nächstes Paar', col: '#fff' };
      h.score = sc; return h;
    },
    actors: [
      { kind: 'p', color: 'red', label: '2', pos: at([16, 80]) }, { kind: 'p', color: 'red', label: '3', pos: at([1, 80]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([198, 80]) }, { kind: 'p', color: 'blue', label: '3', pos: at([213, 80]) },
      { kind: 'p', color: 'blue', label: '1', pos: B, op }, { kind: 'p', color: 'red', label: '1', pos: R, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Sprint-Leiter: 2 vor, 1 zurück ---------- */
function A_sprintleiter() {
  const loop = 11, X = [60, 110, 160, 210, 260];
  const ORDER = [1, 0, 2, 1, 3, 2, 4]; // Start→1, rückwärts→Start, →2, rückwärts→1, →3, rückwärts→2, →4
  const lane = (y, t0, fwd, back) => {
    const py = y - 9, pts = [[0, X[0], py], [t0, X[0], py]], ph = [];
    let t = t0, cur = 0;
    ORDER.forEach(n => {
      const f = n > cur; const s = t;
      t += f ? (n - cur === 1 ? fwd : fwd * 1.55) : back;
      pts.push([t, X[n], py]); ph.push([s, t, f]); t += .15; pts.push([t, X[n], py]); cur = n;
    });
    pts.push([9.0, X[4], py], [9.01, X[0], py], [loop, X[0], py]);
    return { pos: kf(pts), ph, done: t - .15 };
  };
  const R = lane(60, .3, .7, .9), B = lane(140, .3, .75, .96);
  const op = k1([[0, 1], [8.6, 1], [9.0, 0], [9.6, 0], [10.4, 1], [loop, 1]]);
  return {
    loop, vb: '8 -16 292 200',
    statics: g => {
      [60, 140].forEach(y => {
        X.forEach((x, i) => { cone(g, x, y); txt(g, x, y + 14, i ? String(i) : 'START', 6); });
        el('line', { x1: X[0], y1: y, x2: X[4], y2: y, stroke: 'rgba(20,33,58,.3)', 'stroke-width': .8, 'stroke-dasharray': '3 3' }, g);
      });
      arrow(g, 'run', [[68, 38], [252, 38]]); txt(g, 160, 33, 'VOR: SPRINT', 5);
      arrow(g, 'run', [[150, 84], [118, 84]]); txt(g, 160, 86, 'ZURÜCK: RÜCKWÄRTS', 5, 'start');
      txt(g, 32, 36, 'ROT', 5.5); txt(g, 32, 116, 'BLAU', 5.5);
      txt(g, 154, 178, 'START → 1 → START → 2 → 1 → 3 → 2 → 4', 6.5);
    },
    hud: t => {
      const sc = 'ROT ' + (t >= R.done ? 1 : 0) + ' : 0 BLAU';
      if (t < .3) return { txt: 'Auf Pfiff: los!', col: '#fff', score: sc };
      if (t < R.done) { const p = R.ph.find(q => t < q[1] + .15) || R.ph[R.ph.length - 1]; return p[2] ? { txt: 'Sprint nach vorn', col: COL.green, score: sc } : { txt: 'Rückwärts zurück', col: COL.yellow, score: sc }; }
      if (t < 9.0) return { txt: 'Alle 4 berührt: Rot ist zuerst!', col: COL.red, score: sc, big: t < 8.7 ? 'ZIEL!' : '' };
      return { txt: 'Nächstes Kind startet', col: '#fff', score: sc };
    },
    actors: [
      { kind: 'p', color: 'red', label: '2', pos: at([40, 51]) }, { kind: 'p', color: 'red', label: '3', pos: at([24, 51]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([40, 131]) }, { kind: 'p', color: 'blue', label: '3', pos: at([24, 131]) },
      { kind: 'p', color: 'red', label: '1', pos: R.pos, op }, { kind: 'p', color: 'blue', label: '1', pos: B.pos, op }]
  };
}

/* ---------- Finten-Schule ---------- */
function A_fintenschule() {
  const C = 6, loop = 3 * C;
  const path = flip => {
    const Y = y => (flip ? 190 - y : y);
    return kf([[0, 46, Y(50)], [.3, 46, Y(50)], [1.6, 110, Y(50)], [2.0, 118, Y(45)], [2.4, 128, Y(66)], [3.0, 150, Y(70)], [3.6, 190, Y(64)], [4.2, 236, Y(51)], [4.6, 254, Y(50)],
      [5.0, 252, Y(18)], [7.6, 30, Y(16)], [8.4, 6, Y(26)], [9.0, 10, Y(50)], [12, 10, Y(50)], [12.6, 28, Y(50)], [17.4, 28, Y(50)], [loop, 46, Y(50)]]);
  };
  const P1 = path(false), P2 = path(true);
  const run = (fn, off) => t => fn(md(t + off, loop));
  const kids = [];
  [0, 1, 2].forEach(j => {
    const a = run(P1, j * C), b = run(P2, j * C + 3);
    kids.push({ p: { kind: 'p', color: 'red', label: String(j + 1), pos: a }, b: { kind: 'ball', pos: ballOf(a, 5.5) } });
    kids.push({ p: { kind: 'p', color: 'red', label: String(j + 4), pos: b }, b: { kind: 'ball', pos: ballOf(b, 5.5) } });
  });
  return {
    loop, vb: '-8 -16 288 216',
    statics: g => {
      zone(g, 30, 28, 236, 46); zone(g, 30, 116, 236, 46);
      cone(g, 140, 50); gate(g, 240, 50, 'v', 14); gate(g, 240, 140, 'v', 14);
      arrow(g, 'drib', [[54, 50], [112, 50], [119, 45], [129, 64], [150, 69], [190, 64], [232, 52]]);
      arrow(g, 'run', [[246, 22], [44, 18]]);
      txt(g, 148, 86, 'STUFE 1: HÜTCHEN ALS GEGNER', 6); txt(g, 148, 110, 'STUFE 4: PASSIVER GEGNER', 6);
      txt(g, 278, 196, '4 Bahnen à 12 × 4 m · je 3 Kinder mit Ball', 5.5, 'end');
    },
    hud: t => {
      const u = t % C;
      return u < 1.6 ? { txt: 'Andribbeln, Kopf hoch', col: COL.yellow } : u < 2.4 ? { txt: 'Übersteiger: Fuß über den Ball', col: COL.violet }
        : u < 3.6 ? { txt: 'Tempo! Weg vom Gegner', col: COL.red } : u < 4.6 ? { txt: 'Durchs Tor', col: COL.green } : { txt: 'Außen zurück, der Nächste startet', col: '#fff' };
    },
    actors: [{ kind: 'p', color: 'blue', label: 'G', pos: at([140, 140]) }, ...kids.map(k => k.p), ...kids.map(k => k.b)]
  };
}

/* ---------- Finten-Duell aufs Tor ---------- */
function A_fintenduell() {
  const loop = 12, RS = [196, 100], BS = [95, 100];
  const R = kf([[0, ...RS], [.3, ...RS], [1.6, 132, 100], [2.0, 124, 92], [2.4, 114, 112], [2.8, 100, 120], [3.1, 80, 118], [5.39, 80, 118], [5.4, ...RS],
    [6.3, ...RS], [7.4, 140, 100], [7.8, 132, 96], [8.3, 134, 92], [9.0, 140, 96], [9.8, 170, 108], [10.4, 184, 112], [11.39, 184, 112], [11.4, ...RS], [loop, ...RS]]);
  const B = kf([[0, ...BS], [1.8, ...BS], [2.2, 95, 92], [2.6, 95, 98], [3.0, 93, 102], [5.39, 93, 102], [5.4, ...BS],
    [6.3, ...BS], [7.2, 112, 100], [7.8, 116, 102], [8.3, 122, 114], [9.2, 156, 118], [10.0, 190, 128], [10.4, 206, 132], [11.39, 206, 132], [11.4, ...BS], [loop, ...BS]]);
  const bR = ballOf(R, 5.5), bB = ballOf(B, 5.5), REST = [190, 100];
  const ball = seq([[.3, at(REST)], [3.1, bR], [3.4, mv(bR(3.09), [-1, 92], 3.1, 3.4, 'lin')], [3.55, mv([-1, 92], [-5, 92.5], 3.4, 3.55)], [5.4, at([-5, 92.5])],
    [6.3, at(REST)], [8.0, bR], [8.3, mv(bR(7.99), bB(8.3), 8.0, 8.3)], [10.4, bB], [10.7, mv(bB(10.39), [214, 134], 10.4, 10.7)], [11.4, at([214, 134])], [99, at(REST)]]);
  const op = k1([[0, 1], [4.8, 1], [5.4, 0], [6.0, 1], [10.8, 1], [11.4, 0], [loop, 1]]);
  const GK = kf([[0, 8, 100], [3.1, 8, 100], [3.4, 9, 108], [5.4, 9, 108], [6.0, 8, 100], [loop, 8, 100]]);
  return {
    loop, vb: '-14 -16 252 216', hall: true,
    statics: g => {
      zone(g, 88, 80, 14, 40); cone(g, 95, 80); cone(g, 95, 120); txt(g, 95, 73, 'VERTEIDIGER-ZONE', 4.6);
      arrow(g, 'drib', [[186, 100], [134, 100], [124, 92], [114, 112], [86, 118]]); arrow(g, 'shot', [[72, 117], [3, 93]]);
      txt(g, 221, 88, 'ROT', 5.5); txt(g, 120, 179, 'BLAU', 5.5, 'start'); txt(g, 200, 194, 'MITTELLINIE', 5);
      txt(g, -8, 194, 'Andere Hallenhälfte spiegelverkehrt', 5, 'start');
    },
    hud: t => {
      const sc = 'ROT ' + (t >= 3.4 ? 1 : 0) + ' : ' + (t >= 10.4 ? 1 : 0) + ' BLAU';
      const h = t < 1.6 ? { txt: 'Rot dribbelt mit Tempo an', col: COL.red } : t < 2.4 ? { txt: 'Finte!', col: COL.violet } : t < 3.3 ? { txt: 'Vorbei und abschließen', col: COL.orange }
        : t < 5.2 ? { txt: 'Tor: Punkt für Rot', col: COL.red, big: t < 4.4 ? 'TOR!' : '' } : t < 7.2 ? { txt: 'Runde 2: Blau darf raus', col: COL.blue }
          : t < 8.0 ? { txt: 'Blau stellt sich seitlich', col: COL.blue } : t < 8.6 ? { txt: 'Ball erobert!', col: COL.green, big: 'BALL!' }
            : t < 11.0 ? { txt: 'Über die Mittellinie: Punkt', col: COL.blue } : { txt: 'Nächstes Paar', col: '#fff' };
      h.score = sc; return h;
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '2', pos: at([214, 100]) }, { kind: 'p', color: 'red', label: '3', pos: at([228, 100]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([88, 176]) }, { kind: 'p', color: 'blue', label: '3', pos: at([102, 176]) },
      { kind: 'p', color: 'blue', label: '1', pos: B, op }, { kind: 'p', color: 'red', label: '1', pos: R, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Eckla: 4 gegen 1 im Viereck ---------- */
function A_eckla() {
  const loop = 14, CEN = [110, 90];
  const K = [[66, 46], [154, 46], [154, 134], [66, 134]];
  const foot = i => add(K[i], unit(K[i], CEN), 6.5);
  const DEF = [90, 100], X3 = foot(3)[0];
  const pass = (a, b, t0) => mv(foot(a), foot(b), t0, t0 + .6, 'lin');
  const ball = seq([
    [.2, at(foot(0))], [.8, pass(0, 1, .2)], [1.2, at(foot(1))], [1.8, pass(1, 2, 1.2)], [2.2, at(foot(2))], [2.8, pass(2, 3, 2.2)], [3.2, at(foot(3))],
    [3.485, pass(3, 0, 3.2)], [3.8, mv([X3, 92], DEF, 3.485, 3.8)], [5.0, at(DEF)], [5.6, mv(DEF, foot(3), 5.0, 5.6)], [5.8, at(foot(3))],
    [6.4, pass(3, 0, 5.8)], [6.8, at(foot(0))], [7.4, pass(0, 1, 6.8)], [7.8, at(foot(1))], [8.4, pass(1, 2, 7.8)], [8.8, at(foot(2))], [9.4, pass(2, 3, 8.8)], [9.8, at(foot(3))],
    [10.085, pass(3, 0, 9.8)], [10.4, mv([X3, 92], DEF, 10.085, 10.4)], [12.0, at(DEF)], [12.8, mv(DEF, foot(0), 12.0, 12.8)], [99, at(foot(0))]]);
  // Blau startet in der Mitte, berührt den Ball und tauscht mit Rot 3. Danach umgekehrt.
  const M = kf([[0, ...CEN], [.8, 118, 68], [1.8, 132, 92], [2.8, 108, 116], [3.45, 80, 92], [4.0, 80, 92], [4.6, 56, 100], [5.4, 66, 134],
    [11.0, 66, 134], [11.5, 90, 118], [12.0, ...CEN], [loop, ...CEN]]);
  const R3 = kf([[0, 66, 134], [4.4, 66, 134], [4.9, 90, 118], [5.4, ...CEN], [6.4, 98, 72], [7.4, 124, 70], [8.4, 134, 104], [9.4, 104, 118], [10.05, 80, 92],
    [10.6, 80, 92], [11.2, 56, 100], [12.0, 66, 134], [loop, 66, 134]]);
  const passes = t => t < .8 ? 0 : t < 1.8 ? 1 : t < 2.8 ? 2 : t < 3.485 ? 3 : t < 6.4 ? 0 : t < 7.4 ? 1 : t < 8.4 ? 2 : t < 9.4 ? 3 : t < 10.085 ? 4 : 0;
  return {
    loop, vb: '30 -12 170 170',
    statics: g => {
      zone(g, 75, 55, 70, 70); [[75, 55], [145, 55], [145, 125], [75, 125]].forEach(p => cone(g, p[0], p[1]));
      arrow(g, 'pass', [[82, 51], [138, 51]]); arrow(g, 'pass', [[150, 62], [150, 118]]);
      txt(g, 110, 153, '7 × 7 m · bei 12 Kindern 2 Vierecke à 6', 5.5);
    },
    hud: t => {
      const h = t < 3.4 ? { txt: 'Höchstens 2 Kontakte', col: '#fff' } : t < 4.3 ? { txt: 'Mitte berührt den Ball!', col: COL.blue, big: 'BERÜHRT!' }
        : t < 5.8 ? { txt: 'Wer ihn verliert, geht rein', col: COL.yellow } : t < 10.0 ? { txt: 'Ball laufen lassen', col: COL.green }
          : t < 10.9 ? { txt: 'Wieder berührt!', col: COL.red, big: 'BERÜHRT!' } : t < 12.8 ? { txt: 'Tauschen: raus und rein', col: COL.yellow } : { txt: 'Neu anspielen', col: '#fff' };
      h.score = 'PÄSSE ' + passes(t); return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '1', pos: at(K[0]) }, { kind: 'p', color: 'red', label: '2', pos: at(K[1]) }, { kind: 'p', color: 'red', label: '4', pos: at(K[2]) },
      { kind: 'p', color: 'red', label: '3', pos: R3 }, { kind: 'p', color: 'blue', label: 'M', pos: M }, { kind: 'ball', pos: ball }]
  };
}

/* ---------- Rot oder Blau? Jagen oder fliehen auf Zuruf ---------- */
function A_rotblau() {
  const loop = 10, RX = 188, BX = 212, Y = [46, 82, 118, 154];
  // Ruf 1 (t = 1.2): „Rot!“ → Rot jagt, Blau flieht nach rechts. Paar 2 wird gefangen.
  // Ruf 2 (t = 5.2): „Blau!“ → Blau jagt, Rot flieht nach links. Paar 4 wird gefangen.
  const ends1 = [[268, 292], [238, 256], [266, 294], [270, 290]];
  const ends2 = [[108, 134], [110, 132], [106, 130], [144, 162]];
  const go1 = [1.45, 1.5, 1.42, 1.55], go2 = [5.48, 5.45, 5.5, 5.45];
  const arr1 = [2.9, 2.6, 2.95, 2.85], arr2 = [6.9, 6.95, 6.85, 6.6];
  const red = i => kf([[0, RX, Y[i]], [go1[i], RX, Y[i]], [arr1[i], ends1[i][0], Y[i]], [3.45, ends1[i][0], Y[i]], [4.8, RX, Y[i]],
    [go2[i], RX, Y[i]], [arr2[i], ends2[i][0], Y[i]], [7.85, ends2[i][0], Y[i]], [9.4, RX, Y[i]], [loop, RX, Y[i]]]);
  const blue = i => kf([[0, BX, Y[i]], [go1[i], BX, Y[i]], [arr1[i], ends1[i][1], Y[i]], [3.45, ends1[i][1], Y[i]], [4.8, BX, Y[i]],
    [go2[i], BX, Y[i]], [arr2[i], ends2[i][1], Y[i]], [7.85, ends2[i][1], Y[i]], [9.4, BX, Y[i]], [loop, BX, Y[i]]]);
  // Ball am Fuß: Versatz zeigt in Blick- oder Laufrichtung, beim Umdrehen zieht die Sohle den Ball mit
  const OR = kf([[0, 6, 3], [3.2, 6, 3], [3.32, 0, 7], [3.45, -6, 3], [4.8, -6, 3], [4.92, 0, 7], [5.05, 6, 3], [5.2, 6, 3], [5.32, 0, 7], [5.45, -6, 3],
    [7.6, -6, 3], [7.72, 0, 7], [7.85, 6, 3], [loop, 6, 3]], 'lin');
  const OB = kf([[0, -6, 3], [1.2, -6, 3], [1.32, 0, 7], [1.45, 6, 3], [3.2, 6, 3], [3.32, 0, 7], [3.45, -6, 3], [7.6, -6, 3], [7.72, 0, 7], [7.85, 6, 3],
    [9.4, 6, 3], [9.52, 0, 7], [9.65, -6, 3], [loop, -6, 3]], 'lin');
  const withOff = (fn, off) => t => { const p = fn(t), o = off(t); return [p[0] + o[0], p[1] + o[1]]; };
  const R = Y.map((_, i) => red(i)), B = Y.map((_, i) => blue(i));
  const call = t => (t >= 1.2 && t < 3.2 ? 'r' : t >= 5.2 && t < 7.2 ? 'b' : '');
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      [120, 280].forEach(x => { el('line', { x1: x, y1: 30, x2: x, y2: 170, stroke: '#fff', 'stroke-width': 1.3, 'stroke-dasharray': '5 4', opacity: .9 }, g); cone(g, x, 30); cone(g, x, 170); });
      txt(g, 120, 22, 'ZIEL ROT', 6); txt(g, 280, 22, 'ZIEL BLAU', 6);
      txt(g, 154, 186, '8 m', 6); txt(g, 250, 186, '8 m', 6);
      arrow(g, 'drib', [[222, 64], [270, 64]]); arrow(g, 'drib', [[178, 136], [130, 136]]);
    },
    hud: t => {
      const sc = 'ROT ' + (t >= 2.6 ? 1 : 0) + ' : ' + (t >= 6.6 ? 1 : 0) + ' BLAU';
      const h = t < 1.2 ? { txt: 'Sohlen-Tipps, Blick zum Partner', col: '#fff' } : t < 3.2 ? { txt: '„Rot!“ Rot jagt, Blau flieht', col: COL.red, big: t >= 2.6 && t < 3.3 ? 'GEFANGEN!' : '' }
        : t < 5.2 ? { txt: 'Zurück zur Mitte', col: COL.green } : t < 7.4 ? { txt: '„Blau!“ Blau jagt, Rot flieht', col: COL.blue, big: t >= 6.6 && t < 7.3 ? 'GEFANGEN!' : '' }
          : t < 9.4 ? { txt: 'Zurück zur Mitte', col: COL.green } : { txt: 'Sohlen-Tipps, Blick zum Partner', col: '#fff' };
      h.score = sc; return h;
    },
    actors: [{ kind: 'coach', label: 'T', pos: at([200, 190]) }, { kind: 'card', pos: at([213, 184]), fill: t => ({ r: COL.red, b: COL.blue }[call(t)] || '#F4F1E8') },
      ...R.map((fn, i) => ({ kind: 'p', color: 'red', label: String(i + 1), pos: fn })), ...B.map((fn, i) => ({ kind: 'p', color: 'blue', label: String(i + 1), pos: fn })),
      ...R.map(fn => ({ kind: 'ball', pos: withOff(fn, OR) })), ...B.map(fn => ({ kind: 'ball', pos: withOff(fn, OB) }))]
  };
}

/* ---------- Ping-Pong-Konter: 2 gegen 1 hin und zurück ---------- */
function A_pingpong() {
  const loop = 13;
  // Welle 1: Rot kontert auf Tor A (links), Blau sprintet zurück. Welle 2: Blau kontert auf Tor B, der rote Schütze sprintet zurück.
  const R1 = kf([[0, 270, 78], [.3, 270, 78], [2.5, 128, 90], [2.65, 128, 90], [3.4, 150, 60], [5.4, 250, 36], [7.4, 350, 22], [7.9, 366, 22], [11.2, 366, 22], [11.25, 270, 78], [loop, 270, 78]]);
  const R2 = kf([[0, 282, 150], [.3, 282, 150], [2.0, 150, 152], [2.6, 118, 140], [2.95, 90, 130], [3.35, 80, 126], [3.6, 80, 126], [4.5, 130, 130],
    [5.4, 200, 124], [6.3, 262, 120], [6.8, 284, 120], [7.3, 300, 130], [7.6, 304, 128], [8.3, 318, 116], [8.6, 316, 114], [11.2, 226, 106], [11.25, 282, 150], [loop, 282, 150]]);
  const B1 = kf([[0, 205, 116], [.3, 205, 116], [1.7, 104, 104], [2.4, 110, 96], [2.9, 100, 114], [3.3, 96, 112], [4.0, 96, 112], [5.2, 180, 96], [6.2, 250, 92],
    [6.6, 268, 94], [7.1, 290, 84], [7.6, 310, 76], [9.0, 318, 34], [11.2, 300, 26], [11.25, 205, 116], [loop, 205, 116]]);
  const B2 = kf([[0, 18, 150], [3.5, 18, 150], [4.3, 70, 166], [5.5, 170, 168], [6.6, 262, 162], [7.0, 300, 156], [7.5, 326, 138], [7.8, 330, 136], [8.4, 330, 140],
    [11.2, 236, 146], [11.25, 18, 150], [loop, 18, 150]]);
  const R3 = kf([[0, 384, 58], [8.0, 384, 58], [8.6, 344, 62], [11.2, 252, 64], [11.25, 384, 58], [loop, 384, 58]]);
  const GL = kf([[0, 8, 100], [2.95, 8, 100], [3.2, 9, 108], [3.5, 9, 108], [3.8, 8, 100], [loop, 8, 100]]);
  const GR = kf([[0, 392, 100], [7.5, 392, 100], [7.75, 391, 92], [8.1, 391, 92], [8.4, 392, 100], [loop, 392, 100]]);
  const bR1 = ballOf(R1, 5.5), bR2 = ballOf(R2, 5.5), bB1 = ballOf(B1, 5.5), bB2 = ballOf(B2, 5.5);
  const NETA = [-5, 106.5], HANDA = [16, 102], HANDR = [384, 93];
  const ball1 = seq([[.3, at([264.5, 79])], [2.5, bR1], [2.75, mv(bR1(2.49), bR2(2.75), 2.5, 2.75)], [2.95, bR2],
    [3.2, mv(bR2(2.94), [-1, 106], 2.95, 3.2, 'lin')], [3.35, mv([-1, 106], NETA, 3.2, 3.35)], [11.2, at(NETA)], [99, at([264.5, 79])]]);
  const ball2 = seq([[3.6, at(HANDA)], [4.0, mv(HANDA, bB1(4.05), 3.6, 4.0)], [6.6, bB1], [6.95, mv(bB1(6.59), bB2(6.95), 6.6, 6.95)], [7.5, bB2],
    [7.75, mv(bB2(7.49), HANDR, 7.5, 7.75, 'lin')], [8.2, at(HANDR)], [8.6, mv(HANDR, bR2(8.65), 8.2, 8.6)], [11.15, bR2], [99, at(HANDA)]]);
  const op = k1([[0, 1], [10.6, 1], [11.2, 0], [12.2, 0], [12.8, 1], [loop, 1]]);
  const op2 = k1([[0, 0], [3.3, 0], [3.4, 1], [10.6, 1], [11.2, 0], [loop, 0]]);
  return {
    loop, vb: '-14 -40 428 262', hall: true,
    statics: g => {
      [[6, 136], [30, 136], [370, 64], [394, 64]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 34, 80, 'TOR A', 7, 'start'); txt(g, 366, 128, 'TOR B', 7, 'end');
      arrow(g, 'drib', [[262, 80], [142, 88]]); arrow(g, 'run', [[276, 152], [154, 152], [124, 142]]); arrow(g, 'pass', [[128, 94], [117, 134]]); arrow(g, 'shot', [[84, 128], [4, 107]]);
      arrow(g, 'run', [[24, 156], [70, 172], [250, 168]]); arrow(g, 'drib', [[104, 108], [178, 95], [246, 91]]);
      txt(g, -8, 214, 'Rot wartet rechts oben, Blau links unten · jedes Tor 1 Punkt · Torwart wechselt alle 3 Minuten', 7.5, 'start');
    },
    hud: t => {
      const h = t < 2.5 ? { txt: 'Rot kontert: 2 gegen 1 auf Tor A', col: COL.red } : t < 2.95 ? { txt: 'Querpass zum freien Mitspieler', col: '#fff' }
        : t < 3.9 ? { txt: 'Abschluss!', col: COL.orange, big: t >= 3.2 ? 'TOR!' : '' } : t < 4.6 ? { txt: 'Umschalten! Torwart rollt zu Blau', col: COL.yellow }
          : t < 6.6 ? { txt: 'Blau kontert, der Schütze sprintet zurück', col: COL.blue } : t < 7.5 ? { txt: 'Pass nach außen, Abschluss', col: '#fff' }
            : t < 8.3 ? { txt: 'Torwart hält!', col: COL.yellow, big: t >= 7.8 ? 'GEHALTEN!' : '' } : t < 10.6 ? { txt: 'Umschalten! Rot kontert wieder', col: COL.red }
              : { txt: 'Welle auf Welle, ohne Pause', col: COL.green };
      h.score = 'ROT ' + (t >= 3.2 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'blue', label: 'TW', pos: GL }, { kind: 'p', color: 'red', label: 'TW', pos: GR },
      { kind: 'p', color: 'red', label: '4', pos: at([384, 40]) }, { kind: 'p', color: 'blue', label: '3', pos: at([18, 168]) }, { kind: 'p', color: 'blue', label: '4', pos: at([18, 186]) },
      { kind: 'p', color: 'red', label: '3', pos: R3, op }, { kind: 'p', color: 'blue', label: '2', pos: B2, op },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op }, { kind: 'p', color: 'blue', label: '1', pos: B1, op },
      { kind: 'ball', pos: ball1, op }, { kind: 'ball', pos: ball2, op: op2 }]
  };
}

/* ================= Neue Übungen 19.12. ================= */
// Ball wechselt beim Wenden im Halbkreis die Seite (statt durch den Spieler zu springen)
const swing = (c, d, t0, t1, r) => t => {
  const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), a = Math.PI * u, R = r || 5.5;
  return [c[0] + R * (d[0] * Math.cos(a) - d[1] * Math.sin(a)), c[1] + R * (d[1] * Math.cos(a) + d[0] * Math.sin(a))];
};
const orbit = (cx, cy, r, dir, p0, loop) => t => { const a = p0 + dir * 2 * Math.PI * t / loop; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const orbitBall = (cx, cy, r, dir, p0, loop) => t => { const a = p0 + dir * 2 * Math.PI * t / loop; return [cx + r * Math.cos(a) - Math.sin(a) * dir * 5.5, cy + r * Math.sin(a) + Math.cos(a) * dir * 5.5]; };
const bench = (g, x, y, w, h) => el('rect', { x, y, width: w, height: h, rx: 1.5, fill: '#8a5a2b', stroke: '#5e3b1a', 'stroke-width': 1 }, g);
const wall = (g, x, w, label) => { el('rect', { x, y: -11, width: w, height: 7, fill: '#3a3f4b' }, g); txt(g, x + w - 4, -5.6, label || 'HALLENWAND', 4.6, 'end', 'rgba(255,255,255,.85)'); };

/* ---------- Schatzinsel ---------- */
function A_schatzinsel() {
  const loop = 8;
  const T = [['red', -1, -1, 0], ['blue', 1, -1, .25], ['yellow', -1, 1, .5], ['green', 1, 1, .15]];
  const mates = [], runners = [], carried = [], balls = [];
  const cop = k1([[0, 1], [6.4, 1], [6.9, 0], [7.4, 0], [loop, 1]]);
  T.forEach(([col, sx, sy, t0]) => {
    const S = [200 + sx * 70, 100 + sy * 60], M = [200 + sx * 16, 100 + sy * 16], C0 = [200 + sx * 5, 100 + sy * 5], H = [200 + sx * 52, 100 + sy * 74];
    const P = kf([[0, ...S], [t0 + .2, ...S], [t0 + 1.5, ...M], [t0 + 1.8, ...M], [t0 + 3.1, ...S], [loop, ...S]]);
    const d = unit(S, M);
    const ball = seq([[t0 + 1.5, t => add(P(t), d, 5.5)], [t0 + 1.8, swing(M, d, t0 + 1.5, t0 + 1.8)], [t0 + 3.1, t => add(P(t), d, -5.5)],
      [t0 + 3.4, swing(S, [-d[0], -d[1]], t0 + 3.1, t0 + 3.4)], [99, at(add(S, d, 5.5))]]);
    const above = t => { const p = P(t); return [p[0], p[1] - 11]; };
    const cone1 = seq([[t0 + 1.6, at(C0)], [t0 + 1.8, mv(C0, [M[0], M[1] - 11], t0 + 1.6, t0 + 1.8)], [t0 + 3.1, above], [t0 + 3.4, mv([S[0], S[1] - 11], H, t0 + 3.1, t0 + 3.4)], [7.1, at(H)], [99, at(C0)]]);
    mates.push({ kind: 'p', color: col, label: '2', pos: at([200 + sx * 86, 100 + sy * 60]) }, { kind: 'p', color: col, label: '3', pos: at([200 + sx * 70, 100 + sy * 76]) });
    runners.push({ kind: 'p', color: col, label: '1', pos: P });
    carried.push({ kind: 'cone', pos: cone1, op: cop });
    balls.push({ kind: 'ball', pos: ball });
  });
  const picked = t => (t >= 6.9 ? 0 : T.filter(x => t >= x[3] + 1.7).length);
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1]));
      [[200, 91], [200, 109], [191, 100], [209, 100]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 200, 128, 'SCHATZ', 6);
      arrow(g, 'drib', [[136, 46], [178, 80]]);
      txt(g, 286, 196, '20 × 20 m · 4 Teams à 3', 6, 'end');
    },
    hud: t => {
      const h = t < 1.8 ? { txt: 'Los! Einen Schatz aus der Mitte holen', col: COL.yellow } : t < 3.6 ? { txt: 'Zurück zur Insel, Hütchen ablegen', col: COL.green }
        : t < 6.4 ? { txt: 'Abklatschen, der Nächste startet', col: '#fff' } : { txt: 'Mitte leer? Dann bei anderen klauen!', col: COL.red };
      h.score = 'MITTE ' + (8 - picked(t)); return h;
    },
    actors: [...mates, ...runners, ...carried, ...balls]
  };
}

/* ---------- Fangkette ---------- */
function A_kette() {
  const loop = 8;
  const C = spline([[160, 55], [200, 72], [200, 122], [168, 150], [142, 108]], loop);
  const off = (dx, dy) => t => { const c = C(t); return [c[0] + dx, c[1] + dy]; };
  const R1 = off(-8, 0), R2 = off(8, 0), C4 = C(4), TAG = [C4[0] - 23, C4[1] + 15], S = [128, 172], VIA = [140, 178];
  const B5 = seq([[1.0, at(S)], [4.0, ospline([S, VIA, TAG], 1.0, 4.0)], [7.55, at(TAG)], [99, at(S)]]);
  const slot = off(-24, 0);
  const REL = [TAG[0] - C4[0], TAG[1] - C4[1]];
  const R3 = t => { if (t < 4) return TAG; if (t < 4.5) { const u = (t - 4) / .5, c = C(t); return [c[0] + lerp(REL[0], -24, u), c[1] + lerp(REL[1], 0, u)]; } return slot(t); };
  const op5 = k1([[0, 1], [4.0, 1], [4.12, 0], [7.6, 0], [loop, 1]]);
  const op3 = k1([[0, 0], [4.12, 0], [4.3, 1], [7.3, 1], [7.6, 0], [loop, 0]]);
  const bB5 = ballOf(B5, 5.5), LIE = bB5(3.99);
  const SF = add(S, unit(S, VIA), 5.5);
  const ball5 = seq([[1.0, at(SF)], [4.0, bB5], [7.6, at(LIE)], [99, at(SF)]]);
  const bop = k1([[0, 1], [7.2, 1], [7.5, 0], [7.6, 0], [loop, 1]]);
  const O = [[258, 55, 18, 1, 0, '1'], [258, 55, 18, 1, Math.PI, '2'], [262, 145, 18, -1, 0, '3'], [262, 145, 18, -1, Math.PI, '4'], [258, 100, 9, 1, 1, '6']];
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1]));
      trail(g, C, loop, COL.red);
      txt(g, 286, 196, '20 × 20 m · Kette ohne Ball', 6, 'end');
    },
    hud: t => t < 3.6 ? { txt: 'Fangkette: Hände fest, zusammen jagen', col: COL.red } : t < 4.7 ? { txt: 'Abgeschlagen!', col: COL.yellow, big: t >= 4.0 ? 'GEFANGEN!' : '' }
      : t < 7.3 ? { txt: 'Ball raus, die Kette wird länger', col: COL.red } : { txt: 'Bei 4 Kindern teilt sich die Kette', col: COL.green },
    actors: [...O.map(([cx, cy, r, d, p0, l]) => ({ kind: 'p', color: 'blue', label: l, pos: orbit(cx, cy, r, d, p0, loop) })),
      { kind: 'p', color: 'blue', label: '5', pos: B5, op: op5 },
      { kind: 'p', color: 'red', label: '1', pos: R1 }, { kind: 'p', color: 'red', label: '2', pos: R2 }, { kind: 'p', color: 'red', label: '3', pos: R3, op: op3 },
      ...O.map(([cx, cy, r, d, p0]) => ({ kind: 'ball', pos: orbitBall(cx, cy, r, d, p0, loop) })), { kind: 'ball', pos: ball5, op: bop }]
  };
}

/* ---------- Tunnel-Fangen ---------- */
function A_tunnel() {
  const loop = 10;
  const B4 = kf([[0, 240, 130], [3.0, 240, 130], [4.0, 272, 104], [5.0, 262, 72], [6.0, 234, 78], [7.0, 240, 130], [loop, 240, 130]]);
  const F = kf([[0, 240, 113], [.6, 240, 113], [1.8, 196, 96], [3.2, 152, 112], [4.6, 146, 150], [6.0, 184, 112], [7.2, 240, 113], [loop, 240, 113]]);
  const B1a = kf([[0, 170, 152], [.4, 170, 152], [2.4, 214, 142], [2.7, 228, 154], [3.0, 252, 150], [3.3, 264, 130]]);
  const B1 = seq([[3.3, B1a], [9.6, ospline([[264, 130], [276, 160], [240, 174], [196, 172], [166, 160], [170, 152]], 3.3, 9.6)], [99, at([170, 152])]]);
  const bB1 = ballOf(B1, 5.5), bB4 = ballOf(B4, 5.5), REST = [262, 124], HEAD = [240, 119];
  const SF = add([170, 152], unit([170, 152], [214, 142]), 5.5);
  const ball1 = seq([[.4, at(SF)], [2.4, bB1], [2.8, mv(bB1(2.39), REST, 2.4, 2.8, 'lin')], [3.3, at(REST)], [3.5, mv(REST, bB1(3.5), 3.3, 3.5)], [9.55, bB1], [9.8, mv(bB1(9.54), SF, 9.55, 9.8)], [99, at(SF)]]);
  const ball4 = seq([[2.8, at(HEAD)], [3.0, mv(HEAD, bB4(3.05), 2.8, 3.0)], [7.0, bB4], [7.3, mv(bB4(6.99), HEAD, 7.0, 7.3)], [99, at(HEAD)]]);
  const O = [[150, 52, 20, 1, 0], [150, 52, 20, 1, Math.PI], [205, 40, 10, -1, 0], [270, 40, 10, 1, 2]];
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1]));
      arrow(g, 'drib', [[176, 152], [210, 143]]); arrow(g, 'pass', [[220, 139], [258, 125]]); arrow(g, 'run', [[226, 156], [254, 150], [262, 136]]);
      txt(g, 114, 196, 'GELB = FÄNGER', 6, 'start'); txt(g, 286, 196, '20 × 20 m', 6, 'end');
    },
    hud: t => t < 2.4 ? { txt: 'Gefangen: Beine breit, Ball hoch', col: COL.yellow } : t < 3.4 ? { txt: 'Beinschuss befreit!', col: COL.green, big: t >= 2.8 ? 'FREI!' : '' }
      : t < 6.6 ? { txt: 'Weiter dribbeln, der Fänger jagt', col: COL.blue } : t < 7.6 ? { txt: 'Abgeschlagen!', col: COL.red, big: t >= 7.0 ? 'GEFANGEN!' : '' }
        : { txt: 'Beine breit und auf Hilfe warten', col: COL.yellow },
    actors: [...O.map(([cx, cy, r, d, p0], i) => ({ kind: 'p', color: 'blue', label: String(i + 2), pos: orbit(cx, cy, r, d, p0, loop) })),
      { kind: 'p', color: 'blue', label: '6', pos: B4 }, { kind: 'p', color: 'blue', label: '1', pos: B1 }, { kind: 'p', color: 'red', label: 'F', pos: F },
      { kind: 'card', pos: t => { const p = F(t); return [p[0] + 9, p[1] - 9]; }, fill: () => COL.yellow },
      ...O.map(([cx, cy, r, d, p0]) => ({ kind: 'ball', pos: orbitBall(cx, cy, r, d, p0, loop) })), { kind: 'ball', pos: ball4 }, { kind: 'ball', pos: ball1 }]
  };
}

/* ---------- Wende-Uhr ---------- */
function A_wendeuhr() {
  const loop = 10, CX = 100, CY = 70, A = 44;
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const pts = [];
  D.forEach(d => {
    const p = [-d[1], d[0]], P = (a, b) => [CX + d[0] * a + p[0] * b, CY + d[1] * a + p[1] * b];
    pts.push(P(14, -4), P(32, -10), P(46, -14), P(A + 14, 0), P(46, 14), P(32, 10), P(14, 4));
  });
  const K = spline(pts, loop);
  const names = ['Sohle', 'Innenseite', 'Außenseite', 'Übersteiger'];
  return {
    loop, vb: '-12 -16 224 166',
    statics: g => {
      cone(g, CX, CY); D.forEach(d => cone(g, CX + d[0] * A, CY + d[1] * A));
      trail(g, K, loop);
      txt(g, 132, 30, 'SOHLE', 5.5, 'start'); txt(g, 160, 98, 'INNENSEITE', 5.5); txt(g, 122, 122, 'AUSSENSEITE', 5.5, 'start'); txt(g, 46, 98, 'ÜBERSTEIGER', 5.5);
      txt(g, 210, 146, '6 Uhren à 2 Kinder · Hütchen 4,5 m von der Mitte', 5.5, 'end');
    },
    hud: t => { const q = Math.min(3, Math.floor(t / 2.5)); return { txt: (q + 1) + '. Hütchen: Wende mit ' + names[q], col: COL.violet, score: '0:' + String(Math.max(0, Math.ceil(30 * (1 - t / loop)))).padStart(2, '0') }; },
    actors: [{ kind: 'p', color: 'red', label: '2', pos: at([186, 120]) }, { kind: 'p', color: 'red', label: '1', pos: K }, { kind: 'ball', pos: ballOf(K, 5.5) }]
  };
}

/* ---------- Zwei-Tore-Duell ---------- */
function A_zweitore() {
  const loop = 8;
  const R = kf([[0, 100, 122], [.3, 100, 122], [1.6, 96, 80], [2.2, 80, 62], [2.6, 94, 58], [3.4, 128, 34], [3.8, 135, 12], [5.2, 135, 10], [5.21, 100, 122], [loop, 100, 122]]);
  const B = kf([[0, 100, 28], [.3, 100, 28], [1.4, 100, 52], [2.2, 84, 44], [2.7, 88, 40], [3.4, 112, 31], [3.9, 116, 30], [5.2, 116, 30], [5.21, 100, 28], [loop, 100, 28]]);
  const op = k1([[0, 1], [4.6, 1], [5.2, 0], [7.4, 0], [loop, 1]]);
  const bR = ballOf(R, 5.5);
  const ball = seq([[.3, at([100, 116.5])], [3.8, bR], [4.1, mv(bR(3.79), [136, 2], 3.8, 4.1)], [5.2, at([136, 2])], [99, at([100, 116.5])]]);
  const bop = k1([[0, 1], [4.6, 1], [5.2, 0], [7.4, 0], [loop, 1]]);
  return {
    loop, vb: '-12 -16 224 166',
    statics: g => {
      zone(g, 40, 20, 120, 112); [[40, 132], [160, 132]].forEach(p => cone(g, p[0], p[1]));
      gate(g, 65, 20, 'h', 15); gate(g, 135, 20, 'h', 15);
      txt(g, 65, 11, 'TOR 1', 5.5); txt(g, 135, 11, 'TOR 2', 5.5);
      arrow(g, 'drib', [[100, 114], [96, 82], [82, 64], [94, 58], [124, 36]]); arrow(g, 'run', [[104, 34], [86, 44]]);
      txt(g, 30, 142, 'ROT', 5.5, 'start'); txt(g, 194, 54, 'BLAU', 5.5);
      txt(g, 210, 100, '12 × 11 m', 5.5, 'end'); txt(g, 210, 110, 'zwei 3-m-Tore', 5.5, 'end');
    },
    hud: t => {
      const h = t < 1.6 ? { txt: 'Rot dribbelt an', col: COL.red } : t < 2.6 ? { txt: 'Täuschen: Tor 1 anvisieren', col: COL.yellow }
        : t < 3.8 ? { txt: 'Blau rutscht rüber: Tor 2!', col: COL.red } : t < 5.2 ? { txt: 'Durchs offene Tor = Punkt', col: COL.green, big: t < 4.6 ? 'PUNKT!' : '' } : { txt: 'Nächstes Paar', col: '#fff' };
      h.score = 'ROT ' + (t >= 3.8 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '2', pos: at([16, 138]) }, { kind: 'p', color: 'red', label: '3', pos: at([0, 138]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([186, 40]) }, { kind: 'p', color: 'blue', label: '3', pos: at([202, 40]) },
      { kind: 'p', color: 'blue', label: '1', pos: B, op }, { kind: 'p', color: 'red', label: '1', pos: R, op }, { kind: 'ball', pos: ball, op: bop }]
  };
}

/* ---------- Verfolgungsjagd ---------- */
function A_verfolger() {
  const loop = 7;
  const R = kf([[0, 228, 104], [.4, 228, 104], [2.2, 318, 104], [2.5, 330, 102], [3.6, 334, 102], [loop, 334, 102]]);
  const B = kf([[0, 206, 104], [.65, 206, 104], [2.5, 306, 110], [3.0, 314, 112], [3.6, 316, 112], [loop, 316, 112]]);
  const op = k1([[0, 1], [3.8, 1], [4.3, 0], [6.4, 0], [loop, 1]]);
  const bR = ballOf(R, 5.5), NET = [405, 92];
  const ball = seq([[.4, at([233.5, 104])], [2.5, bR], [2.75, mv(bR(2.49), [397, 92], 2.5, 2.75, 'lin')], [2.9, mv([397, 92], NET, 2.75, 2.9)], [4.4, at(NET)], [99, at([233.5, 104])]]);
  const GK = kf([[0, 391, 100], [2.5, 391, 100], [2.8, 392, 110], [3.6, 392, 110], [4.2, 391, 100], [loop, 391, 100]]);
  const Rp = t => (t < 4.3 ? R(t) : [228, 104]), Bp = t => (t < 4.3 ? B(t) : [206, 104]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      cone(g, 228, 88); cone(g, 206, 88); txt(g, 217, 80, '2 m', 5.5);
      arrow(g, 'drib', [[238, 104], [324, 104]]); arrow(g, 'run', [[214, 112], [300, 112]]); arrow(g, 'shot', [[338, 102], [396, 93]]);
      txt(g, 236, 30, 'ROT', 5.5, 'start'); txt(g, 236, 186, 'BLAU', 5.5, 'start');
      txt(g, 210, 206, 'Zweite Gruppe spiegelverkehrt am anderen Tor', 6, 'start');
    },
    hud: t => t < .4 ? { txt: 'Pfiff: Rot startet mit Vorsprung', col: COL.red } : t < 2.5 ? { txt: 'Blau jagt hinterher', col: COL.blue }
      : t < 3.8 ? { txt: 'Schnell abschließen, bevor Blau da ist', col: COL.orange, big: t >= 2.8 ? 'TOR!' : '' } : { txt: 'Nächstes Paar, Rollen tauschen', col: '#fff' },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '2', pos: at([228, 44]) }, { kind: 'p', color: 'red', label: '3', pos: at([228, 28]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([228, 160]) }, { kind: 'p', color: 'blue', label: '3', pos: at([228, 176]) },
      { kind: 'p', color: 'blue', label: '1', pos: Bp, op }, { kind: 'p', color: 'red', label: '1', pos: Rp, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Zickzack-Staffel ---------- */
function A_zickzack() {
  const loop = 8, ORDER = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0];
  const RP = [[70, 40], [110, 72], [150, 40], [190, 72], [230, 40], [270, 72]], BP = RP.map(([x, y]) => [x, y + 96]);
  const relay = (P, dt, t0) => {
    const foot = (i, j) => add(P[i], unit(P[i], P[j]), 6.5);
    const parts = [[t0, at(foot(0, 1))]]; let t = t0;
    for (let k = 0; k < ORDER.length - 1; k++) {
      const i = ORDER[k], j = ORDER[k + 1], n = k + 2 < ORDER.length ? ORDER[k + 2] : 1;
      const from = foot(i, j), to = foot(j, n);
      parts.push([t + dt, mv(from, to, t, t + dt, 'lin')]); t += dt;
      parts.push([t + .12, at(to)]); t += .12;
    }
    parts.push([99, at(foot(0, 1))]);
    return { ball: seq(parts), done: t };
  };
  const R = relay(RP, .38, .4), B = relay(BP, .43, .4);
  return {
    loop, vb: '40 -16 260 210',
    statics: g => {
      [RP, BP].forEach(P => { for (let i = 0; i < 5; i++) { const a = add(P[i], unit(P[i], P[i + 1]), 11), b = add(P[i + 1], unit(P[i + 1], P[i]), 11); arrow(g, 'pass', [a.map(v => +v.toFixed(1)), b.map(v => +v.toFixed(1))]); } });
      txt(g, 70, 24, 'ROT', 6); txt(g, 70, 120, 'BLAU', 6);
      txt(g, 170, 190, 'Abstand 4 bis 5 m · hin und zurück', 6);
    },
    hud: t => {
      const h = t < .4 ? { txt: 'Auf Pfiff: los!', col: '#fff' } : t < R.done ? { txt: 'Zum Nächsten passen, dann zurück', col: COL.blue }
        : t < B.done ? { txt: 'Rot ist zuerst wieder vorn!', col: COL.red, big: 'ERSTER!' } : { txt: 'Neue Runde: anderer Fuß', col: COL.green };
      h.score = 'ROT ' + (t >= R.done ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [...RP.map((p, i) => ({ kind: 'p', color: 'red', label: String(i + 1), pos: at(p) })), ...BP.map((p, i) => ({ kind: 'p', color: 'blue', label: String(i + 1), pos: at(p) })),
      { kind: 'ball', pos: R.ball }, { kind: 'ball', pos: B.ball }]
  };
}

/* ---------- Banden-Billard ---------- */
function A_bandenbillard() {
  const loop = 6, A = [60, 92], B = [180, 92], W = [120, -3];
  const fa = add(A, unit(A, W), 6), fb = add(B, unit(B, W), 6);
  const ball = seq([[.3, at(fa)], [.75, mv(fa, W, .3, .75, 'lin')], [1.25, mv(W, fb, .75, 1.25)], [1.6, at(fb)], [2.05, mv(fb, W, 1.6, 2.05, 'lin')], [2.55, mv(W, fa, 2.05, 2.55)],
    [3.3, at(fa)], [3.75, mv(fa, W, 3.3, 3.75, 'lin')], [4.25, mv(W, fb, 3.75, 4.25)], [4.6, at(fb)], [5.05, mv(fb, W, 4.6, 5.05, 'lin')], [5.55, mv(W, fa, 5.05, 5.55)], [99, at(fa)]]);
  const pts = t => (t >= 5.55 ? 4 : t >= 4.25 ? 3 : t >= 2.55 ? 2 : t >= 1.25 ? 1 : 0);
  return {
    loop, vb: '-14 -32 268 190',
    statics: g => {
      wall(g, -14, 268, 'BANDE / HALLENWAND');
      gate(g, 88, 50, 'h', 8); gate(g, 152, 50, 'h', 8);
      arrow(g, 'pass', [[66, 84], [117, 2]]); arrow(g, 'pass', [[123, 2], [174, 84]]);
      txt(g, 120, 112, '12 m', 6); txt(g, 120, 140, '6 Paare entlang beider Hallenwände', 6);
    },
    hud: t => { const p = pts(t); return { txt: p % 2 === 0 ? 'Über die Wand durch beide Tore' : 'Annehmen, zurückspielen', col: p % 2 === 0 ? COL.blue : COL.yellow, score: 'PUNKTE ' + p }; },
    actors: [{ kind: 'p', color: 'blue', label: '1', pos: at(A) }, { kind: 'p', color: 'blue', label: '2', pos: at(B) }, { kind: 'ball', pos: ball }]
  };
}

/* ---------- Ecken-Jäger ---------- */
function A_eckentreffer() {
  const loop = 9;
  const R = kf([[0, 186, 62], [.3, 186, 62], [1.7, 104, 80], [1.9, 98, 82], [3.7, 98, 82], [3.75, 186, 62], [loop, 186, 62]]);
  const B = kf([[0, 186, 138], [4.4, 186, 138], [5.8, 104, 120], [6.0, 98, 118], [7.6, 98, 118], [7.65, 186, 138], [loop, 186, 138]]);
  const opR = k1([[0, 1], [3.2, 1], [3.7, 0], [8.4, 0], [loop, 1]]), opB = k1([[0, 1], [7.0, 1], [7.5, 0], [8.4, 0], [loop, 1]]);
  const bR = ballOf(R, 5.5), bB = ballOf(B, 5.5), NET = [-5, 88.5], SAVE = [15, 104];
  const ballR = seq([[.3, at([180.8, 64])], [1.9, bR], [2.15, mv(bR(1.89), [-1, 88], 1.9, 2.15, 'lin')], [2.3, mv([-1, 88], NET, 2.15, 2.3)], [3.75, at(NET)], [99, at([180.8, 64])]]);
  const ballB = seq([[4.4, at([180.8, 136])], [6.0, bB], [6.25, mv(bB(5.99), SAVE, 6.0, 6.25, 'lin')], [7.65, at(SAVE)], [99, at([180.8, 136])]]);
  const GK = kf([[0, 8, 100], [1.9, 8, 100], [2.15, 8, 95], [2.6, 8, 95], [3.0, 8, 100], [6.0, 8, 100], [6.2, 9, 104], [6.9, 9, 104], [7.3, 8, 100], [loop, 8, 100]]);
  return {
    loop, vb: '-14 -16 252 216', hall: true,
    statics: g => {
      el('rect', { x: -8, y: 85, width: 8, height: 7, fill: 'rgba(255,122,26,.75)' }, g); el('rect', { x: -8, y: 108, width: 8, height: 7, fill: 'rgba(255,122,26,.75)' }, g);
      txt(g, 4, 76, 'ECKE 2 · MITTE 1', 6, 'start');
      arrow(g, 'drib', [[178, 65], [108, 79]]); arrow(g, 'shot', [[92, 83], [3, 88.5]]); arrow(g, 'drib', [[178, 135], [108, 121]]);
      txt(g, 214, 44, 'ROT', 5.5); txt(g, 214, 162, 'BLAU', 5.5);
      txt(g, -8, 194, 'Schuss vor der gestrichelten Linie · andere Hälfte gleich', 5.5, 'start');
    },
    hud: t => {
      const h = t < 1.9 ? { txt: 'Rot dribbelt an, Kopf hoch', col: COL.red } : t < 3.6 ? { txt: 'Ins Eck: 2 Punkte!', col: COL.orange, big: t >= 2.2 && t < 3.2 ? 'ECKE!' : '' }
        : t < 6.0 ? { txt: 'Blau ist dran', col: COL.blue } : t < 7.4 ? { txt: 'Mitte: Torwart hält', col: COL.yellow, big: t >= 6.3 && t < 7.1 ? 'GEHALTEN!' : '' } : { txt: 'Ball holen, hinten anstellen', col: '#fff' };
      h.score = 'ROT ' + (t >= 2.2 ? 2 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK },
      { kind: 'p', color: 'red', label: '2', pos: at([204, 62]) }, { kind: 'p', color: 'red', label: '3', pos: at([220, 62]) },
      { kind: 'p', color: 'blue', label: '2', pos: at([204, 138]) }, { kind: 'p', color: 'blue', label: '3', pos: at([220, 138]) },
      { kind: 'p', color: 'red', label: '1', pos: R, op: opR }, { kind: 'p', color: 'blue', label: '1', pos: B, op: opB },
      { kind: 'ball', pos: ballR, op: opR }, { kind: 'ball', pos: ballB, op: opB }]
  };
}

/* ---------- Zurücklegen und Schießen ---------- */
function A_zuruecklegen() {
  const loop = 7;
  const W = kf([[0, 186, 16], [.3, 186, 16], [2.2, 44, 18], [2.35, 42, 20], [3.6, 50, 30], [loop, 50, 30]]);
  const S = kf([[0, 186, 100], [.8, 186, 100], [2.2, 96, 98], [2.55, 84, 96], [3.6, 80, 95], [loop, 80, 95]]);
  const op = k1([[0, 1], [4.0, 1], [4.5, 0], [6.4, 0], [loop, 1]]);
  const Wp = t => (t < 4.5 ? W(t) : [186, 16]), Sp = t => (t < 4.5 ? S(t) : [186, 100]);
  const bW = ballOf(W, 5.5), bS = ballOf(S, 5.5), NET = [-5, 110.5];
  const ball = seq([[.3, at([180.5, 16])], [2.3, bW], [2.55, mv(bW(2.29), bS(2.55), 2.3, 2.55, 'lin')], [2.8, mv(bS(2.55), [-1, 110], 2.55, 2.8, 'lin')], [2.95, mv([-1, 110], NET, 2.8, 2.95)],
    [4.5, at(NET)], [99, at([180.5, 16])]]);
  const GK = kf([[0, 8, 100], [2.55, 8, 100], [2.85, 9, 92], [3.6, 9, 92], [4.2, 8, 100], [loop, 8, 100]]);
  return {
    loop, vb: '-14 -32 228 240', hall: true,
    statics: g => {
      wall(g, -14, 228);
      arrow(g, 'drib', [[178, 16], [52, 18]]); arrow(g, 'pass', [[44, 26], [80, 92]]); arrow(g, 'run', [[178, 100], [96, 98]]); arrow(g, 'shot', [[76, 98], [3, 109]]);
      txt(g, 200, 34, 'FLÜGEL', 5.5, 'end'); txt(g, 200, 118, 'MITTE', 5.5, 'end');
      txt(g, -8, 206, 'Flügel → Mitte → Torwart → Flügel · andere Hälfte gleich', 6, 'start');
    },
    hud: t => t < 2.3 ? { txt: 'Flügel dribbelt an der Wand entlang', col: COL.red } : t < 2.55 ? { txt: 'Zurücklegen in den Lauf', col: '#fff' }
      : t < 4.0 ? { txt: 'Direkt abschließen!', col: COL.orange, big: t >= 2.85 ? 'TOR!' : '' } : { txt: 'Positionen tauschen, nächstes Paar', col: COL.green },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK }, { kind: 'p', color: 'red', label: '3', pos: at([202, 16]) }, { kind: 'p', color: 'red', label: '4', pos: at([202, 100]) },
      { kind: 'p', color: 'red', label: '1', pos: Wp, op }, { kind: 'p', color: 'red', label: '2', pos: Sp, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ---------- Joker-Spiel ---------- */
function A_joker() {
  const loop = 6;
  const R1 = kf([[0, 240, 100], [.3, 240, 100], [1.1, 262, 100], [2.0, 276, 112], [loop, 276, 112]]);
  const J = kf([[0, 286, 106], [.8, 286, 106], [1.45, 294, 100], [1.7, 296, 98], [loop, 296, 98]]);
  const R3 = kf([[0, 262, 160], [.4, 262, 160], [2.1, 318, 150], [2.3, 324, 146], [loop, 324, 146]]);
  const R2 = kf([[0, 262, 44], [.4, 262, 44], [2.0, 320, 50], [3.0, 336, 60], [loop, 336, 60]]);
  const B1 = kf([[0, 306, 70], [1.2, 302, 78], [2.0, 306, 82], [loop, 306, 82]]);
  const B2 = kf([[0, 312, 130], [1.6, 318, 128], [2.2, 336, 126], [loop, 336, 126]]);
  const B3 = kf([[0, 346, 100], [1.5, 336, 102], [2.4, 352, 114], [loop, 352, 114]]);
  const GK = kf([[0, 391, 100], [2.3, 391, 100], [2.55, 392, 92], [loop, 392, 92]]);
  const bR1 = ballOf(R1, 5.5), bR3 = ballOf(R3, 5.5), JF = [301, 96], NET = [405, 110.5];
  const ball = seq([[.3, at([245.5, 100])], [1.1, bR1], [1.45, mv(bR1(1.09), JF, 1.1, 1.45, 'lin')], [1.7, at(JF)], [2.1, mv(JF, bR3(2.1), 1.7, 2.1, 'lin')], [2.3, bR3],
    [2.55, mv(bR3(2.29), [397, 110], 2.3, 2.55, 'lin')], [2.7, mv([397, 110], NET, 2.55, 2.7)], [99, at(NET)]]);
  const op = k1([[0, 1], [3.4, 1], [3.9, 0], [5.4, 0], [loop, 1]]);
  const hold = (fn, p) => t => (t < 3.9 ? fn(t) : p);
  const bop = k1([[0, 1], [3.4, 1], [3.9, 0], [5.4, 0], [loop, 1]]);
  const ballP = t => (t < 3.9 || t >= 5.4 ? (t >= 5.4 ? [245.5, 100] : ball(t)) : [245.5, 100]);
  return {
    loop, vb: '192 -14 226 222', hall: true,
    statics: g => {
      arrow(g, 'pass', [[266, 100], [292, 98]]); arrow(g, 'run', [[268, 158], [314, 151]]); arrow(g, 'pass', [[301, 102], [318, 144]]); arrow(g, 'shot', [[330, 144], [396, 111]]);
      txt(g, 290, 122, 'JOKER', 5.5);
      txt(g, 210, 206, 'Ballgewinn Blau: erst über die Mittellinie, dann angreifen', 6, 'start');
    },
    hud: t => {
      const h = t < 1.1 ? { txt: 'Der Joker spielt immer mit dem Ball', col: COL.green } : t < 1.7 ? { txt: 'Pass zum Joker: 4 gegen 3', col: COL.green }
        : t < 2.3 ? { txt: 'Joker legt in den Lauf', col: '#fff' } : t < 3.6 ? { txt: 'Abschluss!', col: COL.orange, big: t >= 2.6 ? 'TOR!' : '' } : { txt: 'Neuer Angriff', col: COL.red };
      h.score = 'ROT ' + (t >= 2.6 && t < 5.4 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: hold(GK, [391, 100]), op },
      { kind: 'p', color: 'blue', label: '1', pos: hold(B1, [306, 70]), op }, { kind: 'p', color: 'blue', label: '2', pos: hold(B2, [312, 130]), op }, { kind: 'p', color: 'blue', label: '3', pos: hold(B3, [346, 100]), op },
      { kind: 'p', color: 'red', label: '1', pos: hold(R1, [240, 100]), op }, { kind: 'p', color: 'red', label: '2', pos: hold(R2, [262, 44]), op }, { kind: 'p', color: 'red', label: '3', pos: hold(R3, [262, 160]), op },
      { kind: 'p', color: 'green', label: 'J', pos: hold(J, [286, 106]), op }, { kind: 'ball', pos: ballP, op: bop }]
  };
}

/* ---------- Power-Play ---------- */
function A_powerplay() {
  const loop = 7;
  const B1 = kf([[0, 60, 80], [.3, 60, 80], [1.1, 80, 96], [1.4, 82, 98], [loop, 82, 98]]);
  const B2 = kf([[0, 140, 90], [.8, 140, 90], [1.6, 150, 112], [2.4, 150, 150], [2.7, 152, 154], [loop, 152, 154]]);
  const B3 = kf([[0, 100, 50], [.6, 100, 50], [1.6, 110, 100], [2.8, 104, 146], [3.2, 102, 150], [loop, 102, 150]]);
  const R1 = kf([[0, 60, 124], [.5, 60, 124], [1.4, 76, 114], [loop, 76, 114]]);
  const R3 = kf([[0, 100, 160], [1.4, 100, 160], [2.4, 130, 166], [3.0, 120, 170], [loop, 120, 170]]);
  const R2 = kf([[0, 140, 130], [1.0, 140, 130], [2.2, 206, 132], [2.5, 222, 124], [2.8, 212, 112], [4.2, 140, 124], [loop, 140, 124]]);
  const bB1 = ballOf(B1, 5.5), bB2 = ballOf(B2, 5.5), bB3 = ballOf(B3, 5.5), GOAL = [96, 181];
  const ball = seq([[.3, at([65.5, 80])], [1.2, bB1], [1.6, mv(bB1(1.19), bB2(1.6), 1.2, 1.6, 'lin')], [2.4, bB2], [2.8, mv(bB2(2.39), bB3(2.8), 2.4, 2.8, 'lin')], [2.9, bB3],
    [3.1, mv(bB3(2.89), GOAL, 2.9, 3.1, 'lin')], [99, at(GOAL)]]);
  const op = k1([[0, 1], [4.6, 1], [5.1, 0], [6.4, 0], [loop, 1]]);
  const hold = (fn, p) => t => (t < 5.1 ? fn(t) : p);
  const ballP = t => (t < 5.1 ? ball(t) : [65.5, 80]);
  return {
    loop, vb: '-14 -16 256 222',
    statics: g => {
      zone(g, 10, 10, 180, 180); [[10, 10], [190, 10], [10, 190], [190, 190]].forEach(p => cone(g, p[0], p[1]));
      bench(g, 78, 12, 44, 7); bench(g, 78, 181, 44, 7); txt(g, 100, 30, 'BANK = TOR ROT', 5); txt(g, 100, 177, 'BANK = TOR BLAU', 5);
      cone(g, 222, 112); txt(g, 222, 100, 'WENDE', 5);
      arrow(g, 'run', [[146, 132], [206, 132]]); arrow(g, 'pass', [[86, 100], [146, 112]]); arrow(g, 'pass', [[146, 156], [108, 150]]);
      txt(g, 236, 200, '20 × 20 m · zweites Spiel in der anderen Hälfte', 5.5, 'end');
    },
    hud: t => {
      const h = t < 1.0 ? { txt: '3 gegen 3, Tor = Treffer an die Bank', col: '#fff' } : t < 1.8 ? { txt: '„2!“ Rot 2 muss raus zur Wende', col: COL.red }
        : t < 3.0 ? { txt: 'Blau spielt die Überzahl aus', col: COL.blue } : t < 4.2 ? { txt: 'Treffer an die Bank!', col: COL.orange, big: t < 3.9 ? 'TOR!' : '' } : { txt: 'Rot 2 ist zurück, weiter geht es', col: COL.green };
      h.score = 'ROT 0 : ' + (t >= 3.1 && t < 6.4 ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [{ kind: 'coach', label: 'T', pos: at([226, 150]) },
      { kind: 'p', color: 'red', label: '1', pos: hold(R1, [60, 124]), op }, { kind: 'p', color: 'red', label: '2', pos: hold(R2, [140, 130]), op }, { kind: 'p', color: 'red', label: '3', pos: hold(R3, [100, 160]), op },
      { kind: 'p', color: 'blue', label: '1', pos: hold(B1, [60, 80]), op }, { kind: 'p', color: 'blue', label: '2', pos: hold(B2, [140, 90]), op }, { kind: 'p', color: 'blue', label: '3', pos: hold(B3, [100, 50]), op },
      { kind: 'ball', pos: ballP, op }]
  };
}

/* ================= Neue Übungen 20.12. ================= */
const norm55 = v => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L * 5.5, v[1] / L * 5.5]; };

/* ---------- Atom-Dribbling ---------- */
function A_atome() {
  const loop = 12, T1 = 3, T2 = 4.5, T3 = 6.5, T4 = 8, P = loop - (T4 - T1);
  const tau = t => (t < T1 ? t : t < T4 ? T1 : t - (T4 - T1));
  const outer = Array.from({ length: 7 }, (_, i) => ({ c: [200, 100], rx: 72, ry: 62, dir: 1, p0: i * 2 * Math.PI / 7 }));
  const inner = Array.from({ length: 3 }, (_, i) => ({ c: [200, 100], rx: 24, ry: 24, dir: -1, p0: i * 2 * Math.PI / 3 + .5 }));
  const rings = [...outer, ...inner];
  const oPos = r => t => { const a = r.p0 + r.dir * 2 * Math.PI * tau(t) / P; return [r.c[0] + r.rx * Math.cos(a), r.c[1] + r.ry * Math.sin(a)]; };
  const oDir = r => t => { const a = r.p0 + r.dir * 2 * Math.PI * tau(t) / P; return norm55([-r.rx * Math.sin(a) * r.dir, r.ry * Math.cos(a) * r.dir]); };
  // Drei Dreiergruppen, ein Kind bleibt übrig
  const G = [[150, 58], [250, 58], [200, 150]];
  const slots = []; G.forEach(g => [-90, 30, 150].forEach(a => slots.push({ p: [g[0] + 13 * Math.cos(a * Math.PI / 180), g[1] + 13 * Math.sin(a * Math.PI / 180)], g })));
  const start = rings.map(r => oPos(r)(T1)), used = new Set(), assign = new Array(rings.length).fill(null);
  const pairs = []; start.forEach((s, i) => slots.forEach((sl, j) => pairs.push([Math.hypot(s[0] - sl.p[0], s[1] - sl.p[1]), i, j])));
  pairs.sort((a, b) => a[0] - b[0]);
  for (const [, i, j] of pairs) if (assign[i] === null && !used.has(j)) { assign[i] = j; used.add(j); }
  const kids = rings.map((r, i) => {
    const o = oPos(r), od = oDir(r), A = o(T1), Bk = A;
    const S = assign[i] === null ? A : slots[assign[i]].p, gc = assign[i] === null ? null : slots[assign[i]].g;
    const go = mv(A, S, T1, T2, 'ease'), back = mv(S, Bk, T3, T4, 'ease');
    const pos = t => (t < T1 ? o(t) : t < T2 ? go(t) : t < T3 ? S : t < T4 ? back(t) : o(t));
    const dIn = gc ? norm55([gc[0] - S[0], gc[1] - S[1]]) : od(T1);
    const dGo = Math.hypot(S[0] - A[0], S[1] - A[1]) > 2 ? norm55([S[0] - A[0], S[1] - A[1]]) : od(T1);
    const dBack = Math.hypot(Bk[0] - S[0], Bk[1] - S[1]) > 2 ? norm55([Bk[0] - S[0], Bk[1] - S[1]]) : od(T4);
    const raw = t => (t < T1 ? od(t) : t < T2 - .2 ? dGo : t < T3 ? dIn : t < T4 ? dBack : od(t));
    const off = t => {
      for (const b of [T1, T2 - .2, T3, T4]) if (Math.abs(t - b) < .15) { const u = (t - b + .15) / .3, a = raw(b - .15), c = raw(b + .15), a1 = Math.atan2(a[1], a[0]); let dd = Math.atan2(c[1], c[0]) - a1; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); const w = a1 + dd * u; return [5.5 * Math.cos(w), 5.5 * Math.sin(w)]; }
      return raw(t);
    };
    return { pos, ball: t => { const p = pos(t), d = off(t); return [p[0] + d[0], p[1] + d[1]]; }, left: assign[i] === null };
  });
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => { zone(g, 110, 20, 180, 160); [[110, 20], [290, 20], [110, 180], [290, 180]].forEach(p => cone(g, p[0], p[1])); txt(g, 286, 196, '20 × 20 m', 6, 'end'); },
    hud: t => t < T1 ? { txt: 'Alle dribbeln frei durcheinander', col: '#fff' } : t < T2 ? { txt: '„Drei!“ Schnell zu dritt zusammen', col: COL.yellow, big: t < 3.8 ? 'DREI!' : '' }
      : t < T3 ? { txt: 'Sohle drauf! Übrig (gelb): 5 Sohlen-Tipps', col: COL.green } : { txt: 'Weiter dribbeln, nächste Zahl kommt', col: '#fff' },
    actors: [{ kind: 'coach', label: 'T', pos: at([200, 192]) }, ...kids.map((k, i) => ({ kind: 'p', color: 'blue', label: String(i + 1), pos: k.pos })),
      ...kids.filter(k => k.left).map(k => ({ kind: 'card', pos: t => { const p = k.pos(t); return [p[0] + 9, p[1] - 9]; }, fill: () => COL.yellow, op: k1([[0, 0], [T2 - .3, 0], [T2, 1], [T3, 1], [T3 + .3, 0], [loop, 0]]) })),
      ...kids.map(k => ({ kind: 'ball', pos: k.ball }))]
  };
}

/* ---------- Achter-Rennen ---------- */
function A_achter() {
  const loop = 8, a = 45, b = 56;
  const eight = (cx, cy, laps, ph) => t => { const s = ph + 2 * Math.PI * laps * t / loop; return [cx + a * Math.sin(s), cy + b * Math.sin(s) * Math.cos(s)]; };
  const R = eight(200, 58, 3, 0), B = eight(200, 142, 3, -.5);
  const laps = (ph, t) => Math.floor((2 * Math.PI * 3 * t / loop + ph) / (2 * Math.PI) + 1e-9);
  return {
    loop, vb: '110 -16 180 200',
    statics: g => {
      [58, 142].forEach(y => { cone(g, 170, y); cone(g, 230, y); txt(g, 200, y + 36, '6 m', 5.5); });
      trail(g, R, loop, COL.red); trail(g, B, loop, COL.blue);
      txt(g, 116, 40, 'ROT', 5.5, 'start'); txt(g, 116, 124, 'BLAU', 5.5, 'start');
      el('line', { x1: 116, y1: 100, x2: 284, y2: 100, stroke: 'rgba(20,33,58,.35)', 'stroke-width': .8, 'stroke-dasharray': '4 3' }, g);
    },
    hud: t => ({ txt: 'Wer schafft 3 Achter zuerst?', col: COL.violet, score: 'ROT ' + laps(0, t) + ' : ' + Math.max(0, laps(-.5, t)) + ' BLAU' }),
    actors: [{ kind: 'p', color: 'red', label: '2', pos: at([126, 26]) }, { kind: 'p', color: 'blue', label: '2', pos: at([126, 174]) },
      { kind: 'p', color: 'red', label: '1', pos: R }, { kind: 'p', color: 'blue', label: '1', pos: B }, { kind: 'ball', pos: ballOf(R, 5.5) }, { kind: 'ball', pos: ballOf(B, 5.5) }]
  };
}

/* ---------- Bank-Tennis ---------- */
function A_banktennis() {
  const loop = 8;
  const arc = (p, q, t0, t1, h) => t => { const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - h * Math.sin(Math.PI * u)]; };
  const R = kf([[0, 140, 100], [2.2, 140, 100], [2.8, 132, 114], [3.4, 134, 112], [5.0, 136, 106], [loop, 140, 100]]);
  const B = kf([[0, 262, 96], [.6, 262, 96], [1.3, 272, 90], [2.0, 270, 92], [3.6, 266, 96], [4.6, 290, 112], [5.6, 270, 100], [loop, 262, 96]]);
  const K1 = [147, 100], L1 = [250, 88], K2 = [264, 90], L2 = [150, 114], K3 = [138, 108], OUT = [312, 120], HOLD = [146, 100];
  const ball = seq([[.4, at(K1)], [1.2, arc(K1, L1, .4, 1.2, 26)], [1.5, arc(L1, K2, 1.2, 1.5, 8)], [1.9, at(K2)], [2.7, arc(K2, L2, 1.9, 2.7, 26)], [3.0, arc(L2, K3, 2.7, 3.0, 8)],
    [3.4, at(K3)], [4.3, arc(K3, OUT, 3.4, 4.3, 30)], [4.6, arc(OUT, [324, 124], 4.3, 4.6, 6)], [6.0, at([324, 124])], [6.8, mv([324, 124], HOLD, 6.0, 6.8)], [99, at(HOLD)]]);
  return {
    loop, vb: '96 -14 240 216', hall: true,
    statics: g => {
      zone(g, 110, 60, 180, 80); [[110, 60], [290, 60], [110, 140], [290, 140]].forEach(p => cone(g, p[0], p[1]));
      bench(g, 197, 60, 6, 80); txt(g, 200, 54, 'LANGBANK', 5.5);
      el('circle', { cx: L1[0], cy: L1[1], r: 4, fill: 'none', stroke: '#fff', 'stroke-width': .8, 'stroke-dasharray': '1.5 1.5' }, g);
      el('circle', { cx: L2[0], cy: L2[1], r: 4, fill: 'none', stroke: '#fff', 'stroke-width': .8, 'stroke-dasharray': '1.5 1.5' }, g);
      txt(g, 200, 160, 'Einmal aufspringen erlaubt · 18 × 8 m', 6);
    },
    hud: t => {
      const h = t < 1.9 ? { txt: 'Über die Bank, einmal aufspringen', col: COL.violet } : t < 3.4 ? { txt: 'Annehmen und zurückspielen', col: '#fff' }
        : t < 4.6 ? { txt: 'Zu weit: der Ball landet im Aus', col: COL.yellow } : { txt: 'Punkt für Blau, Rot schlägt auf', col: COL.blue, big: t < 5.4 ? 'AUS!' : '' };
      h.score = 'ROT 0 : ' + (t >= 4.6 ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'red', label: '1', pos: R }, { kind: 'p', color: 'blue', label: '1', pos: B }, { kind: 'ball', pos: ball }]
  };
}

/* ---------- Kegel-Duell ---------- */
function A_kegelduell() {
  const loop = 8;
  const R = kf([[0, 96, 80], [.3, 96, 80], [1.2, 116, 94], [1.7, 118, 76], [2.0, 122, 70], [3.4, 126, 68], [4.6, 110, 78], [5.6, 96, 80], [loop, 96, 80]]);
  const B = kf([[0, 142, 72], [.6, 142, 72], [1.4, 146, 92], [2.1, 150, 84], [3.4, 152, 80], [5.0, 148, 74], [5.6, 142, 72], [loop, 142, 72]]);
  const bR = ballOf(R, 5.5), KB = [174, 75], HIT = [171, 76];
  const ball = seq([[.3, at([101.5, 80])], [2.0, bR], [2.4, mv(bR(1.99), HIT, 2.0, 2.4, 'lin')], [3.0, mv(HIT, [164, 88], 2.4, 3.0)], [4.0, at([164, 88])], [5.6, mv([164, 88], [101.5, 80], 4.0, 5.6)], [99, at([101.5, 80])]]);
  const kegel = seq([[2.4, at(KB)], [2.6, mv(KB, [184, 66], 2.4, 2.6)], [4.6, at([184, 66])], [5.2, mv([184, 66], KB, 4.6, 5.2)], [99, at(KB)]]);
  return {
    loop, vb: '-12 -16 224 166',
    statics: g => {
      zone(g, 30, 30, 160, 90); [[30, 30], [190, 30], [30, 120], [190, 120]].forEach(p => cone(g, p[0], p[1]));
      [46, 174].forEach(x => el('circle', { cx: x, cy: 75, r: 15, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(20,33,58,.5)', 'stroke-width': .8, 'stroke-dasharray': '3 2.5' }, g));
      cone(g, 46, 75); txt(g, 46, 100, 'KEGEL ROT', 5); txt(g, 174, 100, 'KEGEL BLAU', 5);
      arrow(g, 'drib', [[104, 82], [116, 92], [118, 76]]); arrow(g, 'shot', [[128, 70], [168, 75]]);
      txt(g, 110, 138, '16 × 9 m · Kreis darf keiner betreten · 6 Felder', 5.5);
    },
    hud: t => {
      const h = t < 1.2 ? { txt: 'Rot greift den blauen Kegel an', col: COL.red } : t < 2.0 ? { txt: 'Finte: Blau rutscht weg', col: COL.yellow }
        : t < 4.0 ? { txt: 'Getroffen: Punkt für Rot', col: COL.orange, big: t >= 2.4 && t < 3.3 ? 'TREFFER!' : '' } : { txt: 'Kegel aufstellen, Blau hat den Ball', col: COL.blue };
      h.score = 'ROT ' + (t >= 2.4 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'cone', pos: kegel }, { kind: 'p', color: 'blue', label: '1', pos: B }, { kind: 'p', color: 'red', label: '1', pos: R }, { kind: 'ball', pos: ball }]
  };
}

/* ---------- Pass durch die Mauer ---------- */
function A_mauer() {
  const loop = 9;
  const L = [[130, 60], [150, 108], [128, 152]], Rr = [[262, 54], [270, 104], [250, 150]];
  const M1 = kf([[0, 200, 82], [.8, 200, 92], [2.0, 200, 116], [3.1, 200, 108], [3.6, 200, 98], [5.0, 200, 88], [5.6, 200, 86], [7.6, 200, 86], [8.4, 200, 82], [loop, 200, 82]]);
  const M2 = kf([[0, 200, 128], [.8, 200, 136], [2.0, 200, 152], [3.1, 200, 144], [5.0, 200, 126], [7.6, 200, 126], [8.4, 200, 128], [loop, 200, 128]]);
  const f = (P, Q) => add(P, unit(P, Q), 6.5);
  const p1 = f(L[0], L[1]), p2 = f(L[1], L[2]), p3 = f(L[2], L[1]), p4 = f(L[1], Rr[0]), p5 = f(Rr[0], Rr[1]), p6 = f(Rr[1], L[0]);
  const ICPT = [194, 88];
  const ball = seq([[.3, at(p1)], [.7, mv(p1, f(L[1], L[0]), .3, .7, 'lin')], [1.2, at(f(L[1], L[0]))], [1.6, mv(f(L[1], L[0]), p3, 1.2, 1.6, 'lin')], [2.0, at(p3)],
    [2.4, mv(p3, p4, 2.0, 2.4, 'lin')], [3.0, at(p4)], [3.6, mv(p4, f(Rr[0], L[1]), 3.0, 3.6, 'lin')], [4.2, at(f(Rr[0], L[1]))], [4.6, mv(f(Rr[0], L[1]), p6, 4.2, 4.6, 'lin')],
    [5.2, at(p6)], [5.6, mv(p6, ICPT, 5.2, 5.6, 'lin')], [7.6, at(ICPT)], [8.4, mv(ICPT, p1, 7.6, 8.4)], [99, at(p1)]]);
  const bop = k1([[0, 1], [7.4, 1], [7.7, 0], [8.4, 0], [8.7, 1], [loop, 1]]);
  return {
    loop, vb: '96 -14 208 216', hall: true,
    statics: g => {
      [[110, 30], [170, 30], [230, 30], [290, 30], [110, 170], [170, 170], [230, 170], [290, 170]].forEach(p => cone(g, p[0], p[1]));
      zone(g, 170, 30, 60, 140); txt(g, 200, 24, 'MAUER', 6); txt(g, 140, 24, 'ROT', 6); txt(g, 260, 24, 'ROT', 6);
      arrow(g, 'pass', [[156, 104], [254, 56]]);
      txt(g, 200, 190, 'Pass durch die Mitte = 1 Punkt · 3 Zonen à 6 m', 6);
    },
    hud: t => {
      const h = t < 2.4 ? { txt: 'Ball laufen lassen, Mauer verschiebt', col: COL.red } : t < 3.6 ? { txt: 'Lücke oben: Pass durch die Mauer!', col: COL.green }
        : t < 4.2 ? { txt: 'Angekommen: Punkt für Rot', col: COL.green, big: 'PUNKT!' } : t < 5.6 ? { txt: 'Die andere Seite spielt zurück', col: COL.red }
          : t < 7.6 ? { txt: 'Abgefangen! Passgeber geht in die Mitte', col: COL.blue } : { txt: 'Neu anspielen', col: '#fff' };
      h.score = 'PUNKTE ' + (t >= 3.6 ? 1 : 0); return h;
    },
    actors: [...L.map((p, i) => ({ kind: 'p', color: 'red', label: String(i + 1), pos: at(p) })), ...Rr.map((p, i) => ({ kind: 'p', color: 'red', label: String(i + 4), pos: at(p) })),
      { kind: 'p', color: 'blue', label: '1', pos: M1 }, { kind: 'p', color: 'blue', label: '2', pos: M2 }, { kind: 'ball', pos: ball, op: bop }]
  };
}

/* ---------- 10 Pässe ---------- */
function A_zehnpaesse() {
  const loop = 10;
  const R = [[60, 60, 9, 1, 0], [150, 52, 9, -1, 1], [150, 150, 9, 1, 2], [60, 142, 9, -1, 3]].map(([x, y, r, d, p]) => orbit(x, y, r, d, p, loop));
  const B = [[104, 84, 10, 1, 0], [108, 124, 10, -1, 2], [36, 100, 6, 1, 1], [176, 100, 6, -1, 3]].map(([x, y, r, d, p]) => orbit(x, y, r, d, p, loop));
  const foot = i => ballOf(R[i], 5.5);
  const ORD = [[0, 1, 'w'], [1, 2], [2, 3], [3, 0], [0, 1], [1, 2], [2, 3], [3, 0], [0, 3], [3, 0]];
  const parts = []; let cur = 0;
  ORD.forEach(([i, j, w], k) => {
    const t0 = .3 + .9 * k, t1 = t0 + (w ? .6 : .45);
    parts.push([t0, foot(i)]);
    const A = foot(i)(t0), Bp = foot(j)(t1);
    if (w) { const WP = [105, 1]; parts.push([t0 + .3, mv(A, WP, t0, t0 + .3, 'lin')], [t1, mv(WP, Bp, t0 + .3, t1, 'lin')]); } else parts.push([t1, mv(A, Bp, t0, t1, 'lin')]);
    cur = j;
  });
  parts.push([99, foot(0)]);
  const ball = seq(parts);
  const count = t => ORD.filter((_, k) => t >= .3 + .9 * k + .45).length;
  return {
    loop, vb: '-14 -16 228 222', hall: true,
    statics: g => { arrow(g, 'pass', [[66, 52], [103, 4]]); arrow(g, 'pass', [[107, 4], [144, 46]]); txt(g, 196, 194, '4 gegen 4 · die Wand spielt mit', 6, 'end'); },
    hud: t => { const n = count(t); return { txt: n < 10 ? 'Pässe laut mitzählen' : '10 Pässe: Punkt für Rot!', col: n < 10 ? COL.red : COL.green, score: 'PÄSSE ' + n, big: n >= 10 && t < 9.9 ? 'PUNKT!' : '' }; },
    actors: [...B.map((fn, i) => ({ kind: 'p', color: 'blue', label: String(i + 1), pos: fn })), ...R.map((fn, i) => ({ kind: 'p', color: 'red', label: String(i + 1), pos: fn })), { kind: 'ball', pos: ball }]
  };
}

/* ---------- Serien-Schuss ---------- */
function A_serienschuss() {
  const loop = 9, G = [0, 100];
  const BALLS = [-40, -20, 0, 20, 40].map(a => [G[0] + 95 * Math.cos(a * Math.PI / 180), G[1] + 95 * Math.sin(a * Math.PI / 180)]);
  const behind = BALLS.map(b => add(b, unit(G, b), 9));
  const pts = [[0, 150, 34], [.2, 150, 34]];
  behind.forEach((p, i) => { const t0 = .2 + i * 1.3; pts.push([t0 + .6, ...p], [t0 + .9, ...p]); });
  pts.push([7.6, 150, 34], [loop, 150, 34]);
  const K = kf(pts);
  const TGT = [[-1, 89], [-1, 111], [12, 101], [-1, 90], [-1, 110]], NET = [[-5, 89], [-5, 111], [12, 101], [-5, 91], [-5, 109]];
  const balls = BALLS.map((b, i) => { const ts = .2 + i * 1.3 + .8; return seq([[ts, at(b)], [ts + .25, mv(b, TGT[i], ts, ts + .25, 'lin')], [ts + .4, mv(TGT[i], NET[i], ts + .25, ts + .4)], [8.0, at(NET[i])], [99, at(b)]]); });
  const bop = k1([[0, 1], [7.5, 1], [7.9, 0], [8.1, 0], [8.6, 1], [loop, 1]]);
  const GK = kf([[0, 8, 100], [1.0, 8, 94], [1.3, 8, 92], [2.3, 8, 104], [3.4, 9, 101], [4.6, 8, 94], [5.9, 8, 106], [7.0, 8, 100], [loop, 8, 100]]);
  const shots = t => BALLS.filter((_, i) => t >= .2 + i * 1.3 + 1.05 && i !== 2).length;
  return {
    loop, vb: '-14 -16 252 216', hall: true,
    statics: g => { behind.forEach((p, i) => txt(g, p[0] + unit(G, p)[0] * 12, p[1] + unit(G, p)[1] * 12 + 2, String(i + 1), 6)); txt(g, 220, 194, '5 Bälle im Halbkreis, 9 m vom Tor', 6, 'end'); },
    hud: t => { const n = shots(t); return t < 7.0 ? { txt: 'Von Ball zu Ball, jeder wird geschossen', col: COL.orange, score: 'TREFFER ' + n + '/5', big: t >= 3.05 && t < 3.6 ? 'GEHALTEN!' : '' } : { txt: 'Bälle neu hinlegen, der Nächste', col: '#fff', score: 'TREFFER ' + n + '/5' }; },
    actors: [{ kind: 'p', color: 'yellow', label: 'TW', pos: GK }, { kind: 'p', color: 'red', label: '2', pos: at([168, 34]) }, { kind: 'p', color: 'red', label: '3', pos: at([184, 34]) },
      { kind: 'p', color: 'red', label: '1', pos: K }, ...balls.map(b => ({ kind: 'ball', pos: b, op: bop }))]
  };
}

/* ---------- Links oder rechts? ---------- */
function A_zurufschuss() {
  const loop = 9, Q0 = [200, 150], Q1 = [200, 168], Q2 = [200, 186], RCV = [200, 112], CO = [200, 34];
  const K1 = kf([[0, ...Q0], [.2, ...Q0], [.8, ...RCV], [1.1, 194, 110], [2.2, 112, 104], [2.4, 106, 104], [3.6, 106, 104], [loop, 106, 104]]);
  const K2 = kf([[0, ...Q1], [1.4, ...Q1], [1.9, ...Q0], [3.6, ...Q0], [4.2, ...RCV], [4.5, 206, 110], [5.6, 288, 104], [5.8, 294, 104], [7.0, 294, 104], [loop, 294, 104]]);
  const K3 = kf([[0, ...Q2], [1.4, ...Q2], [1.9, ...Q1], [loop, ...Q1]]);
  const op = k1([[0, 1], [3.0, 1], [3.5, 0], [8.4, 0], [loop, 1]]), op2 = k1([[0, 1], [6.6, 1], [7.1, 0], [8.4, 0], [loop, 1]]), op3 = k1([[0, 1], [7.6, 1], [8.0, 0], [8.4, 0], [loop, 1]]);
  const P1 = t => (t < 3.5 ? K1(t) : Q0), P2 = t => (t < 7.1 ? K2(t) : Q1), P3 = t => (t < 8.0 ? K3(t) : Q2);
  const b1 = ballOf(K1, 5.5), b2 = ballOf(K2, 5.5), CF = [200, 41];
  const ball1 = seq([[.5, at(CF)], [1.0, mv(CF, [200, 105], .5, 1.0)], [1.3, mv([200, 105], b1(1.3), 1.0, 1.3)], [2.3, b1], [2.55, mv(b1(2.29), [-1, 92], 2.3, 2.55, 'lin')], [2.7, mv([-1, 92], [-5, 92], 2.55, 2.7)], [99, at([-5, 92])]]);
  const ball2 = seq([[4.1, at(CF)], [4.6, mv(CF, [200, 105], 4.1, 4.6)], [4.9, mv([200, 105], b2(4.9), 4.6, 4.9)], [5.8, b2], [6.05, mv(b2(5.79), [386, 98], 5.8, 6.05, 'lin')], [99, at([386, 98])]]);
  const ob1 = k1([[0, 1], [7.8, 1], [8.2, 0], [8.5, 0], [loop, 1]]), ob2 = k1([[0, 0], [3.8, 0], [4.0, 1], [7.8, 1], [8.2, 0], [loop, 0]]);
  const ball1p = t => (t < 8.2 ? ball1(t) : CF), GR = kf([[0, 392, 100], [5.8, 392, 100], [6.05, 391, 96], [7.0, 391, 96], [7.6, 392, 100], [loop, 392, 100]]);
  const GL = kf([[0, 8, 100], [2.3, 8, 100], [2.55, 9, 108], [3.4, 9, 108], [3.9, 8, 100], [loop, 8, 100]]);
  return {
    loop, vb: '-14 -40 428 262', hall: true,
    statics: g => {
      arrow(g, 'pass', [[200, 44], [200, 100]]); arrow(g, 'drib', [[190, 110], [116, 104]]); arrow(g, 'shot', [[100, 104], [4, 93]]); arrow(g, 'drib', [[210, 110], [284, 104]]);
      txt(g, 150, 92, 'LINKS', 7); txt(g, 250, 92, 'RECHTS', 7);
      txt(g, -8, 214, 'Trainer passt und ruft erst bei der Annahme die Seite · beide Tore mit Torwart', 7.5, 'start');
    },
    hud: t => t < 1.0 ? { txt: 'Trainer passt in die Mitte', col: '#fff' } : t < 2.3 ? { txt: '„Links!“ Aufdrehen und los', col: COL.yellow, big: t < 1.6 ? 'LINKS!' : '' }
      : t < 3.6 ? { txt: 'Abschluss!', col: COL.orange, big: t >= 2.55 && t < 3.3 ? 'TOR!' : '' } : t < 4.6 ? { txt: 'Der Nächste kommt zur Mitte', col: '#fff' }
        : t < 5.8 ? { txt: '„Rechts!“ Annahme zur anderen Seite', col: COL.yellow, big: t < 5.2 ? 'RECHTS!' : '' } : t < 7.2 ? { txt: 'Torwart hält', col: COL.yellow } : { txt: 'Ball holen, hinten anstellen', col: '#fff' },
    actors: [{ kind: 'coach', label: 'T', pos: at(CO) }, { kind: 'p', color: 'yellow', label: 'TW', pos: GL }, { kind: 'p', color: 'yellow', label: 'TW', pos: GR },
      { kind: 'p', color: 'blue', label: '3', pos: P3, op: op3 }, { kind: 'p', color: 'blue', label: '2', pos: P2, op: op2 }, { kind: 'p', color: 'blue', label: '1', pos: P1, op },
      { kind: 'ball', pos: ball1p, op: ob1 }, { kind: 'ball', pos: ball2, op: ob2 }]
  };
}

/* ---------- Hütchen-Ball ---------- */
function A_huetchenball() {
  const loop = 7;
  const R1 = kf([[0, 70, 150], [.3, 70, 150], [1.1, 80, 118], [1.4, 82, 114], [loop, 82, 114]]);
  const R2 = kf([[0, 140, 150], [.5, 140, 150], [1.5, 132, 90], [2.2, 118, 64], [2.5, 114, 60], [loop, 114, 60]]);
  const R3 = kf([[0, 100, 170], [.6, 100, 170], [2.0, 40, 96], [loop, 40, 96]]);
  const B1 = kf([[0, 80, 70], [1.2, 86, 84], [2.0, 82, 70], [loop, 82, 70]]);
  const B2 = kf([[0, 130, 60], [1.4, 140, 74], [2.3, 140, 56], [loop, 140, 56]]);
  const B3 = kf([[0, 100, 100], [1.0, 104, 106], [2.0, 108, 92], [loop, 108, 92]]);
  const bR1 = ballOf(R1, 5.5), bR2 = ballOf(R2, 5.5), C2 = [100, 22];
  const ball = seq([[.3, at([70, 144.5])], [1.2, bR1], [1.7, mv(bR1(1.19), bR2(1.7), 1.2, 1.7, 'lin')], [2.4, bR2], [2.65, mv(bR2(2.39), [101, 26], 2.4, 2.65, 'lin')], [3.0, mv([101, 26], [92, 34], 2.65, 3.0)], [99, at([92, 34])]]);
  const hit = seq([[2.65, at(C2)], [2.85, mv(C2, [110, 14], 2.65, 2.85)], [99, at([110, 14])]]);
  const op = k1([[0, 1], [4.4, 1], [4.9, 0], [6.4, 0], [loop, 1]]);
  const hold = (fn, p) => t => (t < 4.9 ? fn(t) : p);
  const ballP = t => (t < 4.9 ? ball(t) : [70, 144.5]), hitP = t => (t < 4.9 ? hit(t) : C2);
  return {
    loop, vb: '-14 -16 256 222',
    statics: g => {
      zone(g, 10, 10, 180, 180); [[10, 10], [190, 10], [10, 190], [190, 190]].forEach(p => cone(g, p[0], p[1]));
      [50, 150].forEach(x => cone(g, x, 22)); [50, 100, 150].forEach(x => cone(g, x, 178));
      [50, 100, 150].forEach(x => { el('path', { d: `M${x - 12},10 A12,12 0 0 0 ${x + 12},10`, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(20,33,58,.5)', 'stroke-width': .8, 'stroke-dasharray': '3 2.5' }, g); el('path', { d: `M${x - 12},190 A12,12 0 0 1 ${x + 12},190`, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(20,33,58,.5)', 'stroke-width': .8, 'stroke-dasharray': '3 2.5' }, g); });
      txt(g, 206, 30, 'HÜTCHEN', 5.5, 'start'); txt(g, 206, 40, 'BLAU', 5.5, 'start'); txt(g, 206, 170, 'HÜTCHEN', 5.5, 'start'); txt(g, 206, 180, 'ROT', 5.5, 'start');
      arrow(g, 'pass', [[86, 112], [128, 92]]); arrow(g, 'shot', [[116, 56], [102, 30]]);
      txt(g, 236, 206, '20 × 20 m · 4 gegen 4 · andere Hälfte gleich', 5.5, 'end');
    },
    hud: t => {
      const h = t < 1.2 ? { txt: 'Rot greift die blauen Hütchen an', col: COL.red } : t < 2.4 ? { txt: 'Pass in die Lücke', col: '#fff' }
        : t < 4.0 ? { txt: 'Hütchen getroffen: Punkt!', col: COL.orange, big: t >= 2.65 && t < 3.5 ? 'TREFFER!' : '' } : { txt: 'Hütchen aufstellen, Blau spielt los', col: COL.blue };
      h.score = 'ROT ' + (t >= 2.65 && t < 6.4 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'cone', pos: hitP },
      { kind: 'p', color: 'blue', label: '1', pos: hold(B1, [80, 70]), op }, { kind: 'p', color: 'blue', label: '2', pos: hold(B2, [130, 60]), op }, { kind: 'p', color: 'blue', label: '3', pos: hold(B3, [100, 100]), op },
      { kind: 'p', color: 'red', label: '1', pos: hold(R1, [70, 150]), op }, { kind: 'p', color: 'red', label: '2', pos: hold(R2, [140, 150]), op }, { kind: 'p', color: 'red', label: '3', pos: hold(R3, [100, 170]), op },
      { kind: 'ball', pos: ballP, op }]
  };
}

/* ---------- Kopf, Knie, Ball! ---------- */
function A_koerperteile() {
  const loop = 7;
  const R = kf([[0, 86, 75], [2.6, 86, 75], [3.2, 98, 52], [3.8, 130, 54], [4.4, 168, 74], [5.0, 172, 76], [loop, 172, 76]]);
  const B = kf([[0, 114, 75], [2.6, 114, 75], [3.0, 116, 70], [3.6, 122, 74], [4.2, 140, 80], [5.0, 146, 82], [loop, 146, 82]]);
  const op = k1([[0, 1], [5.2, 1], [5.6, 0], [6.4, 0], [loop, 1]]);
  const Rp = t => (t < 5.6 ? R(t) : [86, 75]), Bp = t => (t < 5.6 ? B(t) : [114, 75]);
  const bR = ballOf(R, 5.5), MID = [100, 75];
  const ball = seq([[2.4, at(MID)], [2.6, mv(MID, [93, 72], 2.4, 2.6)], [2.8, mv([93, 72], bR(2.8), 2.6, 2.8)], [4.6, bR], [5.6, at(bR(4.59))], [99, at(MID)]]);
  const calls = ['„Kopf!“', '„Knie!“', '„Schulter!“'];
  return {
    loop, vb: '-12 -16 224 166',
    statics: g => {
      gate(g, 40, 75, 'v', 10); gate(g, 160, 75, 'v', 10); txt(g, 40, 98, 'TOR ROT', 5); txt(g, 160, 58, 'TOR BLAU', 5);
      el('line', { x1: 40, y1: 75, x2: 160, y2: 75, stroke: 'rgba(20,33,58,.3)', 'stroke-width': .8, 'stroke-dasharray': '3 3' }, g);
      arrow(g, 'drib', [[94, 66], [102, 52], [130, 55], [160, 70]]);
      txt(g, 100, 112, 'Tore 6 m hinter jedem Kind · 6 Paare', 5.5);
    },
    hud: t => {
      const h = t < 2.4 ? { txt: calls[Math.min(2, Math.floor(t / .8))] + ' Beide fassen hin', col: '#fff' } : t < 3.2 ? { txt: '„Ball!“ Wer ist zuerst dran?', col: COL.yellow, big: t < 2.9 ? 'BALL!' : '' }
        : t < 4.4 ? { txt: 'Rot hat ihn: vorbei und durchs Tor', col: COL.red } : t < 5.6 ? { txt: 'Punkt für Rot', col: COL.green, big: t < 5.2 ? 'PUNKT!' : '' } : { txt: 'Zurück an die Mitte, neue Runde', col: '#fff' };
      h.score = 'ROT ' + (t >= 4.4 && t < 6.4 ? 1 : 0) + ' : 0 BLAU'; return h;
    },
    actors: [{ kind: 'coach', label: 'T', pos: at([100, 134]) }, { kind: 'p', color: 'blue', label: '1', pos: Bp, op }, { kind: 'p', color: 'red', label: '1', pos: Rp, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ================= Neue Übungen 25.12. ================= */
const DARKT = 'rgba(20,33,58,.85)';

/* ---------- Druck und Sichern: 2 gegen 2, einer drückt, einer sichert ---------- */
function A_drucksichern() {
  const loop = 10, RS = 8.9;
  // Rot greift Tor rechts an. Blau 1 drückt, Blau 2 sichert. Nach dem Pass tauschen sie, Blau 2 erobert den Ball und kontert über die Mittellinie.
  const R1 = kf([[0, 224, 64], [1.0, 224, 64], [2.6, 286, 70], [3.0, 288, 68], [4.4, 296, 52], [RS - .01, 296, 52], [RS, 224, 64], [loop, 224, 64]]);
  const R2 = kf([[0, 224, 140], [1.0, 224, 140], [2.6, 282, 138], [3.0, 288, 137], [4.4, 302, 131], [4.9, 307, 127], [5.3, 308, 127], [7.6, 258, 146], [RS - .01, 258, 146], [RS, 224, 140], [loop, 224, 140]]);
  const D1 = kf([[0, 386, 64], [.5, 386, 64], [2.4, 308, 73], [3.0, 307, 74], [4.2, 334, 98], [5.4, 334, 98], [7.6, 300, 116], [RS - .01, 300, 116], [RS, 386, 64], [loop, 386, 64]]);
  const D2 = kf([[0, 386, 136], [.5, 386, 136], [2.4, 336, 106], [3.0, 335, 106], [4.3, 324, 121], [5.0, 324, 121], [5.6, 330, 146], [6.6, 286, 168], [7.6, 194, 160], [RS - .01, 194, 160], [RS, 386, 136], [loop, 386, 136]]);
  const bR1 = ballOf(R1, 5.5), bR2 = ballOf(R2, 5.5), bD2 = ballOf(D2, 5.5), BT = [213, 27];
  const ball = seq([[.4, at(BT)], [1.0, mv(BT, bR1(1.02), .4, 1.0)], [2.6, bR1], [3.0, mv(() => bR1(2.59), bR2(3.0), 2.6, 3.0)], [4.9, bR2],
    [5.15, mv(() => bR2(4.89), bD2(5.15), 4.9, 5.15)], [7.55, bD2], [RS, at(bD2(7.5))], [99, at(BT)]]);
  const op = k1([[0, 1], [8.2, 1], [8.7, 0], [9.2, 0], [9.7, 1], [loop, 1]]);
  return {
    loop, vb: '178 -16 236 232', hall: true,
    statics: g => {
      [[224, 64], [224, 140]].forEach(p => cone(g, p[0], p[1]));
      arrow(g, 'pass', [[212, 32], [221, 55]]); arrow(g, 'drib', [[232, 65], [278, 70]]);
      arrow(g, 'run', [[378, 66], [318, 72]]); arrow(g, 'run', [[378, 132], [344, 110]]); arrow(g, 'pass', [[287, 78], [288, 128]]);
      txt(g, 318, 62, 'DRUCK', 6, 'start', COL.red); txt(g, 340, 142, 'SICHERN', 6, 'start', DARKT);
      [[196, 16], [195, 26]].forEach(p => ballIcon(g, p[0], p[1]));
      txt(g, 406, 210, 'Tor = 1 Punkt Rot · Ballgewinn und über die Mittellinie = 1 Punkt Blau', 5.3, 'end');
    },
    hud: t => {
      const h = t < 1.0 ? { txt: 'Pass, Blau läuft raus', col: COL.orange } : t < 1.8 ? { txt: 'Blau 1 macht Druck', col: COL.red }
        : t < 2.6 ? { txt: 'Blau 2 sichert schräg', col: COL.blue } : t < 3.4 ? { txt: 'Pass! Aufgaben tauschen', col: COL.yellow }
          : t < 4.9 ? { txt: 'Jetzt drückt Blau 2', col: COL.red } : t < 5.6 ? { txt: 'Ball erobert!', col: COL.green, big: 'BALL!' }
            : t < 7.4 ? { txt: 'Konter zur Mittellinie', col: COL.blue } : t < RS ? { txt: 'Punkt für Blau', col: COL.green } : { txt: 'Nächster Angriff', col: '#fff' };
      h.score = 'ROT 0 : ' + (t >= 7.4 && t < RS ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [{ kind: 'coach', label: 'T', pos: at([206, 20]) }, { kind: 'p', color: 'red', label: '3', pos: at([214, 186]) }, { kind: 'p', color: 'blue', label: 'TW', pos: at([392, 100]) },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op },
      { kind: 'p', color: 'blue', label: '1', pos: D1, op }, { kind: 'p', color: 'blue', label: '2', pos: D2, op }, { kind: 'ball', pos: ball, op }]
  };
}
/* ---------- Halt durch!: allein gegen zwei, bis der Helfer zurück ist ---------- */
function A_haltdurch() {
  const loop = 10, RS = 8.6;
  // Rot greift Tor links 2 gegen 1 an. Der Helfer läuft erst ums Wendehütchen, der Verteidiger bremst. Dann fängt der Helfer den Pass ab und kontert.
  const R1 = kf([[0, 190, 62], [.4, 190, 62], [2.6, 126, 74], [3.6, 106, 80], [4.0, 103, 81], [4.4, 102, 81], [6.6, 160, 78], [RS - .01, 160, 78], [RS, 190, 62], [loop, 190, 62]]);
  const R2 = kf([[0, 190, 138], [.4, 190, 138], [2.6, 128, 134], [3.6, 110, 131], [4.2, 105, 130], [4.5, 105, 130], [6.6, 168, 136], [RS - .01, 168, 136], [RS, 190, 138], [loop, 190, 138]]);
  const V = kf([[0, 92, 100], [.4, 92, 100], [1.4, 106, 98], [2.6, 99, 97], [3.6, 90, 94], [4.4, 88, 92], [4.8, 88, 92], [6.6, 124, 98], [RS - .01, 124, 98], [RS, 92, 100], [loop, 92, 100]]);
  const H = kf([[0, 184, 100], [.3, 184, 100], [.8, 202, 89], [1.15, 217, 100], [1.5, 202, 111], [2.4, 160, 115], [3.4, 118, 116], [4.0, 100, 113], [4.45, 100, 112],
    [4.7, 104, 110], [5.2, 124, 106], [6.4, 172, 106], [7.2, 214, 118], [RS - .01, 214, 118], [RS, 184, 100], [loop, 184, 100]], 'lin');
  const bR1 = ballOf(R1, 5.5), bH = ballOf(H, 5.5), REST = [184.6, 63], INT = [101, 106];
  const ball = seq([[.4, at(REST)], [4.0, bR1], [4.45, mv(() => bR1(3.99), INT, 4.0, 4.45)], [4.7, mv(INT, bH(4.72), 4.45, 4.7)], [7.1, bH], [RS, at(bH(7.05))], [99, at(REST)]]);
  const op = k1([[0, 1], [7.8, 1], [8.3, 0], [8.9, 0], [9.4, 1], [loop, 1]]);
  return {
    loop, vb: '-14 -16 244 232', hall: true,
    statics: g => {
      [[190, 62], [190, 138], [208, 100]].forEach(p => cone(g, p[0], p[1]));
      txt(g, 227, 128, 'WENDEHÜTCHEN', 5, 'end', DARKT);
      arrow(g, 'drib', [[183, 65], [130, 76]]); arrow(g, 'run', [[183, 138], [136, 134]]);
      arrow(g, 'run', [[188, 95], [202, 85], [221, 100], [202, 115], [160, 119], [122, 120]]);
      arrow(g, 'run', [[104, 104], [94, 100]]);
      txt(g, 66, 76, 'BREMSEN', 6, 'middle', COL.blue);
      txt(g, -8, 210, 'Tor = 1 Punkt Rot · Ballgewinn oder 10 Sekunden um = 1 Punkt Blau', 5.3, 'start');
    },
    hud: t => {
      const h = t < .4 ? { txt: 'Pfiff! Rot greift an', col: COL.red } : t < 1.5 ? { txt: 'Helfer muss ums Hütchen', col: COL.blue }
        : t < 2.6 ? { txt: 'Allein? Rückwärts laufen!', col: COL.yellow } : t < 3.4 ? { txt: 'Passweg zustellen', col: COL.yellow }
          : t < 4.2 ? { txt: 'Hilfe kommt: 2 gegen 2', col: COL.blue } : t < 4.9 ? { txt: 'Abgefangen!', col: COL.green, big: 'BALL!' }
            : t < 6.9 ? { txt: 'Konter zur Mittellinie', col: COL.blue } : t < RS ? { txt: 'Punkt für Blau', col: COL.green } : { txt: 'Nächster Angriff', col: '#fff' };
      h.score = 'ROT 0 : ' + (t >= 6.9 && t < RS ? 1 : 0) + ' BLAU'; return h;
    },
    actors: [{ kind: 'p', color: 'blue', label: 'TW', pos: at([8, 100]) }, { kind: 'p', color: 'red', label: '3', pos: at([214, 184]) },
      { kind: 'p', color: 'red', label: '1', pos: R1, op }, { kind: 'p', color: 'red', label: '2', pos: R2, op },
      { kind: 'p', color: 'blue', label: '1', pos: V, op }, { kind: 'p', color: 'blue', label: '2', pos: H, op }, { kind: 'ball', pos: ball, op }]
  };
}

/* ================= Übungen ================= */

export const DRILLS = [
  {
    id: 'ampel', cat: 'Aufwärmen', title: 'Ampel-Dribbling', ort: ['Halle', 'Platz'], min: 10, anim: A_ampel,
    goal: 'Viele Ballkontakte und Kopf hoch: Wer nur auf den Ball schaut, verpasst die Farbe.',
    org: [['Feld', '20 × 20 m'], ['Kinder', 'alle, jedes mit Ball'], ['Material', '4 Hütchen, Leibchen als Farbsignal']],
    steps: ['Alle dribbeln frei kreuz und quer durchs Feld, ohne sich zu berühren.', 'Du hältst ein Leibchen hoch, die Kinder reagieren sofort.', 'Grün = Tempo-Dribbling · Gelb = Richtungswechsel mit der Sohle · Rot = Stopp, Sohle auf den Ball, Arme hoch.', 'Ab Minute 5 kommt Blau dazu: zum nächsten Hütchen, umrunden, weiter.'],
    coaching: ['Alle 2–3 Kontakte hochschauen, der Blick löst sich vom Ball.', 'Ball eng führen, nie weiter als einen Schritt weg.', 'Beide Füße benutzen, auch Außenrist und Sohle.'],
    vars: [['Leichter', 'Nur Grün und Rot, langsamer wechseln'], ['Schwerer', 'Zahl rufen: „3!“ = zu dritt zusammen dribbeln'], ['Spaß', 'Letzte 2 Min: 2 Fänger ohne Ball spielen Bälle aus dem Feld']],
    tip: 'Wechsle die Farben unregelmäßig und auch mal zweimal schnell hintereinander. Das trainiert Reaktion und hält die Spannung hoch.',
    legend: ['dot']
  },
  {
    id: 'spiegel', cat: 'Aufwärmen', title: 'Spiegel-Dribbling', ort: ['Halle', 'Platz'], min: 10, anim: A_spiegel,
    goal: 'Ball eng am Fuß, Blick zum Partner und blitzschnelle Reaktion auf den Pfiff.',
    org: [['Feld', 'ca. 20 × 16 m, Linien in der Mitte'], ['Kinder', 'Paare, jedes Kind mit Ball'], ['Material', '8 Hütchen als Sprinttore']],
    steps: ['Die Paare stehen sich mit je einem Ball an einer Linie gegenüber, etwa 2 m Abstand.', 'Der Anführer dribbelt seitlich hin und her und macht Finten, der Partner spiegelt jede Bewegung.', 'Auf Pfiff: Wettrennen mit Ball durch das Hütchentor auf der Seite, in die der Anführer startet. Wer zuerst durch ist, bekommt einen Punkt.', 'Nach jedem Pfiff Rollen tauschen.'],
    coaching: ['Ball mit der Sohle seitlich ziehen, kleine schnelle Schritte.', 'Blick zum Partner, nicht auf den Ball.', 'Auf Pfiff sofort explodieren, die ersten drei Kontakte schnell.'],
    vars: [['Leichter', 'Erst ohne Ball spiegeln, nur laufen'], ['Schwerer', 'Nur mit dem schwachen Fuß'], ['Spaß', 'Du rufst „Tausch!“: Ball liegen lassen, Partnerball nehmen']],
    tip: 'Bei ungleichen Paaren startet der Schnellere einen Schritt weiter weg vom Tor. So bleibt jedes Rennen spannend.',
    legend: ['dot']
  },
  {
    id: 'tore', cat: 'Technik', title: 'Hütchentor-Jagd', sub: 'Finten', ort: ['Halle', 'Platz'], min: 12, anim: A_tore,
    goal: 'Finte vor dem Tor, dann explodieren. Das ist die Vorbereitung fürs 1 gegen 1.',
    org: [['Feld', '20 × 20 m'], ['Kinder', 'alle, jedes mit Ball'], ['Material', '6 Hütchentore, 1,5 m breit']],
    steps: ['Runden à 45 Sekunden, dazwischen 30 Sekunden Pause.', 'Jedes Kind dribbelt durch so viele Tore wie möglich und zählt laut mit.', 'Nicht zweimal hintereinander durch dasselbe Tor.', 'Nach jeder Runde: Wer hat seinen Rekord geknackt?'],
    rounds: [['R1', 'frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Finte vor jedem Tor'], ['R4', 'Sohle-Wende im Tor'], ['R5', 'Rekordrunde']],
    coaching: ['Finte 1–2 m vor dem Tor, nicht erst im Tor.', 'Nach der Finte Tempo! Erst die Beschleunigung macht die Finte wirksam.', 'Übersteiger und Schere vormachen lassen, dann nachmachen.'],
    vars: [['Schwerer', '2 Torwächter ohne Ball stellen sich in Tore, das Tor ist dann zu'], ['Paare', 'Partner zeigt mit der Hand das nächste Tor an']],
    tip: 'Lass zwei Kinder ihre Lieblingsfinte vormachen. Kinder lernen am meisten voneinander, und die Vorführer sind stolz.',
    legend: ['dot', 'trail']
  },
  {
    id: 'kegeln', cat: 'Torschuss', title: 'Hütchen-Kegeln', sub: 'Schusstechnik', ort: ['Halle'], min: 12, anim: A_kegeln,
    goal: 'Viele Schüsse in kurzer Zeit: sauberer Innenseit- und Spannstoß aufs Ziel.',
    org: [['Feld', 'Hallenmitte, 2 Langbänke'], ['Kinder', '2 Teams à 6, jedes Kind mit Ball'], ['Material', '8–10 Hütchen auf den Bänken']],
    steps: ['Zwei Langbänke stehen in der Hallenmitte hintereinander, darauf 8–10 Hütchen.', 'Rot schießt von der einen Seite, Blau von der anderen, jeweils hinter einer Linie in 8 m Abstand.', 'Jedes abgeschossene Hütchen ist ein Punkt. Bälle, die rüberrollen, schießt das andere Team zurück.', 'Sicherheitsregel: Bälle nur bis zur Bank holen, nie dahinter laufen. Sind alle Hütchen unten, neu aufstellen.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Spann'], ['R3', 'schwacher Fuß'], ['R4', 'aus dem Dribbling']],
    coaching: ['Standbein neben den Ball, Fußspitze des Standbeins zeigt zum Ziel.', 'Innenseite für Genauigkeit, Spann für Kraft. Erst genau, dann fest.', 'Kopf beim Schuss ruhig über dem Ball halten.'],
    vars: [['Leichter', 'Schusslinie auf 6 m'], ['Schwerer', 'Nur direkt aus der Bewegung schießen'], ['Spaß', 'Ein goldenes Hütchen zählt 3 Punkte']],
    tip: 'Das Verliererteam stellt die Hütchen neu auf. Das geht schnell und gibt allen eine kurze Verschnaufpause.',
    legend: ['dot', 'shot']
  },
  {
    id: 'schussduell', cat: 'Torschuss', title: 'Torschuss-Duell zu zweit', ort: ['Halle', 'Platz'], min: 10, anim: A_schussduell,
    goal: 'Jedes Kind schießt und hält abwechselnd: viele Abschlüsse, kein Anstehen, echtes Duell-Gefühl.',
    org: [['Feld', 'Hallenbreite, Tore 17 m auseinander'], ['Kinder', 'Paare, 1 Ball pro Paar'], ['Material', '4 Hütchen pro Paar (3-m-Tore)']],
    steps: ['Jedes Paar hat zwei Hütchentore, 3 m breit, etwa 17 m auseinander. Jedes Kind verteidigt ein Tor.', 'Der Schütze dribbelt bis zur Schusslinie in der Mitte und schießt aufs gegnerische Tor.', 'Der Verteidiger darf nur mit den Füßen abwehren, keine Hände. Danach schießt er selbst.', 'Runden à 90 Sekunden, Tore laut zählen. Danach rückt jeder ein Paar weiter und hat einen neuen Gegner.'],
    rounds: [['R1', 'Innenseite flach'], ['R2', 'Spann'], ['R3', 'schwacher Fuß'], ['R4', 'direkt nach Ballannahme']],
    coaching: ['Vor dem Schuss hochschauen: Wo steht der Verteidiger?', 'Flach in die Ecke, nicht auf den Verteidiger schießen.', 'Als Verteidiger leicht in die Knie, Gewicht auf den Fußballen.'],
    vars: [['Leichter', 'Schusslinie näher ans Tor'], ['Schwerer', 'Nur ein Kontakt vor dem Schuss'], ['Bei ungerader Zahl', 'Ein Kind spielt gegen dich oder wechselt jede Runde rein']],
    tip: 'Nach jeder Runde einen Platz weiterrücken: So spielt jedes Kind gegen viele verschiedene Gegner und niemand verliert dauernd gegen denselben.',
    legend: ['dot', 'drib', 'shot']
  },
  {
    id: 'duell', cat: '1 gegen 1', title: 'Duell-Arena', ort: ['Halle', 'Platz'], min: 15, anim: A_duell,
    goal: 'Mut zum Dribbling und konsequentes Verteidigen.',
    org: [['Feld', '2 Felder à 12 × 10 m'], ['Kinder', 'je Feld 6: 3 Rot gegen 3 Blau'], ['Material', '16 Hütchen, Bälle beim Trainer']],
    steps: ['Rot steht hinter der linken, Blau hinter der rechten Grundlinie. In jeder Linie ein 3-m-Hütchentor.', 'Du passt den Ball ins Feld, die Ersten beider Reihen sprinten los.', 'Wer den Ball hat, greift an: Punkt, wenn man durch das gegnerische Tor dribbelt.', 'Maximal 10 Sekunden pro Duell, dann ist das nächste Paar dran. Teamwertung Rot gegen Blau.'],
    coaching: ['Angreifer: mit Tempo auf den Gegner zu, Finte, dann am Gegner vorbei beschleunigen.', 'Verteidiger: schnell anlaufen, kurz vorher abbremsen, seitlich stellen und auf den Ball schauen.', 'Ball verloren? Sofort zurückerobern wollen!'],
    vars: [['Reaktion', 'Du rufst eine Farbe, nur dieses Kind darf zum Ball, das andere setzt nach'], ['Schwerer', '2 gegen 1 oder 2 gegen 2 für die Starken']],
    tip: 'Lobe den Versuch, nicht nur den Erfolg: „Super, dass du es probiert hast!“ So trauen sich auch die Vorsichtigen.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'konter', cat: 'Spielform', title: 'Kontertor 2 gegen 1', sub: 'Überzahl ausspielen', ort: ['Halle', 'Platz'], min: 15, anim: A_konter,
    goal: 'Überzahl clever ausspielen: Verteidiger binden, im richtigen Moment abspielen und abschließen.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 2 Angreifer, Verteidiger, Torwart, 2 warten'], ['Material', 'Tore, Bälle beim Trainer']],
    steps: ['Zwei Angreifer starten an der Mittellinie, ein Verteidiger wartet vor dem Tor.', 'Du spielst einen Angreifer an, beide laufen Richtung Tor.', 'Die Angreifer entscheiden: selbst dribbeln oder zum freien Mitspieler passen. Schnell abschließen!', 'Rotation: Angreifer → Verteidiger → Torwart → hinten anstellen.'],
    coaching: ['Der Ballführende dribbelt auf den Verteidiger zu und bindet ihn.', 'Der Mitspieler läuft breit und bleibt auf gleicher Höhe, nicht vor dem Ball.', 'Kommt der Verteidiger, wird abgespielt. Bleibt er weg, selbst schießen.'],
    vars: [['Leichter', 'Verteidiger startet 2 m später'], ['Schwerer', '3 gegen 2'], ['Zeit', 'Abschluss innerhalb von 6 Sekunden, sonst Ball für den Verteidiger']],
    tip: 'Frag nach einer Aktion den Ballführenden: „Wo war der Verteidiger, als du gepasst hast?“ So lernen die Kinder, den richtigen Moment zu sehen.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'welle', cat: 'Spielform', title: 'Überzahl-Welle 3 gegen 2', sub: 'Freilaufen mit Abschluss', ort: ['Halle', 'Platz'], min: 15, anim: A_welle,
    goal: 'Drei gegen zwei aufs Tor: Wer sich klug freiläuft, bekommt den Ball und trifft.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 3 Rot greifen an, 2 Blau verteidigen, 1 Blau im Tor'], ['Material', 'Handballtore, 6 Bälle an jeder Mittellinie']],
    steps: ['Rot startet an der Mittellinie: einer mit Ball in der Mitte, die zwei anderen links und rechts außen.', 'Blau verteidigt mit zwei Feldspielern und einem Torwart.', 'Rot spielt 3 gegen 2 aufs Tor, ein Tor ist ein Punkt für Rot. Erobert Blau den Ball und dribbelt über die Mittellinie, bekommt Blau den Punkt.', 'Nach jedem Angriff startet sofort der nächste. Nach 90 Sekunden tauschen Rot und Blau die Aufgaben, der Torwart wechselt jedes Mal. Du zählst beide Tore zusammen.'],
    rounds: [['R1', 'frei'], ['R2', 'Tor erst nach 1 Pass'], ['R3', 'Tor erst nach 2 Pässen'], ['R4', 'Abschluss in 8 Sekunden'], ['R5', 'Finale: Tor nach Querpass zählt doppelt']],
    coaching: ['Mit Ball: auf einen Verteidiger zudribbeln und ihn binden. Erst dann passen.', 'Ohne Ball: breit machen und dort anbieten, wo kein Verteidiger zwischen dir und dem Ball steht.', 'Nach dem Pass nicht stehen bleiben: weiterlaufen und wieder anbieten.'],
    vars: [['Leichter', 'Nur ein Verteidiger plus Torwart: 3 gegen 1'], ['Schwerer', 'Ein dritter Blauer läuft von der Mittellinie hinterher'], ['Bande', 'Ein Pass über die Bande zählt mit, das Tor danach doppelt'], ['Bei 13 Kindern', 'An einem Tor wartet ein Kind und kommt beim Aufgabenwechsel rein']],
    tip: 'Frag nach einem Tor: „Wer war frei und warum?“ Die Kinder merken schnell, dass der Ball zum freien Mann wandert und nicht zum besten Freund.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'passjagd', cat: 'Passspiel', title: 'Pass-Jagd zu zweit', ort: ['Halle', 'Platz'], min: 12, anim: A_passjagd,
    goal: 'Alle gleichzeitig am Ball: sauberer Pass, Annahme in die Bewegung und Absprache mit dem Partner.',
    org: [['Feld', 'ganze Halle'], ['Kinder', 'Paare, 1 Ball pro Paar'], ['Material', '16 Hütchen = 8 Tore à 2 m']],
    steps: ['8 Hütchentore stehen verteilt in der Halle.', 'Die Paare passen sich den Ball durch ein Tor zu, dann suchen sie zusammen das nächste freie Tor.', 'Runden à 60 Sekunden: Jeder Pass durch ein Tor ist ein Punkt. Laut mitzählen.', 'Kein Tor zweimal hintereinander. 30 Sekunden Pause zwischen den Runden.'],
    rounds: [['R1', 'frei'], ['R2', 'max. 2 Kontakte'], ['R3', 'nur schwacher Fuß'], ['R4', 'Annahme mit Richtungswechsel'], ['R5', 'Rekordrunde']],
    coaching: ['Mit der Innenseite passen, Standbein neben den Ball.', 'Ball in Bewegungsrichtung annehmen, schon zum nächsten Tor hin.', 'Reden! Rufen, zeigen, Blickkontakt: „Hier, das Tor ist frei!“'],
    vars: [['Leichter', 'Tore 3 m breit'], ['Schwerer', 'Pass muss direkt gespielt werden'], ['Spaß', '2 Störer ohne Ball dürfen sich in Tore stellen']],
    tip: 'Bilde gemischte Paare aus stärkeren und schwächeren Kindern und lies nach jeder Runde die Punkte vor. Jedes Paar will seinen Rekord knacken.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'freieecke', cat: 'Passspiel', title: 'Freie Ecke', sub: 'Anbieten zu dritt', ort: ['Halle', 'Platz'], min: 12, anim: A_freieecke,
    goal: 'Freilaufen lernen: Wer diagonal zum Ball steht, ist unsichtbar. Also schnell in die freie Ecke und anbieten!',
    org: [['Feld', '4 Quadrate à 6 × 6 m'], ['Kinder', 'je Quadrat 3, zwei Quadrate Rot, zwei Blau'], ['Material', '16 Hütchen, 4 Bälle']],
    steps: ['In jedem Quadrat stehen 3 Kinder an 3 Hütchen, eine Ecke bleibt frei. Ein Ball pro Quadrat.', 'Gepasst wird nur zum Nachbarn an der Seite, nie quer durchs Quadrat.', 'Wer nach dem Pass diagonal zum Ball steht, läuft sofort in die freie Ecke. Dann hat der Ballführende wieder zwei Anspielstationen.', 'Runden à 45 Sekunden: Pässe laut zählen. Die Pässe der zwei roten Quadrate gegen die der zwei blauen.'],
    rounds: [['R1', 'frei'], ['R2', 'max. 2 Kontakte'], ['R3', 'nur schwacher Fuß'], ['R4', 'offen annehmen'], ['R5', 'Rekordrunde']],
    coaching: ['Diagonal heißt unsichtbar: schon loslaufen, während der Ball noch rollt.', 'Mit dem Fuß annehmen, der weiter weg vom Passgeber ist. Dann stehst du offen zum nächsten Pass.', 'Vor dem Pass kurz hochschauen und den Namen rufen.'],
    vars: [['Leichter', 'Quadrat 8 × 8 m, beliebig viele Kontakte'], ['Schwerer', 'Nur Direktpässe'], ['Spaß', 'Du rufst „Wechsel!“: Alle Gruppen sprinten mit Ball ins nächste Quadrat'], ['Bei 13 Kindern', 'Ein Kind wartet außen am Quadrat und tauscht nach jeder Runde rein']],
    tip: 'Stell dich zur Gruppe mit den wenigsten Pässen und zeig mit der Hand auf die freie Ecke. Nach zwei Runden brauchen sie dich nicht mehr.',
    legend: ['dot']
  },
  {
    id: 'klatschwechsel', neu: '2026-11-30', cat: 'Passspiel', title: 'Klatsch oder Wechsel', sub: 'Passen zu dritt auf Kommando', ort: ['Halle', 'Platz'], min: 12, anim: A_klatschwechsel,
    goal: 'Ballannahme mit Köpfchen: Auf Kommando direkt zurückspielen oder mit dem ersten Kontakt aufdrehen.',
    org: [['Feld', '4 Linien à 12 m, Hütchen alle 6 m'], ['Kinder', 'Dreiergruppen: 2 außen, 1 in der Mitte'], ['Material', '12 Hütchen, 1 bis 2 Bälle pro Gruppe']],
    steps: ['Schritt 1: Ein Ball. Außen passt in die Mitte. Die Mitte nimmt den Ball mit einem Kontakt mit, dreht auf und passt zum anderen Außenspieler. So geht es hin und her.', 'Schritt 2: Kurz vor dem Pass ruft der Außenspieler ein Kommando. „Klatsch!“ heißt direkt zurückspielen. „Wechsel!“ heißt aufdrehen und zum anderen Außenspieler passen.', 'Höchstens zweimal hintereinander „Klatsch!“, danach muss „Wechsel!“ kommen.', 'Schritt 3: Zwei Bälle, beide Außenspieler haben einen. Die Mitte läuft dem Passgeber entgegen, lässt den Ball klatschen und läuft dann zum anderen.', 'Nach 60 Sekunden geht ein Außenspieler in die Mitte, bis jeder dran war.'],
    rounds: [['S1', 'aufdrehen, ein Ball'], ['S2', 'Klatsch oder Wechsel'], ['S3', 'zwei Bälle, entgegenlaufen']],
    coaching: ['In der Mitte vor jedem Pass kurz über die Schulter schauen.', 'Seitlich offen zum Ball stehen, dann klappt das Aufdrehen mit einem Kontakt.', 'Außen laut und früh rufen, damit die Mitte Zeit zum Entscheiden hat.'],
    vars: [['Leichter', 'Abstände 4 m, zwei Kontakte erlaubt'], ['Schwerer', 'Kommando erst, wenn der Ball schon rollt'], ['Wettkampf', 'Welche Gruppe schafft in 60 Sekunden die meisten Pässe ohne Fehler?']],
    tip: 'Bei 13 Kindern gibt es eine Vierergruppe: Das vierte Kind wartet hinter einem Außenspieler und rückt beim Wechsel nach.',
    legend: ['dot', 'pass', 'run']
  },
  {
    id: 'abpraller', neu: '2026-11-30', cat: 'Torschuss', title: 'Abpraller-Runde', sub: 'Wand, Bank, Schuss', ort: ['Halle'], min: 12, anim: A_abpraller,
    goal: 'Ein Rundlauf mit allem: Pässe an die Wand, Abpraller von der Bank direkt aufs Tor, dann Dribbling und Pass.',
    org: [['Feld', 'eine Hallenhälfte mit Handballtor'], ['Kinder', 'je Tor 6: Torwart, Passspieler im 2. Tor, 4 Kinder mit eigenem Ball'], ['Material', '8 Hütchen, 2 Langbänke, 1 Ball pro Kind']],
    steps: ['Start an den Hütchen an der Wand: Den Ball durch eine Lücke an die Wand spielen. Der Abpraller rollt durch die nächste Lücke zurück, so geht es die Reihe entlang.', 'Zur Mitte dribbeln, den Ball gegen die umgedrehte Bank passen und den Abpraller direkt aufs Tor schießen.', 'Eigenen Ball holen, hinten um die zweite Bank herum und im Slalom durch die unteren Hütchen dribbeln.', 'Am Ende zum Passspieler im 2. Tor passen. Er spielt den Ball zurück, du dribbelst zur Wand und stellst dich wieder an.', 'Der Nächste startet, sobald der Vordermann an der Bank ist. Torwart und Passspieler wechseln alle 2 Minuten.'],
    rounds: [['R1', 'locker einspielen'], ['R2', 'schwacher Fuß'], ['R3', 'nur Direktschuss zählt'], ['R4', 'Treffer zählen']],
    coaching: ['Flach und fest an die Wand spielen, dann kommt der Ball sauber durch die Lücke zurück.', 'Vor dem Pass an die Bank schon zum Tor schauen: Wo steht der Torwart?', 'Den Abpraller direkt nehmen, ohne ihn zu stoppen. Standbein neben den Ball.'],
    vars: [['Leichter', 'Abpraller von der Bank erst stoppen, dann schießen'], ['Wettkampf', 'Beide Tore gegeneinander: Welche Gruppe trifft in 3 Minuten öfter?'], ['Schwerer', 'Wand-Slalom nur mit dem schwachen Fuß']],
    tip: 'Stell die Bank vorher so schräg, dass der Abpraller gut in den Lauf kommt. Am besten einmal selbst ausprobieren, bevor die Kinder starten.',
    legend: ['dot', 'pass', 'drib', 'shot']
  },
  {
    id: 'bande', cat: 'Torschuss', title: 'Banden-Slalom', sub: 'mit Abschluss', ort: ['Halle'], min: 8, anim: A_bande,
    goal: 'Pass an die Bande, Ball mitnehmen, eng durch den Slalom und flach abschließen. Alles in einem Tempo-Lauf.',
    org: [['Feld', 'je Hallenhälfte ein Parcours'], ['Kinder', 'je Tor 6: Torwart und 5 Schützen'], ['Material', '4 Hütchen je Slalom, Bälle']],
    steps: ['Start an der Mittellinie nahe der Seitenwand, jedes Kind mit Ball.', 'Pass gegen die Bande (Hallenwand oder umgedrehte Langbank), den Abpraller in den Lauf mitnehmen.', 'Slalom durch 4 Hütchen, Ball eng am Fuß.', 'Nach dem letzten Hütchen sofort abschließen, Ball holen, hinten anstellen. Torwart wechselt alle 2 Minuten.'],
    coaching: ['Pass an die Bande fest und flach, dann kommt er sauber zurück.', 'Abpraller mit dem Fuß in Laufrichtung mitnehmen, nicht erst stoppen.', 'Im Slalom kleine Kontakte mit Innen- und Außenseite. Nach dem letzten Hütchen Kopf hoch: Wo steht der Torwart?'],
    vars: [['Wettkampf', 'Beide Tore gegeneinander: Welche Gruppe trifft in 2 Minuten öfter?'], ['Fuß', 'Slalom nur mit dem schwachen Fuß'], ['Schwerer', 'Ein Verteidiger startet beim Pass an die Bande hinterher']],
    tip: 'Der Nächste startet, sobald der Vordermann im Slalom ist. So gibt es kaum Wartezeit und jedes Kind kommt oft zum Abschluss.',
    legend: ['dot', 'pass', 'run', 'shot']
  },
  {
    id: 'liga', cat: 'Spiel', title: 'King of the Court', sub: 'jedes Spiel neue Teams', ort: ['Halle'], min: 30, anim: A_spiel, liga: true,
    goal: 'Jedes Spiel mischt die App neue Viererteams. Wer sammelt über alle Spiele die meisten Punkte für die Rangliste?',
    regel: 'Tor nach gewonnenem 1 gegen 1 = 2 Punkte. Du rufst „Doppelt!“.',
    org: [['Feld', 'ganze Halle, Handballtore'], ['Kinder', '4 gegen 4, der Rest macht Pause'], ['Material', 'Leibchen Rot und Blau, Spieluhr unten']],
    steps: ['Jedes Spiel dauert 4 Minuten, 4 gegen 4. Für jedes Spiel stellt die App zwei neue Teams zusammen.', 'Wer gerade nicht spielt, macht die Pausenaufgabe Jonglier-Rekord. Die App wählt immer die Kinder mit den wenigsten Spielen, so spielen alle fast gleich viel.', 'Keine Viererkombination kommt doppelt vor, auch nicht über die Wochen, bis alle Kombinationen durch sind.', 'Punkte für jedes Kind: Sieg 3, Unentschieden 1, jedes Tor 1, jede Vorlage 1. Tore und Vorlagen tippst du unten ein.', 'Jedes Team stellt einen Torwart, der in jedem Spiel wechselt.'],
    coaching: ['Wenig reinrufen, die Kinder sollen selbst entscheiden.', 'Lob für jedes mutige Dribbling, auch wenn der Ball danach weg ist.', 'Zum Schluss 1 Minute Kreis: Wer steht heute vorn in der Rangliste?'],
    vars: [['Kurz', '3-Minuten-Spiele, dann kommt jedes Kind öfter dran'], ['Schwerer', 'Tor zählt nur nach mindestens einem Pass']],
    legend: ['dot', 'pass', 'drib', 'shot']
  },
  {
    id: 'rennen', cat: '1 gegen 1', title: 'Wettrennen zum Tor', sub: '1 gegen 1 mit Abschluss und Konter', ort: ['Halle', 'Platz'], min: 12, anim: A_rennen,
    goal: 'Tempo, Zweikampf und Abschluss in einem. Mit Konter, Nummern-Ruf und 2 gegen 2 bleibt es bis zum Finale spannend.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'Rot gegen Blau, jedes Kind hat eine Nummer'], ['Material', 'Tore, Bälle beim Trainer, 2 Hütchen']],
    steps: ['Rot und Blau stehen in zwei Reihen an der Mittellinie, jedes Kind bekommt eine Nummer. Du stehst mit den Bällen dazwischen.', 'Du rollst oder wirfst den Ball Richtung Tor und rufst eine Nummer. Die beiden Kinder mit dieser Nummer sprinten los.', 'Wer zuerst am Ball ist, greift an und schließt ab. Erobert der Verteidiger den Ball, kontert er: Dribbling über die Mittellinie ist auch ein Punkt.', 'Jede Runde hat eine neue Aufgabe (siehe Runden). Teamwertung Rot gegen Blau, der Torwart wechselt jede Runde.'],
    rounds: [['R1', 'Start im Stehen'], ['R2', 'Start aus Bauch- oder Rückenlage'], ['R3', 'erst um ein Hütchen sprinten'], ['R4', '2 gegen 2: zwei Nummern'], ['R5', 'Finale: Tor zählt doppelt']],
    coaching: ['Körper zwischen Gegner und Ball bringen, dann ist der Ball sicher.', 'Nicht bis ins Tor dribbeln: früh und flach ins Eck schießen.', 'Ball verloren? Sofort umschalten und kontern.'],
    vars: [['Hoch', 'Ball wird hoch zugeworfen, erst kontrollieren'], ['Fuß', 'Tor mit dem schwachen Fuß zählt doppelt'], ['Joker', 'Du rufst „Joker!“: der Torwart darf mitspielen']],
    tip: 'Roll den Ball mal kürzer, mal länger und ruf die Nummern durcheinander. So gewinnt nicht immer der Schnellste, und alle bleiben wach, weil jeder jederzeit dran sein kann.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'funino', cat: 'Spielform', title: 'Funiño 3 gegen 3', sub: '4 Dribbeltore', ort: ['Halle', 'Platz'], min: 12, anim: A_funino,
    goal: 'Spielen statt Anstehen: Jedes Kind ist ständig am Ball und muss entscheiden, welches Tor gerade offen ist.',
    org: [['Feld', '2 Felder à 18 × 14 m'], ['Kinder', '4 Teams à 3, je Feld 3 gegen 3'], ['Material', '16 Hütchen']],
    steps: ['Jedes Team verteidigt die zwei 2-m-Tore in den Ecken seiner Grundlinie und greift die zwei gegenüber an.', 'Tor = durchs Hütchentor dribbeln und den Ball dahinter stoppen. Kein Torwart.', 'Nach einem Tor startet das andere Team mit Ball an der eigenen Grundlinie.', '2 Runden à 5 Minuten, dann tauschen die Gegner zwischen den Feldern.'],
    coaching: ['Kopf hoch vor dem Dribbling: Wo ist das freie Tor?', 'Breit machen: einer oben, einer unten. Dann muss der Gegner sich entscheiden.', 'Verteidiger: das Tor auf der Ballseite schließen, nicht alle zum Ball rennen.'],
    vars: [['Leichter', 'Tore 3 m breit'], ['Schwerer', 'Tor zählt nur nach einem Seitenwechsel'], ['Spaß', 'Tor nach Übersteiger zählt doppelt']],
    tip: 'Lass die Kinder selbst entdecken, warum sich ein Seitenwechsel lohnt. Frag nach einem Tor: „Warum war da so viel Platz?“',
    legend: ['dot', 'pass', 'drib']
  },
  {
    id: 'rondo', cat: 'Passspiel', title: 'Katz und Maus', sub: 'Rondo 3 gegen 1', ort: ['Halle', 'Platz'], min: 12, anim: A_rondo,
    goal: 'Freilaufen und Anbieten: Wer ohne Ball clever steht, macht das Spiel leicht.',
    org: [['Feld', 'Quadrate à 7 × 7 m'], ['Kinder', 'je 4: 3 Mäuse außen, 1 Katze innen'], ['Material', '4 Hütchen je Quadrat']],
    steps: ['Drei Mäuse spielen sich auf den Seiten des Quadrats den Ball zu, die Katze in der Mitte jagt ihn.', '5 Pässe am Stück = 1 Punkt.', 'Nach Ballgewinn oder 45 Sekunden wird gewechselt: Wer den Ball verloren hat, wird Katze.'],
    coaching: ['Anbieten: Lauf so, dass zwischen dir und dem Ball keine Katze steht.', 'Ball mit dem Fuß annehmen, der weiter vom Gegner weg ist, offen zum Spiel.', 'Flach und fest passen, mit der Innenseite.'],
    vars: [['Schwerer', 'Maximal 2 Ballkontakte'], ['Fuß', 'Nur mit dem schwachen Fuß passen'], ['Profis', '4 gegen 2 auf 9 × 9 m']],
    tip: 'Frag statt zu sagen: „Wo musst du hinlaufen, damit dein Mitspieler dich sieht?“ Selbst gefundene Lösungen bleiben hängen.',
    legend: ['dot']
  },
  {
    id: 'doppelpass', cat: 'Torschuss', title: 'Doppelpass & Abschluss', ort: ['Halle', 'Platz'], min: 8, anim: A_abschluss,
    goal: 'Pass & Go und flach ins Eck.',
    org: [['Feld', 'beide Tore'], ['Kinder', 'je Tor 6: Torwart, Wandspieler, 4 Schützen'], ['Material', 'Tore, 6 Bälle je Tor']],
    steps: ['Schütze dribbelt an und passt auf den Wandspieler an der Seite.', 'Sofort steil starten, der Wandspieler legt den Ball in den Lauf zurück.', 'Direkt oder nach einem Kontakt flach aufs Tor schießen.', 'Rotation: Schütze wird Wandspieler, Wandspieler stellt sich an. Torwart wechselt alle 2 Minuten.'],
    coaching: ['Nach dem Pass sofort losrennen, nicht stehen bleiben und zuschauen.', 'Schuss mit dem Spann: Fußspitze runter, Oberkörper über den Ball.', 'Flach ins Eck ist schwerer zu halten als hart in die Mitte.'],
    vars: [['Wettkampf', 'Welches Tor trifft in 2 Minuten öfter?'], ['Fuß', 'Wandspieler auf die andere Seite: Abschluss mit dem schwachen Fuß']],
    tip: 'Der Nächste startet, sobald der Ball geschossen ist.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'schwaenzchen', cat: 'Aufwärmen', title: 'Schwänzchenjagd', sub: 'mit Ball', ort: ['Halle', 'Platz'], min: 10, anim: A_schwaenzchen,
    goal: 'Ball am Fuß, Kopf hoch und dabei ein Leibchen klauen. Wer nur auf den Ball schaut, verliert sein Schwänzchen.',
    org: [['Feld', '20 × 18 m'], ['Kinder', 'alle, jedes mit Ball, Rot gegen Blau'], ['Material', '4 Hütchen, 1 Leibchen pro Kind als Schwänzchen']],
    steps: ['Jedes Kind steckt ein Leibchen hinten in den Hosenbund. Ein großes Stück muss heraushängen.', 'Alle dribbeln im Feld. Wer kann, klaut einem Kind aus dem anderen Team das Leibchen.', 'Geklaut zählt nur, wenn du deinen Ball dabei nicht verlierst. Jedes Leibchen ist ein Punkt fürs Team.', 'Wer sein Leibchen verloren hat, holt sich beim Trainer ein neues und spielt sofort weiter.'],
    rounds: [['R1', '90 Sekunden frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Rot jagt, Blau schützt'], ['R4', 'Blau jagt, Rot schützt']],
    coaching: ['Kopf hoch: Wo ist das nächste Leibchen, wer kommt von hinten?', 'Ball eng am Fuß halten, dann hast du eine Hand frei.', 'Körper zwischen Jäger und Leibchen drehen und schnell weg.'],
    vars: [['Leichter', 'Erst ohne Ball spielen'], ['Schwerer', 'Feld kleiner machen'], ['Spaß', 'Wer am Ende die meisten Leibchen hat, darf das nächste Spiel aussuchen']],
    tip: 'Achte auf faire Regeln: Nur das Leibchen anfassen, nie festhalten oder schubsen. Wer foult, gibt ein Leibchen ab.',
    legend: ['dot']
  },
  {
    id: 'zahlentore', cat: 'Aufwärmen', title: 'Zahlen-Tore', ort: ['Halle', 'Platz'], min: 10, anim: A_zahlentore,
    goal: 'Zuhören, schnell reagieren und mit Ball den Weg durch viele Kinder finden.',
    org: [['Feld', '16 × 15 m'], ['Kinder', 'alle, jedes mit Ball'], ['Material', '8 Hütchen = 4 Tore, Zahlen 1 bis 4']],
    steps: ['Vier Hütchentore stehen im Feld, jedes hat eine Zahl von 1 bis 4.', 'Alle dribbeln frei. Du rufst eine Zahl, alle dribbeln durch dieses Tor.', 'Danach geht es frei weiter, bis du die nächste Zahl rufst.', 'Wer zuletzt durchs Tor kommt, macht 3 Sohlen-Tipper und ist wieder dabei.'],
    rounds: [['R1', 'Zahl rufen'], ['R2', 'Zahl mit Fingern zeigen'], ['R3', 'Rechenaufgabe: „1 plus 2!“'], ['R4', 'zwei Zahlen nacheinander']],
    coaching: ['Kopf hoch, sonst siehst du die Finger nicht.', 'Im Gedränge kleine Kontakte, auf der freien Strecke Tempo.', 'Nach dem Tor sofort wieder weg vom Gedränge.'],
    vars: [['Leichter', 'Tore breiter machen'], ['Schwerer', 'Durch das Tor nur mit dem schwachen Fuß'], ['Wettkampf', 'Rot gegen Blau: Welches Team ist zuerst komplett durch?']],
    tip: 'Ruf die Zahlen mal schnell hintereinander und mal mit langer Pause. So bleiben alle wach und niemand kann raten.',
    legend: ['dot']
  },
  {
    id: 'brueckenwaechter', cat: 'Aufwärmen', title: 'Brückenwächter', ort: ['Halle', 'Platz'], min: 10, anim: A_brueckenwaechter,
    goal: 'Mutig mit Ball durch eine bewachte Zone dribbeln und die Lücke finden.',
    org: [['Feld', '18 × 14 m, in der Mitte eine 5 m breite Wächterzone'], ['Kinder', '10 Dribbler mit Ball, 2 Wächter ohne Ball'], ['Material', '8 Hütchen, Leibchen für die Wächter']],
    steps: ['Alle Dribbler stehen mit Ball an der Startlinie, die zwei Wächter in der Mittelzone.', 'Auf Pfiff dribbeln alle durch die Wächterzone ins Ziel. Die Wächter dürfen die Zone nicht verlassen.', 'Spielt ein Wächter dir den Ball weg, wirst du auch Wächter.', 'Dann geht es zurück. Wer bleibt bis zum Schluss als Dribbler übrig?'],
    coaching: ['Vor der Zone hochschauen: Wo ist die Lücke?', 'Mit Tempo durch, Ball eng am Fuß und auf der Seite weg vom Wächter.', 'Wächter: seitlich stellen und auf den Ball schauen, nicht auf die Beine.'],
    vars: [['Leichter', 'Nur ein Wächter'], ['Schwerer', 'Wächterzone 7 m breit'], ['Spaß', 'Wer als Letzter übrig ist, ist König der Brücke']],
    tip: 'Starte jede Runde mit anderen Wächtern. So kommt jedes Kind auch mal ins Verteidigen.',
    legend: ['dot', 'drib']
  },
  {
    id: 'bankparcours', cat: 'Aufwärmen', title: 'Bank-Parcours', sub: 'Koordination mit Ball', ort: ['Halle'], min: 10, anim: A_bankparcours,
    goal: 'Koordination und Ballgefühl in einem: Slalom, Ball unter der Bank durch, selbst drübersteigen, Sohle-Stopp.',
    org: [['Feld', '2 Bahnen nebeneinander, je 15 m lang'], ['Kinder', 'Rot gegen Blau, je Team 6'], ['Material', '10 Hütchen, 2 Langbänke']],
    steps: ['Jedes Team hat eine Bahn: Slalom durch 3 Hütchen, dann eine Langbank quer, am Ende ein Wende-Hütchen.', 'Den Ball unter der Bank durchpassen, selbst über die Bank steigen und den Ball wieder mitnehmen.', 'Am Hütchen Sohle-Stopp und Wende, außen zurückdribbeln.', 'Der Nächste startet, sobald der Vordermann an der Bank ist. Jede fertige Runde ist ein Punkt.'],
    rounds: [['R1', 'über die Bank steigen'], ['R2', 'beidbeinig drüberspringen'], ['R3', 'Slalom nur schwacher Fuß'], ['R4', 'Wettkampf 2 Minuten']],
    coaching: ['Im Slalom kleine Kontakte, Innen- und Außenseite.', 'Ball flach und nicht zu fest unter die Bank spielen, sonst rollt er weg.', 'Nach dem Sohle-Stopp schnell drehen und Tempo machen.'],
    vars: [['Leichter', 'Bank weglassen, Ball um ein Hütchen'], ['Schwerer', 'Auf der Bank balancieren, Ball läuft unten mit'], ['Wettkampf', 'Welches Team schafft in 2 Minuten mehr Runden?']],
    tip: 'Stell dich an die Bank und hilf beim Drübersteigen. Sicherheit geht vor Tempo, gerade beim Springen.',
    legend: ['dot', 'pass']
  },
  {
    id: 'ballschule', neu: '2026-11-30', cat: 'Technik', title: 'Ballschule auf Zuruf', sub: 'Pendeln mit Sohle und Innenseite', ort: ['Halle', 'Platz'], min: 10, anim: A_ballschule,
    goal: 'Viele Ballkontakte mit Sohle und Innenseite: Du rufst die Technik, jedes Kind bringt den Ball damit zum anderen Hütchen.',
    org: [['Feld', '4 Bahnen, Hütchen 8 m auseinander'], ['Kinder', '4 Gruppen à 3: zwei an einem Hütchen, eins gegenüber'], ['Material', '8 Hütchen, 4 Bälle']],
    steps: ['An jeder Bahn stehen zwei Kinder an einem Hütchen und eins am Hütchen gegenüber. Ein Ball pro Bahn.', 'Du rufst eine Technik, zum Beispiel „Ballrolle!“. Das erste Kind bringt den Ball mit dieser Technik zum anderen Hütchen.', 'Dort übernimmt das wartende Kind den Ball und macht dieselbe Technik zurück. Wer angekommen ist, stellt sich an diesem Hütchen an.', 'Nach ein paar Durchgängen rufst du die nächste Technik.'],
    rounds: [['Ballrolle', 'Sohle rollt den Ball seitlich'], ['Ball ziehen', 'rückwärts, Sohle zieht'], ['Zwischen den Füßen', 'Innenseite links, rechts'], ['Profi', 'neue Technik mitten auf der Bahn']],
    coaching: ['Kleine Kontakte: Der Ball bleibt immer ganz nah am Fuß.', 'Auf den Fußballen bleiben, leicht in den Knien.', 'Beide Füße benutzen, bei der Ballrolle auch mal die Seite wechseln.'],
    vars: [['Leichter', 'Bahn nur 5 m lang'], ['Wettkampf', 'Welche Bahn schafft zuerst 6 Durchgänge ohne Ballverlust?'], ['Schwerer', 'Du rufst mitten auf der Bahn eine neue Technik']],
    tip: 'Mach jede Technik einmal langsam vor und lass die Kinder sie im Stand probieren, bevor es auf die Bahn geht.',
    legend: ['dot']
  },
  {
    id: 'sohlenschule', cat: 'Technik', title: 'Sohlen-Schule', ort: ['Halle', 'Platz'], min: 10, anim: A_sohlenschule,
    goal: 'Die Sohle wird zum Werkzeug: stoppen, ziehen, rollen und wenden, alles mit vielen Ballkontakten.',
    org: [['Feld', '18 × 16 m'], ['Kinder', 'alle, jedes mit Ball'], ['Material', '4 Hütchen']],
    steps: ['Jedes Kind dribbelt mit Ball im Feld.', 'Du sagst die Aufgabe an und machst sie einmal vor.', 'Alle üben 60 Sekunden, dann kommt die nächste Aufgabe.', 'Zum Schluss: Wer schafft die Kombination ohne Fehler?'],
    rounds: [['R1', 'Sohle drauf, Stopp'], ['R2', 'Sohle zurückziehen'], ['R3', 'Ball seitlich rollen'], ['R4', 'Wende mit der Sohle'], ['R5', 'alles am Stück']],
    coaching: ['Nur leicht auf den Ball treten, nicht draufstellen.', 'Auf dem Fußballen bleiben, Knie leicht gebeugt.', 'Beide Füße üben, auch den schwachen.'],
    vars: [['Leichter', 'Im Stand üben, Ball zwischen den Füßen'], ['Schwerer', 'Nach jedem Trick hochschauen und Farbe rufen, die du zeigst'], ['Spaß', 'Trick-Kette: Jedes Kind erfindet einen Sohlentrick, alle machen ihn nach']],
    tip: 'Mach die Bewegung langsam vor und zähle laut mit. Erst sauber, dann schnell.',
    legend: ['dot']
  },
  {
    id: 'jonglier', cat: 'Technik', title: 'Jonglier-Challenge', sub: 'mit Aufprall', ort: ['Halle', 'Platz'], min: 8, anim: A_jonglier,
    goal: 'Ballgefühl und Rekordjagd: den Ball in der Luft halten, ein Aufprall dazwischen ist erlaubt.',
    org: [['Feld', 'freie Fläche, Paare mit 3 m Abstand'], ['Kinder', 'Paare, 1 Ball pro Paar'], ['Material', '6 Bälle, 4 Hütchen']],
    steps: ['Ein Kind jongliert, der Partner zählt laut mit.', 'Erlaubt: Fuß, Oberschenkel, Kopf. Nach jedem Kontakt darf der Ball einmal aufprallen.', 'Fällt der Ball zweimal auf oder rollt weg, ist der Partner dran.', 'Jeder merkt sich seinen Rekord und versucht ihn zu knacken.'],
    rounds: [['R1', 'Fuß, Aufprall erlaubt'], ['R2', 'abwechselnd links und rechts'], ['R3', 'Oberschenkel dazu'], ['R4', 'ohne Aufprall']],
    coaching: ['Ball mit dem Spann treffen, Fußspitze leicht nach oben.', 'Nicht zu hoch spielen, kniehoch reicht.', 'Locker in den Knien bleiben und auf den Ball schauen.'],
    vars: [['Leichter', 'Ball aus der Hand fallen lassen und hochspielen'], ['Schwerer', 'Zu zweit hin und her jonglieren'], ['Wettkampf', 'Rot gegen Blau: Teamrekord addieren']],
    tip: 'Schreib die Rekorde auf und lies sie nächste Woche vor. Viele Kinder üben dann zu Hause weiter.',
    legend: ['dot']
  },
  {
    id: 'wandannahme', cat: 'Technik', title: 'Wand-Annahme', sub: 'Ballannahme mit Richtungswechsel', ort: ['Halle'], min: 10, anim: A_wandannahme,
    goal: 'Den Ball so annehmen, dass er gleich in die neue Richtung läuft. Die Wand spielt immer zurück.',
    org: [['Feld', 'lange Hallenwand, je Kind 9 m Platz'], ['Kinder', 'alle gleichzeitig, jedes mit Ball'], ['Material', '4 Hütchen pro Kind (2 Tore), Langbänke falls nötig']],
    steps: ['Jedes Kind steht 4 m vor der Wand. Links und rechts steht je ein Hütchentor.', 'Fester Pass an die Wand. Den Abpraller mit dem ersten Kontakt zur Seite mitnehmen.', 'Durch das Tor dribbeln, zurück zum Start und dann zur anderen Seite.', 'Runden à 60 Sekunden: Jedes Tor ist ein Punkt.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Außenseite'], ['R3', 'schwacher Fuß'], ['R4', 'Annahme mit der Sohle'], ['R5', 'Rekordrunde']],
    coaching: ['Fest und flach an die Wand passen, dann kommt der Ball sauber zurück.', 'Schon vor der Annahme entscheiden: links oder rechts?', 'Der erste Kontakt schiebt den Ball zur Seite, nicht stoppen.'],
    vars: [['Leichter', '3 m vor der Wand, Ball darf erst gestoppt werden'], ['Schwerer', 'Du rufst die Seite, wenn der Ball an der Wand ist'], ['Bei unebener Wand', 'Umgedrehte Langbänke als Bande nutzen']],
    tip: 'Klatsch in die Hände, kurz bevor der Ball zurückkommt, und zeig eine Seite. So lernen die Kinder, vor der Annahme hochzuschauen.',
    legend: ['dot', 'pass', 'drib']
  },
  {
    id: 'fintenkreuz', cat: 'Technik', title: 'Finten-Kreuz', ort: ['Halle', 'Platz'], min: 10, anim: A_fintenkreuz,
    goal: 'Finte im Gedränge: Vier Gruppen dribbeln gleichzeitig aufs Mittelhütchen, täuschen an und weichen aus.',
    org: [['Feld', 'Kreuz, 6 m von der Mitte bis zu jeder Gruppe'], ['Kinder', '4 Gruppen à 3, jedes Kind mit Ball'], ['Material', '5 Hütchen']],
    steps: ['In der Mitte steht ein Hütchen, an den vier Enden des Kreuzes je eine Gruppe.', 'Auf Pfiff dribbeln die Ersten jeder Gruppe gleichzeitig zur Mitte.', 'Kurz vor dem Hütchen eine Finte, dann rechts vorbei und weiter zur Gruppe gegenüber.', 'Dort hinten anstellen. Sobald alle durch sind, startet die nächste Welle.'],
    rounds: [['R1', 'Körpertäuschung'], ['R2', 'Übersteiger'], ['R3', 'Schere'], ['R4', 'Lieblingsfinte']],
    coaching: ['Die Finte 1 bis 2 m vor dem Hütchen machen, nicht erst daneben.', 'Nach der Finte Tempo, mit dem Fuß weiter weg vom Hütchen.', 'Kopf hoch, in der Mitte kommen dir drei Kinder entgegen.'],
    vars: [['Leichter', 'Nur zwei Gruppen gegenüber'], ['Schwerer', 'Ein Wächter ohne Ball steht in der Mitte statt des Hütchens'], ['Wettkampf', 'Welche Gruppe ist zuerst komplett drüben?']],
    tip: 'Lass vor jeder Runde ein Kind die Finte vormachen. Die anderen sehen genau hin und wollen es dann besser machen.',
    legend: ['dot']
  },
  {
    id: 'passtreffer', cat: 'Passspiel', title: 'Hütchen-Treffpass', sub: 'Genau passen', ort: ['Halle', 'Platz'], min: 10, anim: A_passtreffer,
    goal: 'Genau und flach passen: Wer das Hütchen in der Mitte trifft, holt einen Punkt fürs Team.',
    org: [['Feld', 'Hallenbreite, Paare 8 m auseinander'], ['Kinder', '6 Paare, 3 Rot und 3 Blau'], ['Material', '6 Hütchen, 6 Bälle']],
    steps: ['Die Paare stehen sich hinter zwei Passlinien gegenüber, 8 m Abstand. Genau in der Mitte steht ein Hütchen.', 'Die Kinder passen sich den Ball flach zu und zielen dabei aufs Hütchen.', 'Jeder Treffer ist ein Punkt. Der Partner stellt das Hütchen schnell wieder auf.', 'Runden à 90 Sekunden. Die Punkte aller roten Paare gegen die aller blauen.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'schwacher Fuß'], ['R3', 'direkt passen'], ['R4', 'Annahme, dann Pass']],
    coaching: ['Standbein neben den Ball, Fußspitze zeigt zum Ziel.', 'Mit der Innenseite schieben, nicht mit der Spitze hacken.', 'Ball vor dem Pass ruhig legen und kurz aufs Ziel schauen.'],
    vars: [['Leichter', 'Abstand 6 m oder 2 Hütchen nebeneinander'], ['Schwerer', 'Abstand 10 m, nur Direktpass'], ['Spaß', 'Ein goldenes Hütchen zählt 3 Punkte']],
    tip: 'Nach jeder Runde rücken die roten Kinder ein Paar weiter. So bekommt jedes Kind neue Partner und die Teams bleiben gemischt.',
    legend: ['dot', 'pass']
  },
  {
    id: 'bandenpass', cat: 'Passspiel', title: 'Banden-Doppelpass', sub: 'Die Wand spielt mit', ort: ['Halle'], min: 10, anim: A_bandenpass,
    goal: 'Doppelpass mit der Wand: fest passen, am Hütchen vorbeilaufen und den Abpraller im Lauf mitnehmen.',
    org: [['Feld', 'beide langen Hallenseiten'], ['Kinder', 'Rot an der einen Wand, Blau an der anderen'], ['Material', '6 Hütchen, jedes Kind mit Ball']],
    steps: ['Entlang jeder langen Wand stehen 3 Hütchen im Abstand von 10 m, etwa 3 m von der Wand weg.', 'Ein Kind dribbelt los. Kurz vor jedem Hütchen spielt es den Ball an die Wand und läuft innen am Hütchen vorbei.', 'Den Abpraller nimmt es im Lauf mit und dribbelt zum nächsten Hütchen.', 'Der Nächste startet, sobald der Vordermann am zweiten Hütchen ist. Jeder fertige Lauf ist ein Punkt fürs Team.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Außenseite'], ['R3', 'schwacher Fuß'], ['R4', 'Rekordrunde 2 Min']],
    coaching: ['Pass an die Wand flach und fest, dann kommt er sauber zurück.', 'Nach dem Pass sofort Tempo, nicht stehen bleiben und zuschauen.', 'Abpraller mit dem ersten Kontakt nach vorne mitnehmen.'],
    vars: [['Leichter', 'Hütchen 2 m von der Wand'], ['Schwerer', 'Abpraller direkt weiter an die Wand spielen'], ['Ohne glatte Wand', 'Langbänke umgedreht als Bande hinstellen']],
    tip: 'Nach dem Lauf joggen die Kinder in der Hallenmitte zurück zum Start. So kommen sich die Reihen nie in die Quere.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'dreieck', cat: 'Passspiel', title: 'Dreieck-Passen', sub: 'Pass und hinterher', ort: ['Halle', 'Platz'], min: 10, anim: A_dreieck,
    goal: 'Passen und sofort in Bewegung bleiben: Nach jedem Pass läufst du dem Ball hinterher zur nächsten Ecke.',
    org: [['Feld', '3 Dreiecke, Seiten 6 m'], ['Kinder', 'je Dreieck 4'], ['Material', '9 Hütchen, 3 Bälle']],
    steps: ['An einer Ecke stehen zwei Kinder, an den anderen beiden je eins. Wer an der vollen Ecke vorne steht, hat den Ball.', 'Pass zur nächsten Ecke, dann außen herum hinterherlaufen und dort anstellen.', 'Der Ball wandert immer weiter im Kreis, alle sind ständig in Bewegung.', 'Auf Pfiff wechselt die Richtung. Wer passt jetzt in die andere Richtung?'],
    rounds: [['R1', '2 Kontakte'], ['R2', 'schwacher Fuß'], ['R3', 'direkt'], ['R4', '30 Sek. Pässe zählen']],
    coaching: ['Ball in die Richtung annehmen, in die du weiterspielst.', 'Vor der Annahme kurz schauen: Wohin geht der nächste Pass?', 'Außen herum laufen, nie durch das Dreieck.'],
    vars: [['Leichter', 'Seiten 8 m, beliebig viele Kontakte'], ['Schwerer', 'Zwei Bälle pro Dreieck'], ['Wettkampf', 'Welches Dreieck schafft in 30 Sekunden die meisten Pässe?']],
    tip: 'Pfeif den Richtungswechsel genau dann, wenn ein Kind gerade annimmt. Das schult den Blick und sorgt für viel Gelächter.',
    legend: ['dot']
  },
  {
    id: 'passgolf', cat: 'Passspiel', title: 'Pass-Golf', sub: 'Mit wenig Pässen ans Ziel', ort: ['Halle', 'Platz'], min: 12, anim: A_passgolf,
    goal: 'Genau passen und klug laufen: Das Paar braucht möglichst wenig Pässe durch alle 6 Tore.',
    org: [['Feld', 'ganze Halle'], ['Kinder', '6 Paare, 1 Ball pro Paar'], ['Material', '12 Hütchen = 6 nummerierte Tore']],
    steps: ['6 Hütchentore stehen im Kreis durch die Halle verteilt, jedes hat eine Nummer.', 'Die Paare spielen die Tore der Reihe nach. Der Ball muss durch jedes Tor gepasst werden.', 'Jeder Pass ist ein Schlag wie beim Golf. Wer passt, läuft gleich zum übernächsten Tor.', 'Wer ist nach allen 6 Toren mit den wenigsten Schlägen fertig? Paare starten an verschiedenen Toren.'],
    coaching: ['Pass mit der Innenseite, flach und genau durchs Tor.', 'Nach dem Pass sofort loslaufen und dem Partner zeigen, wo du den Ball willst.', 'Lieber zwei sichere Pässe als einen zu weiten.'],
    vars: [['Leichter', 'Tore 3 m breit'], ['Schwerer', 'Nur der schwache Fuß zählt'], ['Turnier', 'Zwei Durchgänge, die Schläge werden addiert']],
    tip: 'Lass jedes Paar sein Ergebnis laut ansagen und schreib den Bestwert an die Wand. Beim nächsten Mal wollen alle den Rekord knacken.',
    legend: ['dot', 'pass', 'run']
  },
  {
    id: 'biathlon', cat: 'Torschuss', title: 'Schuss-Biathlon', sub: 'Treffen oder Strafrunde', ort: ['Halle', 'Platz'], min: 12, anim: A_biathlon,
    goal: 'Erst dribbeln, dann zielen: Wer trifft, punktet. Wer danebenschießt, läuft eine Strafrunde.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'Rot an einem Tor, Blau am anderen, je 1 Torwart'], ['Material', '8 Hütchen, jedes Kind mit Ball']],
    steps: ['Jedes Kind dribbelt durch einen Slalom aus 3 Hütchen bis zur Schusslinie.', 'Dort schießt es flach aufs Tor. Ein Treffer ist ein Punkt fürs Team.', 'Geht der Schuss daneben, läuft das Kind eine Strafrunde um das Strafhütchen.', 'Danach Ball holen und hinten anstellen. Der Torwart wechselt alle 2 Minuten.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Spann'], ['R3', 'schwacher Fuß'], ['R4', 'Finale 2 Min']],
    coaching: ['Im Slalom kleine Kontakte, Ball eng am Fuß.', 'Vor dem Schuss Kopf hoch: Wo ist der Torwart?', 'Lieber genau ins Eck als hart auf den Torwart.'],
    vars: [['Leichter', 'Schusslinie näher ans Tor'], ['Schwerer', 'Kleines Ziel: nur Tore in die Ecken zählen'], ['Wettkampf', 'Rot gegen Blau: Welches Team hat nach 3 Minuten mehr Treffer?']],
    tip: 'Der Nächste startet, sobald der Vordermann das zweite Hütchen hinter sich hat. So gibt es kaum Wartezeit.',
    legend: ['dot', 'drib', 'shot']
  },
  {
    id: 'nachschuss', cat: 'Torschuss', title: 'Abstauber', sub: 'Nachsetzen lohnt sich', ort: ['Halle', 'Platz'], min: 10, anim: A_nachschuss,
    goal: 'Ein Kind schießt aus der Distanz, das zweite läuft mit und verwertet den Abpraller.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: Torwart, Schütze, Abstauber, 3 warten'], ['Material', 'Tore, 6 Bälle je Tor']],
    steps: ['Der Schütze startet mit Ball etwa 9 m vor dem Tor, der Abstauber steht seitlich daneben.', 'Der Schütze schießt aufs Tor. Der Abstauber startet gleichzeitig Richtung Tor.', 'Lässt der Torwart den Ball abprallen, schießt der Abstauber sofort nach.', 'Rotation: Schütze wird Abstauber, Abstauber wird Torwart, Torwart stellt sich an.'],
    coaching: ['Abstauber: Schon beim Schuss loslaufen, nicht erst schauen.', 'Nachschuss flach und schnell, bevor der Torwart wieder steht.', 'Schütze: flach und fest aufs Tor, dann gibt es Abpraller.'],
    vars: [['Leichter', 'Torwart darf Bälle nur abwehren, nicht fangen'], ['Schwerer', 'Ein Verteidiger startet mit dem Abstauber'], ['Wettkampf', 'Abstauber-Tore zählen doppelt']],
    tip: 'Lobe jeden Abstauber, der losläuft, auch wenn kein Abpraller kommt. So wird das Nachsetzen zur Gewohnheit.',
    legend: ['dot', 'pass', 'run', 'shot']
  },
  {
    id: 'torkreisel', cat: 'Torschuss', title: 'Torschuss-Kreisel', sub: 'Rundlauf über beide Tore', ort: ['Halle'], min: 12, anim: A_torkreisel,
    goal: 'Ständig in Bewegung: Pass zum Wandspieler, steil gehen, abschließen und auf der anderen Seite weiter.',
    org: [['Feld', 'ganze Halle, beide Tore'], ['Kinder', 'je Seite 1 Torwart, 1 Wandspieler, Rest im Kreisel'], ['Material', 'Tore, jedes Kind mit Ball']],
    steps: ['An jeder Hallenhälfte steht ein Wandspieler an der Seite, im Tor ein Torwart.', 'Das erste Kind dribbelt von der Mitte los und passt zum Wandspieler.', 'Es geht sofort steil, bekommt den Ball in den Lauf zurück und schießt aufs Tor.', 'Danach Ball holen und an der Mitte für die andere Seite anstellen. Wandspieler und Torwart wechseln alle 2 Minuten.'],
    coaching: ['Pass zum Wandspieler fest und flach, dann sofort sprinten.', 'Den Ball im Lauf nehmen und mit dem zweiten Kontakt schießen.', 'Wandspieler: Ball in den Lauf spielen, nicht in die Füße.'],
    vars: [['Leichter', 'Wandspieler stoppt den Ball, Schütze holt ihn sich'], ['Schwerer', 'Abschluss direkt'], ['Wettkampf', 'Welche Seite trifft in 2 Minuten öfter?']],
    tip: 'Der Nächste startet, sobald der Vordermann geschossen hat. Bei 12 Kindern kommt so jedes Kind etwa jede halbe Minute zum Abschluss.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'aufdrehen', cat: 'Torschuss', title: 'Aufdrehen und Schießen', sub: 'Rücken zum Tor', ort: ['Halle', 'Platz'], min: 10, anim: A_aufdrehen,
    goal: 'Mit dem Rücken zum Tor den Pass annehmen, mit dem ersten Kontakt aufdrehen und schnell abschließen.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: Torwart, Passgeber, Dreher, 3 warten'], ['Material', 'Tore, 6 Bälle je Tor']],
    steps: ['Der Dreher steht etwa 8 m vor dem Tor mit dem Rücken zum Tor. Der Passgeber steht 7 m vor ihm.', 'Der Passgeber spielt flach in den Fuß. Der Dreher kommt dem Ball entgegen.', 'Mit der Annahme dreht er sich zum Tor auf und schießt sofort.', 'Danach tauschen die beiden die Rollen. Nach 3 Schüssen kommt das nächste Paar.'],
    rounds: [['R1', 'Aufdrehen rechts'], ['R2', 'Aufdrehen links'], ['R3', 'mit Schulterblick vorher'], ['R4', 'passiver Verteidiger im Rücken']],
    coaching: ['Vor dem Pass über die Schulter schauen: Wo ist der Torwart?', 'Ball mit der Innenseite des hinteren Fußes annehmen und gleich mitdrehen.', 'Nach dem Aufdrehen nicht lange dribbeln, schnell schießen.'],
    vars: [['Leichter', 'Ball erst stoppen, dann drehen'], ['Schwerer', 'Ein Verteidiger steht dicht hinter dem Dreher'], ['Wettkampf', 'Paar gegen Paar: Wer trifft öfter?']],
    tip: 'Mach das Aufdrehen einmal langsam vor und lass alle es ohne Tor nachmachen. Erst dann mit Schuss, so klappt es viel schneller.',
    legend: ['dot', 'pass', 'drib', 'shot']
  },
  {
    id: 'linienduell', cat: '1 gegen 1', title: 'Linien-Duell', sub: 'Sohle auf die Linie', ort: ['Halle', 'Platz'], min: 12, anim: A_linienduell,
    goal: 'Mutig ins 1 gegen 1 gehen und den Ball sicher bis hinter die Linie bringen.',
    org: [['Feld', '3 Felder à 15 × 5 m'], ['Kinder', 'je Feld 4: 2 Rot, 2 Blau'], ['Material', '12 Hütchen, je Feld 2 Bälle']],
    steps: ['In jedem Feld stehen Rot und Blau an gegenüberliegenden Linien.', 'Der Verteidiger passt dem Angreifer den Ball zu und läuft ihm sofort entgegen.', 'Der Angreifer dribbelt über die gegnerische Linie und stoppt den Ball dort mit der Sohle. Das ist ein Punkt.', 'Nach jedem Duell wechseln Angreifer und Verteidiger. Nach 3 Minuten rotieren alle ein Feld weiter.'],
    rounds: [['R1', 'frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Finte Pflicht'], ['R4', 'Duell in 6 Sekunden']],
    coaching: ['Mit Tempo auf den Verteidiger zu, kurz vorher Finte.', 'Nach der Finte sofort beschleunigen und an ihm vorbei.', 'Als Verteidiger schnell anlaufen, dann abbremsen und seitlich stellen.'],
    vars: [['Leichter', 'Feld 6 m breit'], ['Schwerer', 'Verteidiger startet schon beim Pass'], ['Wettkampf', 'Rot gegen Blau über alle Felder']],
    tip: 'Mach die Felder bewusst schmal. So muss der Angreifer am Gegner vorbei und kann ihm nicht einfach ausweichen.',
    legend: ['dot', 'pass', 'drib']
  },
  {
    id: 'abschirmen', cat: '1 gegen 1', title: 'Rücken zum Gegner', sub: 'Abschirmen und Aufdrehen', ort: ['Halle', 'Platz'], min: 12, anim: A_abschirmen,
    goal: 'Den Ball mit dem Körper schützen, wenn der Gegner im Rücken steht, und dann klug aufdrehen.',
    org: [['Feld', '4 Felder à 15 × 12 m'], ['Kinder', 'je Feld 3: Passgeber, Angreifer, Verteidiger'], ['Material', '16 Hütchen (je Feld 2 Tore), Bälle beim Passgeber']],
    steps: ['Der Angreifer steht mit dem Gesicht zum Passgeber, der Verteidiger direkt hinter ihm.', 'Der Passgeber spielt flach in den Fuß des Angreifers.', 'Der Angreifer schirmt den Ball ab, dreht weg vom Gegner auf und dribbelt durch eins der zwei Hütchentore.', 'Erobert der Verteidiger den Ball, passt er zum Passgeber zurück. Nach 3 Versuchen Rollen tauschen.'],
    coaching: ['Körper zwischen Gegner und Ball, leicht in die Knie, Arme breit.', 'Ball mit dem Fuß annehmen, der weiter weg vom Gegner ist.', 'Spür, wo der Gegner drückt, und dreh zur anderen Seite auf.'],
    vars: [['Leichter', 'Verteidiger darf erst angreifen, wenn der Ball angenommen ist'], ['Schwerer', 'Nur 4 Sekunden bis zum Tor'], ['Spaß', 'Gelingt ein Übersteiger beim Aufdrehen, zählt es doppelt']],
    tip: 'Mach das Abschirmen zuerst ohne Gegner vor und lass die Kinder spüren, wie breit sie sich machen können. Danach klappt es im Duell viel besser.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'ballraeuber', cat: '1 gegen 1', title: 'Ballräuber', sub: 'Wer verliert, wird Räuber', ort: ['Halle', 'Platz'], min: 10, anim: A_ballraeuber,
    goal: 'Ball sichern im Gewühl und sofort nachsetzen, wenn er weg ist.',
    org: [['Feld', '20 × 20 m'], ['Kinder', '9 dribbeln, 3 Räuber ohne Ball'], ['Material', '4 Hütchen, 9 Bälle, 3 gelbe Leibchen']],
    steps: ['Alle mit Ball dribbeln im Feld. Die 3 Räuber halten ein gelbes Leibchen in der Hand.', 'Die Räuber versuchen, einen Ball zu erobern.', 'Wer den Ball verliert, bekommt das Leibchen und ist jetzt Räuber.', 'Runden à 90 Sekunden. Wer am Ende kein Leibchen hat, bekommt einen Punkt.'],
    coaching: ['Kopf hoch: Wo sind die Räuber?', 'Ball eng am Fuß und den Körper zwischen Räuber und Ball bringen.', 'Ball verloren? Sofort Leibchen nehmen und zurückholen.'],
    vars: [['Leichter', 'Nur 2 Räuber'], ['Schwerer', 'Feld kleiner, 4 Räuber'], ['Spaß', 'Räuber dürfen den Ball nur aus dem Feld schießen, dann muss das Kind eine Strafrunde dribbeln']],
    tip: 'Starte mit wenigen Räubern und stell nach 30 Sekunden einen weiteren dazu. So steigt die Spannung, und alle müssen den Kopf immer öfter heben.',
    legend: ['dot']
  },
  {
    id: 'eckenduell', cat: '1 gegen 1', title: 'Duell aus der Ecke', sub: '1 gegen 1 aufs Tor', ort: ['Halle'], min: 12, anim: A_eckenduell,
    goal: 'Ball mitnehmen, Gegner ausspielen und abschließen. Der Verteidiger kommt aus einer anderen Richtung.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 2 Rot, 3 Blau, 1 Torwart (wechselt)'], ['Material', 'Handballtore, Bälle beim Trainer']],
    steps: ['Rot wartet an der Mittellinie in der Ecke, Blau an der Grundlinie in der gegenüberliegenden Ecke.', 'Du passt von der Seitenlinie schräg ins Feld. Die Ersten beider Reihen starten sofort.', 'Rot nimmt den Ball mit und spielt 1 gegen 1 aufs Tor. Erobert Blau den Ball, dribbelt Blau über die Mittellinie.', 'Danach stellen sich beide wieder an. Nach jeder Runde Seiten tauschen, der Torwart wechselt.'],
    coaching: ['Erste Ballannahme schon Richtung Tor.', 'Verteidiger: auf dem kürzesten Weg zwischen Ball und Tor laufen.', 'Im Strafraum nicht lange zögern: früh und flach abschließen.'],
    vars: [['Leichter', 'Verteidiger startet erst, wenn Rot den Ball berührt'], ['Schwerer', 'Zwei Verteidiger aus zwei Ecken: 1 gegen 2'], ['Teams', 'Rot gegen Blau, Tore und Konter zählen']],
    tip: 'Pass mal kurz, mal lang und mal hoch. So weiß niemand vorher, wer zuerst am Ball ist, und jedes Duell sieht anders aus.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'linientore', cat: 'Spielform', title: 'Aufsteiger-Turnier', sub: '2 gegen 2 auf Linientore', ort: ['Halle', 'Platz'], min: 15, anim: A_linientore,
    goal: 'Viele Ballkontakte im 2 gegen 2: dribbeln, passen und den freien Raum hinter der Linie finden.',
    org: [['Feld', '3 Felder à 12 × 17 m'], ['Kinder', '6 Zweierteams, je Feld 2 gegen 2'], ['Material', '12 Hütchen, 3 Bälle, Leibchen']],
    steps: ['In jedem Feld spielen zwei Zweierteams gegeneinander. Kein Torwart.', 'Ein Tor zählt, wenn man über die gegnerische Grundlinie dribbelt und den Ball dahinter stoppt.', 'Jede Runde dauert 3 Minuten. Der Sieger steigt ein Feld auf, der Verlierer steigt ab.', 'Im Königsfeld bleibt der Sieger stehen. Wer am Ende im Königsfeld gewinnt, ist König.'],
    coaching: ['Breit stehen, dann hat dein Partner immer eine Anspielstation.', 'Ist vor dir Platz, dribbel mutig los.', 'Ball verloren? Zu zweit sofort nachsetzen.'],
    vars: [['Leichter', 'Felder breiter'], ['Schwerer', 'Tor zählt nur nach einem Pass'], ['Bei Unentschieden', 'Schere, Stein, Papier oder ein Elfmeter entscheidet']],
    tip: 'Ruf den Wechsel laut und schnell aus. Je kürzer die Pausen zwischen den Runden, desto mehr Spielzeit hat jedes Kind.',
    legend: ['dot', 'pass', 'drib']
  },
  {
    id: 'bandenfussball', cat: 'Spielform', title: 'Banden-Fußball', sub: '3 gegen 3 auf Langbänke', ort: ['Halle'], min: 12, anim: A_bandenfussball,
    goal: 'Hallenfußball pur: Die Wand spielt mit. Wer die Bande clever nutzt, kommt leichter zum Abschluss.',
    org: [['Feld', 'je Hallenhälfte ein Spiel'], ['Kinder', '4 Dreierteams, 3 gegen 3'], ['Material', '4 Langbänke als Tore, 2 Bälle, Leibchen']],
    steps: ['An beiden Enden jedes Feldes liegt eine umgedrehte Langbank. Ein Treffer an die Bank ist ein Tor.', 'Die Seitenwand ist im Spiel: Pässe über die Bande sind erlaubt und erwünscht.', 'Kein Torwart. Vor der Bank darf niemand stehen bleiben.', 'Spiele à 4 Minuten, danach wechseln die Gegner.'],
    coaching: ['Pass an die Bande flach und fest, dann kommt der Ball sauber zurück.', 'Lauf dorthin, wo der Ball von der Wand abprallt.', 'Flach auf die Bank schießen, hohe Bälle springen drüber.'],
    vars: [['Bande', 'Tor nach Bandenpass zählt doppelt'], ['Schwerer', 'Maximal 3 Kontakte'], ['Mehr Tore', 'Zwei Bänke pro Seite nebeneinander']],
    tip: 'Zeig einmal kurz, wie der Abprallwinkel funktioniert. Danach entdecken die Kinder die Bande von selbst als vierten Mitspieler.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'umschalten', cat: 'Spielform', title: 'Umschalt-Spiel', sub: '3 gegen 2, dann Konter', ort: ['Halle', 'Platz'], min: 15, anim: A_umschalten,
    goal: 'Nach Ballgewinn sofort nach vorn spielen und nach Ballverlust sofort zurück. Wer schneller umschaltet, gewinnt.',
    org: [['Feld', 'je Hallenhälfte ein Tor, 2 Hütchentore an der Mittellinie'], ['Kinder', 'je Tor 6: 3 Rot, 2 Blau, 1 Torwart'], ['Material', 'Handballtore, 8 Hütchen, Bälle an der Mittellinie']],
    steps: ['Rot greift mit 3 gegen 2 auf das Handballtor an.', 'Erobern Blau oder der Torwart den Ball, kontern sie sofort auf die zwei Hütchentore an der Mittellinie.', 'Rot muss nach Ballverlust sofort zurück und die Hütchentore verteidigen.', 'Tor für Rot und Konter-Tor für Blau zählen je einen Punkt. Nach 2 Minuten Rollen tauschen.'],
    coaching: ['Ballgewinn? Erster Blick nach vorn, nicht erst den Ball stoppen.', 'Ballverlust? Sofort umdrehen und zurücksprinten.', 'Beim Konter breit laufen, damit es ein echtes 2 gegen 1 wird.'],
    vars: [['Leichter', 'Rot darf nach Ballverlust nur mit einem Spieler zurück'], ['Schwerer', 'Konter muss in 6 Sekunden fertig sein'], ['Torwart', 'Torwart darf den Konter mit einem Abwurf starten']],
    tip: 'Klatsche laut in die Hände, sobald der Ball die Seite wechselt. Das Signal hilft den Kindern, das Umschalten zu spüren.',
    legend: ['dot', 'pass', 'drib']
  },
  {
    id: 'endzone', cat: 'Spielform', title: 'Endzonen-Spiel', sub: '3 gegen 3 mit Pass in die Zone', ort: ['Halle', 'Platz'], min: 12, anim: A_endzone,
    goal: 'Freilaufen in die Tiefe und den Pass zum richtigen Zeitpunkt spielen.',
    org: [['Feld', 'je Hallenhälfte, Endzonen 3 m tief'], ['Kinder', '4 Dreierteams, 3 gegen 3'], ['Material', '16 Hütchen, 2 Bälle, Leibchen']],
    steps: ['An beiden Enden des Feldes ist eine 3 m tiefe Endzone mit Hütchen markiert.', 'Ein Punkt zählt, wenn ein Mitspieler den Pass in der gegnerischen Endzone annimmt und mit der Sohle stoppt.', 'In die Zone dribbeln ist verboten. Verteidiger dürfen die Zone nicht betreten.', 'Nach einem Punkt startet das andere Team an der eigenen Endzone. Spiele à 4 Minuten.'],
    coaching: ['Nicht in der Zone warten: erst kurz kommen, dann in die Tiefe starten.', 'Pass in den Lauf, nicht auf den Mitspieler.', 'Ballführender: Kopf hoch, wer läuft gerade frei?'],
    vars: [['Leichter', 'Zone 4 m tief'], ['Schwerer', 'Punkt nur nach Direktannahme'], ['Spaß', 'Annahme mit dem Oberschenkel oder der Brust zählt doppelt']],
    tip: 'Erkläre die Regel mit einem Beispiel: Du zeigst den Laufweg, ein Kind spielt den Pass. Danach verstehen alle sofort, warum Timing wichtig ist.',
    legend: ['dot', 'pass', 'run']
  },
  {
    id: 'luftpost', neu: '2026-12-04', cat: 'Aufwärmen', title: 'Luftpost', sub: 'Hohe Bälle zähmen', ort: ['Halle', 'Platz'], min: 10, anim: A_luftpost,
    goal: 'Der Ball kommt aus der Luft und liegt nach zwei Kontakten wieder ruhig am Fuß. Jedes Kind hat in 10 Minuten über 50 Ballkontakte.',
    org: [['Feld', 'ganze Halle, Paare ca. 5 m auseinander'], ['Kinder', 'Paare, halb Rot, halb Blau'], ['Material', '1 Ball pro Paar, keine Hütchen nötig']],
    steps: ['Die Paare verteilen sich in der Halle und stehen sich in etwa 5 m Abstand gegenüber. Der Werfer hat den Ball in der Hand.', 'Er wirft den Ball von unten zum Partner, ungefähr auf Bauchhöhe.', 'Der Annehmer nimmt den Ball mit dem Körperteil an, das du ansagst, und passt flach zurück.', 'Liegt der Ball nach höchstens zwei Kontakten ruhig vor dem Fuß, gibt es einen Punkt. Nach 6 Würfen wird getauscht.', 'Letzte Runde: Alle roten Paare gegen alle blauen. Welches Team sammelt in 60 Sekunden mehr Punkte?'],
    rounds: [['R1', 'Innenseite nach Aufprall'], ['R2', 'Innenseite aus der Luft'], ['R3', 'Oberschenkel'], ['R4', 'Spann'], ['R5', 'Rot gegen Blau']],
    coaching: ['Früh unter den Ball laufen und die Flugbahn beobachten.', 'Weich annehmen: Fuß oder Bein beim Kontakt etwas zurücknehmen, wie ein Kissen.', 'Nach der Annahme sofort Kopf hoch und flach zurückspielen.'],
    vars: [['Leichter', 'Der Ball darf einmal aufspringen'], ['Schwerer', 'Der Werfer zeigt beim Wurf eine Seite an, die Annahme geht direkt dorthin'], ['Spaß', 'Wer den Ball mit der Brust annimmt, bekommt 2 Punkte']],
    tip: 'Gute Würfe sind die halbe Miete. Zeig den Wurf einmal vor und lobe auch den Werfer, wenn er genau wirft.',
    legend: ['dot', 'pass']
  },
  {
    id: 'druckannahme', neu: '2026-12-04', cat: '1 gegen 1', title: 'Annahme unter Druck', sub: 'Der Passgeber wird Verteidiger', ort: ['Halle', 'Platz'], min: 15, anim: A_druckannahme,
    goal: 'Den Pass so annehmen, dass der Gegner hinter dir bleibt: erster Kontakt weg vom Verteidiger, dann schnell aufs Tor.',
    org: [['Feld', 'je Hallenhälfte ein Tor, 2 Kontertore an der Mittellinie'], ['Kinder', 'je Tor 6: 3 Rot nehmen an, 2 Blau passen, 1 Blau im Tor'], ['Material', 'Handballtore, 12 Hütchen, Bälle bei Blau']],
    steps: ['Rot wartet am Hütchen nahe der Seitenwand. Blau steht mit den Bällen am Hütchen an der Mittellinie.', 'Blau passt flach zu Rot und sprintet sofort hinterher. Jetzt ist Blau Verteidiger.', 'Rot kommt dem Ball entgegen, nimmt ihn mit dem ersten Kontakt Richtung Tor mit und schließt ab. Ein Tor ist ein Punkt für Rot.', 'Erobert Blau den Ball, kontert Blau durch eins der zwei Kontertore an der Mittellinie. Das ist ein Punkt für Blau.', 'Danach stellen sich beide wieder hinten an, der Torwart rollt den Ball zu Blau. Nach 3 Minuten tauschen Rot und Blau die Aufgaben, der Torwart wechselt jede Runde.'],
    rounds: [['R1', 'Blau startet erst bei der Annahme'], ['R2', 'Blau startet mit dem Pass'], ['R3', 'höchstens 3 Kontakte bis zum Schuss'], ['R4', 'Finale: Tor zählt doppelt']],
    coaching: ['Vor dem Pass über die Schulter schauen: Wo kommt der Verteidiger her?', 'Offen stehen und mit dem Fuß annehmen, der weiter weg vom Verteidiger ist.', 'Der erste Kontakt geht nach vorn in den freien Raum, nicht unter den Körper.'],
    vars: [['Leichter', 'Blau startet 2 m weiter hinten'], ['Schwerer', 'Blau ruft beim Pass „Links!“ oder „Rechts!“, die Annahme muss auf diese Seite'], ['Bei 9 Kindern', 'Ein Tor mit 5, eins mit 4 Kindern: dort 2 Rot, 1 Blau passt, 1 Blau im Tor']],
    tip: 'Halte nach einem verlorenen Ball kurz an und frag: „Wohin hat dein erster Kontakt gezeigt?“ Die meisten merken sofort, dass sie zum Gegner hin angenommen haben.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'turmbau', neu: '2026-12-07', cat: 'Aufwärmen', title: 'Turmbau-Staffel', sub: 'Stapeln, dann umwerfen', ort: ['Halle', 'Platz'], min: 10, anim: A_turmbau,
    goal: 'Sprinten, zusammenhalten und genau zielen: Welches Team baut seinen Turm am schnellsten und wirft ihn als Erstes wieder um?',
    org: [['Feld', '2 Bahnen, Turm 10 bis 12 m hinter der Startlinie'], ['Kinder', '2 Teams à 6, Rot gegen Blau'], ['Material', '14 Hütchen (7 pro Team), 1 Ball pro Team']],
    steps: ['Beide Teams stehen hinter der Startlinie. 10 bis 12 m entfernt steht für jedes Team ein Hütchen als Turmboden. Die anderen 6 Hütchen liegen verteilt drumherum.', 'Auf Pfiff läuft das erste Kind los, holt ein Hütchen und setzt es oben auf den Turm. Zurücklaufen, abklatschen, dann startet das nächste Kind.', 'Fällt der Turm beim Stapeln um, baut das Kind ihn wieder auf, bevor es zurückläuft.', 'Steht das letzte Hütchen auf dem Turm, wird geworfen: Die Kinder laufen abwechselnd mit dem Ball bis zur Wurflinie, etwa 5 m vor dem Turm, und werfen auf den Turm. Wer daneben wirft, holt den Ball und bringt ihn dem Nächsten.', 'Welcher Turm zuerst fällt, holt den Punkt. Danach verteilen beide Teams ihre Hütchen neu und es geht in die nächste Runde.'],
    rounds: [['R1', 'laufen und werfen'], ['R2', 'Einwurf beidhändig über den Kopf'], ['R3', 'hin mit Ball am Fuß dribbeln'], ['R4', 'Turm umschießen statt werfen'], ['R5', 'Finale: Punkt zählt doppelt']],
    coaching: ['Schneller Start: tief bleiben, die ersten Schritte kurz und schnell.', 'Hütchen ruhig aufsetzen. Ein schiefer Turm fällt beim nächsten Kind um.', 'Vor dem Wurf kurz anhalten, zum Turm schauen und dann erst werfen.'],
    vars: [['Leichter', 'Wurflinie näher, 3 m vor dem Turm'], ['Schwerer', 'Jedes Kind darf nur einmal werfen, dann ist das nächste dran, egal wer den Ball holt'], ['Bei 13 Kindern', 'Ein Kind ist Schiedsrichter und wechselt jede Runde']],
    tip: 'Nach zwei Runden die Teams neu mischen, damit es knapp bleibt. Knappe Rennen machen den Kindern am meisten Spaß.',
    legend: ['dot', 'run']
  },
  {
    id: 'ballsumo', neu: '2026-12-11', cat: 'Aufwärmen', title: 'Ball-Sumo', sub: 'Eigenen Ball schützen, fremde rauskicken', ort: ['Halle', 'Platz'], min: 10, anim: A_ballsumo,
    goal: 'Jedes Kind dribbelt und verteidigt zugleich: den eigenen Ball mit dem Körper schützen und dem Gegner den Ball aus dem Feld spitzeln.',
    org: [['Feld', '18 × 14 m in der Hallenmitte'], ['Kinder', 'alle, jedes mit Ball, Rot gegen Blau'], ['Material', '4 Hütchen, 1 Ball pro Kind, Leibchen']],
    steps: ['Alle dribbeln mit ihrem Ball im Feld.', 'Jeder versucht, einem Kind aus dem anderen Team den Ball aus dem Feld zu spitzeln. Der eigene Ball muss dabei am Fuß bleiben.', 'Jeder Ball, der rausrollt, ist ein Punkt für das andere Team. Wer trifft, ruft laut „Punkt!“.', 'Wer seinen Ball verloren hat, holt ihn, macht an der Linie 5 Sohlen-Tipps und kommt sofort wieder rein. Niemand scheidet aus.', 'Runden à 90 Sekunden. Welches Team hat mehr Bälle rausgekickt?'],
    rounds: [['R1', 'jeder gegen jeden, ohne Punkte'], ['R2', 'Rot gegen Blau'], ['R3', 'nur mit dem schwachen Fuß dribbeln'], ['R4', 'Feld kleiner: Hütchen 2 m nach innen'], ['R5', 'Finale: Punkt zählt doppelt']],
    coaching: ['Körper zwischen Gegner und Ball, Arme breit, aber nicht schubsen.', 'Kopf hoch: Wer kommt auf dich zu, und wer passt gerade nicht auf?', 'Zum Spitzeln seitlich anlaufen und kurz zustoßen. Dein eigener Ball bleibt nah bei dir.'],
    vars: [['Leichter', 'Nur Rot darf angreifen, Blau schützt nur. Dann wechseln'], ['Schwerer', 'Wer rausgekickt wird, macht 10 Sohlen-Tipps'], ['Bei 13 Kindern', 'Ein Kind ist Schiedsrichter und zählt laut mit, nach jeder Runde wechseln']],
    tip: 'Stell dich an die Linie und ruf den Zwischenstand laut aus, zum Beispiel „Rot 4, Blau 3!“. Das macht die Kinder wach und bringt sofort Tempo rein.',
    legend: ['dot', 'trail', 'pass']
  },
  {
    id: 'mittezu', neu: '2026-12-11', cat: '1 gegen 1', title: 'Mitte zu!', sub: 'Verteidigen: nach außen lenken', ort: ['Halle', 'Platz'], min: 12, anim: A_mittezu,
    goal: 'Der Verteidiger lernt anlaufen, abbremsen und den Angreifer nach außen lenken. Wer die Mitte zumacht, gewinnt den Zweikampf öfter.',
    org: [['Feld', '2 Felder à 15 × 10 m, je Hallenhälfte eins'], ['Kinder', 'je Feld 6: 3 Rot greifen an, 3 Blau verteidigen'], ['Material', '12 Hütchen, Bälle bei Rot']],
    steps: ['An der Grundlinie stehen 3 Hütchentore nebeneinander: ein breites Mitteltor (4 m) und zwei schmale Außentore (3 m).', 'Rot steht mit Ball an der Startlinie gegenüber. Der erste Blaue steht im Mitteltor.', 'Rot dribbelt los, Blau läuft an. Durchs Mitteltor gibt es 2 Punkte für Rot, durch ein Außentor 1 Punkt.', 'Erobert Blau den Ball, dribbelt Blau über die Startlinie. Das sind 2 Punkte für Blau.', 'Danach stellen sich beide hinten an, das nächste Paar startet. Nach 3 Minuten tauschen Rot und Blau die Aufgaben.'],
    rounds: [['R1', 'Rot dribbelt nur langsam'], ['R2', 'volles Tempo'], ['R3', 'höchstens 6 Sekunden pro Duell'], ['R4', 'Finale: Ballgewinn zählt 3 Punkte']],
    coaching: ['Schnell anlaufen, zwei Schritte vor dem Gegner abbremsen und klein machen.', 'Seitlich stellen, nicht frontal. So zeigst du dem Angreifer den Weg nach außen.', 'Auf den Ball schauen, nicht auf die Füße. Zustoßen, wenn der Ball zu weit vom Fuß springt.'],
    vars: [['Leichter', 'Blau startet 2 m weiter hinten'], ['Schwerer', 'Außentore nur 2 m breit'], ['Bei 13 Kindern', 'Im Feld mit 7 ist ein Kind Schiedsrichter und zählt die Punkte, nach jeder Runde wechseln']],
    tip: 'Mach das Abbremsen einmal vor: schnell hin, dann kleine Trippelschritte und tief in die Knie. Danach siehst du sofort, wer nur reinspringt und wer wirklich verteidigt.',
    legend: ['dot', 'run', 'drib']
  },
  {
    id: 'sprintleiter', neu: '2026-12-14', cat: 'Aufwärmen', title: 'Sprint-Leiter', sub: '2 vor, 1 zurück', ort: ['Halle', 'Platz'], min: 12, anim: A_sprintleiter,
    goal: 'Schnelligkeit und Koordination: kurzer Antritt, sauber abbremsen und rückwärts laufen. Mit Ball kommt die Ballführung mit der Sohle dazu.',
    org: [['Feld', '2 Bahnen nebeneinander, 3 m Abstand, je 20 m'], ['Kinder', '2 Teams à 6, Rot gegen Blau'], ['Material', '10 Hütchen (je Bahn Start und 4 Hütchen im Abstand von ca. 5 m), ab Runde 3 ein Ball pro Kind']],
    steps: ['Jedes Team steht hinter seinem Start-Hütchen. Davor liegen 4 Hütchen in einer Reihe, das erste ca. 5 m entfernt.', 'Auf Pfiff sprintet das erste Kind jedes Teams zum 1. Hütchen, berührt es und läuft rückwärts zum Start.', 'Dann sprintet es zum 2. Hütchen und läuft rückwärts zum 1. Hütchen, nicht bis zum Start. So geht es weiter: 2 Hütchen vor, 1 zurück.', 'Ist das 4. Hütchen berührt, startet das nächste Kind. Das fertige Kind läuft außen locker zurück und stellt sich hinten an.', 'Welches Team ist zuerst komplett durch? Das gibt einen Punkt.'],
    rounds: [['R1', 'ohne Ball, Hütchen mit der Hand berühren'], ['R2', 'Start aus der Bauchlage'], ['R3', 'mit Ball: vor dribbeln, am Hütchen Sohle drauf, rückwärts den Ball mit der Sohle ziehen'], ['R4', 'mit Ball, nur schwacher Fuß'], ['R5', 'Finale ohne Ball, Rot gegen Blau']],
    coaching: ['Antritt: tief bleiben, die ersten Schritte kurz und schnell, die Arme arbeiten mit.', 'Am Hütchen abbremsen mit kleinen Schritten und tief in den Knien, dann sofort rückwärts.', 'Rückwärts auf den Fußballen, Oberkörper leicht nach vorn, der Blick geht nach vorn.'],
    vars: [['Leichter', 'Abstände auf 3 m verkürzen'], ['Schwerer', 'Statt rückwärts seitwärts im Sidestep zurück'], ['Weniger Warten', '3 Bahnen à 4 Kinder, dafür 15 Hütchen']],
    tip: 'Schnelligkeit braucht Pausen. Lieber 5 schnelle Läufe mit Pause dazwischen als 10 müde Läufe. Wenn die Kinder langsamer werden, kurz durchatmen lassen.',
    legend: ['dot', 'run']
  },
  {
    id: 'fintenschule', neu: '2026-12-14', cat: 'Technik', title: 'Finten-Schule', sub: 'In Stufen vom Hütchen zum Gegner', ort: ['Halle', 'Platz'], min: 15, anim: A_fintenschule,
    goal: 'Die Kinder lernen eine Finte richtig: erst langsam am Hütchen, dann mit Tempo, dann gegen einen echten Gegenspieler. So wird aus der Bewegung ein Werkzeug fürs Spiel.',
    org: [['Feld', '4 Bahnen nebeneinander, je 12 × 4 m'], ['Kinder', 'je Bahn 3, jedes Kind mit Ball'], ['Material', '16 Hütchen (je Bahn ein Gegner-Hütchen nach 6 m und ein 2-m-Tor am Ende, dazu ein Start-Hütchen), 12 Bälle']],
    steps: ['Du zeigst die Finte langsam vor, in drei Teilen: auf den Gegner zudribbeln, täuschen, mit Tempo weg. Alle machen sie einmal ohne Ball nach.', 'Das erste Kind jeder Bahn dribbelt aufs Gegner-Hütchen zu und macht 1 bis 2 m davor die Finte.', 'Danach beschleunigt es auf der anderen Seite am Hütchen vorbei und dribbelt durchs Tor.', 'Zurück geht es außen herum mit Ball. Das nächste Kind startet, sobald der Vordermann am Hütchen vorbei ist.', 'Alle 3 Minuten kommt die nächste Stufe. Ab Stufe 4 steht statt des Hütchens ein Kind als Gegner, es wechselt nach jedem Durchgang.'],
    rounds: [['Stufe 1', 'Übersteiger am Hütchen, langsam'], ['Stufe 2', 'Übersteiger mit Tempo, beide Seiten'], ['Stufe 3', 'Schere oder Körpertäuschung'], ['Stufe 4', 'Kind als Gegner, bleibt stehen'], ['Stufe 5', 'Gegner darf einen Schritt zur Seite']],
    coaching: ['Übersteiger: Der Fuß kreist von innen nach außen über den Ball, das Gewicht geht mit. Dann mit der Außenseite des anderen Fußes weg.', 'Der Abstand macht die Finte: 1 bis 2 m vor dem Gegner, nicht erst direkt vor ihm.', 'Nach der Finte explodieren: zwei schnelle Kontakte in den freien Raum.'],
    vars: [['Leichter', 'Finte im Stand am Hütchen üben, ohne Anlauf'], ['Schwerer', 'Jede zweite Finte mit dem schwachen Fuß'], ['Wettkampf', 'Wer schafft in 60 Sekunden die meisten sauberen Durchgänge?']],
    tip: 'Weniger reden, mehr zeigen. Lob gezielt, was du sehen willst, zum Beispiel: „Super, dein Gewicht ist mitgegangen!“ Dann wissen die Kinder genau, worauf es ankommt.',
    legend: ['dot', 'drib', 'run']
  },
  {
    id: 'fintenduell', neu: '2026-12-14', cat: '1 gegen 1', title: 'Finten-Duell', sub: 'Finte, vorbei, Abschluss', ort: ['Halle'], min: 15, anim: A_fintenduell,
    goal: 'Die gelernte Finte im echten 1 gegen 1 anwenden: mit Tempo auf den Verteidiger zu, ihn ausspielen und schnell aufs Tor schießen.',
    org: [['Feld', 'je Hallenhälfte ein Tor, 9 m davor eine Verteidiger-Zone (2 Hütchen, 4 m breit)'], ['Kinder', 'je Tor 6: 3 Rot greifen an, 2 Blau verteidigen, 1 Torwart'], ['Material', 'Handballtore, 4 Hütchen, Bälle bei Rot']],
    steps: ['Rot wartet mit Ball an der Mittellinie. Blau steht in der Verteidiger-Zone zwischen den zwei Hütchen.', 'Rot dribbelt mit Tempo auf Blau zu, spielt ihn mit einer Finte aus und schließt ab. Ein Tor ist ein Punkt für Rot.', 'In Runde 1 darf Blau sich nur seitlich in der Zone bewegen. Ab Runde 2 darf Blau raus und den Ball erobern.', 'Erobert Blau den Ball, dribbelt Blau über die Mittellinie. Das ist ein Punkt für Blau.', 'Danach stellen sich beide wieder an. Nach 3 Minuten tauschen Rot und Blau die Aufgaben, der Torwart wechselt jede Runde.'],
    rounds: [['R1', 'Blau bleibt in der Zone'], ['R2', 'Blau darf raus'], ['R3', 'Tor nach Finte zählt doppelt'], ['R4', 'Finale: Rot gegen Blau']],
    coaching: ['Mit Tempo auf den Verteidiger zu, dann muss er stehen bleiben.', 'Finte zwei Schritte vor dem Gegner, dann in die andere Richtung beschleunigen.', 'Nach dem Vorbeigehen nicht weiter dribbeln: früh und flach ins lange Eck schießen.'],
    vars: [['Leichter', 'Blau bleibt die ganze Zeit in der Zone'], ['Schwerer', 'Zwei Verteidiger-Zonen hintereinander'], ['Bei 13 Kindern', 'Am Tor mit 7 Kindern greifen 4 Rot an']],
    tip: 'Frag nach einem Duell kurz: „Welche Finte hast du gemacht?“ Wer sie benennen kann, setzt sie beim nächsten Mal bewusster ein.',
    legend: ['dot', 'drib', 'shot']
  },
  {
    id: 'eckla', neu: '2026-12-14', cat: 'Passspiel', title: 'Eckla', sub: '4 gegen 1 im Viereck', ort: ['Halle', 'Platz'], min: 10, anim: A_eckla,
    goal: 'Passen unter Druck: schnell, genau und mit höchstens zwei Kontakten. Der Mittelmann lernt, Passwege zuzustellen und den Ball zu erobern.',
    org: [['Feld', 'Viereck 7 × 7 m, an jeder Ecke ein Hütchen'], ['Kinder', 'je Viereck 4 außen und 1 in der Mitte. Bei 12 Kindern 2 Vierecke à 6, dann sind 2 in der Mitte'], ['Material', '8 Hütchen, 2 Bälle']],
    steps: ['An jeder Ecke steht ein Kind, ein Kind ist in der Mitte.', 'Die Außenspieler passen sich den Ball zu. Jeder hat höchstens 2 Kontakte.', 'Der Mittelmann versucht, den Ball zu berühren oder abzufangen.', 'Berührt er den Ball, geht das Kind in die Mitte, das den Ball verloren hat. Der Mittelmann übernimmt seine Ecke.', 'Auch ein Fehlpass oder ein dritter Kontakt zählt als Ballverlust.'],
    rounds: [['R1', '2 Kontakte'], ['R2', 'Annahme mit dem Fuß weiter weg vom Mittelmann'], ['R3', 'Pässe zählen: 10 am Stück sind ein Punkt'], ['R4', 'wer kann, spielt direkt']],
    coaching: ['Offen stehen: Der Körper zeigt ins Viereck, dann siehst du beide Mitspieler.', 'Vor der Annahme schauen: Wo steht der Mittelmann? Dann zur freien Seite weiterspielen.', 'Mittelmann: Nicht wild hinterherlaufen, sondern den nächsten Pass zustellen.'],
    vars: [['Leichter', 'Viereck 8 × 8 m oder 3 Kontakte'], ['Schwerer', 'Viereck 6 × 6 m oder nur direkt'], ['Wettkampf', 'Welches Viereck schafft die meisten 10er-Serien?']],
    tip: 'Bleibt ein Kind lange in der Mitte, hilft eine einfache Regel: Nach 60 Sekunden wird sowieso gewechselt. So bleibt es für alle ein Spaß.',
    legend: ['dot', 'pass']
  },
  {
    id: 'rotblau', neu: '2026-12-18', cat: 'Aufwärmen', title: 'Rot oder Blau?', sub: 'Jagen oder fliehen auf Zuruf', ort: ['Halle', 'Platz'], min: 10, anim: A_rotblau,
    goal: 'Umschalten im Kopf: Erst auf deinen Ruf steht fest, wer jagt und wer flieht. Wer zuerst kapiert, was los ist, gewinnt das Rennen.',
    org: [['Feld', 'Hallenmitte, je 8 m links und rechts der Mittellinie eine Ziellinie'], ['Kinder', '6 Paare aus 1 Rot und 1 Blau, jedes Kind mit Ball'], ['Material', '4 Hütchen, 12 Bälle, 1 rotes und 1 blaues Leibchen zum Hochhalten']],
    steps: ['Die Paare stehen sich an der Mittellinie gegenüber, 2 m Abstand. Rot steht links, Blau rechts. Jedes Team hat 8 m hinter sich seine Ziellinie.', 'Alle machen Sohlen-Tipps auf dem Ball und schauen zum Partner.', 'Du rufst eine Farbe. Bei „Rot!“ jagt Rot. Blau dreht mit dem Ball um und dribbelt hinter die eigene Ziellinie.', 'Schlägt der Jäger seinen Partner vor der Linie mit der Hand ab, gibt es einen Punkt für sein Team. Beide behalten dabei den Ball am Fuß.', 'Danach dribbeln alle zurück zur Mitte, und es geht sofort weiter. Welches Team hat am Ende mehr Punkte?'],
    rounds: [['R1', 'Farbe rufen'], ['R2', 'Start mit dem Rücken zum Partner'], ['R3', 'Rechnen: gerade Zahl = Rot, ungerade = Blau'], ['R4', 'nur Leibchen hochhalten, ohne Rufen'], ['R5', 'Finale: Fangen zählt doppelt']],
    coaching: ['Umdrehen mit der Sohle: Ball zurückziehen und in einer Bewegung weg.', 'Die ersten drei Schritte entscheiden: klein, schnell und der Ball bleibt nah am Fuß.', 'Als Jäger den Ball mit kleinen Kontakten mitnehmen und den Partner anschauen, nicht den Ball.'],
    vars: [['Leichter', 'Erst ohne Ball spielen, nur laufen und abschlagen'], ['Schwerer', 'Nur mit dem schwachen Fuß dribbeln'], ['Spaß', 'Du rufst auch mal „Rotkohl!“ oder „Blaubeere!“. Wer dann losläuft, gibt einen Punkt ab'], ['Bei 13 Kindern', 'Ein Kind ruft mit dir die Farben und tauscht jede Runde']],
    tip: 'Ruf die Farben unregelmäßig, mal nach 3 Sekunden, mal nach 10. Eine kleine Pause vor dem Ruf macht es spannend, und alle hören genau hin.',
    legend: ['dot', 'drib']
  },
  {
    id: 'pingpong', neu: '2026-12-18', cat: 'Spielform', title: 'Ping-Pong-Konter', sub: '2 gegen 1 hin und zurück', ort: ['Halle'], min: 15, anim: A_pingpong,
    goal: 'Umschalten ohne Pause: Nach jedem Abschluss geht es sofort in die andere Richtung. Wer eben geschossen hat, sprintet als Verteidiger zurück.',
    org: [['Feld', 'ganze Halle, beide Handballtore'], ['Kinder', 'Rot gegen Blau, je Team 1 Torwart und 5 Feldspieler'], ['Material', 'Handballtore, 4 Bälle in jedem Tor, 4 Hütchen für die Wartezonen, Leibchen']],
    steps: ['Rot wartet in der Ecke neben Tor B, Blau in der Ecke neben Tor A. Rot greift Tor A an, Blau greift Tor B an. Jedes Team hat einen Torwart im eigenen Tor.', 'Start: Zwei Rote dribbeln aus ihrer Ecke los und spielen 2 gegen 1 gegen einen Blauen auf Tor A.', 'Nach dem Abschluss rollt der Torwart sofort einen neuen Ball zum Verteidiger. Erobert der Verteidiger den Ball selbst, geht es gleich los.', 'Der Verteidiger kontert mit dem Nächsten aus seiner Ecke auf das andere Tor. Der Schütze sprintet zurück und verteidigt allein, sein Mitspieler läuft außen zurück in die Ecke.', 'So geht es immer hin und her. Jedes Tor ist ein Punkt fürs Team. Der Torwart wechselt alle 3 Minuten.'],
    rounds: [['R1', 'frei'], ['R2', 'Tor erst nach einem Pass'], ['R3', 'Konter in 8 Sekunden abschließen'], ['R4', 'Ballgewinn des Verteidigers zählt 1 Punkt'], ['R5', 'Finale: jedes Tor zählt doppelt']],
    coaching: ['Ball gewonnen? Erster Blick nach vorn und sofort losdribbeln, nicht erst den Ball stoppen.', 'Geschossen? Nicht stehen bleiben und zuschauen: sofort umdrehen und zurücksprinten.', 'Im 2 gegen 1 auf den Verteidiger zudribbeln, der Mitspieler bleibt breit. Erst passen, wenn der Verteidiger kommt.'],
    vars: [['Leichter', '2 gegen 0 aufs Tor, bis alle den Ablauf kennen'], ['Schwerer', 'Beide Angreifer sprinten zurück: 2 gegen 2'], ['Bande', 'Ein Pass über die Wand zählt als Pass, das Tor danach doppelt'], ['Bei 13 Kindern', 'Ein Team hat ein Kind mehr in der Ecke']],
    tip: 'Leg vor dem Start in jedes Tor 4 Bälle. Dann muss der Torwart nicht suchen und der Konter kommt wirklich sofort. Klatsch laut in die Hände, wenn ein Schütze stehen bleibt.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'schatzinsel', neu: '2026-12-19', cat: 'Aufwärmen', title: 'Schatzinsel', sub: 'Hütchen holen, Insel füllen', ort: ['Halle', 'Platz'], min: 10, anim: A_schatzinsel,
    goal: 'Dribbeln mit Tempo und Köpfchen: Wer bringt die meisten Schätze auf seine Insel? Wenn die Mitte leer ist, wird bei den anderen geklaut.',
    org: [['Feld', '20 × 20 m'], ['Kinder', '4 Teams à 3, jedes Team in einer Ecke'], ['Material', '4 Hütchen fürs Feld, 8 bis 12 Hütchen als Schätze in der Mitte, 1 Ball pro Team']],
    steps: ['Jedes Team steht in einer Ecke auf seiner Insel. In der Mitte liegen die Schätze.', 'Auf Pfiff dribbelt das erste Kind jedes Teams zur Mitte, nimmt ein Hütchen in die Hand und dribbelt zurück.', 'Auf der Insel legt es das Hütchen ab und klatscht das nächste Kind ab. Das startet mit dem Ball.', 'Ist die Mitte leer, darf man ein Hütchen von einer anderen Insel holen. Verteidigen ist verboten.', 'Nach 90 Sekunden pfeifst du ab. Welches Team hat die meisten Schätze?'],
    rounds: [['R1', 'frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Hütchen auf dem Kopf tragen'], ['R4', 'Finale: 2 Minuten']],
    coaching: ['Ball eng am Fuß, auch wenn du das Hütchen trägst.', 'Kopf hoch: Wo liegt noch ein Schatz, und wer kommt dir entgegen?', 'Schnell übergeben: Abklatschen, dann sofort los.'],
    vars: [['Leichter', 'Hütchen nur antippen statt mitnehmen, du legst es auf die Insel'], ['Schwerer', 'Hütchen mit dem Fuß auf die Insel schieben statt tragen'], ['Bei 13 Kindern', 'Ein Team hat 4 Kinder, dafür startet es als Letztes']],
    tip: 'Pfeif ab, wenn es am knappsten ist. Dann wollen alle sofort die nächste Runde, und das Klauen sorgt für viel Gelächter.',
    legend: ['dot', 'drib']
  },
  {
    id: 'kette', neu: '2026-12-19', cat: 'Aufwärmen', title: 'Fangkette', sub: 'Wer gefangen ist, hängt sich an', ort: ['Halle', 'Platz'], min: 10, anim: A_kette,
    goal: 'Dribbeln und dabei den Kopf oben haben: Die Kette wird immer länger, und die Lücken werden kleiner.',
    org: [['Feld', '20 × 20 m'], ['Kinder', '2 Fänger ohne Ball, alle anderen mit Ball'], ['Material', '4 Hütchen, 1 Ball pro Kind']],
    steps: ['Zwei Fänger fassen sich an den Händen, alle anderen dribbeln im Feld.', 'Die Kette versucht, ein Kind mit der freien Hand abzuschlagen. Die Hände dürfen nicht loslassen.', 'Wer gefangen ist, legt seinen Ball an den Rand und hängt sich an die Kette.', 'Ab 4 Kindern teilt sich die Kette in zwei Zweierketten.', 'Wer bleibt als Letztes übrig? Dieses Kind darf in der nächsten Runde die Kette anfangen.'],
    rounds: [['R1', 'frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Ball nur mit der Sohle'], ['R4', 'Feld kleiner']],
    coaching: ['Kopf hoch: Wo ist die Kette, wo ist Platz?', 'Mit kleinen Kontakten schnell die Richtung wechseln.', 'Kette: zusammen laufen, zusammen bremsen und die Kinder in die Ecke drängen.'],
    vars: [['Leichter', 'Gefangene dürfen sich mit 10 Sohlen-Tipps am Rand freikaufen'], ['Schwerer', 'Feld 15 × 15 m'], ['Spaß', 'Wer durch eine Kette hindurchdribbelt, ohne gefangen zu werden, befreit ein Kind']],
    tip: 'Die Kette braucht Absprache. Lass die Fänger kurz flüstern, bevor es losgeht. Danach jagen sie viel cleverer.',
    legend: ['dot', 'trail']
  },
  {
    id: 'tunnel', neu: '2026-12-19', cat: 'Aufwärmen', title: 'Tunnel-Fangen', sub: 'Befreien mit Beinschuss', ort: ['Halle', 'Platz'], min: 10, anim: A_tunnel,
    goal: 'Dribbeln, ausweichen und genau passen: Wer gefangen ist, wartet mit gegrätschten Beinen. Ein Beinschuss befreit ihn.',
    org: [['Feld', '20 × 20 m'], ['Kinder', '2 Fänger mit gelbem Leibchen, alle anderen mit Ball'], ['Material', '4 Hütchen, 1 Ball pro Kind, 2 gelbe Leibchen']],
    steps: ['Alle dribbeln im Feld. Die zwei Fänger halten ein gelbes Leibchen in der Hand und haben keinen Ball.', 'Wer abgeschlagen wird, bleibt stehen, macht die Beine breit und hält den Ball über den Kopf.', 'Ein Mitspieler befreit ihn mit einem Pass durch die Beine. Dann dribbelt der Befreite sofort weiter.', 'Nach 90 Sekunden zählst du, wie viele Kinder stehen. Dann kommen neue Fänger.'],
    rounds: [['R1', '2 Fänger'], ['R2', '3 Fänger'], ['R3', 'Beinschuss nur mit schwachem Fuß'], ['R4', 'Finale: Wer befreit die meisten?']],
    coaching: ['Kopf hoch: Wer ist gefangen und braucht Hilfe?', 'Kurz vor dem Beinschuss abstoppen und flach mit der Innenseite passen.', 'Nach dem Pass schnell um den Mitspieler herum und den Ball holen.'],
    vars: [['Leichter', 'Befreien durch Abklatschen statt Beinschuss'], ['Schwerer', 'Feld 16 × 16 m, 3 Fänger'], ['Bei 13 Kindern', 'Ein Kind ist dritter Fänger und wechselt jede Runde']],
    tip: 'Lobe laut jeden Befreier. Dann merken die Kinder, dass Helfen genauso viel zählt wie Wegrennen.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'wendeuhr', neu: '2026-12-19', cat: 'Technik', title: 'Wende-Uhr', sub: '4 Hütchen, 4 Wenden', ort: ['Halle', 'Platz'], min: 10, anim: A_wendeuhr,
    goal: 'Viele Wenden in kurzer Zeit: An jedem Hütchen eine andere Technik, immer zurück zur Mitte. So wird jede Wende zur Gewohnheit.',
    org: [['Feld', '6 Uhren, Hütchen 4,5 m von der Mitte'], ['Kinder', 'je Uhr 2 Kinder: einer dribbelt, einer zählt'], ['Material', '30 Hütchen (je Uhr 5), 6 Bälle']],
    steps: ['Jede Uhr hat ein Hütchen in der Mitte und 4 außen wie die Zahlen 12, 3, 6 und 9.', 'Das Kind dribbelt von der Mitte zum ersten Hütchen, wendet mit der angesagten Technik und dribbelt zurück.', 'Dann geht es zum nächsten Hütchen, immer im Uhrzeigersinn.', 'Der Partner zählt 30 Sekunden lang die Hütchen. Danach wird getauscht.'],
    rounds: [['R1', 'überall Sohle'], ['R2', '12 Sohle, 3 Innenseite, 6 Außenseite, 9 Übersteiger'], ['R3', 'schwacher Fuß'], ['R4', 'Rekordrunde']],
    coaching: ['Vor dem Hütchen abbremsen: kleine Schritte, dann wenden.', 'Nach der Wende sofort Tempo zurück zur Mitte.', 'Beide Füße benutzen, auch beim Übersteiger.'],
    vars: [['Leichter', 'Nur 2 Hütchen, hin und her'], ['Schwerer', 'Der Partner ruft die Zahl, du weißt nicht, welches Hütchen kommt'], ['Wettkampf', 'Rot gegen Blau: alle Hütchen werden zusammengezählt']],
    tip: 'Wenn dir Hütchen fehlen, nimm 3 Uhren mit je 4 Kindern. Dann dribbelt einer, einer zählt und zwei machen Sohlen-Tipps.',
    legend: ['dot', 'trail']
  },
  {
    id: 'zweitore', neu: '2026-12-19', cat: '1 gegen 1', title: 'Zwei-Tore-Duell', sub: 'Lies den Verteidiger', ort: ['Halle', 'Platz'], min: 12, anim: A_zweitore,
    goal: 'Der Angreifer schaut, welches Tor offen ist: anvisieren, täuschen und zum anderen Tor ziehen. Der Verteidiger lernt, beide Tore im Blick zu haben.',
    org: [['Feld', '2 Felder à 12 × 11 m'], ['Kinder', 'je Feld 6: 3 Rot greifen an, 3 Blau verteidigen'], ['Material', '12 Hütchen (je Feld zwei 3-m-Tore und 2 Starthütchen), Bälle bei Rot']],
    steps: ['An der Grundlinie stehen zwei Hütchentore mit 4 m Abstand. Blau steht dazwischen.', 'Rot dribbelt von der Startlinie los. Ein Punkt zählt durch eines der beiden Tore.', 'Blau versucht, den Ball zu erobern. Gelingt das, dribbelt Blau über die Startlinie, das ist ein Punkt für Blau.', 'Nach jedem Duell stellen sich beide wieder an. Nach 3 Minuten tauschen Rot und Blau die Aufgaben.'],
    rounds: [['R1', 'frei'], ['R2', 'höchstens 6 Sekunden'], ['R3', 'Tor nach Finte zählt doppelt'], ['R4', 'Finale: Rot gegen Blau']],
    coaching: ['Angreifer: auf ein Tor zudribbeln, bis der Verteidiger rüberrutscht. Dann zum anderen Tor.', 'Kopf hoch: Erst schauen, wo der Verteidiger steht, dann entscheiden.', 'Verteidiger: in der Mitte bleiben und nicht zu früh springen.'],
    vars: [['Leichter', 'Tore 4 m breit'], ['Schwerer', 'Verteidiger startet näher am Angreifer'], ['Bei 13 Kindern', 'In einem Feld zählt ein Kind die Punkte und wechselt jede Runde']],
    tip: 'Frag nach einem Punkt: „Warum war das Tor offen?“ Die Kinder lernen so, den Verteidiger zu lesen statt einfach loszurennen.',
    legend: ['dot', 'run', 'drib']
  },
  {
    id: 'verfolger', neu: '2026-12-19', cat: '1 gegen 1', title: 'Verfolgungsjagd', sub: 'Mit Vorsprung aufs Tor', ort: ['Halle'], min: 10, anim: A_verfolger,
    goal: 'Abschluss unter Zeitdruck: Rot hat 2 m Vorsprung und muss schießen, bevor Blau ihn einholt. Blau lernt, nicht aufzugeben.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 2 Rot, 3 Blau, 1 Torwart (wechselt)'], ['Material', 'Handballtore, 4 Hütchen, Bälle bei Rot']],
    steps: ['Rot steht mit Ball an der Mittellinie, Blau 2 m dahinter.', 'Auf deinen Pfiff dribbelt Rot aufs Tor, Blau sprintet hinterher.', 'Rot muss abschließen, bevor Blau den Ball berührt. Ein Tor ist ein Punkt für Rot.', 'Erobert Blau den Ball, dribbelt Blau über die Mittellinie. Danach tauschen die beiden die Rollen.'],
    rounds: [['R1', '3 m Vorsprung'], ['R2', '2 m Vorsprung'], ['R3', 'Blau startet aus der Bauchlage'], ['R4', '1 m Vorsprung'], ['R5', 'Finale: Tor zählt doppelt']],
    coaching: ['Rot: wenige große Kontakte, der Ball liegt immer vor dir.', 'Früh schießen: nicht bis vors Tor dribbeln, sonst ist Blau da.', 'Blau: Arme mitnehmen und von der Seite an den Ball kommen.'],
    vars: [['Leichter', 'Blau startet erst, wenn Rot den Ball berührt'], ['Schwerer', 'Zwei Verfolger aus zwei Richtungen'], ['Wettkampf', 'Rot gegen Blau, nach 3 Minuten Seitenwechsel']],
    tip: 'Pass den Vorsprung an: Ist ein Paar sehr ungleich, startet der Schnelle einen Meter weiter hinten. So wird jedes Duell spannend.',
    legend: ['dot', 'run', 'drib', 'shot']
  },
  {
    id: 'zickzack', neu: '2026-12-19', cat: 'Passspiel', title: 'Zickzack-Staffel', sub: 'Rot gegen Blau, hin und zurück', ort: ['Halle', 'Platz'], min: 10, anim: A_zickzack,
    goal: 'Schnell und genau passen unter Wettkampfdruck: Der Ball wandert im Zickzack durch das ganze Team und wieder zurück.',
    org: [['Feld', '2 Zickzack-Reihen, Abstand 4 bis 5 m'], ['Kinder', 'Rot gegen Blau, je 6'], ['Material', '12 Hütchen als Plätze, 2 Bälle']],
    steps: ['Jedes Team stellt sich im Zickzack auf, jedes Kind an ein Hütchen.', 'Auf Pfiff passt das erste Kind zum zweiten, das zum dritten und so weiter.', 'Beim letzten Kind dreht der Ball um und läuft im Zickzack zurück.', 'Welches Team hat den Ball zuerst wieder beim ersten Kind? Das gibt einen Punkt. Verspringt der Ball, holt ihn das Kind und spielt von seinem Hütchen weiter.'],
    rounds: [['R1', 'zwei Kontakte'], ['R2', 'schwacher Fuß'], ['R3', 'direkt passen'], ['R4', 'zwei Bälle, Start an beiden Enden']],
    coaching: ['Offen stehen: Der Körper zeigt schon zum nächsten Mitspieler.', 'Ball mit dem ersten Kontakt in Richtung des nächsten Passes legen.', 'Lieber genau als hart: Ein Fehlpass kostet mehr Zeit als ein langsamer Pass.'],
    vars: [['Leichter', 'Abstand 3 m'], ['Schwerer', 'Abstand 6 m, nur direkt'], ['Spaß', 'Nach jeder Runde rückt jeder einen Platz weiter']],
    tip: 'Mach drei schnelle Runden hintereinander und dann eine Pause. Kurze Rennen halten das Tempo hoch und die Pässe sauber.',
    legend: ['dot', 'pass']
  },
  {
    id: 'bandenbillard', neu: '2026-12-19', cat: 'Passspiel', title: 'Banden-Billard', sub: 'Über die Wand durch zwei Tore', ort: ['Halle'], min: 10, anim: A_bandenbillard,
    goal: 'Genau passen mit Bande: Der Ball geht durchs erste Tor, prallt von der Wand ab und kommt durchs zweite Tor zum Partner.',
    org: [['Feld', 'beide langen Hallenwände'], ['Kinder', '6 Paare, 1 Ball pro Paar'], ['Material', '24 Hütchen (je Paar 2 Tore), 6 Bälle, Langbänke falls die Wand uneben ist']],
    steps: ['Die Partner stehen 12 m auseinander, beide ca. 9 m von der Wand weg.', 'Zwischen jedem Kind und der Wand steht ein Hütchentor, 5 m vor der Wand.', 'Das Kind passt durch sein Tor an die Wand. Der Ball soll durchs andere Tor zum Partner zurückkommen.', 'Jeder Ball durch beide Tore ist ein Punkt. Welches Paar hat nach 2 Minuten die meisten?'],
    rounds: [['R1', 'Innenseite'], ['R2', 'schwacher Fuß'], ['R3', 'direkt zurück'], ['R4', 'Rekordrunde']],
    coaching: ['Flach und fest passen, dann kommt der Ball sauber von der Wand.', 'Schau vor dem Pass auf den Punkt an der Wand genau in der Mitte zwischen euch.', 'Den Ball so annehmen, dass er für den nächsten Pass bereitliegt.'],
    vars: [['Leichter', 'Tore 3 m breit oder nur ein Tor'], ['Schwerer', 'Partner weiter auseinander, der Winkel wird flacher'], ['Wettkampf', 'Rote Paare gegen blaue Paare']],
    tip: 'Zeig einmal mit dem Ball, wie der Winkel funktioniert: genau in die Mitte zwischen beide Kinder spielen. Danach finden die Kinder den Punkt allein.',
    legend: ['dot', 'pass']
  },
  {
    id: 'eckentreffer', neu: '2026-12-19', cat: 'Torschuss', title: 'Ecken-Jäger', sub: 'Ins Eck zählt doppelt', ort: ['Halle'], min: 12, anim: A_eckentreffer,
    goal: 'Genau statt hart: Wer flach oder hoch ins Eck trifft, bekommt 2 Punkte. Die Kinder lernen, vor dem Schuss zu zielen.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 2 Reihen Rot und Blau, 1 Torwart (wechselt)'], ['Material', 'Handballtore, 4 Leibchen oder Klebeband für die Ecken, 1 Ball pro Kind']],
    steps: ['In beide Ecken jedes Tors hängst du ein Leibchen. Das zeigt die Ecke.', 'Rot und Blau starten abwechselnd von der Mittellinie und dribbeln an.', 'Geschossen wird vor der gestrichelten Linie. Ein Tor in die Ecke zählt 2 Punkte, in die Mitte 1 Punkt.', 'Ball holen, hinten anstellen. Der Torwart wechselt alle 2 Minuten. Rot gegen Blau.'],
    rounds: [['R1', 'Innenseite flach'], ['R2', 'schwacher Fuß'], ['R3', 'nach Finte'], ['R4', 'Finale: nur Ecken zählen']],
    coaching: ['Vor dem Schuss kurz hochschauen: Wo steht der Torwart?', 'Innenseite für die Ecke, Standbein zeigt zum Ziel.', 'Flach ins Eck ist für den Torwart am schwersten.'],
    vars: [['Leichter', 'Schusslinie näher am Tor'], ['Schwerer', 'Torwart darf vor dem Schuss rauskommen'], ['Bei 13 Kindern', 'An einem Tor stehen 7, dort wechselt der Torwart öfter']],
    tip: 'Stell dich hinter den Schützen und sag leise eine Ecke an. Wer die angesagte Ecke trifft, bekommt einen Extrapunkt.',
    legend: ['dot', 'drib', 'shot']
  },
  {
    id: 'zuruecklegen', neu: '2026-12-19', cat: 'Torschuss', title: 'Zurücklegen und Schießen', sub: 'Vom Flügel in den Lauf', ort: ['Halle'], min: 12, anim: A_zuruecklegen,
    goal: 'Ein typisches Tor im Spiel: Der Flügel dribbelt bis zur Grundlinie, legt zurück, und der Mitspieler schießt direkt.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 2 Flügel, 3 Mitte, 1 Torwart'], ['Material', 'Handballtore, 2 Hütchen, Bälle beim Flügel']],
    steps: ['Der Flügel startet mit Ball an der Mittellinie nahe der Wand. Der Mittelstürmer startet in der Mitte.', 'Der Flügel dribbelt an der Wand entlang bis kurz vor die Grundlinie.', 'Dort legt er den Ball flach zurück, schräg nach hinten in den Lauf des Mittelstürmers.', 'Der Mittelstürmer schießt direkt. Danach wechseln die Positionen: Flügel geht in die Mitte, Mitte ins Tor, Torwart auf den Flügel.'],
    rounds: [['R1', 'Annahme, dann Schuss'], ['R2', 'direkt schießen'], ['R3', 'Flügel von der anderen Seite'], ['R4', 'mit Verteidiger']],
    coaching: ['Flügel: Kopf hoch vor dem Pass. Wo ist der Mitspieler?', 'Zurücklegen heißt schräg nach hinten, nicht quer vors Tor.', 'Mitte: nicht zu früh ankommen. Erst loslaufen, wenn der Flügel an der Grundlinie ist.'],
    vars: [['Leichter', 'Ball vom Trainer statt vom Flügel'], ['Schwerer', 'Ein Verteidiger läuft mit dem Mittelstürmer mit'], ['Wettkampf', 'Beide Tore gegeneinander: Wer trifft in 3 Minuten öfter?']],
    tip: 'Ruf dem Mittelstürmer „Jetzt!“ zu, wenn der Flügel kurz vor der Grundlinie ist. Nach ein paar Durchgängen spüren die Kinder das Timing allein.',
    legend: ['dot', 'pass', 'run', 'drib', 'shot']
  },
  {
    id: 'joker', neu: '2026-12-19', cat: 'Spielform', title: 'Joker-Spiel', sub: '3 gegen 3 plus Joker aufs Tor', ort: ['Halle'], min: 12, anim: A_joker,
    goal: 'Überzahl nutzen: Der Joker spielt immer mit dem Team, das den Ball hat. Wer ihn clever einbindet, kommt leichter zum Abschluss.',
    org: [['Feld', 'je Hallenhälfte ein Spiel mit Handballtor'], ['Kinder', 'je Hälfte 3 Rot, 3 Blau, 1 Joker im grünen Leibchen, Torwart wechselt'], ['Material', 'Handballtore, 2 grüne Leibchen, Bälle an der Mittellinie']],
    steps: ['In jeder Hallenhälfte spielen 3 gegen 3 auf ein Tor. Der Joker spielt immer mit dem Team, das den Ball hat.', 'Das Team, das gerade nicht angreift, verteidigt. Erobert es den Ball, muss es erst über die Mittellinie dribbeln oder passen.', 'Erst danach darf es selbst aufs Tor angreifen. Der Joker wechselt sofort mit.', 'Der Joker darf nicht selbst schießen. Spiele à 3 Minuten, dann ist ein neues Kind Joker.'],
    rounds: [['R1', 'frei'], ['R2', 'Tor nach Pass vom Joker zählt doppelt'], ['R3', 'Joker hat nur 2 Kontakte'], ['R4', 'Finale']],
    coaching: ['Spielt den Joker an, wenn ihr in Not seid. Er ist immer frei.', 'Nach dem Pass zum Joker sofort freilaufen.', 'Verteidiger: auch den Joker im Blick haben, nicht nur den Ball.'],
    vars: [['Leichter', 'Joker darf auch schießen'], ['Schwerer', 'Joker nur direkt'], ['Bei 13 Kindern', 'Zwei Joker in einer Hälfte, je einer an jeder Seitenlinie']],
    tip: 'Nimm als Joker ruhig mal ein schüchternes Kind. Weil alle es anspielen wollen, ist es plötzlich mittendrin.',
    legend: ['dot', 'pass', 'run', 'shot']
  },
  {
    id: 'powerplay', neu: '2026-12-19', cat: 'Spielform', title: 'Power-Play', sub: 'Nummer raus, Überzahl rein', ort: ['Halle'], min: 12, anim: A_powerplay,
    goal: 'Überzahl schnell ausspielen und Unterzahl clever verteidigen: Du rufst eine Nummer, das Kind muss kurz raus. Wer nutzt die Lücke?',
    org: [['Feld', 'je Hallenhälfte 20 × 20 m'], ['Kinder', 'je Hälfte 3 gegen 3, jedes Kind hat eine Nummer'], ['Material', '4 Langbänke als Tore, 10 Hütchen (Feld und Wendehütchen), 2 Bälle, Leibchen']],
    steps: ['In jeder Hallenhälfte spielen 3 gegen 3. An beiden Enden liegt eine umgedrehte Langbank. Ein Treffer an die Bank ist ein Tor.', 'Jedes Kind hat eine Nummer von 1 bis 3. Du stehst an der Mittellinie neben einem Wendehütchen.', 'Du rufst eine Nummer und eine Farbe, zum Beispiel „Rot 2!“. Dieses Kind sprintet um das Wendehütchen und kommt zurück.', 'So lange spielt das andere Team in Überzahl. Spiele à 3 Minuten, dann wechseln die Gegner.'],
    rounds: [['R1', 'frei'], ['R2', 'Tor in Überzahl zählt doppelt'], ['R3', 'zwei Nummern: 3 gegen 1'], ['R4', 'Finale']],
    coaching: ['In Überzahl breit machen und schnell passen, bevor das Kind zurück ist.', 'In Unterzahl eng zusammen und die Bank schützen.', 'Wer gerufen wird: Vollgas um das Hütchen und sofort wieder mitspielen.'],
    vars: [['Leichter', 'Statt Wende nur bis zur Mittellinie und zurück'], ['Schwerer', 'Zwei Kinder raus, 3 gegen 1'], ['Bei 13 Kindern', 'Das 13. Kind ist Joker und spielt immer für das Team in Unterzahl']],
    tip: 'Ruf die Nummer genau dann, wenn ein Team gerade angreift. Dann sehen die Kinder sofort, wie viel Platz eine Überzahl bringt.',
    legend: ['dot', 'pass', 'run']
  },
  {
    id: 'atome', neu: '2026-12-20', cat: 'Aufwärmen', title: 'Atom-Dribbling', sub: 'Gruppen bilden auf Zuruf', ort: ['Halle', 'Platz'], min: 10, anim: A_atome,
    goal: 'Dribbeln mit Kopf hoch und schnell reagieren: Auf deine Zahl finden sich die Kinder in Gruppen zusammen, jeder mit Ball am Fuß.',
    org: [['Feld', '20 × 20 m'], ['Kinder', 'alle, jedes mit Ball'], ['Material', '4 Hütchen, 1 Ball pro Kind']],
    steps: ['Alle dribbeln frei im Feld, ohne sich zu berühren.', 'Du rufst eine Zahl, zum Beispiel „Drei!“. Die Kinder bilden so schnell wie möglich Gruppen mit genau so vielen Kindern.', 'In der Gruppe stellt jedes Kind die Sohle auf seinen Ball. Fertig ist die Gruppe erst, wenn alle stehen.', 'Wer übrig bleibt, macht 5 Sohlen-Tipps und ist sofort wieder dabei. Dann dribbeln alle weiter, bis die nächste Zahl kommt.'],
    rounds: [['R1', 'Zahl rufen'], ['R2', 'Zahl mit Fingern zeigen'], ['R3', 'Rechenaufgabe: „1 plus 2!“'], ['R4', 'Gruppe muss gemischt sein: Rot und Blau']],
    coaching: ['Kopf hoch beim Dribbeln, sonst siehst du die Finger nicht.', 'Auf dem Weg zur Gruppe den Ball eng führen, nicht wegschießen.', 'Mit der Sohle stoppen, der Ball liegt dann still.'],
    vars: [['Leichter', 'Ohne Ball spielen, nur laufen'], ['Schwerer', 'Die Gruppe muss sich an den Händen fassen und den Ball weiter am Fuß halten'], ['Spaß', 'Bei „Null!“ legen sich alle mit dem Bauch auf den Ball']],
    tip: 'Ruf Zahlen, bei denen nicht alles aufgeht. Bei 12 Kindern bleiben bei „Fünf!“ zwei übrig, das macht es spannend.',
    legend: ['dot']
  },
  {
    id: 'achter', neu: '2026-12-20', cat: 'Technik', title: 'Achter-Rennen', sub: 'Eng um 2 Hütchen', ort: ['Halle', 'Platz'], min: 10, anim: A_achter,
    goal: 'Enge Ballführung in Kurven: Wer dribbelt die Acht um zwei Hütchen am schnellsten und mit beiden Füßen?',
    org: [['Feld', '6 Bahnen, je 2 Hütchen 6 m auseinander'], ['Kinder', 'je Bahn 2: Rot gegen Blau im Staffelduell'], ['Material', '12 Hütchen, 1 Ball pro Kind']],
    steps: ['Jede Bahn hat zwei Hütchen mit 6 m Abstand. Rot und Blau haben je eine Bahn nebeneinander.', 'Auf Pfiff dribbelt das erste Kind eine Acht um beide Hütchen. In der Mitte kreuzt der Weg.', 'Nach 3 Achtern abklatschen, dann ist der Partner dran.', 'Welches Team ist zuerst fertig? Das gibt einen Punkt.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Außenseite'], ['R3', 'nur schwacher Fuß'], ['R4', 'nur Sohle'], ['R5', 'Finale: freie Technik']],
    coaching: ['In der Kurve kleine Kontakte, auf der Geraden etwas größer.', 'Um das linke Hütchen mit links, um das rechte mit rechts.', 'Kopf hoch an der Kreuzung, damit du siehst, wo du hinwillst.'],
    vars: [['Leichter', 'Hütchen 8 m auseinander'], ['Schwerer', 'Hütchen 4 m auseinander'], ['Spaß', 'Ein Hütchen umgefahren? Zurück und neu starten']],
    tip: 'Mach eine Acht langsam vor und zeig, welcher Fuß in welcher Kurve arbeitet. Danach erst auf Zeit spielen.',
    legend: ['dot', 'trail']
  },
  {
    id: 'banktennis', neu: '2026-12-20', cat: 'Technik', title: 'Bank-Tennis', sub: 'Fußballtennis über die Langbank', ort: ['Halle'], min: 12, anim: A_banktennis,
    goal: 'Ballgefühl und Annahme aus der Luft: Der Ball fliegt über die Bank, springt einmal auf und wird zurückgespielt.',
    org: [['Feld', '3 Felder à 18 × 8 m'], ['Kinder', 'je Feld 2 gegen 2'], ['Material', '3 Langbänke als Netz, 12 Hütchen, 3 Bälle']],
    steps: ['In der Mitte jedes Feldes steht eine Langbank als Netz.', 'Der Ball wird über die Bank gespielt. Er darf auf jeder Seite einmal aufspringen.', 'Jedes Team darf den Ball höchstens dreimal berühren, bevor er zurück muss. Hände sind verboten.', 'Fällt der Ball ins Aus, springt er zweimal auf oder bleibt er an der Bank hängen, gibt es einen Punkt für die anderen. Wer zuerst 7 Punkte hat, gewinnt.'],
    rounds: [['R1', 'Aufschlag aus der Hand'], ['R2', 'beliebig viele Aufsetzer'], ['R3', 'jeder im Team muss einmal berühren'], ['R4', 'Turnier: Sieger rückt ein Feld auf']],
    coaching: ['Früh hinter den Ball laufen und die Flugbahn beobachten.', 'Weich annehmen: mit Fuß, Oberschenkel oder Brust den Ball abfedern.', 'Zum Zurückspielen den Spann leicht nach oben zeigen lassen.'],
    vars: [['Leichter', 'Ball darf zweimal aufspringen'], ['Schwerer', 'Kein Aufsetzer erlaubt'], ['Bei 13 Kindern', 'Ein Kind ist Schiedsrichter und wechselt nach jedem Satz']],
    tip: 'Fang mit 1 gegen 1 und beliebig vielen Aufsetzern an. Wenn das klappt, wird es schnell zum Lieblingsspiel in der Pause.',
    legend: ['dot', 'pass']
  },
  {
    id: 'kegelduell', neu: '2026-12-20', cat: '1 gegen 1', title: 'Kegel-Duell', sub: 'Eigenen Kegel schützen, fremden treffen', ort: ['Halle', 'Platz'], min: 10, anim: A_kegelduell,
    goal: 'Angreifen und verteidigen in einem: Jedes Kind schützt seinen Kegel und will den Kegel des Gegners mit dem Ball treffen.',
    org: [['Feld', '6 Felder à 16 × 9 m'], ['Kinder', '6 Paare, Rot gegen Blau'], ['Material', '24 Hütchen für die Felder, 12 Hütchen als Kegel, 6 Bälle']],
    steps: ['An beiden Enden jedes Feldes steht ein Kegel in einem Kreis. Den Kreis darf niemand betreten.', 'Rot beginnt mit dem Ball in der Mitte. Wer den Ball hat, versucht den Kegel des anderen zu treffen.', 'Wer den Ball erobert, greift sofort selbst an.', 'Jeder Treffer ist ein Punkt. Nach 90 Sekunden rückt Rot ein Feld weiter und hat einen neuen Gegner.'],
    rounds: [['R1', 'frei'], ['R2', 'nur schwacher Fuß'], ['R3', 'Treffer nach Finte zählt doppelt'], ['R4', 'Finale: Rot gegen Blau']],
    coaching: ['Angreifer: Finte, dann schnell schießen, bevor der Verteidiger wieder vor dem Kegel steht.', 'Verteidiger: zwischen Ball und Kegel bleiben, seitlich stellen.', 'Ball verloren? Sofort zurück vor den eigenen Kegel.'],
    vars: [['Leichter', 'Kreis kleiner, Kegel näher an der Mitte'], ['Schwerer', 'Zwei Kegel pro Kind'], ['Wettkampf', 'Alle roten Punkte gegen alle blauen']],
    tip: 'Nimm als Kegel die hohen Hütchen. Die fallen beim Treffer richtig um, und das Geräusch macht den Kindern riesig Spaß.',
    legend: ['dot', 'drib', 'shot']
  },
  {
    id: 'koerperteile', neu: '2026-12-20', cat: '1 gegen 1', title: 'Kopf, Knie, Ball!', sub: 'Reaktion, dann 1 gegen 1', ort: ['Halle', 'Platz'], min: 10, anim: A_koerperteile,
    goal: 'Zuhören, reagieren und sofort ins Duell: Wer bei „Ball!“ zuerst dran ist, greift das Tor hinter dem Gegner an.',
    org: [['Feld', '6 Bahnen, je 2 Hütchentore 12 m auseinander'], ['Kinder', '6 Paare, Rot gegen Blau'], ['Material', '24 Hütchen (je Bahn 2 Tore à 2 m), 6 Bälle']],
    steps: ['Die Partner stehen sich in der Mitte gegenüber, der Ball liegt zwischen ihnen. Hinter jedem Kind ist 6 m entfernt sein Tor.', 'Du rufst Körperteile: „Kopf!“, „Knie!“, „Schulter!“. Beide fassen mit beiden Händen an diese Stelle.', 'Bei „Ball!“ versuchen beide, den Ball zu bekommen. Wer ihn hat, dribbelt durch das Tor hinter dem Gegner.', 'Erobert der andere den Ball, darf er auf das andere Tor gehen. Jedes Tor ist ein Punkt.'],
    rounds: [['R1', 'Körperteile rufen'], ['R2', 'mit Fangfrage: „Bauch!“, „Ball-erina!“'], ['R3', 'Start in der Hocke'], ['R4', 'Finale: Tor zählt doppelt']],
    coaching: ['Bereitschaftsstellung: leicht in den Knien, Gewicht vorn.', 'Ball mit der Sohle zu dir ziehen, dann bist du schneller weg.', 'Nach dem Ballgewinn sofort Tempo und am Gegner vorbei.'],
    vars: [['Leichter', 'Tor 3 m breit'], ['Schwerer', 'Durchs Tor nur mit dem schwachen Fuß'], ['Bei 13 Kindern', 'Ein Kind ruft mit dir die Körperteile und tauscht jede Runde']],
    tip: 'Mach selbst mit und fass beim Rufen manchmal an die falsche Stelle. Wer dir nachmacht statt zuzuhören, merkt es sofort.',
    legend: ['dot', 'drib']
  },
  {
    id: 'mauer', neu: '2026-12-20', cat: 'Passspiel', title: 'Pass durch die Mauer', sub: '3 + 3 gegen 2 in der Mitte', ort: ['Halle', 'Platz'], min: 12, anim: A_mauer,
    goal: 'Den Ball laufen lassen, bis sich eine Lücke öffnet, und dann flach durch die Mitte passen. Die Mauer lernt, gemeinsam zu verschieben.',
    org: [['Feld', '18 × 14 m, in 3 Zonen à 6 m'], ['Kinder', 'je Feld 8: 3 Rot links, 3 Rot rechts, 2 Blau in der Mitte'], ['Material', '16 Hütchen (2 Felder), 2 Bälle, Leibchen']],
    steps: ['Das Feld hat 3 Zonen. In den äußeren Zonen stehen je 3 Rote, in der mittleren Zone 2 Blaue als Mauer.', 'Rot passt in der eigenen Zone hin und her, bis eine Lücke da ist. Dann geht der Pass flach durch die Mitte zur anderen Seite.', 'Jeder Pass durch die Mauer ist ein Punkt. Die Blauen dürfen ihre Zone nicht verlassen.', 'Fängt Blau den Ball ab, tauscht der Passgeber mit dem Blauen. Nach 3 Minuten wechseln die Teams komplett.'],
    rounds: [['R1', '3 Kontakte'], ['R2', '2 Kontakte'], ['R3', 'erst 3 Pässe in der Zone, dann durch'], ['R4', 'Finale: Rot gegen Blau']],
    coaching: ['Schnell passen: Die Mauer muss verschieben, dann geht eine Lücke auf.', 'Vor dem Pass hochschauen: Wo ist die Lücke gerade?', 'Mauer: zu zweit zur Ballseite schieben, der Abstand bleibt klein.'],
    vars: [['Leichter', 'Nur ein Blauer in der Mitte'], ['Schwerer', 'Mittelzone breiter'], ['Bei 13 Kindern', 'Ein Kind mehr in einer äußeren Zone']],
    tip: 'Halte nach einem Punkt kurz an und frag: „Warum war die Lücke offen?“ Meist hat vorher ein schneller Querpass die Mauer verschoben.',
    legend: ['dot', 'pass']
  },
  {
    id: 'zehnpaesse', neu: '2026-12-20', cat: 'Spielform', title: '10 Pässe', sub: '4 gegen 4, die Wand spielt mit', ort: ['Halle'], min: 12, anim: A_zehnpaesse,
    goal: 'Ballbesitz halten: Wer 10 Pässe am Stück schafft, holt einen Punkt. Freilaufen und Anbieten werden belohnt.',
    org: [['Feld', 'je Hallenhälfte ein Spiel'], ['Kinder', 'je Hälfte 4 gegen 4'], ['Material', '2 Bälle, Leibchen, keine Tore nötig']],
    steps: ['In jeder Hallenhälfte spielen 4 gegen 4. Es gibt keine Tore.', 'Das Team mit dem Ball passt sich den Ball zu. Alle zählen laut mit.', 'Ein Pass an die Wand zum Mitspieler zählt auch. 10 Pässe am Stück sind ein Punkt.', 'Erobert das andere Team den Ball, fängt es bei 1 an zu zählen. Spiele à 3 Minuten.'],
    rounds: [['R1', 'frei'], ['R2', 'höchstens 3 Kontakte'], ['R3', 'kein Pass zurück zum Passgeber'], ['R4', 'Finale: 2 Punkte nach 10 Pässen']],
    coaching: ['Freilaufen: Stell dich dahin, wo kein Gegner zwischen dir und dem Ball steht.', 'Breit machen: Die Mitspieler verteilen sich, nicht alle zum Ball.', 'Die Wand ist ein Mitspieler: Pass flach dagegen, wenn vorn alles zu ist.'],
    vars: [['Leichter', '5 Pässe für einen Punkt'], ['Schwerer', 'Nur direkte Wandpässe zählen'], ['Bei 13 Kindern', 'Ein Joker spielt immer mit dem Team, das den Ball hat']],
    tip: 'Lass die Kinder laut zählen. Das hilft beim Mitdenken, und das Team ohne Ball hört genau, wann es Zeit wird.',
    legend: ['dot', 'pass']
  },
  {
    id: 'serienschuss', neu: '2026-12-20', cat: 'Torschuss', title: 'Serien-Schuss', sub: '5 Bälle, so schnell wie möglich', ort: ['Halle'], min: 10, anim: A_serienschuss,
    goal: 'Viele Abschlüsse in kurzer Zeit: 5 Bälle liegen im Halbkreis, das Kind schießt einen nach dem anderen. Wer trifft am häufigsten?',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Tor 6: 1 Torwart, 1 Schütze, 1 Balljunge, 3 warten'], ['Material', 'Handballtore, 10 Bälle, 10 Hütchen als Ballplätze']],
    steps: ['5 Bälle liegen im Halbkreis etwa 9 m vor dem Tor, jeder auf einem Hütchen-Platz.', 'Auf Pfiff läuft der Schütze von Ball zu Ball und schießt jeden direkt aufs Tor.', 'Der Balljunge legt danach die Bälle wieder auf die Plätze. Der nächste Schütze startet.', 'Jedes Kind zählt seine Treffer. Wer hat am Ende die beste Serie? Torwart wechselt alle 2 Durchgänge.'],
    rounds: [['R1', 'Innenseite'], ['R2', 'Spann'], ['R3', 'schwacher Fuß'], ['R4', 'Zeit: alle 5 in 15 Sekunden']],
    coaching: ['Vor jedem Schuss kurz hochschauen: Wo steht der Torwart gerade?', 'Standbein neben den Ball, Fußspitze runter beim Spannstoß.', 'Nach dem Schuss sofort weiter, nicht dem Ball hinterherschauen.'],
    vars: [['Leichter', 'Nur 3 Bälle, näher am Tor'], ['Schwerer', 'Jeder Ball muss in eine andere Ecke'], ['Wettkampf', 'Beide Tore gegeneinander: Rot gegen Blau']],
    tip: 'Wechsle den Torwart oft und lobe ihn laut, wenn er hält. Dann wollen alle mal ins Tor, und niemand ist nur Zielscheibe.',
    legend: ['dot', 'run', 'shot']
  },
  {
    id: 'zurufschuss', neu: '2026-12-20', cat: 'Torschuss', title: 'Links oder rechts?', sub: 'Annahme auf Zuruf, dann Abschluss', ort: ['Halle'], min: 12, anim: A_zurufschuss,
    goal: 'Erst bei der Annahme fällt die Entscheidung: Du rufst eine Seite, das Kind nimmt den Ball in diese Richtung mit und schließt ab.',
    org: [['Feld', 'ganze Halle, beide Tore'], ['Kinder', '2 Torhüter, 10 Kinder in einer Reihe an der Mittellinie'], ['Material', 'Handballtore, alle Bälle beim Trainer']],
    steps: ['Die Kinder warten in einer Reihe an der Mittellinie. Du stehst mit den Bällen an der Seitenlinie gegenüber.', 'Das erste Kind läuft zur Hallenmitte, du passt ihm flach in den Fuß.', 'Kurz vor der Annahme rufst du „Links!“ oder „Rechts!“. Das Kind nimmt den Ball mit dem ersten Kontakt zu dieser Seite mit.', 'Dann dribbelt es aufs Tor und schießt. Ball holen, hinten anstellen. Die Torhüter wechseln alle 3 Minuten.'],
    rounds: [['R1', 'Ruf früh'], ['R2', 'Ruf erst bei der Annahme'], ['R3', 'Handzeichen statt Ruf'], ['R4', 'mit Verfolger aus der Reihe']],
    coaching: ['Offen zum Ball stehen, dann klappt die Annahme zu beiden Seiten.', 'Der erste Kontakt geht gleich in die neue Richtung, nicht stoppen.', 'Nach drei, vier Kontakten abschließen, nicht bis vors Tor dribbeln.'],
    vars: [['Leichter', 'Ball erst stoppen, dann drehen'], ['Schwerer', 'Das nächste Kind startet als Verteidiger hinterher'], ['Wettkampf', 'Rot gegen Blau: Treffer zählen']],
    tip: 'Ruf nicht immer abwechselnd, sonst raten die Kinder. Zweimal hintereinander dieselbe Seite bringt Spannung rein.',
    legend: ['dot', 'pass', 'drib', 'shot']
  },
  {
    id: 'huetchenball', neu: '2026-12-20', cat: 'Spielform', title: 'Hütchen-Ball', sub: '4 gegen 4 auf je 3 Hütchen', ort: ['Halle', 'Platz'], min: 12, anim: A_huetchenball,
    goal: 'Genau passen und schießen im Spiel: Jedes Team schützt 3 Hütchen und will die Hütchen der anderen treffen.',
    org: [['Feld', 'je Hallenhälfte 20 × 20 m'], ['Kinder', 'je Hälfte 4 gegen 4, kein Torwart'], ['Material', '20 Hütchen (8 fürs Feld, 12 als Ziele), 2 Bälle, Leibchen']],
    steps: ['An jeder Grundlinie stehen 3 Hütchen. Um jedes Hütchen ist ein Halbkreis von 1 m, den niemand betreten darf.', 'Gespielt wird 4 gegen 4. Wer ein Hütchen der anderen mit dem Ball trifft, holt einen Punkt.', 'Das getroffene Hütchen bleibt liegen. Sind alle 3 Hütchen eines Teams umgefallen, werden alle wieder aufgestellt.', 'Nach einem Treffer spielt das andere Team von der eigenen Grundlinie los. Spiele à 4 Minuten.'],
    rounds: [['R1', 'frei'], ['R2', 'Treffer nur nach einem Pass'], ['R3', 'Treffer mit schwachem Fuß zählt doppelt'], ['R4', 'Finale']],
    coaching: ['Flach und genau schießen, nicht fest. Das Hütchen ist klein.', 'Seitenwechsel: Ist ein Hütchen bewacht, ist ein anderes frei.', 'Verteidigen: Jeder schützt den Weg zu einem Hütchen.'],
    vars: [['Leichter', 'Hohe Hütchen oder Kegel als Ziel'], ['Schwerer', '2 Hütchen pro Team'], ['Bei 13 Kindern', 'Ein Joker spielt immer mit dem Team, das den Ball hat']],
    tip: 'Zähl die Hütchen laut mit, die noch stehen: „Blau hat nur noch eins!“ Das spornt beide Teams an.',
    legend: ['dot', 'pass', 'shot']
  },
  {
    id: 'drucksichern', neu: '2026-12-25', cat: 'Spielform', title: 'Druck und Sichern', sub: '2 gegen 2: einer geht drauf, einer hilft', ort: ['Halle'], min: 12, anim: A_drucksichern,
    goal: 'Zu zweit verteidigen: Wer näher am Ball ist, macht Druck. Der Partner sichert schräg dahinter. Wandert der Ball, tauschen beide die Aufgaben.',
    org: [['Feld', 'je Hallenhälfte ein Tor, Start an der Mittellinie'], ['Kinder', 'je Hälfte 3 Rot und 3 Blau: Blau stellt Torwart und 2 Verteidiger'], ['Material', 'Handballtore, 4 Hütchen als Startmarken, Bälle beim Trainer, Leibchen']],
    steps: ['Zwei Rote stehen an der Mittellinie auf den Startmarken, 8 m auseinander. Der dritte Rote wartet an der Seite.', 'Zwei Blaue stehen neben ihrem Tor, der dritte Blaue ist Torwart.', 'Du passt zu einem Roten. Rot greift 2 gegen 2 aufs Tor an, Blau läuft sofort raus.', 'Der Blaue, der näher am Ball ist, macht Druck. Der andere stellt sich schräg dahinter und sichert. Nach jedem Pass tauschen die beiden.', 'Tor für Rot ist 1 Punkt. Erobert Blau den Ball und dribbelt über die Mittellinie, gibt es 1 Punkt für Blau.', 'Nach jedem Angriff kommt der wartende Rote für den Schützen rein. Alle 3 Minuten tauschen Rot und Blau, der Torwart wechselt jedes Mal.'],
    rounds: [['R1', 'Rot im Gehtempo, Blau übt die Wege'], ['R2', 'volles Tempo'], ['R3', 'Rot hat nur 8 Sekunden'], ['R4', 'Finale: Ballgewinn zählt 2 Punkte']],
    coaching: ['Der Nähere geht drauf: schnell anlaufen, abbremsen, seitlich stellen.', 'Der Zweite steht schräg hinter dem Partner, etwa 3 Schritte entfernt. Kommt Rot vorbei, ist er sofort da.', 'Pass gespielt? Laut „Ich!“ rufen und die Aufgaben tauschen.'],
    vars: [['Leichter', 'Rot darf nur einmal passen'], ['Schwerer', '3 gegen 2: Der wartende Rote spielt mit'], ['Bande', 'Rot darf über die Wand passen'], ['Bei 13 Kindern', 'Bei Rot wartet ein Kind mehr an der Seite']],
    tip: 'Lass die Kinder laut sprechen. Der Druckmacher ruft „Ich!“, der Sichernde ruft „Hinter dir!“. Wer redet, verteidigt besser, und du hörst sofort, ob die Aufgaben klar sind.',
    legend: ['dot', 'pass', 'run', 'drib']
  },
  {
    id: 'haltdurch', neu: '2026-12-25', cat: '1 gegen 1', title: 'Halt durch!', sub: 'Allein gegen zwei, bis Hilfe kommt', ort: ['Halle'], min: 12, anim: A_haltdurch,
    goal: 'Ein Verteidiger allein gegen zwei Angreifer: Er springt nicht rein, sondern bremst den Angriff, bis sein Partner zurück ist. Dann holen sich beide zusammen den Ball.',
    org: [['Feld', 'je Hallenhälfte ein Tor'], ['Kinder', 'je Hälfte 3 Rot und 3 Blau: Blau stellt Torwart, Verteidiger und Helfer'], ['Material', 'Handballtore, 6 Hütchen (je Hälfte 2 Startmarken und 1 Wendehütchen), Bälle, Leibchen']],
    steps: ['Zwei Rote starten mit einem Ball an der Mittellinie. Der dritte Rote wartet an der Seite.', 'Der blaue Verteidiger steht 9 m vor dem Tor, der Torwart im Tor. Der blaue Helfer steht an der Mittellinie zwischen den Roten.', 'Auf Pfiff greift Rot an. Der Helfer läuft zuerst um das Wendehütchen 1 m hinter der Mittellinie und sprintet dann zurück.', 'Bis dahin ist der Verteidiger allein. Er läuft rückwärts, bleibt zwischen Ball und Tor und stellt den Pass zum zweiten Roten zu.', 'Tor für Rot ist 1 Punkt. Erobert Blau den Ball und dribbelt über die Mittellinie, gibt es 1 Punkt für Blau. Braucht Rot länger als 10 Sekunden, auch.', 'Nach jedem Angriff kommt der wartende Rote rein. Blau wechselt alle 2 Minuten die Rollen, nach 6 Minuten tauschen Rot und Blau.'],
    rounds: [['R1', 'Helfer startet ohne Wendehütchen'], ['R2', 'mit Wendehütchen'], ['R3', 'Rot hat nur 7 Sekunden'], ['R4', 'Finale: Ballgewinn zählt 2 Punkte']],
    coaching: ['Allein? Nicht reinspringen. Lauf rückwärts und gewinn Zeit, bis dein Partner da ist.', 'Stell dich so, dass du den Ballführer bremst und den Pass zum anderen zustellst. Knie tief, Blick auf den Ball.', 'Helfer: Volles Tempo zurück und laut „Bin da!“ rufen. Dann geht der Erste drauf und du sicherst.'],
    vars: [['Leichter', 'Wendehütchen direkt auf der Mittellinie'], ['Schwerer', 'Wendehütchen 3 m hinter der Mittellinie'], ['Bande', 'Rot darf über die Wand passen, Blau muss auch diesen Weg zustellen'], ['Bei 13 Kindern', 'Bei Rot wartet ein Kind mehr an der Seite']],
    tip: 'Zähl laut die Sekunden mit. Die Kinder merken schnell: Jede Sekunde, die der Verteidiger rausholt, hilft Blau. So wird Bremsen genauso cool wie Ballerobern.',
    legend: ['dot', 'pass', 'run', 'drib']
  }

];

export const drillById = id => DRILLS.find(d => d.id === id);
