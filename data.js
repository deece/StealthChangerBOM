const TOOLHEAD_TYPES = [
  "DragonBurner",
  "RapidBurnerBurner",
  "StealthBurner",
  "MiniSB",
  "Anthead",
  "Blackbird",
  "XOL",
  "Yavoth",
  "Jabberwocky",
  "A4T"
];

class Part {
  constructor({ name, unit, magnetic = false, category = "unspecified", urls = [] }) {
    this.name = name;
    this.unit = unit;
    this.magnetic = magnetic;
    this.category = category;

    // Array of reference / purchase URLs
    this.urls = urls;

    /** @type {Set<Component>} */
    this.referencingComponents = new Set();
  }

  /**
   * Total quantity of this part across all components
   */
  getQuantity() {
    let total = 0;
    for (const component of this.referencingComponents) {
      total += component.getQuantityForPart(this);
    }
    return total;
  }
}
class Component {
  constructor(name, quantity = 1) {
    this.name = name;
    this.quantity = quantity;
    this.parts = []; // { part, qty: number }
  }

  addPart(part, qty) {
    this.parts.push({ part, qty });
    part.referencingComponents.add(this);
  }

  getQuantityForPart(part) {
    const entry = this.parts.find(p => p.part === part);
    if (!entry) return 0;
    return this.quantity * entry.qty;
  }
}


/************************************************************
 * Extrusion parts (generated)
 ************************************************************/

const EXTRUSION_PARTS = new Map();

/**
 * Get or create an extrusion part
 *
 * @param {"1515"|"2020"} profile
 * @param {number} lengthMm
 * @returns {Part}
 */
function getExtrusionPart(profile, lengthMm) {
  const key = `${profile}-${lengthMm}`;

  if (!EXTRUSION_PARTS.has(key)) {
    EXTRUSION_PARTS.set(
      key,
      new Part({
        name: `Extrusion ${profile} ${lengthMm} mm`,
        unit: "pcs",
        category: "structural",
        magnetic: false
      })
    );
  }

  return EXTRUSION_PARTS.get(key);
}


/************************************************************
 * Parts registry (fixed parts only)
 ************************************************************/

