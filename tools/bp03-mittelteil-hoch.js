// BP-03 "Mittelteil Hoch": 12 x 26 Fundamente (96 x 208 m), 40 m hoch, stapelbar.
// Fuer hohe Maschinen. Galerie auf +20 m ueber dem Hauptgang (Laufweg + Trasse fuer Baender/Rohre).
// Erzeugt blueprints/NeonTower_03_MittelteilHoch.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint } = require('./lib');
const { buildSegment } = require('./segment');
const E = require('./etage');

const bp = new Blueprint('NeonTower_03_MittelteilHoch');
buildSegment(bp, { courses: 10, panels: [1, 4, 7], sideBoard: 4, galerie: 2000 });

const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-03 Mittelteil Hoch | 12x26 Fundamente (96x208 m), 40 m hoch, stapelbar | fuer hohe Maschinen, Galerie +20 m ueber dem Hauptgang mit Trasse | massive Waende aus gestapelten Betonfundamenten, Neon-Streifen, Billboards | 4 Bauzonen + 2 Lager mit Priority Switches',
  dims: { x: E.NX, y: E.NY, z: 5 },
});
fs.writeFileSync(path.join(out, 'NeonTower_03_MittelteilHoch.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
