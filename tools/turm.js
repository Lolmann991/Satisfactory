// Neon Tower, Version 2: 3 Blueprints, 14 x 14 Fundamente, 4 Etagen + Dach.
//   Teil 1 = Bodenplatte + E0 (+ kompletter Fahrstuhl)   Teil 2 = E1 + E2   Teil 3 = E3 + Dach + Spitze
// Aufruf: node tools/turm.js   ->  blueprints/NeonTower_Teil1..3
const fs = require('fs');
const path = require('path');
const { Blueprint, PALETTE } = require('./lib');
const R = require('./raster');
const { c, T, BODY, INNER, OUTER, FLOORS, ROOF, CELL } = R;

const VIOLETT = '#9A2CFF';
const S15 = 15; // Abstand der Schilder von der Flaeche

// ---------------------------------------------------------------- Seiten
// Jede Wandseite hat eine Laufkoordinate u (X bei S/N, Y bei W/O).
const SIDES = {
  S: { out: '-Y', in: '+Y', at: (u, d) => ({ x: u, y: -d }), swYaw: 180 },
  N: { out: '+Y', in: '-Y', at: (u, d) => ({ x: u, y: d }), swYaw: 0 },
  W: { out: '-X', in: '+X', at: (u, d) => ({ x: -d, y: u }), swYaw: 90 },
  O: { out: '+X', in: '-X', at: (u, d) => ({ x: d, y: u }), swYaw: -90 },
};

class Part {
  constructor(name, base) {
    this.bp = new Blueprint(name);
    this.base = base; // Welt-z, das im Blueprint auf 0 liegt
    this.info = [];
  }
  z(v) { return v - this.base; }

  // ------------------------------------------------ Waende und Decken
  walls(f) {
    for (let k = 0; k < f.h / 400; k++) {
      for (let i = 0; i < R.N; i++) for (let j = 0; j < R.N; j++) {
        if (i > 0 && j > 0 && i < 12 && j < 12) continue;
        const o = opening(f.id, i, j, k);
        if (o === 'offen') continue;
        if (o === 'fenster') {
          const y = j === 0 ? -INNER - 30 : j === 12 ? INNER + 30 : c(j);
          const x = i === 0 ? -INNER - 30 : i === 12 ? INNER + 30 : c(i);
          this.bp.wall('wallWindow', x, y, this.z(f.z + 400 * k), j === 0 || j === 12 ? 'X' : 'Y');
          continue;
        }
        this.bp.foundation('foundation4', c(i), c(j), this.z(f.z + 400 * (k + 1)));
      }
    }
  }
  // Decke von f = Boden der naechsten Etage, traegt deren Markierungen
  slab(f, nextId) {
    const top = f.z + f.h;
    for (let i = 1; i <= 11; i++) for (let j = 1; j <= 11; j++) {
      if (R.hole(i, j)) continue;
      this.bp.foundation('foundation1', c(i), c(j), this.z(top), R.pattern(nextId, i, j));
    }
    // Gelaender am Treppenloch (Zugang bleibt von Sueden und vom Fahrstuhlvorplatz)
    for (const j of [10, 11]) this.bp.railing(c(2) + 400, c(j), this.z(top), 'Y');
  }

  // ------------------------------------------------ Geruesttreppe (alle Etagen gleiche Stelle)
  stairs(f) {
    const xa = c(2) - 200, xb = c(2) + 200;
    const y0 = c(10) + 200, y1 = y0 + 400, y2 = y1 + 400; // Podest Sued, Lauf, Podest Nord
    for (let z = f.z; z < f.z + f.h; z += 800) {
      const top = z + 800;
      this.bp.catwalk('stairs', { x: xa, y: y1, z: this.z(z) }, 90); // Lauf A nach Norden
      this.bp.catwalk('corner', { x: xa, y: y2, z: this.z(z + 400) }, 180);
      this.bp.catwalk('corner', { x: xb, y: y2, z: this.z(z + 400) }, 90);
      this.bp.catwalk('stairs', { x: xb, y: y1, z: this.z(z + 400) }, -90); // Lauf B nach Sueden
      if (top === f.z + f.h) {
        this.bp.catwalk('cross', { x: xa, y: y0, z: this.z(top) });
        this.bp.catwalk('cross', { x: xb, y: y0, z: this.z(top) });
      } else {
        this.bp.catwalk('corner', { x: xa, y: y0, z: this.z(top) }, -90);
        this.bp.catwalk('corner', { x: xb, y: y0, z: this.z(top) }, 0);
      }
    }
  }