const PARTS = {
  SHCS_M3x8: new Part({ name: "SHCS M3x8", unit: "pcs", category: "fasteners" }),
  SHCS_M3x16: new Part({ name: "SHCS M3x16", unit: "pcs", category: "fasteners" }),
  SHCS_M3x20: new Part({ name: "SHCS M3x20", unit: "pcs", category: "fasteners" }),
  SHCS_M3x30: new Part({ name: "SHCS M3x30", unit: "pcs", category: "fasteners" }),
  SHCS_M3x40: new Part({ name: "SHCS M3x40", unit: "pcs", category: "fasteners" }),
  SHCS_M3x50: new Part({ name: "SHCS M3x50", unit: "pcs", category: "fasteners" }),
  SHCS_M3x10: new Part({ name: "SHCS M3x10", unit: "pcs", category: "fasteners" }),
  SHCS_M3x12: new Part({ name: "SHCS M3x12", unit: "pcs", category: "fasteners" }),
  SHCS_M3x35: new Part({ name: "SHCS M3x35", unit: "pcs", category: "fasteners" }),
  SHCS_M3x45: new Part({ name: "SHCS M3x45", unit: "pcs", category: "fasteners", magnetic: true }),
  SHCS_M4x8: new Part({ name: "SHCS M4x8", unit: "pcs", category: "fasteners" }),
  BHCS_M3x8: new Part({ name: "BHCS M3x8", unit: "pcs", category: "fasteners" }),
  BHCS_M3x12: new Part({ name: "BHCS M3x12", unit: "pcs", category: "fasteners" }),
  BHCS_M3x6: new Part({ name: "BHCS M3x6", unit: "pcs", category: "fasteners" }),
  BHCS_M3x20: new Part({ name: "BHCS M3x20", unit: "pcs", category: "fasteners" }),
  BHCS_M5x16: new Part({ name: "BHCS M5x16", unit: "pcs", category: "fasteners" }),
  FHCS_M3x6: new Part({ name: "FHCS M3x6", unit: "pcs", category: "fasteners", magnetic: true }),
  M3_HEAT_INSERTS: new Part({ name: "M3 Heat Inserts", unit: "pcs", category: "fasteners" }),
  M3_HEAT_SET_INSERT: new Part({ name: "M3 Heat Set Insert", unit: "pcs", category: "fasteners" }),
  M3_TNUT_HAMMERHEAD: new Part({ name: "M3 T-Nut Hammerhead", unit: "pcs", category: "fasteners" }),
  M3_TNUT: new Part({ name: "M3 T-Nut", unit: "pcs", category: "fasteners" }),
  M3_HAMMER_NUT: new Part({ name: "M3 Hammer Nut", unit: "pcs", category: "fasteners" }),
  M5_SHIM: new Part({ name: "M5 Shim", unit: "pcs", category: "fasteners" }),
  BINDING_SCREW_5x20: new Part({ name: "5 mm x 20 mm Binding Screw", unit: "pcs", category: "fasteners" }),
  M2x8_SELF_TAP: new Part({ name: "M2x8 Self Tapping Screw", unit: "pcs", category: "fasteners" }),
  MAGNET_6x3_N52: new Part({ name: "6x3 mm N52 Magnet", unit: "pcs", category: "magnets" }),
  BEARING_625_2RS: new Part({ name: "625-2RS Bearing", unit: "pcs", category: "mechanical" }),
  SPRING_STEEL_7x0_1x36: new Part({ name: "Spring Steel 7x0.1x36 mm", unit: "pcs", category: "mechanical" }),
  PEN_SPRING: new Part({ name: "Pen Spring", unit: "pcs", category: "mechanical" }),
  SPRING_STEEL_0_3x3: new Part({ name: "Spring Steel 0.3x3 mm", unit: "by length needed", category: "mechanical" }),
  BRASS_BUSHING_4_6_6: new Part({ name: "4 mm ID 6 mm OD 6 mm Brass Bushing", unit: "pcs", category: "mechanical" }),
  SLEEVE_BEARING_5x7x8: new Part({ name: "5x7x8 Sleeve Bearing", unit: "pcs", category: "mechanical" }),
  DOWEL_PIN_4x12_SS: new Part({ name: "Ø4x12 mm Stainless Dowel Pin (Rounded)", unit: "pcs", category: "structural" }),
  TOP_HAT_PANEL_483x223: new Part({ name: "Top Hat Panel 483x223x3 mm", unit: "pcs", category: "structural" }),
  TOP_HAT_PANEL_433x173: new Part({ name: "Top Hat Panel 433x173x3 mm", unit: "pcs", category: "structural" }),
  TOP_HAT_PANEL_383x173: new Part({ name: "Top Hat Panel 383x173x3 mm", unit: "pcs", category: "structural" }),
  TOP_HAT_PANEL_290x130: new Part({ name: "Top Hat Panel 290x130x3 mm", unit: "pcs", category: "structural" }),
  VORON_TOP_PANEL_EXISTING: new Part({ name: "Voron Top Panel (From existing printer)", unit: "pcs", category: "assemblies" }),
  OPTOTAP_SENSOR_PCB: new Part({ name: "OptoTap Sensor PCB", unit: "pcs", category: "electronics" }),
  OV9726_CAMERA: new Part({ name: "OV9726 Camera Module", unit: "pcs", category: "electronics" }),
  WHITE_LED_5V_3MM: new Part({ name: "5V 3 mm White LED (6000–6500K)", unit: "pcs", category: "electronics" }),
  Z_ENDSTOP_PCB: new Part({ name: "Z Endstop PCB", unit: "pcs", category: "electronics" }),
  PRINTED_SHUTTLE: new Part({ name: "Printed Shuttle", unit: "assembly", category: "assemblies" }),
  FYSETC_CNC_SHUTTLE: new Part({ name: "Fysetc CNC Shuttle", unit: "assembly", category: "assemblies" }),
  LDO_CNC_SHUTTLE: new Part({ name: "LDO CNC Shuttle", unit: "assembly", category: "assemblies" }),
  EXISTING_VORON_DOORS_LATCHES: new Part({ name: "Existing Voron Doors With Latches", unit: "pcs", category: "assemblies" }),
  EXISTING_VORON_DOOR_LDO: new Part({ name: "Existing Voron Door With LDO Hinges", unit: "pcs", category: "assemblies" }),
  PTFE_TUBE_WIPER: new Part({ name: "PTFE Tube (wiper)", unit: "mm", category: "consumables" }),
  RTV_SILICONE: new Part({ name: "RTV Silicone (High-Temp)", unit: "tube", category: "consumables" }),
  PANEL_FOAM_TAPE_5x1x5M: new Part({ name: "5 mm x 1 mm x 5 m Panel Foam Tape", unit: "pcs", category: "consumables" })
};


