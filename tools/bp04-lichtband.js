// BP-04 "Deko-/Lichtband": 12 x 26 Fundamente (96 x 208 m), 16 m hoch, stapelbar.
// Gleiches Raster wie die Mittelteile, aussen ein umlaufendes Neon-Band statt senkrechter Streifen.
// Erzeugt blueprints/NeonTower_04_Lichtband.sbp + .sbpcfg + Stueckliste
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const { buildSegment, SIGN_OFF } = require('./segment');
const E = require('./etage');

const { HX, HY } = E;
const LABEL_W = 400;

// Umlaufendes Band: 2 Reihen Magenta (zusammen 1 m hoch) in der Mitte, je eine lila Linie darueber und darunter.
// Keine Eckpfeiler, damit das Band ohne Unterbrechung um die Ecken laeuft.
// Front und Rueckseite: Billboard 16x8 m "NEON TOWER" in der Mitte, das Band laeuft links und rechts davon weg.
const ROWS = [
  { z: 575, color: PALETTE.lila, emissive: 5 },
  { z: 775, color: PALETTE.magenta, emissive: 10 },
  { z: 825, color: PALETTE.magenta, emissive: 10 },
  { z: 1025, color: PALETTE.lila, emissive: 5 },
];
function bandFacade(bp, { HEIGHT }) {
  for (const side of [-1, 1]) {
    const face = side * HY;
    const out = side < 0 ? '-Y' : '+Y';
    bp.sign('huge', { x: 0, y: face + side * SIGN_OFF, z: 800 }, out, { text: 'NEON TOWER', fg: PALETTE.anthrazit });
    for (const r of ROWS) {
      for (let x = -HX + LABEL_W / 2; x < HX; x += LABEL_W) {
        if (Math.abs(x) < 800) continue; // hier haengt das Billboard
        bp.sign('label', { x, y: face + side * SIGN_OFF, z: r.z }, out, { color: r.color, emissive: r.emissive });
      }
    }
  }
  for (const side of [-1, 1]) {
    const face = side * HX;
    const out = side < 0 ? '-X' : '+X';
    for (const r of ROWS) {
      for (let y = -HY + LABEL_W / 2; y < HY; y += LABEL_W) {
        bp.sign('label', { x: face + side * SIGN_OFF, y, z: r.z }, out, { color: r.color, emissive: r.emissive });
      }
    }
  }
  // Positionslichter an den oberen Ecken
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    bp.sign('tiny', { x: sx * (HX - 50), y: sy * (HY + SIGN_OFF), z: HEIGHT - 100 }, sy < 0 ? '-Y' : '+Y');
    bp.sign('tiny', { x: sx * (HX + SIGN_OFF), y: sy * (HY - 50), z: HEIGHT - 100 }, sx < 0 ? '-X' : '+X');
  }
}

const bp = new Blueprint('NeonTower_04_Lichtband');
buildSegment(bp, { courses: 4, facade: bandFacade });

const out = path.join(__dirname, '..', 'blueprints');
const res = bp.write(out, {
  description: 'Neon Tower BP-04 Deko-/Lichtband | 12x26 Fundamente (96x208 m), 16 m hoch, stapelbar | umlaufendes Neon-Band, Billboards NEON TOWER vorne und hinten | massive Waende aus gestapelten Betonfundamenten | 4 Bauzonen + 2 Lager mit Priority Switches',
  dims: { x: E.NX, y: E.NY, z: 4 }, // Mindesthoehe des Designers
});
fs.writeFileSync(path.join(out, 'NeonTower_04_Lichtband.stueckliste.json'), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs }, null, 2));
console.log('Geschrieben:', res);
console.log('Bauteile:', bp.counts);
console.log('Kosten:', bp.costs);
