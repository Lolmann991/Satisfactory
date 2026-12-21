// BP-02 "Mittelteil Standard": 12 x 26 Fundamente (96 x 208 m), 24 m hoch, stapelbar.
// Steht auf der Dachplatte des Sockels oder auf einem anderen Segment (12 x 26).
// Erzeugt blueprints/NeonTower_02_Mittelteil.sbp + .sbpcfg und vorschau/mittelteil.json + turm.json
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const E = require('./etage');

const { NX, NY, CELL, cx, cy, ex, ey, HX, HY } = E;
const HEIGHT = 2400; // Segmenthoehe = Oberkante Decke
const COURSES = 6; // Wandlagen a 4 m

const bp = new Blueprint('NeonTower_02_Mittelteil');

// ------------------------------------------------------------------ Massive Aussenwand
// Ring aus flach gestapelten Betonfundamenten 8x8x4 m, 6 Lagen (0 bis 24 m), 8 m dick.
for (let jx = 0; jx < NX; jx++) {
  for (let jy = 0; jy < NY; jy++) {
    if (!E.ring(jx, jy)) continue;
    for (let k = 0; k < COURSES; k++) bp.foundation('foundation4', cx(jx), cy(jy), (k + 1) * 400);
  }
}

// ------------------------------------------------------------------ Decke = Boden des naechsten Segments
// Den eigenen Boden liefert die Decke darunter (Sockel-Dach oder Segment darunter).
for (let jx = 1; jx < NX - 1; jx++) {
  for (let jy = 1; jy < NY - 1; jy++) {
    if (E.coreHole(jx, jy)) continue;
    bp.foundation('foundation1', cx(jx), cy(jy), HEIGHT, E.pattern(jx, jy));
  }
}

// ------------------------------------------------------------------ Rampenkerne
// Zellen: A=(0,0) R1=(1,0) B=(2,0) / D=(0,1) R2=(1,1) C=(2,1).
// Man kommt bei B an (Loch in der Decke darunter ueber R1), geht nach C und steigt
// in 6 Rampen (24 m) wieder bis B. Jedes Segment endet so wie es beginnt, darum passt jede Reihenfolge.
for (const c of E.CORES) {
  const at = (dx, dy) => [cx(c.jx0 + dx), cy(c.jy0 + dy)];
  let level = 0;
  for (let k = 0; k < 6; k++) {
    if (k % 2 === 0) {
      bp.ramp(...at(1, 1), level, '-X'); // C -> D
      level += 400;
      for (const [dx, dy] of [[0, 1], [0, 0]]) if (level < HEIGHT) bp.foundation('foundation1', ...at(dx, dy), level, { pattern: 'Pathways/PathStraight', patternRotation: 1 });
    } else {
      bp.ramp(...at(1, 0), level, '+X'); // A -> B
      level += 400;
      for (const [dx, dy] of [[2, 0], [2, 1]]) if (level < HEIGHT) bp.foundation('foundation1', ...at(dx, dy), level, { pattern: 'Pathways/PathStraight', patternRotation: 1 });
    }
  }
  // Wegweiser an der unteren Rampe, zum Hauptgang hin lesbar
  const toAisle = c.jy0 + 1 < E.MAIN[0] ? '+Y' : '-Y';
  const [sx, sy] = at(2, toAisle === '+Y' ? 1 : 0);
  bp.sign('label', { x: sx, y: sy + (toAisle === '+Y' ? 385 : -385), z: 300 }, toAisle, { text: `RAMPE ${c.name} ^`, textAll: true, color: PALETTE.lila, emissive: 6, fg: '#FFFFFF' });
}

