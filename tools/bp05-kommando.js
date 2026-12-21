// BP-05 "Kommando-Ebene": 12 x 26 Fundamente (96 x 208 m), 56 m hoch. Oberstes Segment unter dem Dach.
// Space-Elevator-Flaeche (offener Schacht nach oben), HUB-Flaeche, Werkstatt, Blueprint-Designer-Halle
// hinter einer Fensterfront, 2 Lager. Eigener 4 m starker Betonboden mit eigener Markierung.
// HUB, Space Elevator und Blueprint Designer duerfen nicht in Blueprints: dafuer gibt es markierte Flaechen.
// Erzeugt blueprints/NeonTower_05_Kommando.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const { buildCores, SIGN_OFF } = require('./segment');
const E = require('./etage');

const { NX, NY, CELL, cx, cy, ex, ey, HX, HY } = E;
const COURSES = 14;
const HEIGHT = COURSES * 400; // 56 m
const FLOOR = 400; // Oberkante Betonboden = Hoehe des ersten Rampenpodests

const bp = new Blueprint('NeonTower_05_Kommando');

// ------------------------------------------------------------------ Grundriss (jx 1..24, jy 1..10)
const rect = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
const inR = (r, jx, jy) => jx >= r.x0 && jx <= r.x1 && jy >= r.y0 && jy <= r.y1;
const AREAS = {
  SE: rect(7, 13, 1, 7), // Space Elevator 54 x 54 m -> 56 x 56 m
  HUB: rect(22, 24, 1, 6), // 24 x 48 m
  DESIGNER: rect(16, 21, 1, 6), // Blueprint Designer Mk3: 48 x 48 m
  WERKSTATT: rect(1, 5, 6, 8), // 40 x 24 m, hier kommt BP-05b hin
  'LAGER W': rect(1, 5, 1, 2),
  'LAGER O': rect(15, 19, 7, 8),
};
const WINDOW = { x0: 15, x1: 21 }; // Fensterfront in der Frontwand (jy 0), 56 m breit
const WINDOW_COURSES = [1, 12]; // Glas von +4 m bis +52 m
// Wege: [Zellen, Muster-Drehung]
const PATHS = [
  ...range(1, 5).map((jx) => [jx, 5, 0]), // vom Rampenkern West zum Quergang
  ...range(1, 8).map((jy) => [6, jy, 1]), // Quergang West
  ...range(1, 8).map((jy) => [14, jy, 1]), // Quergang Mitte (zwischen Space Elevator und Designer)
  ...range(7, 13).map((jx) => [jx, 8, 0]), // Vorplatz Space Elevator
  ...range(1, 6).map((jy) => [15, jy, 1]), // Seitengang Designer-Halle
  ...range(1, 24).flatMap((jx) => [[jx, 9, 0], [jx, 10, 0]]), // Hauptgang Sued (16 m)
];
const SPLITS = new Set(['6,5', '6,8', '14,8', '6,9', '14,9']);
function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }

const isCore = E.isCore, isDist = E.isDist;
function floorPattern(jx, jy) {
  if (isDist(jx, jy) || inR(AREAS.SE, jx, jy) || inR(AREAS.HUB, jx, jy)) return { pattern: 'Zones/ZoneFull', patternRotation: 0 };
  const p = PATHS.find(([x, y]) => x === jx && y === jy);
  if (p) return SPLITS.has(`${jx},${jy}`) ? { pattern: 'Pathways/PathSplit', patternRotation: 0 } : { pattern: 'Pathways/PathStraight', patternRotation: p[2] };
  for (const id of ['DESIGNER', 'WERKSTATT', 'LAGER W', 'LAGER O']) {
    const z = AREAS[id];
    if (!inR(z, jx, jy)) continue;
    if (jy === z.y0) return { pattern: 'Zones/ZoneLine', patternRotation: 0 };
    if (jy === z.y1) return { pattern: 'Zones/ZoneLine', patternRotation: 2 };
    if (jx === z.x0) return { pattern: 'Zones/ZoneLine', patternRotation: 3 };
    if (jx === z.x1) return { pattern: 'Zones/ZoneLine', patternRotation: 1 };
    return {};
  }
  throw new Error(`Zelle ${jx},${jy} ohne Zuordnung`);
}