  // ------------------------------------------------ Strom an den Waenden
  outlet(side, u, z, d = INNER) {
    const s = SIDES[side];
    const n = this.bp.wallOutlet({ ...s.at(u, d), z: this.z(z) }, d === INNER ? s.in : s.out);
    n.side = side; n.u = u; n.wz = z;
    return n;
  }
  chain(points) {
    const nodes = points.map((p) => this.outlet(p.side, p.u, p.z));
    for (let i = 1; i < nodes.length; i++) this.bp.wire(nodes[i - 1].conn[0], nodes[i].conn[0]);
    return nodes;
  }
  // Schalter steht 1 m vor der Wand, Eingang aus Knoten 'from', Ausgang = der andere Anschluss
  feedSwitch(side, u, zFloor, tag, prio, from) {
    const s = SIDES[side];
    const sw = this.bp.prioritySwitch({ ...s.at(u, INNER - 150), z: this.z(zFloor) }, s.swYaw, tag, prio);
    const dist = (q) => Math.hypot(q.at.x - from.conn[0].at.x, q.at.y - from.conn[0].at.y);
    const [a, b] = dist(sw.conn[0]) <= dist(sw.conn[1]) ? sw.conn : [sw.conn[1], sw.conn[0]];
    this.bp.wire(from.conn[0], a);
    return b;
  }

  // Steigleitung im Schacht. Gibt die Knoten je Hoehe zurueck.
  riser(heights) {
    const nodes = this.chain(heights.map((z) => ({ side: 'N', u: R.RISER_X, z })));
    return Object.fromEntries(heights.map((z, i) => [z, nodes[i]]));
  }

