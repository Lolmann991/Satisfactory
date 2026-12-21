// Bausteine zum Erzeugen von Satisfactory-Blueprints (Spielversion 1.2).
// Einheiten: Zentimeter (1 Fundament = 800 cm). Achsen: X = Laengsseite, Y = Querseite, Z = Hoehe.
const fs = require('fs');
const path = require('path');
const { Parser } = require('@etothepii/satisfactory-file-parser');

const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'vorlagen.json'), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------------------------------------------------------------- Pfade und Kosten
const P = {
  foundation4: ['/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Build_Foundation_Concrete_8x4.Build_Foundation_Concrete_8x4_C', '/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Recipe_Foundation_Concrete_8x4.Recipe_Foundation_Concrete_8x4_C'],
  foundation1: ['/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Build_Foundation_Concrete_8x1.Build_Foundation_Concrete_8x1_C', '/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Recipe_Foundation_Concrete_8x1.Recipe_Foundation_Concrete_8x1_C'],
  ramp4: ['/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Build_Ramp_Concrete_8x4.Build_Ramp_Concrete_8x4_C', '/Game/FactoryGame/Buildable/Building/Foundation/ConcreteSet/Recipe_Ramp_Concrete_8x4.Recipe_Ramp_Concrete_8x4_C'],
  wall: ['/Game/FactoryGame/Buildable/Building/Wall/ConcreteWallSet/Build_Wall_Concrete_8x4.Build_Wall_Concrete_8x4_C', '/Game/FactoryGame/Buildable/Building/Wall/ConcreteWallSet/Recipe_Wall_Concrete_8x4.Recipe_Wall_Concrete_8x4_C'],
  wallWindow: ['/Game/FactoryGame/Buildable/Building/Wall/ConcreteWallSet/Build_Wall_Concrete_8x4_Window_03.Build_Wall_Concrete_8x4_Window_03_C', '/Game/FactoryGame/Buildable/Building/Wall/ConcreteWallSet/Recipe_Wall_Concrete_8x4_Window_03.Recipe_Wall_Concrete_8x4_Window_03_C'],
  glass: ['/Game/FactoryGame/Buildable/Building/Wall/Build_Wall_Window_Thin_8x4_01.Build_Wall_Window_Thin_8x4_01_C', '/Game/FactoryGame/Recipes/Buildings/Walls/Recipe_Wall_Window_Thin_8x4_01.Recipe_Wall_Window_Thin_8x4_01_C'],
  railing: ['/Game/FactoryGame/Buildable/Building/Fence/Build_Railing_01.Build_Railing_01_C', '/Game/FactoryGame/Recipes/Buildings/Fence/Recipe_Railing_01.Recipe_Railing_01_C'],
  pillar: ['/Game/FactoryGame/Buildable/Building/Foundation/Build_PillarMiddle_Concrete.Build_PillarMiddle_Concrete_C', '/Game/FactoryGame/Recipes/Buildings/Foundations/Recipe_PillarMiddle_Concrete.Recipe_PillarMiddle_Concrete_C'],
  prioSwitch: ['/Game/FactoryGame/Buildable/Factory/PriorityPowerSwitch/Build_PriorityPowerSwitch.Build_PriorityPowerSwitch_C', '/Game/FactoryGame/Recipes/Buildings/Recipe_PriorityPowerSwitch.Recipe_PriorityPowerSwitch_C'],
  signTiny: ['/Game/FactoryGame/Buildable/Factory/SignDigital/Build_StandaloneWidgetSign_Square_Tiny.Build_StandaloneWidgetSign_Square_Tiny_C', '/Game/FactoryGame/Recipes/Buildings/Recipe_StandaloneWidgetSign_Square_Tiny.Recipe_StandaloneWidgetSign_Square_Tiny_C'],
  signLarge: ['/Game/FactoryGame/Buildable/Factory/SignDigital/Build_StandaloneWidgetSign_Large.Build_StandaloneWidgetSign_Large_C', '/Game/FactoryGame/Recipes/Buildings/Recipe_StandaloneWidgetSign_Large.Recipe_StandaloneWidgetSign_Large_C'],
};