// ------------------------------------------------------------------ Massive Aussenwand mit Fensterfront
const inWindow = (jx, jy) => jy === 0 && jx >= WINDOW.x0 && jx <= WINDOW.x1;
for (let jx = 0; jx < NX; jx++) {
  for (let jy = 0; jy < NY; jy++) {
    if (!E.ring(jx, jy)) continue;
    for (let k = 0; k < COURSES; k++) {
      const top = (k + 1) * 400;
      if (inWindow(jx, jy) && k >= WINDOW_COURSES[0] && k <= WINDOW_COURSES[1]) continue;
      // unterste Lage hinter dem Fenster = Laufgang an der Glasfront
      const opts = inWindow(jx, jy) && k === 0 ? { pattern: 'Pathways/PathStraight', patternRotation: 0 } : {};
      bp.foundation('foundation4', cx(jx), cy(jy), top, opts);
    }
  }
}
// Fensterfront aus Beton-Fensterwaenden, aussen buendig mit der Fassade
for (let jx = WINDOW.x0; jx <= WINDOW.x1; jx++) {
  for (let k = WINDOW_COURSES[0]; k <= WINDOW_COURSES[1]; k++) bp.wall('wallWindow', cx(jx), -HY + 30, k * 400, 'X');
}

// ------------------------------------------------------------------ Boden: 4 m Beton, eigene Markierung
for (let jx = 1; jx < NX - 1; jx++) {
  for (let jy = 1; jy < NY - 1; jy++) {
    if (isCore(jx, jy)) continue; // Kern: Rampen von 0 m, erstes Podest auf Bodenhoehe
    bp.foundation('foundation4', cx(jx), cy(jy), FLOOR, floorPattern(jx, jy));
  }
}

// ------------------------------------------------------------------ Decke = Boden fuers Dach (BP-06)
// Ueber dem Space Elevator bleibt ein 56 x 56 m Schacht offen (er ist 118 m hoch).
for (let jx = 1; jx < NX - 1; jx++) {
  for (let jy = 1; jy < NY - 1; jy++) {
    if (E.coreHole(jx, jy) || inR(AREAS.SE, jx, jy)) continue;
    let opts = {};
    const se = AREAS.SE;
    if (jy === se.y1 + 1 && jx >= se.x0 && jx <= se.x1) opts = { pattern: 'Zones/ZoneLine', patternRotation: 0 };
    else if (jx === se.x0 - 1 && jy >= se.y0 && jy <= se.y1) opts = { pattern: 'Zones/ZoneLine', patternRotation: 1 };
    else if (jx === se.x1 + 1 && jy >= se.y0 && jy <= se.y1) opts = { pattern: 'Zones/ZoneLine', patternRotation: 3 };
    bp.foundation('foundation1', cx(jx), cy(jy), HEIGHT, opts);
  }
}

// ------------------------------------------------------------------ Rampenkerne (14 Rampen bis aufs Dach)
buildCores(bp, COURSES, { signs: false });
// B und C liegen 4 m unter dem Boden (Ankunft von unten): Gelaender an den Kanten
for (const c of E.CORES) {
  const west = c.name === 'WEST';
  if (west) {
    for (const dx of [1, 2]) {
      bp.railing(cx(c.jx0 + dx), ey(c.jy0) - 25, FLOOR, 'X'); // Nordkante R1/B
      bp.railing(cx(c.jx0 + dx), ey(c.jy0 + 2) + 25, FLOOR, 'X'); // Suedkante R2/C
    }
    for (const dy of [0, 1]) bp.railing(ex(c.jx0 + 3) + 25, cy(c.jy0 + dy), FLOOR, 'Y'); // Ostkante B/C
  } else {
    for (const dx of [1, 2]) {
      bp.railing(cx(c.jx0 + dx), ey(c.jy0) - 25, FLOOR, 'X');
      bp.railing(cx(c.jx0 + dx), ey(c.jy0 + 2) + 25, FLOOR, 'X');
    }
  }
}

