// Dachraster: Grundriss des Dachs (BP-06) auf der Decke der Kommando-Ebene (BP-05).
// BP-05 legt damit die Bodenmarkierung seiner Decke fest, BP-06 stellt Gelaender, Spitze und Strom darauf.
// Koordinaten wie in etage.js: jx 0..25, jy 0..11, Ring = Wandkrone (umlaufende Promenade).
const E = require('./etage');

const rect = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
const inR = (r, jx, jy) => jx >= r.x0 && jx <= r.x1 && jy >= r.y0 && jy <= r.y1;

const SHAFT = rect(7, 13, 1, 7); // offener Schacht des Space Elevators (wie in BP-05)
const SPIRE = rect(15, 18, 4, 7); // Fuss der Spitze, 32 x 32 m
const ZONES = [
  { id: 'DACH W', ...rect(1, 5, 5, 10) },
  { id: 'DACH S', ...rect(7, 13, 9, 10) },
  { id: 'DACH NO', ...rect(15, 24, 1, 2) },
  { id: 'DACH O', ...rect(20, 24, 3, 6) },
  { id: 'DACH SO', ...rect(15, 24, 9, 10) },
];
// Wege: [jx, jy, Drehung]
const PATHS = [];
const add = (xs, ys, rot) => { for (const jx of xs) for (const jy of ys) PATHS.push([jx, jy, rot]); };
const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
add(r(1, 5), r(1, 2), 0); // Aussichtsplatz Nordwest, Ausstieg Rampe West
add([6], r(1, 10), 1); // Gang West am Schacht
add([14], r(1, 10), 1); // Gang Ost am Schacht
add(r(7, 13), [8], 0); // Gang Sued am Schacht
add([19], r(3, 8), 1); // Rundgang um die Spitze
add(r(15, 18), [3, 8], 0);
const SPLITS = new Set(['6,8', '14,8', '14,3', '19,3', '19,8']);

function pattern(jx, jy) {
  if (E.ring(jx, jy)) return { pattern: 'Pathways/PathStraight', patternRotation: jy === 0 || jy === E.NY - 1 ? 0 : 1 };
  if (inR(SHAFT, jx, jy)) return null; // offen
  if (E.isCore(jx, jy) || E.isDist(jx, jy) || inR(SPIRE, jx, jy)) return { pattern: 'Zones/ZoneFull', patternRotation: 0 };
  const p = PATHS.find(([x, y]) => x === jx && y === jy);
  if (p) return SPLITS.has(`${jx},${jy}`) ? { pattern: 'Pathways/PathSplit', patternRotation: 0 } : { pattern: 'Pathways/PathStraight', patternRotation: p[2] };
  const z = ZONES.find((q) => inR(q, jx, jy));
  if (z) {
    if (jy === z.y0) return { pattern: 'Zones/ZoneLine', patternRotation: 0 };
    if (jy === z.y1) return { pattern: 'Zones/ZoneLine', patternRotation: 2 };
    if (jx === z.x0) return { pattern: 'Zones/ZoneLine', patternRotation: 3 };
    if (jx === z.x1) return { pattern: 'Zones/ZoneLine', patternRotation: 1 };
    return {};
  }
  throw new Error(`Dachzelle ${jx},${jy} ohne Zuordnung`);
}

module.exports = { SHAFT, SPIRE, ZONES, PATHS, inR, pattern };