function bomDockFrame(cfg) {
  const component = new Component("Dock Frame", cfg.toolheadCount);
  component.addPart(PARTS.SHCS_M3x16, 4);
  component.addPart(PARTS.M3_HEAT_INSERTS, 6);
  return component;
}

function bomDock(cfg) {
  const component = new Component("Dock", cfg.toolheadCount);

  component.addPart(PARTS.M3_HEAT_INSERTS, 7);

  if (cfg.dockWidth === "Standard") {
    component.addPart(PARTS.SHCS_M3x20, 6);
  } else {
    component.addPart(PARTS.SHCS_M3x20, 2);
    component.addPart(PARTS.SHCS_M3x30, 4);
  }

  component.addPart(cfg.dockHeight === "Stubby" ? PARTS.SHCS_M3x40 : PARTS.SHCS_M3x50, 2);
  component.addPart(PARTS.SHCS_M3x10, 2);

  return component;
}

function bomDockWiper(cfg) {
  const component = new Component("Dock Wiper", cfg.toolheadCount);
  component.addPart(PARTS.BHCS_M3x8, 1);
  component.addPart(PARTS.PTFE_TUBE_WIPER, 15);
  return component;
}

function bomUmbilical(cfg) {
  const component = new Component("Umbilical", cfg.toolheadCount);
  component.addPart(PARTS.SPRING_STEEL_0_3x3, 1);
  return component;
}

function bomDockBlocker(cfg) {
  const component = new Component("Dock Blocker", cfg.toolheadCount);
  component.addPart(PARTS.M3_HEAT_INSERTS, 6);
  if (cfg.blockerType === "SpringSteel") component.addPart(PARTS.SPRING_STEEL_7x0_1x36, 1);
  else { component.addPart(PARTS.SHCS_M3x16, 1); component.addPart(PARTS.PEN_SPRING, 1); }
  return component;
}

function addDockBaseCommon(component) {
  component.addPart(PARTS.M3_HEAT_INSERTS, 4);
  component.addPart(PARTS.DOWEL_PIN_4x12_SS, 3);
  component.addPart(PARTS.MAGNET_6x3_N52, 1);
  component.addPart(PARTS.FHCS_M3x6, 2);
  component.addPart(PARTS.OPTOTAP_SENSOR_PCB, 1);
  component.addPart(PARTS.BHCS_M3x8, 1);
}

function countToolheads(cfg, ...types) {
  return cfg.toolheads.filter(t => types.includes(t)).length;
}

function addDockBaseDragonBurnerLike(component, cfg) {
  const count = countToolheads(cfg, "DragonBurner", "RapidBurner", "Yavoth");
  if (!count) return;

  component.addPart(PARTS.BHCS_M3x12, count * 1);
  component.addPart(PARTS.SHCS_M3x35, count * 2);
  component.addPart(PARTS.M3_HEAT_INSERTS, count * 2);
  component.addPart(PARTS.BHCS_M3x8, count * 2);
}

function addDockBaseBlackbird(component, cfg) {
  const count = countToolheads(cfg, "Blackbird");
  if (!count) return;

  component.addPart(PARTS.BHCS_M3x12, count * 1);
  component.addPart(PARTS.M3_HEAT_INSERTS, count * 2);
  component.addPart(PARTS.BHCS_M3x8, count * 2);
}

function addDockBaseXOL(component, cfg) {
  const count = countToolheads(cfg, "XOL");
  if (!count) return;

  component.addPart(PARTS.BHCS_M3x6, count * 2);
  component.addPart(PARTS.BHCS_M3x20, count * 2);
  component.addPart(PARTS.BHCS_M3x8, count * 2);
  component.addPart(PARTS.FHCS_M3x6, count * 2);
}

function addDockBaseA4T(component, cfg) {
  const count = countToolheads(cfg, "A4T");
  if (!count) return;

  component.addPart(PARTS.SHCS_M3x45, count * 2);
  component.addPart(PARTS.BHCS_M3x12, count * 2);
  component.addPart(PARTS.FHCS_M3x6, count * 2);
}

function bomDockBase(cfg) {
  const component = new Component("Dock Base", cfg.toolheadCount);

  addDockBaseCommon(component);
  addDockBaseDragonBurnerLike(component, cfg);
  addDockBaseBlackbird(component, cfg);
  addDockBaseXOL(component, cfg);
  addDockBaseA4T(component, cfg);

  return component;
}

