// Gemeinsames Raster des ganzen Turms (alle Masse in cm, z = 0 ist die Oberkante des Bodens in E0).
// Baukoerper: 13 x 13 Fundamente (104 m), aussen herum 4 m Platz fuer die Fassaden-Deko.
// Zusammen sind das genau 14 x 14 Fundamente (112 x 112 m) ueber die ganze Hoehe.
const CELL = 800;
const N = 13;
const c = (i) => (i - 6) * CELL; // Mitte der Zelle i (0..12), gleich fuer X und Y
const BODY = 5200; // Aussenflaeche der massiven Wand
const INNER = 4400; // Innenflaeche der massiven Wand
const OUTER = 5600; // Aussenkante der Deko = 14 Fundamente
const T = (t) => -5400 + 400 * t; // Mitte der Deko-Kachel t (0..27)

const FLOORS = [
  { id: 'E0', name: 'EINGANG + LAGER', z: 0, h: 2400, belt: true },
  { id: 'E1', name: 'FERTIGUNG', z: 2400, h: 4800, belt: false },
  { id: 'E2', name: 'ENERGIE', z: 7200, h: 4800, belt: true },
  { id: 'E3', name: 'KOMMANDO', z: 12000, h: 6400, belt: true },
];
const ROOF = 18400; // Fahrstuhl endet 4 m darueber (188 m), das Spiel erlaubt 196 m
const PARTS = [['NeonTower_Teil1_Sockel', -400], ['NeonTower_Teil2_Mitte', 2400], ['NeonTower_Teil3_Kommando', 12000]]; // Datei, Welt-z der Unterkante
const WIN = 15; // Reihen der Fensterfront in E3 (60 m)

// Kern im Nordwesten, auf jeder Etage an derselben Stelle
const LIFT = { i: 1, j: 11 }; // Fahrstuhl, Tuer nach Sueden
const STAIR = [{ i: 2, j: 10 }, { i: 2, j: 11 }]; // Geruesttreppe, die hinteren 4 m sind der Kabelschacht
const RISER_X = c(2); // Steigleitung an der Nordwand des Schachts
const hole = (i, j) => (i === LIFT.i && j === LIFT.j) || STAIR.some((s) => s.i === i && s.j === j);

// Zonen je Etage (Zellen des 13er-Rasters, innen 1..11), Schalterplatz an der Wand
const std = (names) => [
  { id: 'SW', name: names[0], x0: 1, x1: 5, y0: 1, y1: 5, sw: { side: 'W', u: -2400 }, prio: 4 },
  { id: 'SO', name: names[1], x0: 7, x1: 11, y0: 1, y1: 5, sw: { side: 'O', u: -2400 }, prio: 3 },
  { id: 'NO', name: names[2], x0: 7, x1: 11, y0: 7, y1: 11, sw: { side: 'O', u: 2400 }, prio: 2 },
  { id: 'NW', name: names[3], x0: 1, x1: 5, y0: 7, y1: 8, sw: { side: 'W', u: 800 }, prio: 5 },
];
const ZONES = {
  E0: std(['LAGER SW', 'LAGER SO', 'LAGER NO', 'LAGER NW']),
  E1: std(['HALLE SW', 'HALLE SO', 'HALLE NO', 'HALLE NW']),
  E2: std(['ENERGIE SW', 'ENERGIE SO', 'ENERGIE NO', 'ENERGIE NW']),
  E3: [
    { id: 'HUB', name: 'HUB', x0: 1, x1: 2, y0: 1, y1: 5, sw: { side: 'W', u: -2400 }, prio: 1 },
    { id: 'DESIGNER', name: 'BLUEPRINT DESIGNER', x0: 4, x1: 11, y0: 1, y1: 8, sw: { side: 'O', u: -2400 }, prio: 4 },
    { id: 'WERKSTATT', name: 'WERKSTATT', x0: 4, x1: 11, y0: 10, y1: 11, sw: { side: 'O', u: 2400 }, prio: 2 },
    { id: 'FREI', name: 'FREIE ZONE', x0: 1, x1: 2, y0: 6, y1: 8, sw: { side: 'W', u: 800 }, prio: 5 },
  ],
  DACH: [
    { id: 'SPACE ELEVATOR', name: 'SPACE ELEVATOR', x0: 5, x1: 11, y0: 1, y1: 7 },
    { id: 'DACH W', name: 'DACH FREI', x0: 1, x1: 3, y0: 1, y1: 7 },
    { id: 'DACH N', name: 'DACH FREI', x0: 4, x1: 6, y0: 9, y1: 11 },
  ],
};
const SPIRE = { x0: 8, x1: 10, y0: 9, y1: 11 };
const TECH = { E1: 1, E2: 1, E0: 1 }; // Technikflaeche 3..5 x 10..11 neben dem Schacht

const line = (rot) => ({ pattern: 'Zones/ZoneLine', patternRotation: rot });
const full = { pattern: 'Zones/ZoneFull', patternRotation: 0 };
const path = (rot) => ({ pattern: 'Pathways/PathStraight', patternRotation: rot }); // 0 = entlang X, 1 = entlang Y
const split = (rot) => ({ pattern: 'Pathways/PathSplit', patternRotation: rot }); // Abzweig 0:-Y 1:+X 2:+Y 3:-X
const inR = (r, i, j) => i >= r.x0 && i <= r.x1 && j >= r.y0 && j <= r.y1;
function zoneEdge(z, i, j) {
  if (j === z.y0) return line(0);
  if (j === z.y1) return line(2);
  if (i === z.x0) return line(3);
  if (i === z.x1) return line(1);
  return {};
}

// Bodenmuster der Zelle (i, j) auf Etage id
function pattern(id, i, j) {
  if (id === 'DACH') {
    if (inR(SPIRE, i, j)) return {};
    if (i === 1 && (j === 10 || j === 9)) return path(1);
    if (i === 4 && j <= 7) return path(1);
    if (j === 8) return i === 4 ? split(0) : i === 1 ? split(2) : path(0);
  } else if (id === 'E3') {
    if (i === 6 && j === 6) return full; // Zielfeld fuer Teil 3, liegt spaeter unter dem Blueprint Designer
    if (j === 9) return i === 3 ? split(0) : path(0);
    if (i === 3 && j < 9) return path(1);
    if (i === 1 && j === 10) return path(1);
    if (i === 3 && j >= 10) return full; // Technik
  } else {
    if (i === 6 && j === 6) return full; // Mitte: hier beim Aufsetzen des naechsten Teils hinzielen
    if (i === 6) return j === 9 ? split(3) : path(1);
    if (j === 6) return path(0);
    if (j === 9 && i <= 5) return path(0);
    if (i === 1 && j === 10) return path(1);
    if (i >= 3 && i <= 5 && j >= 10) return full; // Technik
  }
  const z = ZONES[id].find((r) => inR(r, i, j));
  return z ? zoneEdge(z, i, j) : {};
}

module.exports = { CELL, N, c, BODY, INNER, OUTER, T, FLOORS, ROOF, PARTS, WIN, LIFT, STAIR, RISER_X, hole, ZONES, SPIRE, TECH, pattern, inR };