const ITEM = (n) => `/Game/FactoryGame/Resource/Parts/${n}/Desc_${n}.Desc_${n}_C`;
// Baukosten je Rezept (Quelle: Spieldaten 1.0, greeny/SatisfactoryTools)
const COST = {
  Recipe_Foundation_Concrete_8x4_C: { Cement: 5 },
  Recipe_Foundation_Concrete_8x1_C: { Cement: 5 },
  Recipe_Ramp_Concrete_8x4_C: { Cement: 5 },
  Recipe_Wall_Concrete_8x4_C: { Cement: 2 },
  Recipe_Wall_Concrete_8x4_Window_03_C: { Silica: 2 },
  Recipe_Wall_Window_Thin_8x4_01_C: { Silica: 2, SteelPlate: 2 },
  Recipe_Railing_01_C: { IronRod: 2 },
  Recipe_PillarMiddle_Concrete_C: { Cement: 5 },
  Recipe_PriorityPowerSwitch_C: { HighSpeedConnector: 2, SteelPlate: 6, HighSpeedWire: 50 },
  Recipe_StandaloneWidgetSign_SmallVeryWide_C: { IronPlate: 4, QuartzCrystal: 4 },
  Recipe_StandaloneWidgetSign_Square_Tiny_C: { IronPlate: 1, QuartzCrystal: 1 },
  Recipe_StandaloneWidgetSign_Large_C: { SteelPlateReinforced: 3, CopperSheet: 4, CrystalOscillator: 1 },
  Recipe_StandaloneWidgetSign_Huge_C: { SteelPlateReinforced: 12, CopperSheet: 20, CrystalOscillator: 5 },
  Recipe_PowerPoleWall_C: { Wire: 4, IronRod: 1 },
  Recipe_PowerPoleMk3_C: { HighSpeedConnector: 2, SteelPipe: 2, Rubber: 3 },
  Recipe_PowerLine_C: { Cable: 1 },
  Recipe_CeilingLight_C: { HighSpeedWire: 50, Wire: 16, SteelPlate: 6 },
  Recipe_WorkBench_C: { IronPlate: 3, IronRod: 3 },
  Recipe_Workshop_C: { IronPlate: 6, IronRod: 4 },
  Recipe_Mam_C: { IronPlateReinforced: 5, Cable: 15, Wire: 45 },
};

// ---------------------------------------------------------------- Farben
const lin = (hex) => {
  // sRGB-Hex -> lineare Farbe, wie sie das Spiel speichert
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return { r: f(c[0]), g: f(c[1]), b: f(c[2]), a: 1 };
};
const PALETTE = {
  magenta: '#FF14D2',
  lila: '#6A1B7A',
  dunkellila: '#2A1438',
  anthrazit: '#16151F',
};

// ---------------------------------------------------------------- Mathe
const deg = Math.PI / 180;
function quat(yaw = 0, pitch = 0, roll = 0) {
  // Unreal-Reihenfolge: erst Roll (X), dann Pitch (Y), dann Yaw (Z)
  const qz = [0, 0, Math.sin((yaw * deg) / 2), Math.cos((yaw * deg) / 2)];
  const qy = [0, Math.sin((pitch * deg) / 2), 0, Math.cos((pitch * deg) / 2)];
  const qx = [Math.sin((roll * deg) / 2), 0, 0, Math.cos((roll * deg) / 2)];
  const mul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const q = mul(mul(qz, qy), qx);
  const r = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
  return { x: r(q[0]), y: r(q[1]), z: r(q[2]), w: r(q[3]) };
}
// Punkt im lokalen Rahmen (nur Yaw) in Weltkoordinaten
function local(pos, yaw, off) {
  const c = Math.cos(yaw * deg), s = Math.sin(yaw * deg);
  return { x: pos.x + off.x * c - off.y * s, y: pos.y + off.x * s + off.y * c, z: pos.z + off.z };
}

// ---------------------------------------------------------------- Blueprint
class Blueprint {
  constructor(name) {
    this.name = name;
    this.objects = [];
    this.preview = []; // vereinfachtes Modell fuer die Vorschau
    this.recipes = new Set();
    this.costs = {};
    this.counts = {};
    this.nextId = 2140000000;
  }