// ------------------------------------------------------------------ Neon-Fassade
const lbl = (pos, facing, o = {}) => bp.sign('label', pos, facing, o);
// Front (-Y) mit Fensterfront, Rueckseite (+Y) mit Billboard
for (const side of [-1, 1]) {
  const face = side * HY + side * SIGN_OFF;
  const out = side < 0 ? '-Y' : '+Y';
  for (const sx of [-8000, -2400, 2400, 8000]) {
    for (let c = 0; c < COURSES; c++) {
      const inWin = side < 0 && sx > ex(WINDOW.x0) && sx < ex(WINDOW.x1 + 1);
      if (inWin && c >= WINDOW_COURSES[0] && c <= WINDOW_COURSES[1]) continue;
      lbl({ x: sx, y: face, z: c * 400 + 200 }, out, { vertical: true });
    }
  }
  if (side > 0) bp.sign('huge', { x: 0, y: face, z: 4000 }, out, { text: 'NEON TOWER', fg: PALETTE.anthrazit });
}
// Leuchtrahmen um die Fensterfront
{
  const x0 = ex(WINDOW.x0), x1 = ex(WINDOW.x1 + 1);
  const zBot = WINDOW_COURSES[0] * 400, zTop = (WINDOW_COURSES[1] + 1) * 400;
  for (let x = x0 + 200; x < x1; x += 400) {
    lbl({ x, y: -HY - SIGN_OFF, z: zTop + 25 }, '-Y');
    lbl({ x, y: -HY - SIGN_OFF, z: zBot - 25 }, '-Y');
  }
  for (let c = WINDOW_COURSES[0]; c <= WINDOW_COURSES[1]; c++) {
    lbl({ x: x0 - 25, y: -HY - SIGN_OFF, z: c * 400 + 200 }, '-Y', { vertical: true });
    lbl({ x: x1 + 25, y: -HY - SIGN_OFF, z: c * 400 + 200 }, '-Y', { vertical: true });
  }
}
// Seiten: 3 Streifen
for (const side of [-1, 1]) {
  const out = side < 0 ? '-X' : '+X';
  for (const sy of [-2400, 0, 2400]) {
    for (let c = 0; c < COURSES; c++) lbl({ x: side * (HX + SIGN_OFF), y: sy, z: c * 400 + 200 }, out, { vertical: true });
  }
}
// Krone: umlaufendes Magenta-Band an der Oberkante, etwas vor den Streifen
const CROWN = SIGN_OFF + 25;
for (const side of [-1, 1]) {
  for (let x = -HX + 200; x < HX; x += 400) lbl({ x, y: side * (HY + CROWN), z: HEIGHT - 50 }, side < 0 ? '-Y' : '+Y');
  for (let y = -HY + 200; y < HY; y += 400) lbl({ x: side * (HX + CROWN), y, z: HEIGHT - 50 }, side < 0 ? '-X' : '+X');
}
// Eckpfeiler mit Positionslicht
for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
  for (let c = 0; c < COURSES; c++) bp.pillar(sx * HX, sy * HY, c * 400);
  bp.sign('tiny', { x: sx * HX, y: sy * (HY + 200 + 15), z: HEIGHT - 100 }, sy < 0 ? '-Y' : '+Y');
  bp.sign('tiny', { x: sx * (HX + 200 + 15), y: sy * HY, z: HEIGHT - 100 }, sx < 0 ? '-X' : '+X');
}

// ------------------------------------------------------------------ Schilder an den Flaechen und Rampen
const info = (pos, facing, text, color = PALETTE.lila) =>
  lbl(pos, facing, { text, textAll: true, color, fg: color === PALETTE.lila ? '#FFFFFF' : PALETTE.anthrazit, emissive: color === PALETTE.lila ? 6 : 8 });
info({ x: cx(1), y: ey(5) + 15, z: FLOOR + 300 }, '+Y', 'RAMPE WEST ^ DACH'); // Ausgang D West, zum Weg hin
info({ x: cx(22), y: ey(9) - 15, z: FLOOR + 300 }, '+Y', 'RAMPE OST ^ DACH'); // Ausgang D Ost, zum Hauptgang hin