  // Hauptleitung rundum + Lichtleitung darueber, Zonenschalter und Strahler
  floorPower(f, riserNode) {
    const bp = this.bp, zL = f.z + 1000;
    const isTop = f.id === 'E3';
    const route = [];
    for (const u of [-2400, -800, 800, 2400, 4200]) route.push({ side: 'N', u, z: zL });
    for (const u of [4200, 2400, 800, -800, -2400, -4200]) route.push({ side: 'O', u, z: zL });
    if (isTop) {
      // Fensterfront: Leitung klettert an der Ostwand hoch, laeuft ueber den Sturz und wieder hinunter
      for (const z of [f.z + 2200, f.z + 3400, f.z + 4600, f.z + 6080]) route.push({ side: 'O', u: -4200, z, v: 1 });
      for (const u of [4200, 2400, 800, -800, -2400]) route.push({ side: 'S', u, z: f.z + 6080 });
      for (const z of [f.z + 4900, f.z + 3600, f.z + 2300, zL]) route.push({ side: 'S', u: -2400, z, v: 1 });
      route.push({ side: 'S', u: -4200, z: zL });
    } else {
      for (const u of [4200, 2400, 800, -800, -2400, -4200]) route.push({ side: 'S', u, z: zL });
    }
    for (const u of [-4200, -2400, -800, 800, 2400]) route.push({ side: 'W', u, z: zL });
    const main = this.chain(route);
    bp.wire(riserNode.conn[0], main[0].conn[0]);

    // Zonen: Leitung -> Priority Switch -> Zonenknoten in Reichweite
    for (const z of R.ZONES[f.id]) {
      const src = main.find((n) => n.side === z.sw.side && n.u === z.sw.u && n.wz === zL);
      const out = this.feedSwitch(z.sw.side, z.sw.u, f.z, `${f.id} ${z.name}`, z.prio, src);
      const node = this.outlet(z.sw.side, z.sw.u + 300, f.z + 300);
      bp.wire(out, node.conn[0]);
      this.label(z.sw.side, z.sw.u - 350, f.z + 420, `${f.id} ${z.name}`, { inside: true, color: PALETTE.lila, fg: '#FFFFFF' });
      this.info.push(`${f.id} ${z.name} (Prio ${z.prio})`);
    }

    // Licht: eigener Schalter in der Technikflaeche, eigene Leitung 1,1 m ueber der Hauptleitung
    const light = route.map((p) => (p.v ? { ...p, u: p.u + 110 } : { ...p, z: p.z + 110 }));
    light[0] = { side: 'N', u: -1950, z: zL + 110 };
    const ln = this.chain(light);
    const out = this.feedSwitch('N', -2400, f.z, `${f.id} LICHT`, 8, main[0]);
    bp.wire(out, ln[0].conn[0]);
    this.info.push(`${f.id} LICHT (Prio 8)`);
    const zF = { E0: 2000, E1: 2700, E2: 2700, E3: 5400 }[f.id];
    const spots = [['N', 2400], ['O', 2400], ['O', -2400], ['S', -2400], ['W', -2400], ['W', 800]];
    if (!isTop) spots.push(['S', 2400]);
    for (const [side, u] of spots) {
      let from = ln.find((n) => n.side === side && Math.abs(n.u - u) < 120 && Math.abs(n.wz - zL - 110) < 5);
      if (isTop && side === 'S') from = ln.find((n) => n.side === 'S' && n.u === -2400 && n.wz > f.z + 5000);
      const s = SIDES[side];
      const uF = isTop && side === 'S' ? u + 400 : u;
      const lamp = bp.floodlight({ ...s.at(uF, INNER), z: this.z(f.z + zF) }, s.in);
      // lange Wege bekommen eine Zwischenhalterung an der Wand
      const dz = f.z + zF - from.wz;
      for (let q = 1500; q < dz - 600; q += 1500) {
        const mid = this.outlet(side, u, from.wz + 1500);
        bp.wire(from.conn[0], mid.conn[0]);
        from = mid;
      }
      bp.wire(from.conn[0], lamp.conn[0]);
    }
    return main;
  }

  // ------------------------------------------------ Schilder
  label(side, u, z, text, { inside = false, color = PALETTE.magenta, fg = null, emissive = 8, vertical = false, d = null } = {}) {
    const s = SIDES[side];
    const dist = d !== null ? d : inside ? INNER - S15 : BODY + S15;
    this.bp.sign('label', { ...s.at(u, dist), z: this.z(z) }, inside ? s.in : s.out, { text, textAll: !!text, color, fg, emissive, vertical });
  }
  panel(kind, side, u, z, text, { color = PALETTE.magenta, fg = null, emissive = 6, inside = false } = {}) {
    const s = SIDES[side];
    this.bp.sign(kind, { ...s.at(u, inside ? INNER - S15 : BODY + S15), z: this.z(z) }, inside ? s.in : s.out, { text, color, fg, emissive });
  }

