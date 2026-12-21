// BP-02 "Mittelteil Standard": 12 x 26 Fundamente (96 x 208 m), 24 m hoch, stapelbar.
// Steht auf der Dachplatte des Sockels oder auf einem anderen Segment (12 x 26).
// Erzeugt blueprints/NeonTower_02_Mittelteil.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint } = require('./lib');
const { buildSegment } = require('./segment');
const E = require('./etage');

const bp = new Blueprint('NeonTower_02_Mittelteil');
buildSegment(bp, { courses: 6, panels: [1, 4] });

const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-02 Mittelteil | 12x26 Fundamente (96x208 m), 24 m hoch, stapelbar auf Sockel oder Segment | massive Waende aus gestapelten Betonfundamenten, Carbonstahl, Neon-Streifen | 4 Bauzonen + 2 Lager mit Priority Switches, 2 Rampenkerne',
  dims: { x: E.NX, y: E.NY, z: 4 },
});
fs.writeFileSync(path.join(out, 'NeonTower_02_Mittelteil.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