function buildPrintedShuttle() {
  const shuttle = new Component("Shuttle", 1);
  const tapSensor = new Component("Shuttle Tap Sensor", 1);

  shuttle.addPart(PARTS.PRINTED_SHUTTLE, 1);
  shuttle.addPart(PARTS.SHCS_M3x10, 4);
  shuttle.addPart(PARTS.SHCS_M3x30, 2);
  shuttle.addPart(PARTS.M3_HEAT_INSERTS, 6);
  shuttle.addPart(PARTS.BHCS_M3x8, 4);
  shuttle.addPart(PARTS.MAGNET_6x3_N52, 3);
  shuttle.addPart(PARTS.BHCS_M3x6, 4);
  shuttle.addPart(PARTS.BRASS_BUSHING_4_6_6, 3);

  tapSensor.addPart(PARTS.BHCS_M3x6, 2);

  return [shuttle, tapSensor];
}

function buildFysetcCNCShuttle() {
  const shuttle = new Component("Shuttle", 1);

  shuttle.addPart(PARTS.FYSETC_CNC_SHUTTLE, 1);
  shuttle.addPart(PARTS.SHCS_M3x10, 4);
  shuttle.addPart(PARTS.SHCS_M3x30, 2);
  shuttle.addPart(PARTS.M3_HEAT_INSERTS, 6);
  shuttle.addPart(PARTS.BHCS_M3x8, 4);

  return [shuttle];
}

function buildLDOCNCShuttle() {
  const shuttle = new Component("Shuttle", 1);

  shuttle.addPart(PARTS.LDO_CNC_SHUTTLE, 1);
  shuttle.addPart(PARTS.SHCS_M3x10, 4);
  shuttle.addPart(PARTS.SHCS_M3x50, 2);
  shuttle.addPart(PARTS.M3_HEAT_INSERTS, 6);

  return [shuttle];
}

function bomShuttle(cfg) {
  if (cfg.shuttleType === "Printed") return buildPrintedShuttle();
  if (cfg.shuttleType === "FysetcCNC") return buildFysetcCNCShuttle();
  if (cfg.shuttleType === "LDOCNC") return buildLDOCNCShuttle();
  return [];
}

function buildPrintedTopHat() {
  const component = new Component("Top Hat", 1);

  component.addPart(PARTS.SHCS_M3x8, 48);
  component.addPart(PARTS.BHCS_M3x8, 24);
  component.addPart(PARTS.M3_HEAT_INSERTS, 56);
  component.addPart(PARTS.M3_TNUT, 16);
  component.addPart(PARTS.VORON_TOP_PANEL_EXISTING, 1);

  return component;
}



function bomTopHat(cfg) {
  if (cfg.topHatType === "Extrusion") return buildExtrusionTopHat(cfg);
  if (cfg.topHatType === "Printed") return buildPrintedTopHat();
  return [];
}

const TOP_HAT_GEOMETRY = {
  "Voron 350": {
    vertical: { length: 250, count: 4 },
    horizontal: { length: 470, count: 8 },
    panel: { size: "483x223x3 mm", count: 4 }
  },
  "Voron 300": {
    vertical: { length: 200, count: 4 },
    horizontal: { length: 420, count: 8 },
    panel: { size: "433x173x3 mm", count: 4 }
  },
  "Voron 250": {
    vertical: { length: 200, count: 4 },
    horizontal: { length: 370, count: 8 },
    panel: { size: "383x173x3 mm", count: 4 }
  },
  "Micron 180": {
    vertical: { length: 150, count: 4 },
    horizontal: { length: 280, count: 8 },
    panel: { size: "290x130x3 mm", count: 4 }
  }
};

function buildExtrusionTopHat(cfg) {
  const geo = TOP_HAT_GEOMETRY[cfg.printerModel];
  if (!geo) return [];

  const component = new Component("Top Hat", 1);

  // Extrusions
  component.addPart(getExtrusionPart(cfg.extrusionSize, geo.vertical.length), 4);
  component.addPart(getExtrusionPart(cfg.extrusionSize, geo.horizontal.length), 8);

  // Panels
  component.addPart(
    geo.panel.size === "483x223x3 mm" ? PARTS.TOP_HAT_PANEL_483x223 :
    geo.panel.size === "433x173x3 mm" ? PARTS.TOP_HAT_PANEL_433x173 :
    geo.panel.size === "383x173x3 mm" ? PARTS.TOP_HAT_PANEL_383x173 :
    PARTS.TOP_HAT_PANEL_290x130,
    geo.panel.count
  );

  // Fasteners & hardware
  component.addPart(PARTS.BHCS_M5x16, 18);
  component.addPart(PARTS.M5_SHIM, 2);
  component.addPart(PARTS.SHCS_M3x8, 59);
  component.addPart(PARTS.SHCS_M3x12, 12);
  component.addPart(PARTS.M3_TNUT, 82);

  // Mechanical / consumables
  component.addPart(PARTS.BEARING_625_2RS, 2);
  component.addPart(PARTS.PANEL_FOAM_TAPE_5x1x5M, 3);

  // Panels
  component.addPart(PARTS.VORON_TOP_PANEL_EXISTING, 1);

  return component;
}