// ------------------------------------------------------------------ Strom
// Flaechen: Mast, Leuchtschild, Lampen. HUB, Space Elevator und Designer brauchen selbst keinen Strom,
// die Masten sind fuer das, was du dazubaust (Foerderbaender, Lifte, Lampen ...).
// Masten so gesetzt, dass kein Kabel durch die Flaechen von Space Elevator, Designer oder HUB laeuft.
const zoneDefs = [
  { id: 'WERKSTATT', mast: { x: ex(6) - 300, y: cy(7) }, face: '+X', text: 'WERKSTATT - BP 05B', lights: [[cx(2), cy(7)], [cx(4), cy(7)]] },
  { id: 'LAGER W', mast: { x: ex(6) - 300, y: ey(2) }, face: '+X', text: 'LAGER W - FREI', lights: [[cx(2), ey(2)], [cx(4), ey(2)]] },
  { id: 'SPACE ELEVATOR', mast: { x: ex(7) - 300, y: cy(4) }, face: '+X', text: 'SPACE ELEVATOR', lights: [] },
  { id: 'HUB', mast: { x: ex(22) - 100, y: ey(7) + 300 }, face: '-Y', text: 'HUB - HIER BAUEN', lights: [[cx(23), cy(6)], [cx(24), cy(3)]] },
  { id: 'DESIGNER', mast: { x: cx(15), y: ey(7) + 200 }, face: '-X', text: 'BLUEPRINT DESIGNER', lights: [[cx(15), cy(5)], [cx(15), cy(2)], [cx(15), cy(0), (WINDOW_COURSES[1] + 1) * 400]] },
  { id: 'LAGER O', mast: { x: cx(15), y: ey(9) - 300 }, face: '-X', text: 'LAGER O - FREI', lights: [[cx(16), ey(8)], [cx(18), ey(8)]] },
];
const OFF = { '+X': [120, 0], '-X': [-120, 0], '+Y': [0, 120], '-Y': [0, -120] };
const mastOf = {};
for (const z of zoneDefs) {
  const pos = { ...z.mast, z: FLOOR };
  const mast = bp.powerPole(pos);
  mastOf[z.id] = mast;
  const [ox, oy] = OFF[z.face];
  info({ x: pos.x + ox, y: pos.y + oy, z: FLOOR + 450 }, z.face, z.text, PALETTE.magenta);
  // Lampen haengen unter der Decke (am Fenstergang unter dem Sturz)
  for (const [lx, ly, lz = HEIGHT - 100] of z.lights) bp.wire(mast.conn[0], bp.ceilingLight({ x: lx, y: ly, z: lz }).conn[0]);
}

// Verteilerraeume: Verteilermast (Kabel zum Mast darunter) + 3 Priority Switches zum Hauptweg hin
const DIST = [
  { ...E.DIST[0], aisleDir: +1, switches: ['WERKSTATT', 'LAGER W', 'SPACE ELEVATOR'], lights: [[cx(6), cy(2)], [cx(6), cy(7)], [cx(3), ey(10)]] },
  { ...E.DIST[1], aisleDir: +1, switches: ['HUB', 'DESIGNER', 'LAGER O'], lights: [[cx(14), ey(8)], [cx(17), ey(10)], [cx(22), ey(10)]] },
];
const PRIO = { WERKSTATT: 1, 'LAGER W': 2, 'SPACE ELEVATOR': 3, HUB: 4, DESIGNER: 5, 'LAGER O': 6 };
for (const d of DIST) {
  const x0 = ex(d.jx0), y0 = ey(d.jy0);
  const midX = x0 + CELL, midY = y0 + CELL;
  const aisleY = d.aisleDir > 0 ? y0 + 2 * CELL - 250 : y0 + 250;
  const hub = bp.powerPole({ x: midX, y: midY - d.aisleDir * 300, z: FLOOR });
  d.switches.forEach((id, i) => {
    const sw = bp.prioritySwitch({ x: midX - 400 + i * 400, y: aisleY, z: FLOOR }, 0, `${id} - frei`, PRIO[id]);
    bp.wire(hub.conn[0], sw.conn[0]);
    bp.wire(sw.conn[1], mastOf[id].conn[0]);
  });
  for (const [lx, ly] of d.lights) bp.wire(hub.conn[0], bp.ceilingLight({ x: lx, y: ly, z: HEIGHT - 100 }).conn[0]);
  const facing = d.aisleDir > 0 ? '+Y' : '-Y';
  info({ x: midX, y: aisleY + d.aisleDir * 100, z: FLOOR + 600 }, facing, `VERTEILER ${d.name}`);
  info({ x: midX, y: aisleY + d.aisleDir * 100, z: FLOOR + 700 }, facing, 'KABEL ZUM MAST DARUNTER');
}

// ------------------------------------------------------------------ Schreiben
const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-05 Kommando-Ebene | 12x26 Fundamente (96x208 m), 56 m hoch, oberstes Segment | Flaechen fuer Space Elevator (offener Schacht), HUB, Blueprint Designer Mk3 hinter Fensterfront, Werkstatt (BP-05b), 2 Lager | 6 Priority Switches',
  dims: { x: NX, y: NY, z: 7 },
});
fs.writeFileSync(path.join(out, 'NeonTower_05_Kommando.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