  // ------------------------------------------------ Fassade
  facade(f) {
    const bp = this.bp, courses = f.h / 400, belt = f.belt ? courses - 1 : courses; // ohne Gesims laufen die Rippen durch
    const towers = [1, 2, 25, 26], pil = [9, 18], lam = [4, 7, 20, 23];
    for (const side of ['S', 'N', 'W', 'O']) {
      const s = SIDES[side];
      const front = f.id === 'E3' && side === 'S';
      const col = (t, k) => { const p = s.at(T(t), 5400); bp.pillar(p.x, p.y, this.z(f.z + 400 * k)); };
      // tragende Rippen: Ecktuerme, Pilaster und Lamellen (4 x 4 m Betonpfeiler)
      for (const t of [...towers, ...pil, ...lam]) {
        if (front && t >= 10 && t <= 24) continue;
        for (let k = 0; k < belt; k++) col(t, k);
      }
      // Gesims rundum am oberen Ende jeder Etage (Ecken gehoeren zu S und N)
      const from = side === 'S' || side === 'N' ? 0 : 1;
      if (f.belt) for (let t = from; t <= 27 - from; t++) col(t, belt);

      // Neon: durchgehende Streifen zwischen den Lamellen, unterbrochene violette daneben
      for (let k = 0; k < belt; k++) {
        const z = f.z + 400 * k + 200;
        for (const [t, u] of [[5.5, T(5.5)], [21.5, T(21.5)]]) {
          if (front && t > 9) continue;
          if (f.id === 'E0' && side === 'N' && t === 5.5) continue; // hier sitzt der Hausanschluss
          this.label(side, u, z, '', { vertical: true });
        }
        if (k % 3 !== 2) for (const t of [3, 8, 19, 24]) {
          if (front && t > 9) continue;
          this.label(side, T(t), z, '', { vertical: true, color: VIOLETT });
        }
      }
      // Lichtlinie unter dem Gesims und auf dem Sims der Etage darunter (Mittelfeld)
      if (!front) for (let t = 10; t <= 17; t++) {
        if (f.belt) this.label(side, T(t), f.z + 400 * belt - 35, '');
        if (f.id !== 'E0') this.label(side, T(t), f.z + 35, '', { color: VIOLETT });
      }
    }
    // Leuchtende Eckkerben: die Ecke bleibt offen, beide Innenflaechen leuchten
    for (let k = 0; k < belt; k++) {
      const z = this.z(f.z + 400 * k + 200);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        bp.sign('label', { x: sx * (5200 + S15), y: sy * 5400, z }, sx < 0 ? '-X' : '+X', { vertical: true });
        bp.sign('label', { x: sx * 5400, y: sy * (5200 + S15), z }, sy < 0 ? '-Y' : '+Y', { vertical: true, color: VIOLETT });
      }
    }
    this.fields(f);
  }

  // Mittelfelder: jede Etage bekommt ihr eigenes Motiv
  fields(f) {
    const white = { fg: '#FFFFFF' };
    const row = (side, z, cols) => [-1200, -400, 400, 1200].forEach((u, i) => this.panel('large', side, u, f.z + z, '', { color: cols[i % 2], emissive: 4 }));
    const stripes = (side, u, zs, color) => { for (const v of [-u, u]) for (const z of zs) this.label(side, v, f.z + z, '', { vertical: true, color }); };
    const all = ['S', 'N', 'W', 'O'];
    if (f.id === 'E0') for (const side of all) {
      this.panel('huge', side, 0, 1400, 'NEON TOWER', { color: PALETTE.magenta });
      for (const u of [-1200, 1200]) { this.panel('large', side, u, 1200, '', { color: PALETTE.lila, emissive: 4 }); this.panel('large', side, u, 1600, '', { color: VIOLETT, emissive: 4 }); }
      if (side === 'S' || side === 'N') stripes(side, 1240, [200, 600]);
      else row(side, 600, [PALETTE.lila, VIOLETT]);
    }
    if (f.id === 'E1') for (const side of all) {
      row(side, 850, [VIOLETT, PALETTE.lila]);
      this.panel('huge', side, 0, f.z + 1850, 'FERTIGUNG', { color: PALETTE.magenta });
      stripes(side, 840, [1650, 2050], VIOLETT);
      row(side, 2850, [PALETTE.lila, VIOLETT]);
      this.panel('huge', side, 0, f.z + 3850, '', { color: PALETTE.lila, emissive: 4 });
      stripes(side, 840, [3650, 4050]);
    }
    if (f.id === 'E2') for (const side of all) {
      for (const z0 of [1200, 2800]) {
        for (const u of [-1000, -600, -200, 200, 600, 1000]) for (const z of [z0 - 35, z0 + 1235]) this.label(side, u, f.z + z, '');
        stripes(side, 1235, [z0 + 200, z0 + 600, z0 + 1000]);
      }
      this.panel('large', side, 0, f.z + 650, 'ENERGIE', { color: PALETTE.lila, ...white });
      for (const u of [-1000, 1000]) this.panel('large', side, u, f.z + 650, '', { color: VIOLETT, emissive: 4 });
    }
    if (f.id === 'E3') {
      for (const side of ['N', 'W', 'O']) {
        this.panel('huge', side, 0, f.z + 1500, '', { color: PALETTE.lila, emissive: 4 });
        row(side, 2500, [PALETTE.magenta, VIOLETT]);
        this.panel('huge', side, 0, f.z + 3800, 'NEON TOWER', { color: PALETTE.magenta });
        stripes(side, 840, [1300, 1700, 3600, 4000]);
        row(side, 5000, [VIOLETT, PALETTE.lila]);
      }
      // Rahmen der Fensterfront (56 x 60 m) und Gelaender der Terrasse
      for (let k = 0; k < R.WIN; k++) {
        this.label('S', -1235, f.z + 400 * k + 200, '', { vertical: true });
        this.bp.sign('label', { x: 4400 - S15, y: -5400, z: this.z(f.z + 400 * k + 200) }, '-X', { vertical: true });
      }
      for (let n = 0; n < 7; n++) this.bp.railing(-800 + 800 * n, -5570, this.z(f.z), 'X');
    }
  }

  // Innen: Etagenschild am Fahrstuhl, Neonstreifen an den Waenden
  interior(f) {
    this.panel('large', 'W', c(10) - 50, f.z + 620, f.id, { inside: true });
    this.label('N', R.RISER_X + 1650, f.z + 420, `${f.id} TECHNIK`, { inside: true, color: PALETTE.lila, fg: '#FFFFFF' });
    for (const side of ['S', 'N', 'W', 'O']) for (const u of [-3200, -1600, 1600, 3200]) {
      if (side === 'N' && u < 0) continue; // Schacht und Technik
      if (side === 'W' && u > 2000) continue; // Fahrstuhl
      if (f.id === 'E3' && (side === 'N' || (side === 'S' && u > -1200))) continue; // Werkstatt, Fensterfront
      this.label(side, u, f.z + 500, '', { inside: true, vertical: true, color: Math.abs(u) === 1600 ? PALETTE.magenta : VIOLETT });
    }
  }
}

