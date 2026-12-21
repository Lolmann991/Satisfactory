// BP-06 "Dach + Spitze": 12 x 26 Fundamente (96 x 208 m), Spitze 80 m hoch. Kommt auf die Kommando-Ebene (BP-05).
// Kein eigener Boden: das Dach ist die Decke von BP-05 (deren Markierung kommt aus tools/dach.js).
// Inhalt: Gelaender (Aussenkante, Schacht, Rampenausstiege), Spitze aus gestapelten Betonfundamenten
// und Pfeilern mit Neon, 5 Dachzonen mit Masten und Priority Switches, Wegweiser.
// Erzeugt blueprints/NeonTower_06_Dach.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const { SIGN_OFF } = require('./segment');
const E = require('./etage');
const D = require('./dach');

const { NX, NY, CELL, cx, cy, ex, ey, HX, HY } = E;
const SE_TOP = 6600; // Space Elevator: 118 m ab Boden BP-05 (+4 m) = 66 m ueber dem Dach

const bp = new Blueprint('NeonTower_06_Dach');
const lbl = (pos, facing, o = {}) => bp.sign('label', pos, facing, o);
const info = (pos, facing, text, color = PALETTE.lila) =>
  lbl(pos, facing, { text, textAll: true, color, fg: color === PALETTE.lila ? '#FFFFFF' : PALETTE.anthrazit, emissive: color === PALETTE.lila ? 6 : 8 });

// ------------------------------------------------------------------ Gelaender
// Aussenkante der Promenade (Wandkrone)
for (let jx = 0; jx < NX; jx++) {
  bp.railing(cx(jx), -HY + 25, 0, 'X');
  bp.railing(cx(jx), HY - 25, 0, 'X');
}
for (let jy = 0; jy < NY; jy++) {
  bp.railing(-HX + 25, cy(jy), 0, 'Y');
  bp.railing(HX - 25, cy(jy), 0, 'Y');
}
// Rund um den Schacht des Space Elevators
{
  const s = D.SHAFT;
  for (let jx = s.x0; jx <= s.x1; jx++) {
    bp.railing(cx(jx), ey(s.y0) - 25, 0, 'X');
    bp.railing(cx(jx), ey(s.y1 + 1) + 25, 0, 'X');
  }
  for (let jy = s.y0; jy <= s.y1; jy++) {
    bp.railing(ex(s.x0) - 25, cy(jy), 0, 'Y');
    bp.railing(ex(s.x1 + 1) + 25, cy(jy), 0, 'Y');
  }
  // Warnschilder am Schacht, nach aussen lesbar
  info({ x: cx(10), y: ey(s.y1 + 1) + 40, z: 200 }, '+Y', 'SPACE ELEVATOR - SCHACHT', PALETTE.magenta);
  info({ x: ex(s.x0) - 40, y: cy(4), z: 200 }, '-X', 'SPACE ELEVATOR - SCHACHT', PALETTE.magenta);
  info({ x: ex(s.x1 + 1) + 40, y: cy(4), z: 200 }, '+X', 'SPACE ELEVATOR - SCHACHT', PALETTE.magenta);
}
// Rampenausstiege: Loch ueber der letzten Rampe (R1), offen nur zur Seite B (Ausstieg)
for (const c of E.CORES) {
  const hx = c.jx0 + 1, hy = c.jy0;
  bp.railing(cx(hx), ey(hy) - 25, 0, 'X');
  bp.railing(cx(hx), ey(hy + 1) + 25, 0, 'X');
  bp.railing(ex(hx) - 25, cy(hy), 0, 'Y');
  // Schild am Ausstieg (Seite B), von der Dachflaeche lesbar
  info({ x: ex(hx + 1) + 15, y: cy(hy), z: 250 }, '+X', `RAMPE ${c.name} v NACH UNTEN`);
}

