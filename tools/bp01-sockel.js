// BP-01 "Sockel": 14 x 28 Fundamente (112 x 224 m), 24 m hoch, massive Aussenwand aus gestapelten Fundamenten.
// Erzeugt blueprints/NeonTower_01_Sockel.sbp + .sbpcfg und vorschau/sockel.json
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const ETAGE = require('./etage');

const NX = 28, NY = 14; // Zellen entlang X (Front/Rueckseite) und Y (Seiten)
const CELL = 800;
const FLOOR = 400; // Oberkante Fundamentblock
const ROOF = 2400; // Oberkante Dachplatte
const COURSES = 5; // Wandreihen a 4 m
const cx = (ix) => (ix - (NX - 1) / 2) * CELL;
const cy = (iy) => (iy - (NY - 1) / 2) * CELL;
const ex = (ix) => (ix - NX / 2) * CELL; // linke Kante der Zelle ix
const ey = (iy) => (iy - NY / 2) * CELL;
const HX = (NX / 2) * CELL, HY = (NY / 2) * CELL;

const bp = new Blueprint('NeonTower_01_Sockel');

// ------------------------------------------------------------------ Raster
const ENTR = [13, 14]; // Eingaenge vorne (iy=0) und hinten (iy=13)
const GLASS = [11, 12, 15, 16]; // leuchtende Glasfront neben dem Eingang
const ring = (ix, iy) => ix === 0 || iy === 0 || ix === NX - 1 || iy === NY - 1;
const mainAisle = (iy) => iy === 6 || iy === 7;
const crossAisle = (ix) => [7, 13, 14, 20].includes(ix); // Quergaenge + Eingangsgang (13/14)

// Rampen-Kerne (2 x 3 Zellen) und Verteilerraeume (2 x 2 Zellen)
const CORES = [
  { name: 'WEST', ix0: 2, iy0: 4 },
  { name: 'OST', ix0: 23, iy0: 8 },
];
const DIST = [
  { name: 'WEST', ix0: 5, iy0: 4, aisleDir: +1, feedSide: '-X' },
  { name: 'OST', ix0: 21, iy0: 8, aisleDir: -1, feedSide: '+X' },
];
const inRect = (ix, iy, r, w, h) => ix >= r.ix0 && ix < r.ix0 + w && iy >= r.iy0 && iy < r.iy0 + h;
const isCore = (ix, iy) => CORES.some((c) => inRect(ix, iy, c, 3, 2));
const isDist = (ix, iy) => DIST.some((d) => inRect(ix, iy, d, 2, 2));

// Bauzonen: N = iy 1..5, S = iy 8..12; X-Bereiche getrennt durch Quergaenge
const XR = [[1, 6], [8, 12], [15, 19], [21, 26]];
const ZONES = [];
for (const [row, y0, y1] of [['N', 1, 5], ['S', 8, 12]]) {
  XR.forEach(([x0, x1], i) => ZONES.push({ id: `${row}${i + 1}`, x0, x1, y0, y1, row }));
}
const zoneOf = (ix, iy) => ZONES.find((z) => ix >= z.x0 && ix <= z.x1 && iy >= z.y0 && iy <= z.y1);

// ------------------------------------------------------------------ Boden (Fundamentblock 4 m)
for (let ix = 0; ix < NX; ix++) {
  for (let iy = 0; iy < NY; iy++) {
    const x = cx(ix), y = cy(iy);
    const entrance = ENTR.includes(ix) && (iy === 0 || iy === NY - 1);
    if (entrance) {
      bp.ramp(x, y, 0, iy === 0 ? '+Y' : '-Y'); // Eingangsrampe vom Gelaende auf 4 m
      continue;
    }
    let pattern = null, rot = 0;
    if (ring(ix, iy)) {
      pattern = null; // hier steht die massive Wand
    } else if (isCore(ix, iy) || isDist(ix, iy)) {
      pattern = 'Zones/ZoneFull';
    } else if (mainAisle(iy)) {
      pattern = crossAisle(ix) ? 'Pathways/PathSplit' : 'Pathways/PathStraight';
    } else if (crossAisle(ix)) {
      pattern = 'Pathways/PathStraight';
      rot = 1;
    } else {
      const z = zoneOf(ix, iy);
      if (z) {
        // Zonenrand markieren, Innenflaeche bleibt frei
        if (iy === z.y0) { pattern = 'Zones/ZoneLine'; rot = 0; }
        else if (iy === z.y1) { pattern = 'Zones/ZoneLine'; rot = 2; }
        else if (ix === z.x0) { pattern = 'Zones/ZoneLine'; rot = 3; }
        else if (ix === z.x1) { pattern = 'Zones/ZoneLine'; rot = 1; }
      }
    }
    bp.foundation('foundation4', x, y, FLOOR, { pattern, patternRotation: rot });
  }
}

