const TOOLHEAD_TYPES = [
  "DragonBurner",
  "RapidBurner",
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
  constructor({ name, unit, magnetic = false, category = "unspecified" }) {
    this.name = name;
    this.unit = unit;
    this.magnetic = magnetic;
    this.category = category;

    /**
     * Vendor → URL map
     * e.g. { AliExpress: "...", LDO: "...", McMaster: "..." }
     */
    this.urls = new Map();

    /** @type {Set<Component>} */
    this.referencingComponents = new Set();
  }

  addURL(vendor, url, thumbnailUrl = null) {
    this.urls.set(vendor, {
      url,
      thumb: thumbnailUrl
    });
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
    const part = new Part({
      name: `Extrusion ${profile} ${lengthMm} mm`,
      unit: "pcs",
      category: "Structural",
      magnetic: false
    });

    // ---------------------------------------------
    // Vendor links by extrusion profile
    // ---------------------------------------------

    if (profile === "2020") {
      part.addURL(
        "AliExpress",
        "https://s.click.aliexpress.com/e/_c3mYNhWz",
        "https://ae01.alicdn.com/kf/Scf06727e319b459e9492098fa96fb27bk.jpg_350x350.jpg"
      );
    }

    if (profile === "1515") {
      part.addURL(
        "AliExpress",
        "https://s.click.aliexpress.com/e/_c3vLqQ5P",
        "https://ae01.alicdn.com/kf/S090f9c33d4da428098dc09f54eba86d5A.jpg_80x80.jpg"
      );
    }

    EXTRUSION_PARTS.set(key, part);
  }

  return EXTRUSION_PARTS.get(key);
}


/************************************************************
 * Parts registry (fixed parts only)
 ************************************************************/

