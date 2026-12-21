// BP-05b "Werkstatt-Einrichtung": 3 x 5 Fundamente (24 x 40 m), passt genau auf die Werkstatt-Flaeche der
// Kommando-Ebene (BP-05). Getrennt von BP-05, damit die grosse Datei nicht an diesen Geraeten scheitert,
// falls das Spiel eines davon in Blueprints nicht annimmt.
// Inhalt: M.A.M., 2 Craft Benches, 2 Equipment Workshops, Schilder fuer AWESOME Shop und Lagerkisten.
// Erzeugt blueprints/NeonTower_05b_Werkstatt.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');

const NX = 5, NY = 3, CELL = 800;
const cx = (i) => (i - (NX - 1) / 2) * CELL;
const cy = (j) => (j - (NY - 1) / 2) * CELL;

const bp = new Blueprint('NeonTower_05b_Werkstatt');

// Nordreihe (zum Weg vor dem Rampenkern): Geraete, je eine 8 x 8 m Zelle
const ROW = [['mam', 'M.A.M.'], ['workBench', 'CRAFT BENCH'], ['workBench', 'CRAFT BENCH'], ['workshop', 'WORKSHOP'], ['workshop', 'WORKSHOP']];
ROW.forEach(([kind, name], i) => {
  bp.machine(kind, { x: cx(i), y: cy(0), z: 0 }, 0);
  // Leuchtschild darueber, zur Mittelreihe hin lesbar
  bp.sign('label', { x: cx(i), y: cy(0) + 385, z: 700 }, '+Y', { text: name, textAll: true, color: PALETTE.magenta, fg: PALETTE.anthrazit, emissive: 8 });
});
// Mittelreihe bleibt Laufweg. Suedreihe (zum Hauptgang): Platz fuer AWESOME Shop und Lagerkisten
bp.sign('label', { x: cx(0), y: cy(2) - 385, z: 700 }, '-Y', { text: 'AWESOME SHOP HIER', textAll: true, color: PALETTE.lila, fg: '#FFFFFF', emissive: 6 });
for (const i of [2, 3]) bp.sign('label', { x: cx(i), y: cy(2) - 385, z: 700 }, '-Y', { text: 'LAGERKISTEN HIER', textAll: true, color: PALETTE.lila, fg: '#FFFFFF', emissive: 6 });

const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-05b Werkstatt | 3x5 Fundamente (24x40 m) | M.A.M., 2 Craft Benches, 2 Equipment Workshops | auf die Werkstatt-Flaeche der Kommando-Ebene stellen',
  dims: { x: NX, y: NY, z: 4 },
});
fs.writeFileSync(path.join(out, 'NeonTower_05b_Werkstatt.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