// ------------------------------------------------------------------ Rampen-Kerne (Spirale, 5 Rampen = 20 m)
// Zellen: A=(0,0) B=(2,0) C=(2,1) D=(0,1) Podeste, R1=(1,0) steigt +X, R2=(1,1) steigt -X
const coreOpenRoof = new Set();
for (const c of CORES) {
  const at = (dx, dy) => [cx(c.ix0 + dx), cy(c.iy0 + dy)];
  let level = FLOOR;
  for (let k = 0; k < 5; k++) {
    if (k % 2 === 0) {
      bp.ramp(...at(1, 0), level, '+X');
      level += 400;
      for (const [dx, dy] of [[2, 0], [2, 1]]) if (level < ROOF) bp.foundation('foundation1', ...at(dx, dy), level, { pattern: 'Pathways/PathStraight', patternRotation: 1 });
    } else {
      bp.ramp(...at(1, 1), level, '-X');
      level += 400;
      for (const [dx, dy] of [[0, 1], [0, 0]]) if (level < ROOF) bp.foundation('foundation1', ...at(dx, dy), level, { pattern: 'Pathways/PathStraight', patternRotation: 1 });
    }
  }
  coreOpenRoof.add(`${c.ix0 + 1},${c.iy0}`); // ueber der letzten Rampe bleibt das Dach offen
  bp.sign('label', { x: cx(c.ix0 + 1), y: cy(c.iy0) + (c.name === 'WEST' ? 1 : -1) * 0, z: FLOOR + 300 }, c.name === 'WEST' ? '+Y' : '-Y', { text: `RAMPE ${c.name} ^`, textAll: true, color: PALETTE.lila, emissive: 6, fg: '#FFFFFF' });
}

// ------------------------------------------------------------------ Dachplatte / Terrasse (1 m)
for (let ix = 0; ix < NX; ix++) {
  for (let iy = 0; iy < NY; iy++) {
    if (coreOpenRoof.has(`${ix},${iy}`) || ring(ix, iy)) continue; // Ring = Oberkante der Wand
    let pattern = null, rot = 0;
    if (ix === 1 || iy === 1 || ix === NX - 2 || iy === NY - 2) {
      pattern = 'Zones/ZoneLine'; // Kante, an der das naechste Segment (12 x 26) anschliesst
      rot = iy === 1 ? 0 : iy === NY - 2 ? 2 : ix === 1 ? 3 : 1;
    } else {
      // Bodenmarkierung fuer das Segment darueber (gemeinsames Etagenraster)
      ({ pattern = null, patternRotation: rot = 0 } = ETAGE.pattern(ix - 1, iy - 1));
    }
    bp.foundation('foundation1', cx(ix), cy(iy), ROOF, { pattern, patternRotation: rot });
  }
}

// Gelaender rund um die Terrasse
for (let ix = 0; ix < NX; ix++) {
  bp.railing(cx(ix), -HY + 25, ROOF, 'X');
  bp.railing(cx(ix), HY - 25, ROOF, 'X');
}
for (let iy = 0; iy < NY; iy++) {
  bp.railing(-HX + 25, cy(iy), ROOF, 'Y');
  bp.railing(HX - 25, cy(iy), ROOF, 'Y');
}