  newName(typePath) {
    const cls = typePath.split('.').pop();
    return `Persistent_Level:PersistentLevel.${cls}_${this.nextId--}`;
  }

  account(recipePath, label) {
    this.recipes.add(recipePath);
    const key = recipePath.split('.').pop();
    const c = COST[key];
    if (!c) throw new Error('Kosten fehlen fuer ' + key);
    for (const [item, n] of Object.entries(c)) this.costs[item] = (this.costs[item] || 0) + n;
    this.counts[label] = (this.counts[label] || 0) + 1;
  }

  // Grundobjekt im Format eines echten 1.2-Blueprints
  baseEntity(typePath, recipePath, pos, rot) {
    const o = clone(V.templates.foundation);
    o.typePath = typePath;
    o.instanceName = this.newName(typePath);
    o.transform = { rotation: rot, translation: { ...pos }, scale3d: { x: 1, y: 1, z: 1 } };
    o.properties.mBuiltWithRecipe.value.pathName = recipePath;
    o.components = [];
    return o;
  }

  // Vorlage aus dem Spielstand klonen und auf das 1.2-Blueprint-Format bringen
  fromTemplate(name, pos, rot, recipePath, typePath) {
    const t = clone(V.templates[name]);
    const o = t.obj;
    const oldName = o.instanceName;
    o.typePath = typePath || o.typePath;
    o.instanceName = this.newName(o.typePath);
    o.flags = 8;
    o.saveCustomVersion = 0;
    o.transform = { rotation: rot, translation: { ...pos }, scale3d: { x: 1, y: 1, z: 1 } };
    o.parentObject = { levelName: 'Persistent_Level', pathName: 'Persistent_Level:PersistentLevel.BuildableSubsystem' };
    delete o.properties.mBlueprintProxy;
    delete o.properties.mSignPoles;
    o.properties.BuiltBy = clone(V.templates.foundation.properties.BuiltBy);
    if (recipePath) o.properties.mBuiltWithRecipe.value.pathName = recipePath;
    o.components = (o.components || []).map((c) => ({ levelName: 'Persistent_Level', pathName: c.pathName.replace(oldName, o.instanceName) }));
    const comps = t.comps.map((c) => {
      c.instanceName = c.instanceName.replace(oldName, o.instanceName);
      c.parentEntityName = o.instanceName;
      c.saveCustomVersion = 0;
      c.flags = 262152;
      if (c.properties.mWires) c.properties.mWires.values = [];
      return c;
    });
    return { o, comps };
  }

  add(o, comps = []) {
    this.objects.push(o, ...comps);
    return o;
  }

  // ---------------------------------------------------------------- Anstrich
  static customization(o, { finish = 'CarbonSteel', pattern = null, patternRotation = 0 } = {}) {
    const cd = o.properties.mCustomizationData;
    const obj = (name, p) => ({ type: 'ObjectProperty', name, propertyTagType: { name: 'ObjectProperty', children: [] }, value: { levelName: '', pathName: p } });
    const fin = `/Game/FactoryGame/Buildable/-Shared/Customization/PaintFinishes/Metals/PaintFinishDesc_${finish}.PaintFinishDesc_${finish}_C`;
    const props = {
      SwatchDesc: obj('SwatchDesc', fin),
      OverrideColorData: {
        type: 'StructProperty',
        name: 'OverrideColorData',
        propertyTagType: { name: 'StructProperty', children: [{ name: 'FactoryCustomizationColorSlot', children: [{ name: '/Script/FactoryGame', children: [] }] }] },
        value: { type: 'FactoryCustomizationColorSlot', properties: { PaintFinish: obj('PaintFinish', fin) } },
      },
    };
    if (pattern) {
      const [folder, nm] = pattern.split('/');
      props.PatternDesc = obj('PatternDesc', `/Game/FactoryGame/Buildable/-Shared/Customization/Patterns/${folder}/PatternDesc_${nm}.PatternDesc_${nm}_C`);
      props.PatternRotation = { type: 'ByteProperty', name: 'PatternRotation', propertyTagType: { name: 'ByteProperty', children: [] }, value: { type: 'None', value: patternRotation } };
    }
    cd.value.properties = props;
  }

