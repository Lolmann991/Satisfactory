// Gemeinsames Etagenraster fuer alle Turmsegmente (12 x 26 Fundamente).
// Koordinaten: jx = 0..25 entlang X, jy = 0..11 entlang Y. Ring (jx 0/25, jy 0/11) = massive Wand.
// Der Sockel (14 x 28) nutzt dasselbe Raster fuer seine Dachplatte: jx = ix - 1, jy = iy - 1.
// Jede Decke traegt die Bodenmarkierung fuer das Segment darueber, so passt alles beim Stapeln.

const NX = 26, NY = 12, CELL = 800;
const cx = (jx) => (jx - (NX - 1) / 2) * CELL;
const cy = (jy) => (jy - (NY - 1) / 2) * CELL;
const ex = (jx) => (jx - NX / 2) * CELL; // linke Kante der Zelle jx
const ey = (jy) => (jy - NY / 2) * CELL;
const HX = (NX / 2) * CELL, HY = (NY / 2) * CELL;

const ring = (jx, jy) => jx === 0 || jy === 0 || jx === NX - 1 || jy === NY - 1;
const MAIN = [5, 6]; // Hauptgang laengs (16 m)
// Quergaenge: Nord bei jx 6 (jy 1..4), Sued bei jx 19 (jy 7..10)
const CROSS = [{ jx: 6, y0: 1, y1: 4, join: 5 }, { jx: 19, y0: 7, y1: 10, join: 6 }];

// Rampenkerne 3 x 2 (A R1 B / D R2 C), liegen genau ueber den Kernen im Sockel
const CORES = [
  { name: 'WEST', jx0: 1, jy0: 3 },
  { name: 'OST', jx0: 22, jy0: 7 },
];
// Verteilerraeume 2 x 2, genau ueber denen im Sockel (Verteilermasten fluchten senkrecht)
const DIST = [
  { name: 'WEST', jx0: 4, jy0: 3, aisleDir: +1 },
  { name: 'OST', jx0: 20, jy0: 7, aisleDir: -1 },
];
// Bauzonen, jede grenzt an den Hauptgang
const ZONES = [
  { id: 'N1', x0: 7, x1: 15, y0: 1, y1: 4, row: 'N' },
  { id: 'N2', x0: 16, x1: 24, y0: 1, y1: 4, row: 'N' },
  { id: 'S1', x0: 1, x1: 9, y0: 7, y1: 10, row: 'S' },
  { id: 'S2', x0: 10, x1: 18, y0: 7, y1: 10, row: 'S' },
];
// Lagerflaechen neben den Kernen
const STORES = [
  { id: 'LAGER W', x0: 1, x1: 5, y0: 1, y1: 2, aisleSide: '+X' },
  { id: 'LAGER O', x0: 20, x1: 24, y0: 9, y1: 10, aisleSide: '-X' },
];

const inRect = (jx, jy, r, w, h) => jx >= r.jx0 && jx < r.jx0 + w && jy >= r.jy0 && jy < r.jy0 + h;
const isCore = (jx, jy) => CORES.some((c) => inRect(jx, jy, c, 3, 2));
const isDist = (jx, jy) => DIST.some((d) => inRect(jx, jy, d, 2, 2));
const inZone = (z, jx, jy) => jx >= z.x0 && jx <= z.x1 && jy >= z.y0 && jy <= z.y1;
// Zelle ueber der letzten Rampe eines Segments bleibt in der Decke offen
const coreHole = (jx, jy) => CORES.some((c) => jx === c.jx0 + 1 && jy === c.jy0);

// Bodenmuster einer Innenzelle (jx 1..24, jy 1..10)
function pattern(jx, jy) {
  if (isCore(jx, jy) || isDist(jx, jy)) return { pattern: 'Zones/ZoneFull', patternRotation: 0 };
  if (MAIN.includes(jy)) {
    const c = CROSS.find((k) => k.jx === jx && k.join === jy);
    if (c) return { pattern: 'Pathways/PathSplit', patternRotation: jy === 5 ? 0 : 2 };
    return { pattern: 'Pathways/PathStraight', patternRotation: 0 };
  }
  if (CROSS.some((k) => k.jx === jx && jy >= k.y0 && jy <= k.y1)) return { pattern: 'Pathways/PathStraight', patternRotation: 1 };
  const z = [...ZONES, ...STORES].find((r) => inZone(r, jx, jy));
  if (z) {
    // Zonenrand markieren, Innenflaeche bleibt frei
    if (jy === z.y0) return { pattern: 'Zones/ZoneLine', patternRotation: 0 };
    if (jy === z.y1) return { pattern: 'Zones/ZoneLine', patternRotation: 2 };
    if (jx === z.x0) return { pattern: 'Zones/ZoneLine', patternRotation: 3 };
    if (jx === z.x1) return { pattern: 'Zones/ZoneLine', patternRotation: 1 };
  }
  return {};
}

module.exports = { NX, NY, CELL, cx, cy, ex, ey, HX, HY, ring, MAIN, CROSS, CORES, DIST, ZONES, STORES, isCore, isDist, coreHole, pattern };