// ------------------------------------------------------------------ Neon-Fassade
const SIGN_OFF = 15;
for (const side of [-1, 1]) {
  // Front und Rueckseite: Lichtstreifen in der Flucht des Sockels + Panel-Band in der Mitte
  const face = side * HY;
  const out = side < 0 ? '-Y' : '+Y';
  for (const sx of [-2400, 2400, -8000, 8000]) {
    for (let c = 0; c < COURSES; c++) bp.sign('label', { x: sx, y: face + side * SIGN_OFF, z: c * 400 + 200 }, out, { vertical: true });
  }
  for (let jx = 10; jx <= 15; jx++) {
    for (const c of [1, 4]) bp.sign('large', { x: cx(jx), y: face + side * SIGN_OFF, z: c * 400 + 200 }, out, { color: PALETTE.lila, emissive: 5 });
  }
}
for (const side of [-1, 1]) {
  // Seiten: 3 Lichtstreifen, ebenfalls in der Flucht des Sockels
  const face = side * HX;
  const out = side < 0 ? '-X' : '+X';
  for (const sy of [-2400, 0, 2400]) {
    for (let c = 0; c < COURSES; c++) bp.sign('label', { x: face + side * SIGN_OFF, y: sy, z: c * 400 + 200 }, out, { vertical: true });
  }
}
// Eckpfeiler mit Positionslicht
for (const sx of [-1, 1]) {
  for (const sy of [-1, 1]) {
    for (let c = 0; c < COURSES; c++) bp.pillar(sx * HX, sy * HY, c * 400);
    bp.sign('tiny', { x: sx * HX, y: sy * (HY + 200 + 15), z: HEIGHT - 100 }, sy < 0 ? '-Y' : '+Y');
    bp.sign('tiny', { x: sx * (HX + 200 + 15), y: sy * HY, z: HEIGHT - 100 }, sx < 0 ? '-X' : '+X');
  }
}

// ------------------------------------------------------------------ Strom
const mastOf = {};
const label = (pos, facing, text, color = PALETTE.magenta) =>
  bp.sign('label', pos, facing, { text, textAll: true, color, fg: color === PALETTE.lila ? '#FFFFFF' : PALETTE.anthrazit, emissive: color === PALETTE.lila ? 6 : 8 });

// Bauzonen: Mast am Rand zum Hauptgang, Leuchtschild, 4 Deckenlampen am Zonen-Stromkreis
for (const z of E.ZONES) {
  const mx = Math.floor((z.x0 + z.x1) / 2) + 0.5;
  const my = z.row === 'N' ? z.y1 : z.y0;
  const dir = z.row === 'N' ? 1 : -1; // Richtung Hauptgang
  const pos = { x: (mx - (NX - 1) / 2) * CELL, y: cy(my) + dir * 300, z: 0 };
  const mast = bp.powerPole(pos);
  mastOf[z.id] = mast;
  label({ x: pos.x, y: pos.y + dir * 120, z: 450 }, dir > 0 ? '+Y' : '-Y', `ZONE ${z.id} - FREI`);
  for (const ax of [z.x0 + 2, z.x1 - 2]) for (const ay of [z.y0 + 1, z.y1 - 1]) {
    const light = bp.ceilingLight({ x: cx(ax), y: cy(ay), z: HEIGHT - 100 });
    bp.wire(mast.conn[0], light.conn[0]);
  }
}
// Lagerflaechen: Mast zum Quergang hin, 2 Deckenlampen
for (const s of E.STORES) {
  const dir = s.aisleSide === '+X' ? 1 : -1;
  const pos = { x: dir > 0 ? ex(s.x1 + 1) - 300 : ex(s.x0) + 300, y: ey(s.y0 + 1), z: 0 };
  const mast = bp.powerPole(pos);
  mastOf[s.id] = mast;
  label({ x: pos.x + dir * 120, y: pos.y, z: 450 }, s.aisleSide, `${s.id} - FREI`);
  for (const ax of [s.x0 + 1, s.x1 - 1]) {
    const light = bp.ceilingLight({ x: cx(ax), y: ey(s.y0 + 1), z: HEIGHT - 100 });
    bp.wire(mast.conn[0], light.conn[0]);
  }
}