  // ---------------------------------------------------------------- Bauteile
  foundation(kind, x, y, zTop, opts = {}) {
    const [tp, rp] = P[kind];
    const h = kind === 'foundation4' ? 400 : 100;
    const o = this.baseEntity(tp, rp, { x, y, z: zTop - h / 2 }, quat(opts.yaw || 0));
    Blueprint.customization(o, opts);
    this.account(rp, kind === 'foundation4' ? 'Betonfundament 8x8x4 m' : 'Betonfundament 8x8x1 m');
    this.preview.push({ k: 'concrete', x, y, z: zTop - h / 2, sx: 800, sy: 800, sz: h, pattern: opts.pattern || null, rot: opts.patternRotation || 0 });
    return this.add(o);
  }

  // Rampe 8x8, steigt 4 m an. riseDir = Weltrichtung, in die es bergauf geht ('+X','-X','+Y','-Y')
  ramp(x, y, zLow, riseDir) {
    const [tp, rp] = P.ramp4;
    // Spiel: Rampen steigen in Richtung ihres lokalen -X an
    const yaw = { '-X': 0, '+X': 180, '+Y': -90, '-Y': 90 }[riseDir];
    const o = this.baseEntity(tp, rp, { x, y, z: zLow + 200 }, quat(yaw));
    Blueprint.customization(o, { pattern: 'Pathways/PathStraight', patternRotation: 0 });
    this.account(rp, 'Betonrampe 8x8x4 m');
    this.preview.push({ k: 'ramp', x, y, z: zLow, rise: riseDir });
    return this.add(o);
  }

  // Wand auf einer Fundamentkante. axis 'X' = Wand laeuft entlang X, 'Y' = entlang Y
  wall(kind, x, y, zBottom, axis) {
    const [tp, rp] = P[kind];
    const o = this.baseEntity(tp, rp, { x, y, z: zBottom }, quat(axis === 'X' ? 90 : 0));
    Blueprint.customization(o);
    const label = { wall: 'Betonwand 8x4 m', wallWindow: 'Betonwand mit Fenster', glass: 'Glaswand 8x4 m' }[kind];
    this.account(rp, label);
    this.preview.push({ k: kind, x, y, z: zBottom + 200, sx: axis === 'X' ? 800 : 50, sy: axis === 'X' ? 50 : 800, sz: 400 });
    return this.add(o);
  }

  railing(x, y, z, axis) {
    const [tp, rp] = P.railing;
    const o = this.baseEntity(tp, rp, { x, y, z }, quat(axis === 'X' ? 90 : 0));
    Blueprint.customization(o);
    this.account(rp, 'Gelaender 8 m');
    this.preview.push({ k: 'railing', x, y, z: z + 50, sx: axis === 'X' ? 800 : 10, sy: axis === 'X' ? 10 : 800, sz: 100 });
    return this.add(o);
  }

  pillar(x, y, zBottom) {
    const [tp, rp] = P.pillar;
    const o = this.baseEntity(tp, rp, { x, y, z: zBottom + 200 }, quat(0));
    Blueprint.customization(o);
    this.account(rp, 'Betonpfeiler 4x4x4 m');
    this.preview.push({ k: 'pillar', x, y, z: zBottom + 200, sx: 400, sy: 400, sz: 400 });
    return this.add(o);
  }