// ---------------------------------------------------------------- Oeffnungen in der Wand
function opening(id, i, j, k) {
  const mid = (v) => v >= 5 && v <= 7;
  if (id === 'E0' && (j === 0 || j === 12) && mid(i) && k < 2) return 'offen'; // Tore 24 x 8 m
  if (id === 'E2' && ((k >= 3 && k <= 5) || (k >= 7 && k <= 9)) && ((mid(i) && (j === 0 || j === 12)) || (mid(j) && (i === 0 || i === 12)))) return 'fenster';
  if (id === 'E3' && j === 0 && i >= 5 && i <= 11 && k < R.WIN) return i === 5 && k === 0 ? 'offen' : 'fenster'; // Tuer zur Terrasse
  return null;
}

const LINK = 120; // Knoten knapp ueber dem Boden der Etage
const out = path.join(__dirname, '..', 'blueprints');
const parts = [];
function finish(p, nr, dims, description) {
  const { bp } = p;
  const res = bp.write(out, { description, dims });
  fs.writeFileSync(path.join(out, `${bp.name}.stueckliste.json`), JSON.stringify({ bauteile: bp.counts, kosten: bp.costs, schalter: p.info }, null, 2));
  parts.push({ nr, bp, base: p.base, info: p.info });
  console.log(`Teil ${nr}: ${res.objects} Objekte`, JSON.stringify(bp.counts), '\n   Kosten', JSON.stringify(bp.costs));
}