// Verteilerraeume: Verteilermast (Steigleitung zum Segment darunter/darueber) + 3 Priority Switches
const SWITCH = { WEST: ['N1', 'S1', 'LAGER W'], OST: ['N2', 'S2', 'LAGER O'] };
const PRIO = { N1: 1, S1: 2, N2: 3, S2: 4, 'LAGER W': 5, 'LAGER O': 6 };
for (const d of E.DIST) {
  const x0 = ex(d.jx0), y0 = ey(d.jy0);
  const midX = x0 + CELL, midY = y0 + CELL;
  const aisleY = d.aisleDir > 0 ? y0 + 2 * CELL - 250 : y0 + 250;
  const hub = bp.powerPole({ x: midX, y: midY - d.aisleDir * 300, z: 0 });
  SWITCH[d.name].forEach((id, i) => {
    const tag = id.startsWith('LAGER') ? `${id} - frei` : `ZONE ${id} - frei`;
    const sw = bp.prioritySwitch({ x: midX - 400 + i * 400, y: aisleY, z: 0 }, 0, tag, PRIO[id]);
    bp.wire(hub.conn[0], sw.conn[0]);
    bp.wire(sw.conn[1], mastOf[id].conn[0]);
  });
  const facing = d.aisleDir > 0 ? '+Y' : '-Y';
  label({ x: midX, y: aisleY + d.aisleDir * 100, z: 600 }, facing, `VERTEILER ${d.name}`, PALETTE.lila);
  label({ x: midX, y: aisleY + d.aisleDir * 100, z: 700 }, facing, 'KABEL ZUM MAST DARUNTER', PALETTE.lila);
}

// ------------------------------------------------------------------ Schreiben
const root = path.join(__dirname, '..');
const res = bp.write(path.join(root, 'blueprints'), {
  description: 'Neon Tower BP-02 Mittelteil | 12x26 Fundamente (96x208 m), 24 m hoch, stapelbar auf Sockel oder Segment | massive Waende aus gestapelten Betonfundamenten, Carbonstahl, Neon-Streifen | 4 Bauzonen + 2 Lager mit Priority Switches, 2 Rampenkerne',
  dims: { x: NX, y: NY, z: 4 },
});
fs.writeFileSync(path.join(root, 'blueprints', 'NeonTower_02_Mittelteil.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));

// Vorschau: Mittelteil auf dem Sockel (innen) und Turm aus Sockel + 2 Mittelteilen (aussen)
const sockel = JSON.parse(fs.readFileSync(path.join(root, 'vorschau', 'sockel.json'), 'utf8'));
const shift = (parts, dz) => parts.map((p) => (p.k === 'wire' ? { ...p, a: { ...p.a, z: p.a.z + dz }, b: { ...p.b, z: p.b.z + dz } } : { ...p, z: p.z + dz }));
const BASE = sockel.size.z; // Dachplatte des Sockels
fs.writeFileSync(path.join(root, 'vorschau', 'mittelteil.json'), JSON.stringify({
  size: { x: NX * CELL, y: NY * CELL, z: BASE + HEIGHT },
  camera: { innen: { pos: [-140, 200, -165], look: [10, 24, 5], fov: 42 } },
  lightY: (BASE + HEIGHT) / 100 - 4,
  parts: [...sockel.parts, ...shift(bp.preview, BASE)],
}));
fs.writeFileSync(path.join(root, 'vorschau', 'turm.json'), JSON.stringify({
  size: { x: sockel.size.x, y: sockel.size.y, z: BASE + 2 * HEIGHT },
  camera: { aussen: { pos: [-170, 48, -205], look: [8, 30, 0], fov: 44 } },
  parts: [...sockel.parts, ...shift(bp.preview, BASE), ...shift(bp.preview, BASE + HEIGHT)],
}));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