// ------------------------------------------------------------------ Fassade (massiv)
// Keine Wandteile: Im Aussenring liegen Betonfundamente 8x8x4 m flach aufeinander,
// 5 Lagen von +4 m bis +24 m. Die Wand ist 8 m dick, die oberste Lage ist die Terrasse.
const SIGN_OFF = 15; // Schilder sitzen direkt auf der Aussenflaeche
for (let ix = 0; ix < NX; ix++) {
  for (let iy = 0; iy < NY; iy++) {
    if (!ring(ix, iy)) continue;
    const entrance = ENTR.includes(ix) && (iy === 0 || iy === NY - 1);
    for (let k = 0; k < COURSES; k++) {
      if (entrance && k < 2) continue; // Eingang 8 m hoch offen
      const top = FLOOR + (k + 1) * 400;
      const terrace = k === COURSES - 1;
      bp.foundation('foundation4', cx(ix), cy(iy), top, terrace ? { pattern: 'Pathways/PathStraight', patternRotation: iy === 0 || iy === NY - 1 ? 0 : 1 } : {});
    }
  }
}
// Front (y=-HY) und Rueckseite (y=+HY)
for (const side of [-1, 1]) {
  const face = side * HY;
  const out = side < 0 ? '-Y' : '+Y';
  for (let ix = 0; ix < NX; ix++) {
    // Leuchtwand neben dem Eingang (wie die Lobby im Konzeptbild)
    if (GLASS.includes(ix)) {
      for (let c = 0; c < 2; c++) bp.sign('large', { x: cx(ix), y: face + side * SIGN_OFF, z: FLOOR + c * 400 + 200 }, out, { emissive: 10 });
    }
  }
  // Billboard ueber dem Eingang
  bp.sign('huge', { x: 0, y: face + side * SIGN_OFF, z: FLOOR + 800 + 400 }, out, { text: 'NEON TOWER', fg: PALETTE.anthrazit });
  // Leuchtrahmen um das Portal
  for (let i = 0; i < 12; i++) bp.sign('label', { x: -2400 + 200 + i * 400, y: face + side * SIGN_OFF, z: FLOOR + 800 + 25 }, out);
  // Vertikale Lichtstreifen ueber die ganze Hoehe (bis Oberkante Kranz)
  for (const sx of [-2400, 2400, -8000, 8000]) {
    for (let c = 0; c < COURSES; c++) {
      if (Math.abs(sx) === 2400 && c < 2) continue; // neben dem Portal sitzt die Leuchtwand
      bp.sign('label', { x: sx, y: face + side * SIGN_OFF, z: FLOOR + c * 400 + 200 }, out, { vertical: true });
    }
  }
}
// Seiten (x=-HX und x=+HX)
for (const side of [-1, 1]) {
  const face = side * HX;
  const out = side < 0 ? '-X' : '+X';
  for (const sy of [-2400, 0, 2400]) {
    for (let c = 0; c < COURSES; c++) bp.sign('label', { x: face + side * SIGN_OFF, y: sy, z: FLOOR + c * 400 + 200 }, out, { vertical: true });
  }
}
// Eckpfeiler mit Positionslicht
for (const sx of [-1, 1]) {
  for (const sy of [-1, 1]) {
    for (let c = 0; c < COURSES; c++) bp.pillar(sx * HX, sy * HY, FLOOR + c * 400);
    bp.sign('tiny', { x: sx * HX, y: sy * (HY + 200 + 15), z: ROOF - 100 }, sy < 0 ? '-Y' : '+Y');
    bp.sign('tiny', { x: sx * (HX + 200 + 15), y: sy * HY, z: ROOF - 100 }, sx < 0 ? '-X' : '+X');
  }
}