// ================================================================ Teil 1
{
  const p = new Part(...R.PARTS[0]);
  const bp = p.bp, f = FLOORS[0];
  // Bodenplatte 14 x 14, 4 m dick. Raster um ein halbes Feld versetzt, damit sie genau 112 m breit ist.
  for (let a = 0; a < 14; a++) for (let b = 0; b < 14; b++) {
    const x = -5200 + 800 * a, y = -5200 + 800 * b;
    let m = {};
    const inX = a >= 1 && a <= 12, inY = b >= 1 && b <= 12;
    if (a === 6 || a === 7) m = { pattern: 'Pathways/PathStraight', patternRotation: 1 };
    else if (inX && inY) {
      if (b === 6 || b === 7) m = { pattern: 'Pathways/PathStraight', patternRotation: 0 };
      else if (b === 10 && a <= 5) m = { pattern: 'Pathways/PathStraight', patternRotation: 0 };
      else {
        const q = [[2, 5, 2, 5], [8, 11, 2, 5], [8, 11, 8, 11], [2, 5, 8, 9]].find((r) => a >= r[0] && a <= r[1] && b >= r[2] && b <= r[3]);
        if (q) {
          const rot = b === q[2] ? 0 : b === q[3] ? 2 : a === q[0] ? 3 : a === q[1] ? 1 : -1;
          if (rot >= 0) m = { pattern: 'Zones/ZoneLine', patternRotation: rot };
        }
      }
    }
    bp.foundation('foundation4', x, y, p.z(0), m);
  }
  p.walls(f); p.slab(f, 'E1'); p.stairs(f); p.facade(f); p.interior(f);
  // ein Fahrstuhl fuer das ganze Gebaeude, Tuer nach Sueden
  const stops = [...FLOORS.map((x) => ({ z: x.z, name: `${x.id} ${x.name}` })), { z: ROOF, name: 'DACH + SPACE ELEVATOR' }];
  const lift = bp.elevator({ x: c(R.LIFT.i), y: c(R.LIFT.j), z: p.z(0) }, -90, stops);
  // Strom: Hausanschluss aussen an der Nordwand -> Steigleitung -> Etage
  const ris = p.riser([LINK, 1000, f.h - 100]);
  const ext = p.outlet('N', R.RISER_X, LINK, BODY);
  bp.wire(ext.conn[0], ris[LINK].conn[0]);
  p.label('N', R.RISER_X, 300, 'STROM REIN', { color: VIOLETT, fg: '#FFFFFF' });
  const main = p.floorPower(f, ris[1000]);
  // Fahrstuhl haengt vor allen Schaltern direkt an der Hauptleitung
  const a = p.outlet('W', 3200, 1000), b = p.outlet('W', 3500, 430);
  bp.wire(main[main.length - 1].conn[0], a.conn[0]);
  bp.wire(a.conn[0], b.conn[0]);
  bp.wire(b.conn[0], lift.conn[0]);
  p.label('N', R.RISER_X, f.h - 180, 'KNOTEN E0 - E1', { inside: true, color: VIOLETT, fg: '#FFFFFF' });
  finish(p, 1, { x: 14, y: 14, z: 7 }, 'Neon Tower Teil 1 von 3: Sockel mit E0 | 14x14 Fundamente | enthaelt den Fahrstuhl fuer das ganze Gebaeude');
}