// ------------------------------------------------------------------ Spitze
// Stufe 1: 4 x 4 Fundamente, 4 Lagen (16 m) / Stufe 2: 2 x 2, 6 Lagen (bis 40 m) / Stufe 3: Pfeilersaeule bis 80 m
const S = D.SPIRE;
const mx = (ex(S.x0) + ex(S.x1 + 1)) / 2, my = (ey(S.y0) + ey(S.y1 + 1)) / 2; // Mitte der Spitze
const STAGES = [
  { x0: S.x0, x1: S.x1, y0: S.y0, y1: S.y1, z0: 0, courses: 4, strips: [-1200, 0, 1200] },
  { x0: S.x0 + 1, x1: S.x1 - 1, y0: S.y0 + 1, y1: S.y1 - 1, z0: 1600, courses: 6, strips: [0] },
];
for (const st of STAGES) {
  for (let jx = st.x0; jx <= st.x1; jx++) for (let jy = st.y0; jy <= st.y1; jy++) {
    for (let k = 0; k < st.courses; k++) bp.foundation('foundation4', cx(jx), cy(jy), st.z0 + (k + 1) * 400);
  }
  const fx0 = ex(st.x0), fx1 = ex(st.x1 + 1), fy0 = ey(st.y0), fy1 = ey(st.y1 + 1);
  const zTop = st.z0 + st.courses * 400;
  const faces = [
    { out: '-Y', at: (u, z) => ({ x: mx + u, y: fy0 - SIGN_OFF, z }), w: fx1 - fx0 },
    { out: '+Y', at: (u, z) => ({ x: mx + u, y: fy1 + SIGN_OFF, z }), w: fx1 - fx0 },
    { out: '-X', at: (u, z) => ({ x: fx0 - SIGN_OFF, y: my + u, z }), w: fy1 - fy0 },
    { out: '+X', at: (u, z) => ({ x: fx1 + SIGN_OFF, y: my + u, z }), w: fy1 - fy0 },
  ];
  for (const f of faces) {
    // senkrechte Magenta-Streifen
    for (const u of st.strips) for (let k = 0; k < st.courses; k++) lbl(f.at(u, st.z0 + k * 400 + 200), f.out, { vertical: true });
    // Leuchtband an der Oberkante der Stufe (etwas davor, damit es die Streifen nicht schneidet)
    for (let u = -f.w / 2 + 200; u < f.w / 2; u += 400) {
      const p = f.at(u, zTop - 25);
      if (f.out.endsWith('Y')) p.y += (f.out === '-Y' ? -25 : 25); else p.x += (f.out === '-X' ? -25 : 25);
      lbl(p, f.out);
    }
  }
}
// Stufe 3: Saeule aus Betonpfeilern 4 x 4 m in der Mitte, von 40 m bis 80 m
const P0 = 4000, PILLARS = 10;
for (let k = 0; k < PILLARS; k++) bp.pillar(mx, my, P0 + k * 400);
for (const [out, dx, dy] of [['-Y', 0, -1], ['+Y', 0, 1], ['-X', -1, 0], ['+X', 1, 0]]) {
  for (let k = 0; k < PILLARS; k++) lbl({ x: mx + dx * (200 + SIGN_OFF), y: my + dy * (200 + SIGN_OFF), z: P0 + k * 400 + 200 }, out, { vertical: true });
  // Positionslichter an der Spitze
  bp.sign('tiny', { x: mx + dx * (200 + SIGN_OFF), y: my + dy * (200 + SIGN_OFF), z: P0 + PILLARS * 400 - 60 }, out);
}

// ------------------------------------------------------------------ Strom: Dachverteiler ueber denen von BP-05
// Verteilermast steht genau ueber dem von BP-05 (Kabel ca. 52 m senkrecht durch die Halle).
const MASTS = {
  'DACH W': { pos: { x: ex(6) - 300, y: ey(8) }, face: '+X' },
  'DACH S': { pos: { x: ex(7) + 300, y: ey(9) + 300 }, face: '-Y' },
  'DACH NO': { pos: { x: ex(20), y: ey(3) - 300 }, face: '+Y' },
  'DACH O': { pos: { x: ex(20) + 300, y: ey(5) }, face: '-X' },
  'DACH SO': { pos: { x: ex(20) + 400, y: ey(9) + 300 }, face: '-Y' },
};
const OFF = { '+X': [120, 0], '-X': [-120, 0], '+Y': [0, 120], '-Y': [0, -120] };
const mastOf = {};
for (const [id, m] of Object.entries(MASTS)) {
  const pos = { ...m.pos, z: 0 };
  mastOf[id] = bp.powerPole(pos);
  const [ox, oy] = OFF[m.face];
  info({ x: pos.x + ox, y: pos.y + oy, z: 450 }, m.face, `ZONE ${id} - FREI`, PALETTE.magenta);
}
const DIST = [
  { ...E.DIST[0], switches: ['DACH W', 'DACH S'] },
  { ...E.DIST[1], switches: ['DACH NO', 'DACH O', 'DACH SO'] },
];
const PRIO = { 'DACH W': 1, 'DACH S': 2, 'DACH NO': 3, 'DACH O': 4, 'DACH SO': 5 };
for (const d of DIST) {
  const x0 = ex(d.jx0), y0 = ey(d.jy0);
  const midX = x0 + CELL, midY = y0 + CELL;
  const aisleY = y0 + 2 * CELL - 250; // Schalter an der Suedkante, wie in BP-05
  const hub = bp.powerPole({ x: midX, y: midY - 300, z: 0 });
  d.switches.forEach((id, i) => {
    const sw = bp.prioritySwitch({ x: midX - 400 + i * 400, y: aisleY, z: 0 }, 0, `${id} - frei`, PRIO[id]);
    bp.wire(hub.conn[0], sw.conn[0]);
    bp.wire(sw.conn[1], mastOf[id].conn[0]);
  });
  info({ x: midX, y: aisleY + 100, z: 600 }, '+Y', `VERTEILER DACH ${d.name}`);
  info({ x: midX, y: aisleY + 100, z: 700 }, '+Y', 'KABEL ZUM MAST DARUNTER');
}

// ------------------------------------------------------------------ Schreiben
const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-06 Dach + Spitze | 12x26 Fundamente (96x208 m), Spitze 80 m | auf die Kommando-Ebene (BP-05) | Spitze aus gestapelten Betonfundamenten und Pfeilern mit Neon | Gelaender, Schacht fuer den Space Elevator | 5 Dachzonen mit Priority Switches',
  dims: { x: NX, y: NY, z: 10 },
});
fs.writeFileSync(path.join(out, 'NeonTower_06_Dach.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res, 'Space Elevator Oberkante ueber Dach:', SE_TOP / 100, 'm');
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