const CROSSBAR_LENGTHS = {
  "Voron 250": { draftshift: 400, ldo: 370 },
  "Voron 300": { draftshift: 450, ldo: 420 },
  "Voron 350": { draftshift: 500, ldo: 470 },
  "Micron 180": { draftshift: 302, ldo: null }
};

function buildStandardDoorBuffer(cfg) {
  const component = new Component("Door Buffer", 1);
  const cb = CROSSBAR_LENGTHS[cfg.printerModel] || {};

  component.addPart(PARTS.M3_TNUT, 22);
  component.addPart(PARTS.SHCS_M3x8, 20);
  component.addPart(PARTS.SHCS_M3x20, 2);
  component.addPart(PARTS.M3_HEAT_INSERTS, 8);
  component.addPart(PARTS.EXISTING_VORON_DOORS_LATCHES, 1);

  if (cb.draftshift != null) component.addPart(getExtrusionPart(cfg.extrusionSize, cb.draftshift), 1);

  return component;
}

function buildLDODoorBuffer(cfg) {
  const component = new Component("Door Buffer", 1);
  const cb = CROSSBAR_LENGTHS[cfg.printerModel] || {};
  const len = cb.ldo ?? cb.draftshift;

  component.addPart(PARTS.M3_HEAT_SET_INSERT, 8);
  component.addPart(PARTS.SHCS_M3x8, 24);
  component.addPart(PARTS.M3_HAMMER_NUT, 24);
  component.addPart(PARTS.BHCS_M5x16, 2);
  component.addPart(PARTS.EXISTING_VORON_DOOR_LDO, 1);

  if (len != null) component.addPart(getExtrusionPart(cfg.extrusionSize, len), 1);

  return component;
}

function bomDoorBuffer(cfg) {
  if (cfg.doorBufferType === "None") return [];
  if (cfg.doorBufferType === "Standard") return buildStandardDoorBuffer(cfg);
  if (cfg.doorBufferType === "LDO") return buildLDODoorBuffer(cfg);
  return [];
}

function bomAxisScope(cfg) {
  if (cfg.includeAxisScope !== "Yes") return [];
  const component = new Component("AxisScope", 1);
  component.addPart(PARTS.OV9726_CAMERA, 1);
  component.addPart(PARTS.WHITE_LED_5V_3MM, 4);
  component.addPart(PARTS.MAGNET_6x3_N52, 4);
  return component;
}

function bomSexball(cfg) {
  if (cfg.includeSexball !== "Yes") return [];
  const component = new Component("Sexball", 1);
  component.addPart(PARTS.SHCS_M4x8, 1);
  component.addPart(PARTS.BINDING_SCREW_5x20, 1);
  component.addPart(PARTS.M2x8_SELF_TAP, 4);
  component.addPart(PARTS.SLEEVE_BEARING_5x7x8, 2);
  component.addPart(PARTS.Z_ENDSTOP_PCB, 1);
  return component;
}

function bomRTVSilicone(cfg) {
  const component = new Component("Dock Wiper; Dock Blocker", 1);
  component.addPart(PARTS.RTV_SILICONE, 1);
  return component;
}

function componentToRows(component) {
  return component.parts.map(({ part, qty }) => ({
    component: component.name,
    part: part.name,
    qty: component.quantity * qty,
    unit: part.unit,
    magnetic: part.magnetic
  }));
}

function buildBomData(cfg) {
  const components = [
    bomDockFrame(cfg),
    bomDock(cfg),
    bomDockWiper(cfg),
    bomDockBlocker(cfg),
    bomDockBase(cfg),
    bomUmbilical(cfg),
    bomShuttle(cfg),
    bomTopHat(cfg),
    bomDoorBuffer(cfg),
    bomAxisScope(cfg),
    bomSexball(cfg),
    bomRTVSilicone(cfg)
  ]
    .flat()
    .filter(Boolean);

  return components.flatMap(componentToRows);
}