const PARTS = {
  SHCS_M3x8: new Part({ name: "SHCS M3x8", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x10: new Part({ name: "SHCS M3x10", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x12: new Part({ name: "SHCS M3x12", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x16: new Part({ name: "SHCS M3x16", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x20: new Part({ name: "SHCS M3x20", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x30: new Part({ name: "SHCS M3x30", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x35: new Part({ name: "SHCS M3x35", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x40: new Part({ name: "SHCS M3x40", unit: "pcs", category: "Fasteners" }),
  SHCS_M3x45: new Part({ name: "SHCS M3x45", unit: "pcs", category: "Fasteners", magnetic: true }),
  SHCS_M3x50: new Part({ name: "SHCS M3x50", unit: "pcs", category: "Fasteners" }),
  SHCS_M4x8: new Part({ name: "SHCS M4x8", unit: "pcs", category: "Fasteners" }),
  BHCS_M3x8: new Part({ name: "BHCS M3x8", unit: "pcs", category: "Fasteners" }),
  BHCS_M3x12: new Part({ name: "BHCS M3x12", unit: "pcs", category: "Fasteners" }),
  BHCS_M3x6: new Part({ name: "BHCS M3x6", unit: "pcs", category: "Fasteners" }),
  BHCS_M3x20: new Part({ name: "BHCS M3x20", unit: "pcs", category: "Fasteners" }),
  BHCS_M5x16: new Part({ name: "BHCS M5x16", unit: "pcs", category: "Fasteners" }),
  FHCS_M3x6: new Part({ name: "FHCS M3x6", unit: "pcs", category: "Fasteners", magnetic: true }),
  M3_HEATSET_INSERTS: new Part({ name: "M3 Heatset Insert", unit: "pcs", category: "Fasteners" }),
  M3_TNUT_HAMMERHEAD: new Part({ name: "M3 T-Nut Hammerhead", unit: "pcs", category: "Fasteners" }),
  M5_SHIM: new Part({ name: "M5 1mm thick Shim", unit: "pcs", category: "Fasteners" }),
  THREADED_DOWEL_5x30: new Part({ name: "M5 30 mm Outside Thread Dowel", unit: "pcs", category: "Fasteners" }),
  BALL_12MM_M5_THREADS: new Part({ name: "12mm Ball with M5 threads", unit: "pcs", category: "Fasteners" }),
  M2x8_SELF_TAP: new Part({ name: "M2x8 Self Tapping Screw", unit: "pcs", category: "Fasteners" }),
  MAGNET_6x3_N52: new Part({ name: "6x3 mm N52 Magnet", unit: "pcs", category: "Magnets" }),
  BEARING_625_2RS: new Part({ name: "625-2RS Bearing", unit: "pcs", category: "Mechanical" }),
  SPRING_STEEL_7x0_1x36: new Part({ name: "Spring Steel 0.1x7mm, 36 mm long", unit: "pcs", category: "Mechanical" }),
  PEN_SPRING: new Part({ name: "Pen Spring", unit: "pcs", category: "Mechanical" }),
  SPRING_STEEL_0_3x3: new Part({ name: "Spring Steel 0.3x3 mm", unit: "by length needed", category: "Mechanical" }),
  BRASS_BUSHING_4_6_6: new Part({ name: "4 mm ID 6 mm OD 6 mm Brass Bushing", unit: "pcs", category: "Mechanical" }),
  SLEEVE_BEARING_5x7x8: new Part({ name: "5x7x8 Sleeve Bearing", unit: "pcs", category: "Mechanical" }),
  DOWEL_PIN_4x12_SS: new Part({ name: "OD Ø4, 12mm long (M3x12) mm Round Head Stainless Dowel Pin", unit: "pcs", category: "Structural" }),
  TOP_HAT_PANEL_483x223: new Part({ name: "Top Hat Panel 483x223x3 mm", unit: "pcs", category: "Structural" }),
  TOP_HAT_PANEL_433x173: new Part({ name: "Top Hat Panel 433x173x3 mm", unit: "pcs", category: "Structural" }),
  TOP_HAT_PANEL_383x173: new Part({ name: "Top Hat Panel 383x173x3 mm", unit: "pcs", category: "Structural" }),
  TOP_HAT_PANEL_290x130: new Part({ name: "Top Hat Panel 290x130x3 mm", unit: "pcs", category: "Structural" }),
  OPTOTAP_SENSOR_PCB: new Part({ name: "OptoTap Sensor PCB", unit: "pcs", category: "Electronics" }),
  OV9726_CAMERA: new Part({ name: "OV9726 Camera Module", unit: "pcs", category: "Electronics" }),
  WHITE_LED_5V_3MM: new Part({ name: "5V 3 mm White LED (6000–6500K)", unit: "pcs", category: "Electronics" }),
  Z_ENDSTOP_PCB: new Part({ name: "Z Endstop PCB", unit: "pcs", category: "Electronics" }),
  FYSETC_CNC_SHUTTLE: new Part({ name: "Fysetc CNC Shuttle", unit: "assembly", category: "Assemblies" }),
  LDO_CNC_SHUTTLE: new Part({ name: "LDO CNC Shuttle", unit: "assembly", category: "Assemblies" }),
  PTFE_TUBE_WIPER: new Part({ name: "PTFE Tube (wiper)", unit: "mm", category: "Consumables" }),
  RTV_SILICONE: new Part({ name: "RTV Silicone (High-Temp)", unit: "tube", category: "Consumables" }),
  PANEL_FOAM_TAPE_5x1x5M: new Part({ name: "5 mm x 1 mm x 5 m Panel Foam Tape", unit: "pcs", category: "Consumables" })
};

function initPartsURLsAliexpress() {
  const SHCS_M3_ALIEXPRESS = {
    vendor: "AliExpress",
    url: "https://s.click.aliexpress.com/e/_c3e7Mo4d",
    thumb: "https://ae01.alicdn.com/kf/S9a9b9963cff8455b9303da8545230d22k.jpg_350x350.jpg"
  };

  const shcsM3Parts = [
    PARTS.SHCS_M3x8,
    PARTS.SHCS_M3x10,
    PARTS.SHCS_M3x12,
    PARTS.SHCS_M3x16,
    PARTS.SHCS_M3x20,
    PARTS.SHCS_M3x30,
    PARTS.SHCS_M3x40,
    PARTS.SHCS_M3x45,
    PARTS.SHCS_M3x50,
    PARTS.SHCS_M4x8
  ];

  for (const part of shcsM3Parts) {
    part.addURL(
      SHCS_M3_ALIEXPRESS.vendor,
      SHCS_M3_ALIEXPRESS.url,
      SHCS_M3_ALIEXPRESS.thumb
    );
  }

  PARTS.SHCS_M3x35.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3cHdkBT",
    "https://ae01.alicdn.com/kf/S20f46594950f4d799f745ff8026fb5926.jpg_350x350.jpg"
  );


  const BHCS_M3_ALIEXPRESS = {
    vendor: "AliExpress",
    url: "https://s.click.aliexpress.com/e/_c3u6Qs1P",
    thumb: "https://ae01.alicdn.com/kf/Se307e978b2684e1aaf84db3906f04f4ay.png_350x350.png"
  };

  const bhcsM3Parts = [
    PARTS.BHCS_M3x6,
    PARTS.BHCS_M3x8,
    PARTS.BHCS_M3x12,
    PARTS.BHCS_M3x20
  ];

  for (const part of bhcsM3Parts) {
    part.addURL(
      BHCS_M3_ALIEXPRESS.vendor,
      BHCS_M3_ALIEXPRESS.url,
      BHCS_M3_ALIEXPRESS.thumb
    );
  }

  PARTS.FHCS_M3x6.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4TTMg3T",
    "https://ae01.alicdn.com/kf/Sa4a9cc975a114ac5a4424dfabd937a79Z.jpg_350x350.jpg"
  );

  PARTS.M2x8_SELF_TAP.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3Reo36H",
    "https://ae01.alicdn.com/kf/H8d9c8fc7f54b4638ac29a5284a3b193ca.jpg_350x350.jpg"
  );

  PARTS.M3_HEATSET_INSERTS.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c2wRvlAl",
    "https://ae01.alicdn.com/kf/S6663a6239b1f403681c76c132541811eq.jpg_350x350.jpg"
  );

  PARTS.M3_TNUT_HAMMERHEAD.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4P5Xo6Z",
    "https://ae01.alicdn.com/kf/S30968049472b4bf0851a89c159812331U.jpg_350x350.jpg"
  );

  PARTS.MAGNET_6x3_N52.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4TvCsEp",
    "https://ae01.alicdn.com/kf/S35d86abd4b35419cbe5b1e61ae5d2166T.jpg_350x350.jpg"
  );

  PARTS.BRASS_BUSHING_4_6_6.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3rmkynL",
    "https://ae01.alicdn.com/kf/H0ce345d0973e4066b0bb202545eec2b7G.jpg_350x350.jpg"
  );

  PARTS.SLEEVE_BEARING_5x7x8.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3rmkynL",
    "https://ae01.alicdn.com/kf/H0ce345d0973e4066b0bb202545eec2b7G.jpg_350x350.jpg"
  );

  PARTS.SPRING_STEEL_7x0_1x36.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3YCPKHB",
    "https://ae01.alicdn.com/kf/S7a404111905341479571cd9148e0ac96C.jpg_350x350.jpg"
  );

  PARTS.PEN_SPRING.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4pnQKdn",
    "https://ae01.alicdn.com/kf/Sb84aaca4a10743449a9f92dc72107629K.jpg_350x350.jpg"
  );

  PARTS.THREADED_DOWEL_5x30.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c2uaEjdx",
    "https://ae01.alicdn.com/kf/H7652286943df46d6826cc0aed08a387c0.jpg_350x350.jpg"
  );

  PARTS.BALL_12MM_M5_THREADS.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c2whMXiV",
    "https://ae01.alicdn.com/kf/S0abc3babb7124dd69a8f120fb48cc5c5e.jpg_350x350.jpg"
  );

  PARTS.SPRING_STEEL_0_3x3.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c2y7Z1cZ",
    "https://ae01.alicdn.com/kf/S54f3b32f37c3464dbe07e668f2f2fcdf5.jpg_350x350.jpg"
  );

  PARTS.DOWEL_PIN_4x12_SS.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4E0EwYd",
    "https://ae01.alicdn.com/kf/S52a47bffe3124ca5960765d742d301e8N.jpg_350x350.jpg"
  );

  PARTS.OPTOTAP_SENSOR_PCB.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c41u1mAt",
    "https://ae01.alicdn.com/kf/Sa03fd7d6a46a45e6ae8b2e1bf099bbecf.png_350x350.png"
  );

  PARTS.FYSETC_CNC_SHUTTLE.addURL(
    "AliExpress (with Optotap PCB)",
    "https://s.click.aliexpress.com/e/_c41u1mAt",
    "https://ae01.alicdn.com/kf/Sa03fd7d6a46a45e6ae8b2e1bf099bbecf.png_350x350.png"
  );

  PARTS.Z_ENDSTOP_PCB.addURL(
    "AliExpress (kit)",
    "https://s.click.aliexpress.com/e/_c45Ajyu5",
    "https://ae01.alicdn.com/kf/Sa773866910f8404da5bd74170ea805ddZ.jpg_350x350.jpg"
  );

  PARTS.Z_ENDSTOP_PCB.addURL(
    "AliExpress (PCB)",
    "https://s.click.aliexpress.com/e/_c3PP9u2t",
    "https://ae01.alicdn.com/kf/Se250a29015664cfeab6ff61156545eb8o.jpg_350x350.jpg"
  );

  PARTS.PTFE_TUBE_WIPER.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4edDplF",
    "https://ae01.alicdn.com/kf/S2767dff08dc144dab51e5dba5478a549j.jpg_350x350.jpg"
  );

  PARTS.RTV_SILICONE.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3lfZUnb",
    "https://ae01.alicdn.com/kf/S00ec158a6bea4d40897fa85cb9caf5dcw.jpg_350x350.jpg"
  );

  PARTS.BHCS_M5x16.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3JZWC6p",
    "https://ae01.alicdn.com/kf/S17f7338c44c041e0aea2ba55dd8e436eS.jpg_350x350.jpg"
  );

  PARTS.M5_SHIM.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4rINKoz",
    "https://ae01.alicdn.com/kf/Sfadbc99df5b547da97f6fc5ed6d40fe7u.jpg_80x80.jpg"
  );

  PARTS.BEARING_625_2RS.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3FPF3iz",
    "https://ae01.alicdn.com/kf/Sd87017e9b4c54ddb9109721f25fd528eM.jpg_350x350.jpg"
  );

  PARTS.OV9726_CAMERA.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c3Myk7FB",
    "https://ae01.alicdn.com/kf/Se1b2047f03964691ad19563f95b66149V.jpg_350x350.jpg"
  );

  PARTS.WHITE_LED_5V_3MM.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4BbZnNj",
    "https://ae01.alicdn.com/kf/H0867b0db56724cdcaf47b4f79cc5747aF.jpg_350x350.jpg"
  );

  PARTS.PANEL_FOAM_TAPE_5x1x5M.addURL(
    "AliExpress",
    "https://s.click.aliexpress.com/e/_c4e5WCY9",
    "https://ae01.alicdn.com/kf/Scb7e80000a364e29947eb531afbe436bi.jpg_350x350.jpg"
  );
}