// ================================================================ Teil 2
{
  const p = new Part(...R.PARTS[1]);
  const [f1, f2] = [FLOORS[1], FLOORS[2]];
  for (const [f, next] of [[f1, 'E2'], [f2, 'E3']]) { p.walls(f); p.slab(f, next); p.stairs(f); p.facade(f); p.interior(f); }
  const hs = [];
  for (const f of [f1, f2]) hs.push(f.z + LINK, f.z + 1000, f.z + 2000, f.z + 3000, f.z + 4000, f.z + f.h - 100);
  const ris = p.riser(hs);
  for (const f of [f1, f2]) p.floorPower(f, ris[f.z + 1000]);
  p.label('N', R.RISER_X, f1.z + 300, 'KNOTEN E0 - E1', { inside: true, color: VIOLETT, fg: '#FFFFFF' });
  p.label('N', R.RISER_X, f2.z + f2.h - 180, 'KNOTEN E2 - E3', { inside: true, color: VIOLETT, fg: '#FFFFFF' });
  finish(p, 2, { x: 13, y: 13, z: 24 }, 'Neon Tower Teil 2 von 3: Etagen E1 und E2 | 14x14 Fundamente, 96 m hoch | auf Teil 1 setzen');
}

// ================================================================ Teil 3
{
  const p = new Part(...R.PARTS[2]);
  const bp = p.bp, f = FLOORS[3];
  p.walls(f); p.slab(f, 'DACH'); p.stairs(f); p.facade(f); p.interior(f);
  const ris = p.riser([LINK, 1000, 2000, 3100, 4200, 5300, f.h - 100, f.h + 150].map((z) => f.z + z));
  p.floorPower(f, ris[f.z + 1000]);
  p.label('N', R.RISER_X, f.z + 300, 'KNOTEN E2 - E3', { inside: true, color: VIOLETT, fg: '#FFFFFF' });

  // Werkstatt entlang der Nordwand
  const row = [['mam', 'M.A.M.'], ['workBench', 'CRAFT BENCH'], ['workBench', 'CRAFT BENCH'], ['workshop', 'WORKSHOP'], ['workshop', 'WORKSHOP'], ['sinkShop', 'AWESOME SHOP']];
  row.forEach(([kind, name], n) => {
    const x = c(5 + n);
    bp.machine(kind, { x, y: 3500, z: p.z(f.z) }, 180);
    p.label('N', x, f.z + 700, name, { inside: true });
  });
  p.panel('large', 'W', -3300, f.z + 620, 'HUB HIER', { inside: true, color: PALETTE.lila, fg: '#FFFFFF' });
  p.panel('large', 'O', -1200, f.z + 620, 'DESIGNER', { inside: true, color: PALETTE.lila, fg: '#FFFFFF' });

  // ---------------- Dach
  const Z = ROOF;
  const TURM = 10; // Ecktuerme ragen 40 m ueber das Dach
  const cap = (t) => t % 4 === 1 || t % 4 === 2;
  for (const side of ['S', 'N', 'W', 'O']) {
    const s = SIDES[side];
    for (let t = 1; t <= 26; t++) if (cap(t)) {
      const q = s.at(T(t), 5400);
      const hoch = Math.min(t, 27 - t) <= 2 ? TURM : Math.min(t, 27 - t) <= 6 ? 4 : 1; // Krone steigt zu den Ecken hin an
      for (let k = 0; k < hoch; k++) bp.pillar(q.x, q.y, p.z(Z + 400 * k));
    }
    for (let t = 3; t <= 23; t += 4) { const q = s.at(T(t) + 200, 5570); bp.railing(q.x, q.y, p.z(Z), side === 'S' || side === 'N' ? 'X' : 'Y'); }
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let k = 0; k < TURM; k++) {
    const z = p.z(Z + 400 * k + 200);
    bp.sign('label', { x: sx * (5200 + S15), y: sy * 5400, z }, sx < 0 ? '-X' : '+X', { vertical: true });
    bp.sign('label', { x: sx * 5400, y: sy * (5200 + S15), z }, sy < 0 ? '-Y' : '+Y', { vertical: true, color: VIOLETT });
  }
  // Treppenhaus: massive Rueckwand in L-Form, flaches Dach mit Leuchtkante
  for (let k = 0; k < 2; k++) {
    for (const [i, j] of [[0, 12], [1, 12], [2, 12], [3, 12], [0, 11], [0, 10], [0, 9]]) bp.foundation('foundation4', c(i), c(j), p.z(Z + 400 * (k + 1)));
    bp.pillar(c(3) + 200, c(9) - 200, p.z(Z + 400 * k));
  }
  for (let i = 0; i <= 3; i++) for (let j = 9; j <= 12; j++) bp.foundation('foundation1', c(i), c(j), p.z(Z + 900));
  for (let n = 0; n < 8; n++) {
    bp.sign('label', { x: -5000 + 400 * n, y: 2000 - S15, z: p.z(Z + 850) }, '-Y', {});
    bp.sign('label', { x: -2000 + S15, y: 2200 + 400 * n, z: p.z(Z + 850) }, '+X', { color: VIOLETT });
  }
  // Dachstrom im Treppenhaus
  const rn = ris[ROOF + 150];
  const rl = p.outlet('N', -2550, Z + 600);
  bp.wire(rn.conn[0], rl.conn[0]);
  const d1 = p.feedSwitch('N', -2400, Z, 'DACH', 6, rl);
  const dn = p.outlet('N', -2080, Z + 300);
  bp.wire(d1, dn.conn[0]);
  p.info.push('DACH (Prio 6)');
  p.panel('large', 'W', c(10) - 50, Z + 580, 'DACH', { inside: true });

  // ---------------- Spitze (massiv, 152 m): 3x3, 2x2, 1x1 Fundamente, dann Betonpfeiler
  const mx = c(9), my = c(10);
  let z = Z;
  const stage = (n, courses) => {
    const half = n * 400;
    for (let k = 0; k < courses; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      bp.foundation('foundation4', mx - half + 400 + 800 * a, my - half + 400 + 800 * b, p.z(z + 400 * (k + 1)));
    }
    for (let k = 0; k < courses; k++) {
      const us = n === 1 ? [0] : [-half + 200, half - 200];
      for (const u of us) spireLabel(half, u, z + 400 * k + 200, true, k % 2 ? VIOLETT : PALETTE.magenta);
    }
    for (let u = -half + 200; u < half; u += 400) if (!(n === 1)) if (Math.abs(u) < half - 200) spireLabel(half, u, z + 400 * courses - 35, false, PALETTE.magenta);
    z += 400 * courses;
  };
  const spireLabel = (half, u, zz, vertical, color) => {
    for (const [dx, dy, face] of [[0, -1, '-Y'], [0, 1, '+Y'], [-1, 0, '-X'], [1, 0, '+X']]) {
      bp.sign('label', { x: mx + (dx ? dx * (half + S15) : u), y: my + (dy ? dy * (half + S15) : u), z: p.z(zz) }, face, { vertical, color });
    }
  };
  stage(3, 9); stage(2, 11); stage(1, 10);
  for (let k = 0; k < 8; k++) { bp.pillar(mx, my, p.z(z)); spireLabel(200, 0, z + 200, true, k % 2 ? PALETTE.magenta : VIOLETT); z += 400; }
  p.top = z;
  bp.sign('large', { x: mx, y: my - 1200 - S15, z: p.z(Z + 900) }, '-Y', { text: 'SPACE ELEVATOR', color: PALETTE.lila, fg: '#FFFFFF' });
  finish(p, 3, { x: 13, y: 13, z: 54 }, 'Neon Tower Teil 3 von 3: Kommando-Etage E3, Dach und Spitze | auf Teil 2 setzen | mit Werkstatt');
  console.log('Spitze endet bei', z / 100, 'm');
}
module.exports = { parts };