// ------------------------------------------------------------------ Strom: Einspeisung -> Verteiler -> Priority Switches -> Zonen
const zoneMast = {};
for (const z of ZONES) {
  // Mast am Zonenrand zum Hauptgang
  let mx = Math.floor((z.x0 + z.x1) / 2) + 0.5;
  let my = z.row === 'N' ? z.y1 : z.y0;
  if (z.id === 'N1') { mx = 3.5; my = 3; } // Kern/Verteiler West belegen den Rand zum Gang
  if (z.id === 'S4') { mx = 23.5; my = 10; } // Kern/Verteiler Ost belegen den Rand zum Gang
  const pos = { x: (mx - (NX - 1) / 2) * CELL, y: cy(my) + (z.row === 'N' ? 300 : -300), z: FLOOR };
  const mast = bp.powerPole(pos);
  zoneMast[z.id] = mast;
  // Zonenschild zum Gang hin
  bp.sign('label', { x: pos.x, y: pos.y + (z.row === 'N' ? 120 : -120), z: FLOOR + 450 }, z.row === 'N' ? '+Y' : '-Y', { text: `ZONE ${z.id} - FREI`, textAll: true, color: PALETTE.magenta, fg: PALETTE.anthrazit, emissive: 8 });
  // Deckenlampen der Zone (haengen am Zonen-Stromkreis)
  const lx = [z.x0 + 1.5, z.x1 - 1.5], ly = [z.y0 + 1, z.y1 - 1];
  for (const ax of lx) for (const ay of ly) {
    const light = bp.ceilingLight({ x: (ax - (NX - 1) / 2) * CELL, y: cy(ay), z: ROOF - 100 });
    bp.wire(mast.conn[0], light.conn[0]);
  }
}

const SWITCH_ZONES = { WEST: ['N1', 'N2', 'S1', 'S2'], OST: ['N3', 'N4', 'S3', 'S4'] };
const PRIO = { N1: 1, N2: 2, S1: 3, S2: 4, N3: 5, N4: 6, S3: 7, S4: 8 };
for (const d of DIST) {
  const x0 = ex(d.ix0), y0 = ey(d.iy0); // Ecke des 16 x 16 m Raums
  const midX = x0 + CELL, midY = y0 + CELL;
  const aisleY = d.aisleDir > 0 ? y0 + 2 * CELL - 250 : y0 + 250; // Seite zum Hauptgang
  const hub = bp.powerPole({ x: midX, y: midY - d.aisleDir * 300, z: FLOOR });
  // Einspeisung an der Aussenfassade
  const feedX = d.feedSide === '-X' ? -HX - 5 : HX + 5; // aussen auf der Betonwand
  const feed = bp.wallOutlet({ x: feedX, y: midY, z: FLOOR + 150 }, d.feedSide);
  bp.wire(feed.conn[0], hub.conn[0]);
  bp.sign('label', { x: feedX + (d.feedSide === '-X' ? -20 : 20), y: midY, z: FLOOR + 350 }, d.feedSide, { text: 'EINSPEISUNG', textAll: true, color: PALETTE.magenta, fg: PALETTE.anthrazit, emissive: 8 });
  SWITCH_ZONES[d.name].forEach((zid, i) => {
    const sw = bp.prioritySwitch({ x: midX - 600 + i * 400, y: aisleY, z: FLOOR }, 0, `ZONE ${zid} - frei`, PRIO[zid]);
    bp.wire(hub.conn[0], sw.conn[0]);
    bp.wire(sw.conn[1], zoneMast[zid].conn[0]);
  });
  bp.sign('label', { x: midX, y: aisleY + d.aisleDir * 100, z: FLOOR + 600 }, d.aisleDir > 0 ? '+Y' : '-Y', { text: `VERTEILER ${d.name}`, textAll: true, color: PALETTE.lila, fg: '#FFFFFF', emissive: 6 });
}

// ------------------------------------------------------------------ Schreiben
const root = path.join(__dirname, '..');
const res = bp.write(path.join(root, 'blueprints'), {
  description: 'Neon Tower BP-01 Sockel | 14x28 Fundamente (112x224 m), 24 m hoch | massive Waende aus gestapelten Betonfundamenten, Carbonstahl-Finish, Magenta-Leuchtschilder | 8 Bauzonen mit Priority Switches, 2 Rampenkerne, Terrasse',
  dims: { x: NX, y: NY, z: 4 },
});
fs.mkdirSync(path.join(root, 'vorschau'), { recursive: true });
fs.writeFileSync(path.join(root, 'vorschau', 'sockel.json'), JSON.stringify({ size: { x: NX * CELL, y: NY * CELL, z: ROOF }, parts: bp.preview }));
fs.writeFileSync(path.join(root, 'blueprints', 'NeonTower_01_Sockel.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