function initPartsURLs() {
    initPartsURLsAliexpress();
}

function resetBomState() {
  // Clear references on fixed parts
  for (const p of Object.values(PARTS)) p.referencingComponents.clear();

  // Clear generated extrusions entirely (parts + their references)
  EXTRUSION_PARTS.clear();
}

function bomDockFrame(cfg) {
  const component = new Component("Dock Frame", cfg.toolheadCount);
  component.addPart(PARTS.SHCS_M3x16, 4);
  component.addPart(PARTS.M3_HEATSET_INSERTS, 6);
  return component;
}

function bomDock(cfg) {
  const component = new Component("Dock", cfg.toolheadCount);

  component.addPart(PARTS.M3_HEATSET_INSERTS, 7);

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
  component.addPart(PARTS.M3_HEATSET_INSERTS, 6);
  if (cfg.blockerType === "SpringSteel") component.addPart(PARTS.SPRING_STEEL_7x0_1x36, 1);
  else { component.addPart(PARTS.SHCS_M3x16, 1); component.addPart(PARTS.PEN_SPRING, 1); }
  return component;
}

function addDockBaseCommon(component) {
  component.addPart(PARTS.M3_HEATSET_INSERTS, 4);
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
  component.addPart(PARTS.M3_HEATSET_INSERTS, count * 2);
  component.addPart(PARTS.BHCS_M3x8, count * 2);
}