  // ---------------------------------------------------------------- Schilder
  // facing: Weltrichtung, in die die Leuchtflaeche zeigt. vertical: um 90 Grad gekippt (Lichtstreifen)
  sign(kind, center, facing, { vertical = false, text = '', textAll = false, color = PALETTE.magenta, emissive = 10, fg = null } = {}) {
    // Leuchtflaeche zeigt im Spiel nach lokal +Y
    const yaw = { '-Y': 180, '+Y': 0, '-X': 90, '+X': -90 }[facing];
    const map = {
      label: ['signLabel', null, null, 'Recipe_StandaloneWidgetSign_SmallVeryWide_C', 400, 50, 'Leuchtschild 4x0,5 m'],
      tiny: ['signLabel', P.signTiny[0], P.signTiny[1], null, 50, 50, 'Leuchtschild 0,5x0,5 m'],
      large: ['signHuge', P.signLarge[0], P.signLarge[1], null, 800, 400, 'Billboard 8x4 m'],
      huge: ['signHuge', null, null, null, 1600, 800, 'Billboard 16x8 m'],
    }[kind];
    const [tpl, typePath, recipe, , w, h, label] = map;
    const { o, comps } = this.fromTemplate(tpl, center, quat(yaw, vertical ? 90 : 0), recipe, typePath);
    const p = o.properties;
    p.mBackgroundColor.value = lin(color);
    p.mForegroundColor.value = lin(fg || (text ? PALETTE.anthrazit : color));
    if (p.mAuxilaryColor) p.mAuxilaryColor.value = lin(color);
    p.mEmissive.value = emissive;
    p.mGlossiness.value = 1;
    p.mPrefabTextElementSaveData.values.forEach((el, i) => {
      el.properties.Text.value = textAll || i === 0 ? text : '';
    });
    for (const el of p.mPrefabIconElementSaveData.values) el.properties.IconID.value = -1;
    this.account(o.properties.mBuiltWithRecipe.value.pathName, label);
    const horiz = facing.endsWith('Y') ? 'X' : 'Y';
    const ww = vertical ? h : w, hh = vertical ? w : h;
    this.preview.push({ k: 'glow', x: center.x, y: center.y, z: center.z, sx: horiz === 'X' ? ww : 20, sy: horiz === 'Y' ? ww : 20, sz: hh, color, text });
    return this.add(o, comps);
  }

  // ---------------------------------------------------------------- Werkstatt
  // kind: 'workBench' (Craft Bench), 'workshop' (Equipment Workshop), 'mam' (M.A.M.); Drehpunkt am Boden
  machine(kind, pos, yaw = 0) {
    const label = { workBench: 'Craft Bench', workshop: 'Equipment Workshop', mam: 'M.A.M.' }[kind];
    const { o, comps } = this.fromTemplate(kind, pos, quat(yaw));
    // Anstrich bleibt wie im echten Spielstand (Standard-Farbslot 0), kein Finish auf Maschinen
    // Fuesse berechnet das Spiel beim Aufstellen neu
    for (const c of comps) if (c.properties.mCachedFeetOffset) c.properties.mCachedFeetOffset.values = [];
    this.account(o.properties.mBuiltWithRecipe.value.pathName, label);
    this.preview.push({ k: 'machine', x: pos.x, y: pos.y, z: pos.z });
    return this.add(o, comps);
  }

  // ---------------------------------------------------------------- Strom
  powerPole(pos, yaw = 0) {
    const { o, comps } = this.fromTemplate('powerPoleMk3', pos, quat(yaw));
    Blueprint.customization(o);
    this.account(o.properties.mBuiltWithRecipe.value.pathName, 'Strommast Mk3');
    this.preview.push({ k: 'pole', x: pos.x, y: pos.y, z: pos.z + 450, sx: 60, sy: 60, sz: 900 });
    this.add(o, comps);
    return { o, comps, conn: [{ comp: comps[0], at: local(pos, yaw, { x: 0, y: 0, z: 885 }) }] };
  }

  // Wandsteckdose; facing = Weltrichtung von der Wand weg
  wallOutlet(pos, facing) {
    // Wandsteckdose: lokal -X zeigt von der Wand weg (aus echten Spielstaenden ermittelt)
    const yaw = { '+X': 180, '-X': 0, '+Y': -90, '-Y': 90 }[facing];
    const { o, comps } = this.fromTemplate('wallOutlet', pos, quat(yaw));
    Blueprint.customization(o);
    this.account(o.properties.mBuiltWithRecipe.value.pathName, 'Wandsteckdose');
    this.preview.push({ k: 'outlet', x: pos.x, y: pos.y, z: pos.z, sx: 60, sy: 60, sz: 60 });
    this.add(o, comps);
    return { o, comps, conn: [{ comp: comps[0], at: local(pos, yaw, { x: 80, y: 0, z: 0 }) }] };
  }

  ceilingLight(pos) {
    const { o, comps } = this.fromTemplate('ceilingLight', pos, quat(0));
    Blueprint.customization(o);
    const lc = o.properties.mLightControlData.value.properties;
    lc.ColorSlotIndex.value = 0;
    lc.Intensity.value = 1;
    lc.IsTimeOfDayAware.value = false;
    this.account(o.properties.mBuiltWithRecipe.value.pathName, 'Deckenlampe');
    this.preview.push({ k: 'light', x: pos.x, y: pos.y, z: pos.z - 30, sx: 300, sy: 300, sz: 40 });
    this.add(o, comps);
    const conn = comps.find((c) => c.instanceName.endsWith('.PowerConnection'));
    return { o, comps, conn: [{ comp: conn, at: local(pos, 0, { x: 0, y: -600, z: -60 }) }] };
  }

  // Priority Power Switch mit frei umbenennbarem Namen
  prioritySwitch(pos, yaw, tag, priority) {
    const [tp, rp] = P.prioSwitch;
    const o = this.baseEntity(tp, rp, pos, quat(yaw));
    Blueprint.customization(o);
    const g = V.generic;
    const prop = (type, name, value) => ({ ...clone(g[type]), name, value });
    Object.assign(o.properties, {
      mIsSwitchOn: prop('BoolProperty', 'mIsSwitchOn', true),
      mHasBuildingTag: prop('BoolProperty', 'mHasBuildingTag', true),
      mBuildingTag: prop('StrProperty', 'mBuildingTag', tag),
      mPriority: prop('IntProperty', 'mPriority', priority),
    });
    const comps = ['PowerConnection1', 'PowerConnection2'].map((n) => ({
      typePath: '/Script/FactoryGame.FGPowerConnectionComponent',
      rootObject: 'Persistent_Level',
      instanceName: `${o.instanceName}.${n}`,
      flags: 262152,
      properties: { mWires: { ...clone(V.templates.wallOutlet.comps[0].properties.mWires), values: [] } },
      specialProperties: { type: 'EmptySpecialProperties' },
      trailingData: [0, 0, 0, 0],
      saveCustomVersion: 0,
      shouldMigrateObjectRefsToPersistent: false,
      parentEntityName: o.instanceName,
      type: 'SaveComponent',
    }));
    o.components = comps.map((c) => ({ levelName: 'Persistent_Level', pathName: c.instanceName }));
    this.account(rp, 'Priority Power Switch');
    this.preview.push({ k: 'switch', x: pos.x, y: pos.y, z: pos.z + 225, sx: 200, sy: 100, sz: 450 });
    this.add(o, comps);
    return {
      o,
      comps,
      conn: [
        { comp: comps[0], at: local(pos, yaw, { x: 0, y: -60, z: 380 }) },
        { comp: comps[1], at: local(pos, yaw, { x: 0, y: 60, z: 380 }) },
      ],
    };
  }