function addDockBaseBlackbird(component, cfg) {
  const count = countToolheads(cfg, "Blackbird");
  if (!count) return;

  component.addPart(PARTS.BHCS_M3x12, count * 1);
  component.addPart(PARTS.M3_HEATSET_INSERTS, count * 2);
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

  shuttle.addPart(PARTS.SHCS_M3x10, 4);
  shuttle.addPart(PARTS.SHCS_M3x30, 2);
  shuttle.addPart(PARTS.M3_HEATSET_INSERTS, 6);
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
  shuttle.addPart(PARTS.M3_HEATSET_INSERTS, 6);
  shuttle.addPart(PARTS.BHCS_M3x8, 4);

  return [shuttle];
}

function buildLDOCNCShuttle() {
  const shuttle = new Component("Shuttle", 1);

  shuttle.addPart(PARTS.LDO_CNC_SHUTTLE, 1);
  shuttle.addPart(PARTS.SHCS_M3x10, 4);
  shuttle.addPart(PARTS.SHCS_M3x50, 2);
  shuttle.addPart(PARTS.M3_HEATSET_INSERTS, 6);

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
  component.addPart(PARTS.M3_HEATSET_INSERTS, 56);
  component.addPart(PARTS.M3_TNUT_HAMMERHEAD, 16);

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
  component.addPart(PARTS.M3_TNUT_HAMMERHEAD, 82);

  // Mechanical / Consumables
  component.addPart(PARTS.BEARING_625_2RS, 2);
  component.addPart(PARTS.PANEL_FOAM_TAPE_5x1x5M, 3);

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

  component.addPart(PARTS.M3_TNUT_HAMMERHEAD, 22);
  component.addPart(PARTS.SHCS_M3x8, 20);
  component.addPart(PARTS.SHCS_M3x20, 2);
  component.addPart(PARTS.M3_HEATSET_INSERTS, 8);

  if (cb.draftshift != null) component.addPart(getExtrusionPart(cfg.extrusionSize, cb.draftshift), 1);

  return component;
}

function buildLDODoorBuffer(cfg) {
  const component = new Component("Door Buffer", 1);
  const cb = CROSSBAR_LENGTHS[cfg.printerModel] || {};
  const len = cb.ldo ?? cb.draftshift;

  component.addPart(PARTS.M3_HEATSET_INSERTS, 8);
  component.addPart(PARTS.SHCS_M3x8, 24);
  component.addPart(PARTS.M3_TNUT_HAMMERHEAD, 24);
  component.addPart(PARTS.BHCS_M5x16, 2);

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
  component.addPart(PARTS.THREADED_DOWEL_5x30, 1);
  component.addPart(PARTS.BALL_12MM_M5_THREADS, 1);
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

function buildBomData(cfg) {
  resetBomState();

  return [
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
  ].flat().filter(Boolean);
}

function getAllParts() {
  return [
    ...Object.values(PARTS),
    ...Array.from(EXTRUSION_PARTS.values())
  ];
}

function dataInit() {
  initPartsURLs();
}