  // Stromkabel zwischen zwei Anschluessen
  wire(a, b) {
    const pa = a.at, pb = b.at;
    const dx = pa.x - pb.x, dy = pa.y - pb.y, dz = pa.z - pb.z;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len > 10000) throw new Error('Kabel laenger als 100 m: ' + Math.round(len / 100) + ' m');
    const yaw = Math.atan2(-dy, -dx) / deg;
    const { o } = this.fromTemplate('powerLine', pb, quat(yaw));
    const rel = (p) => {
      const c = Math.cos(-yaw * deg), s = Math.sin(-yaw * deg);
      const vx = p.x - pb.x, vy = p.y - pb.y;
      return { x: vx * c - vy * s, y: vx * s + vy * c, z: p.z - pb.z };
    };
    const wi = o.properties.mWireInstances.values[0].properties;
    wi.Locations[0].value = { ...pa };
    wi.Locations[1].value = { ...pb };
    wi.CachedRelativeLocations[0].value = rel(pa);
    wi.CachedRelativeLocations[1].value = { x: 0, y: 0, z: 0 };
    o.properties.mCachedLength.value = len;
    o.specialProperties.source = { levelName: 'Persistent_Level', pathName: a.comp.instanceName };
    o.specialProperties.target = { levelName: 'Persistent_Level', pathName: b.comp.instanceName };
    Blueprint.customization(o);
    for (const c of [a.comp, b.comp]) c.properties.mWires.values.push({ levelName: 'Persistent_Level', pathName: o.instanceName });
    this.account(o.properties.mBuiltWithRecipe.value.pathName, 'Stromkabel');
    this.preview.push({ k: 'wire', a: pa, b: pb });
    return this.add(o);
  }

  // ---------------------------------------------------------------- 1.2-Format
  // Ab Spielversion 1.1/1.2 speichert das Spiel den vollstaendigen Typnamen jeder Property
  // (inkl. Paket) und kodiert Bool-Werte, Array-Index und native Structs in einem Flag-Byte.
  // Vorlagen aus aelteren Spielstaenden werden hier auf genau dieses Format gebracht.
  static normalize12(props) {
    const CORE = new Set(['Vector', 'LinearColor', 'Quat', 'Rotator', 'Color', 'Guid', 'Vector2D', 'Transform']);
    const NATIVE = new Set(['Vector', 'LinearColor', 'PlayerInfoHandle', 'Quat', 'Rotator', 'Color', 'InventoryItem']);
    const structNode = (name) => ({ name, children: [{ name: CORE.has(name) ? '/Script/CoreUObject' : '/Script/FactoryGame', children: [] }] });
    const fix = (p) => {
      if (Array.isArray(p)) return p.forEach(fix);
      if (!p || typeof p !== 'object') return;
      if (p.propertyTagType && p.type) {
        let flags = 0;
        if (p.type === 'StructProperty') {
          const s = p.propertyTagType.children[0].name;
          p.propertyTagType = { name: 'StructProperty', children: [structNode(s)] };
          if (NATIVE.has(s)) flags |= 0x8;
        }
        if (p.type === 'ArrayProperty' && p.propertyTagType.children[0].name === 'StructProperty') {
          const s = p.propertyTagType.children[0].children[0].name;
          p.propertyTagType = { name: 'ArrayProperty', children: [{ name: 'StructProperty', children: [structNode(s)] }] };
          if (NATIVE.has(s)) flags |= 0x8;
          delete p.structTag;
        }
        if (p.type === 'BoolProperty' && p.value) flags |= 0x10;
        if (p.index) flags |= 0x1;
        p.flags = flags;
      }
      for (const [k, v] of Object.entries(p)) if (k !== 'propertyTagType') fix(v);
    };
    fix(props);
  }

  // ---------------------------------------------------------------- Ausgabe
  write(outDir, { description, dims, iconID = 782, color = PALETTE.magenta }) {
    for (const o of this.objects) Blueprint.normalize12(o.properties);
    const header = clone(V.header);
    header.designerDimension = dims;
    header.recipeReferences = [...this.recipes].sort().map((p) => ({ levelName: '', pathName: p }));
    header.itemCosts = Object.entries(this.costs).sort().map(([k, n]) => [{ levelName: '', pathName: ITEM(k) }, n]);
    const config = clone(V.config);
    config.description = description;
    config.color = lin(color);
    config.iconID = iconID;
    const bp = { name: this.name, compressionInfo: V.compressionInfo, header, config, objects: this.objects };

    let head;
    const chunks = [];
    const summary = Parser.WriteBlueprintFiles(bp, (h) => (head = h), (c) => chunks.push(c));
    fs.mkdirSync(outDir, { recursive: true });
    const sbp = path.join(outDir, this.name + '.sbp');
    const cfg = path.join(outDir, this.name + '.sbpcfg');
    fs.writeFileSync(sbp, new Uint8Array(Buffer.concat([head, ...chunks])));
    fs.writeFileSync(cfg, new Uint8Array(summary.configFileBinary));

    // Gegenprobe: Datei wieder einlesen
    const again = Parser.ParseBlueprintFiles(this.name, new Uint8Array(fs.readFileSync(sbp)).buffer, new Uint8Array(fs.readFileSync(cfg)).buffer);
    if (again.objects.length !== this.objects.length) throw new Error('Gegenprobe fehlgeschlagen');
    return { sbp, cfg, objects: again.objects.length };
  }
}

module.exports = { Blueprint, PALETTE, quat, local };
