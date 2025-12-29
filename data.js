/************************************************************
 * Static data
 ************************************************************/

const TOOLHEAD_TYPES = [
  "DragonBurner",
  "StealthBurner",
  "MiniSB",
  "Anthead",
  "Blackbird",
  "XOL",
  "Yavoth",
  "Jabberwocky",
  "A4T"
];

const CROSSBAR_LENGTHS = {
  "Voron 250": { draftshift: 400, ldo: 370 },
  "Voron 300": { draftshift: 450, ldo: 420 },
  "Voron 350": { draftshift: 500, ldo: 470 },
  "Micron 180": { draftshift: 302, ldo: null }
};

/************************************************************
 * Quantity helpers (data-only, no DOM)
 ************************************************************/

function qtyNumber(n) { return { kind: "number", n }; }
function qtyRange(min, max) {
  // BOM rule: always assume worst-case quantity
  return { kind: "number", n: max };
}

/************************************************************
 * BOM component generators
 ************************************************************/

function bomDockFrame(cfg) {
  const n = cfg.toolheadCount;
  return [
    { component: "Dock Frame", part: "M3x16 SHCS", qty: qtyNumber(4 * n), unit: "pcs" },
    { component: "Dock Frame", part: "M3 Heat Inserts", qty: qtyNumber(6 * n), unit: "pcs" }
  ];
}

function bomDock(cfg) {
  const n = cfg.toolheadCount;
  const rows = [];

  rows.push({
    component: "Dock",
    part: "M3 Heat Inserts",
    qty: qtyRange(4 * n, 7 * n),
    unit: "pcs"
  });

  rows.push({
    component: "Dock",
    part: " Ø4x12mm ss dowel pin with rounded end",
    qty: qtyNumber(4 * n),
    unit: "pcs"
  });


  if (cfg.dockWidth === "Standard") {
    rows.push({
      component: "Dock",
      part: "M3x20 SHCS",
      qty: qtyNumber(6 * n),
      unit: "pcs"
    });
  } else {
    rows.push(
      { component: "Dock", part: "M3x20 SHCS", qty: qtyNumber(2 * n), unit: "pcs" },
      { component: "Dock", part: "M3x30 SHCS", qty: qtyNumber(4 * n), unit: "pcs" }
    );
  }

  rows.push({
    component: "Dock",
    part: cfg.dockHeight === "Stubby" ? "M3x40 SHCS" : "M3x50 SHCS",
    qty: qtyNumber(2 * n),
    unit: "pcs"
  });

  rows.push({
    component: "Dock",
    part: "M3x10 SHCS",
    qty: qtyNumber(2 * n),
    unit: "pcs"
  });

  return rows;
}

function bomDockWiper(cfg) {
  const n = cfg.toolheadCount;
  const rows = [];

  rows.push(
      { component: "Dock Wiper", part: "M3x8 BHCS", qty: qtyNumber(n), unit: "pcs" },
      { component: "Dock Wiper", part: "PTFE Tube (wiper)", qty: qtyNumber(15 * n), unit: "mm" }
  );

  return rows;
}

function bomDockBlocker(cfg) {
  const n = cfg.toolheadCount;
  const rows = [
    { component: "Dock Blocker", part: "M3 Heat Inserts", qty: qtyNumber(6 * n), unit: "pcs" },
  ];

  if (cfg.blockerType === "SpringSteel") {
    rows.push({
      component: "Dock Blocker",
      part: "Spring Steel 7x0.1x36 mm",
      qty: qtyNumber(n),
      unit: "pcs"
    });
  } else {
    rows.push(
      { component: "Dock Blocker", part: "M3x16 SHCS", qty: qtyNumber(n), unit: "pcs" },
      { component: "Dock Blocker", part: "Pen Spring", qty: qtyNumber(n), unit: "pcs" }
    );
  }

  return rows;
}

function bomUmbilical(cfg) {
  return [{
    component: "Umbilical",
    part: "Spring Steel 0.3x3 mm",
    qty: qtyNumber(cfg.toolheadCount),
    unit: "by length needed"
  }];
}

function bomDockBase(cfg) {
  const rows = [];
  const n = cfg.toolheadCount;

  const count = type =>
    cfg.toolheads.filter(t => t === type).length;

  // ==================================================
  // Dock Base — COMMON TO ALL BASE PLATES
  // ==================================================

  rows.push(
    {
      component: "Dock Base",
      part: "M3 Heat Inserts",
      qty: qtyNumber(4 * n),
      unit: "pcs"
    },
    {
      component: "Dock Base",
      part: "Ø4x12 mm Steel Dowel Pin (rounded end)",
      qty: qtyNumber(3 * n),
      unit: "pcs"
    },
    {
      component: "Dock Base",
      part: "6x3 mm Magnet (N52 recommended)",
      qty: qtyNumber(1 * n),
      unit: "pcs"
    },
    {
      component: "Dock Base",
      part: "M3x6 or M3x8 FHCS",
      qty: qtyNumber(2 * n),
      unit: "pcs",
      magnetic: true
    },
    {
      component: "Dock Base",
      part: "OptoTap Sensor PCB",
      qty: qtyNumber(1 * n),
      unit: "pcs"
    },
    {
      component: "Dock Base",
      part: "M3x8 BHCS (optional v1.1)",
      qty: qtyNumber(1 * n),
      unit: "pcs"
    }
  );

  // ==================================================
  // TOOLHEAD-SPECIFIC BASE PLATE HARDWARE
  // ==================================================

  // ---- DragonBurner / RapidBurner / Yavoth ----
  const dbLike =
    count("DragonBurner") +
    count("RapidBurner") +
    count("Yavoth");

  if (dbLike > 0) {
    rows.push(
      {
        component: "Dock Base Plate",
        part: "M3x12 BHCS (optional spacer retention)",
        qty: qtyNumber(1 * dbLike),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x35 SHCS",
        qty: qtyNumber(2 * dbLike),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3 Heat Inserts",
        qty: qtyNumber(2 * dbLike),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x8 BHCS (optional v1.1)",
        qty: qtyNumber(2 * dbLike),
        unit: "pcs"
      }
    );
  }

  // ---- Archetype Blackbird ----
  const bb = count("Blackbird");
  if (bb > 0) {
    rows.push(
      {
        component: "Dock Base Plate",
        part: "M3x12 BHCS (Sherpa mount retention)",
        qty: qtyNumber(1 * bb),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3 Heat Inserts",
        qty: qtyNumber(2 * bb),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x8 BHCS (optional v1.1)",
        qty: qtyNumber(2 * bb),
        unit: "pcs"
      }
    );
  }

  // ---- XOL ----
  const xol = count("XOL");
  if (xol > 0) {
    rows.push(
      {
        component: "Dock Base Plate",
        part: "M3x6 BHCS (lower backplate mounting)",
        qty: qtyNumber(2 * xol),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x20 BHCS (upper backplate mounting)",
        qty: qtyNumber(2 * xol),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x8 BHCS (extruder mount to backplate)",
        qty: qtyNumber(2 * xol),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x6 FHCS (preload screws)",
        qty: qtyNumber(2 * xol),
        unit: "pcs",
        magnetic: true
      }
    );
  }

  // ---- A4T ----
  const a4t = count("A4T");
  if (a4t > 0) {
    rows.push(
      {
        component: "Dock Base Plate",
        part: "M3x45 SHCS (lower backplate mounting)",
        qty: qtyNumber(2 * a4t),
        unit: "pcs",
        magnetic: true
      },
      {
        component: "Dock Base Plate",
        part: "M3x12 BHCS / SHCS (upper backplate mounting)",
        qty: qtyNumber(2 * a4t),
        unit: "pcs"
      },
      {
        component: "Dock Base Plate",
        part: "M3x6 FHCS (preload screws)",
        qty: qtyNumber(2 * a4t),
        unit: "pcs",
        magnetic: true
      }
    );
  }

  return rows;
}

function bomShuttle(cfg) {
  const rows = [];

  if (cfg.shuttleType === "Printed") {
    rows.push(
      { component: "Shuttle", part: "Printed Shuttle", qty: qtyNumber(1), unit: "assembly" },
      { component: "Shuttle", part: "M3x10 SHCS", qty: qtyNumber(4), unit: "pcs" },
      { component: "Shuttle", part: "M3x30 SHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Shuttle", part: "M3 Heat Inserts", qty: qtyNumber(6), unit: "pcs" },
      { component: "Shuttle", part: "M3x8 BHCS", qty: qtyNumber(4), unit: "pcs" },
      { component: "Shuttle", part: "6x3 N52 Magnets", qty: qtyNumber(3), unit: "pcs" },
      { component: "Shuttle Tap Sensor", part: "M3x6 BHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Shuttle", part: "M3x6 BHCS", qty: qtyNumber(4), unit: "pcs" },
      { component: "Shuttle", part: "4mm ID 6mm OD 6mm tall Brass Bushing", qty: qtyNumber(3), unit: "pcs" },

    );
  }

  if (cfg.shuttleType === "FysetcCNC") {
    rows.push(
      { component: "Shuttle", part: "Fysetc CNC Shuttle", qty: qtyNumber(1), unit: "assembly" },
      { component: "Shuttle", part: "M3x10 SHCS", qty: qtyNumber(4), unit: "pcs" },
      { component: "Shuttle", part: "M3x30 SHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Shuttle", part: "M3 Heat Inserts", qty: qtyNumber(6), unit: "pcs" },
      { component: "Shuttle", part: "M3x8 BHCS", qty: qtyNumber(4), unit: "pcs" }
    );
  }

  if (cfg.shuttleType === "LDOCNC") {
    rows.push(
      { component: "Shuttle", part: "LDO CNC Shuttle", qty: qtyNumber(1), unit: "assembly" },
      { component: "Shuttle", part: "M3x10 SHCS", qty: qtyNumber(4), unit: "pcs" },
      { component: "Shuttle", part: "M3x40–50 SHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Shuttle", part: "M3 Heat Inserts", qty: qtyNumber(6), unit: "pcs" }
    );
  }

  return rows;
}

/************************************************************
 * Top Hat geometry by printer size
 ************************************************************/

const TOP_HAT_GEOMETRY = {
  "Voron 350": {
    vertical: { length: 250, count: 4 },
    horizontal: { length: 470, count: 8 },
    panel: { size: "483x223x3 mm", count: 4 },
    fasteners: {
      heatInserts: 56,
      m3x10: 24,
      m3x8: 56,
      tnut: 24
    }
  },
  "Voron 300": {
    vertical: { length: 200, count: 4 },
    horizontal: { length: 420, count: 8 },
    panel: { size: "433x173x3 mm", count: 4 },
    fasteners: {
      heatInserts: 56,
      m3x10: 24,
      m3x8: 56,
      tnut: 24
    }
  },
  "Voron 250": {
    vertical: { length: 200, count: 4 },
    horizontal: { length: 370, count: 8 },
    panel: { size: "383x173x3 mm", count: 4 },
    fasteners: {
      heatInserts: 56,
      m3x10: 24,
      m3x8: 48,
      tnut: 16
    }
  },
  "Micron 180": {
    vertical: { length: 150, count: 4 },
    horizontal: { length: 280, count: 8 },
    panel: { size: "290x130x3 mm", count: 4 },
    fasteners: {
      heatInserts: 56,
      m3x10: 24,
      m3x8: 48,
      tnut: 16
    }
  }
};

function bomTopHat(cfg) {
  const rows = [];
  if (cfg.topHatType !== "Extrusion") return rows;

  const geo = TOP_HAT_GEOMETRY[cfg.printerModel];
  if (!geo) return rows;

  // Extrusions
  rows.push(
    {
      component: "Top Hat",
      part: `${cfg.extrusionSize} Extrusion ${geo.vertical.length} mm`,
      qty: qtyNumber(geo.vertical.count),
      unit: "pcs"
    },
    {
      component: "Top Hat",
      part: `${cfg.extrusionSize} Extrusion ${geo.horizontal.length} mm`,
      qty: qtyNumber(geo.horizontal.count),
      unit: "pcs"
    }
  );

  // Panels
  rows.push({
    component: "Top Hat",
    part: `Top Hat Panel ${geo.panel.size}`,
    qty: qtyNumber(geo.panel.count),
    unit: "pcs"
  });

  // Supplementary fasteners (size-dependent)
  rows.push(
    {
      component: "Top Hat",
      part: "M3 Heat Inserts",
      qty: qtyNumber(geo.fasteners.heatInserts),
      unit: "pcs"
    },
    {
      component: "Top Hat",
      part: "M3x10 SHCS",
      qty: qtyNumber(geo.fasteners.m3x10),
      unit: "pcs"
    },
    {
      component: "Top Hat",
      part: "M3x8 SHCS",
      qty: qtyNumber(geo.fasteners.m3x8),
      unit: "pcs"
    },
    {
      component: "Top Hat",
      part: "M3 T-Nut Hammerhead",
      qty: qtyNumber(geo.fasteners.tnut),
      unit: "pcs"
    }
  );

  return rows;
}

function bomDoorBuffer(cfg) {
  const rows = [];
  if (cfg.doorBufferType === "None") return rows;

  const cb = CROSSBAR_LENGTHS[cfg.printerModel] || {};

  if (cfg.doorBufferType === "Standard") {
    rows.push(
      { component: "Door Buffer", part: "M3 T-Nut", qty: qtyNumber(22), unit: "pcs" },
      { component: "Door Buffer", part: "M3x8 SHCS", qty: qtyNumber(20), unit: "pcs" },
      { component: "Door Buffer", part: "M3x20 SHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Door Buffer", part: "M3 Heat Inserts", qty: qtyNumber(8), unit: "pcs" },
      { component: "Door Buffer", part: "Existing Voron Doors With Latches", qty: qtyNumber(1), unit: "pcs" }
    );
    if (cb.draftshift != null) {
      rows.push({
        component: "Door Buffer",
        part: `${cfg.extrusionSize} extrusion ${cb.draftshift} mm`,
        qty: 1,
        unit: "pcs"
      });
    }
  }

  if (cfg.doorBufferType === "LDO") {
    rows.push(
      { component: "Door Buffer", part: "M3 Heat Set Insert", qty: qtyNumber(8), unit: "pcs" },
      { component: "Door Buffer", part: "M3x8 SHCS", qty: qtyNumber(24), unit: "pcs" },
      { component: "Door Buffer", part: "M3 Hammer Nut", qty: qtyNumber(24), unit: "pcs" },
      { component: "Door Buffer", part: "M5x16 BHCS", qty: qtyNumber(2), unit: "pcs" },
      { component: "Door Buffer", part: "Existing Voron Door With LDO Hinges", qty: qtyNumber(1), unit: "pcs" }
    );

    const len = cb.ldo ?? cb.draftshift;
    if (len != null) {
      rows.push({
        component: "Door Buffer",
        part: `${cfg.extrusionSize} extrusion ${cb.ldo} mm`,
        qty: 1,
        unit: "pcs"
      });
    }
  }

  return rows;
}

function bomAxisScope(cfg) {
  if (cfg.includeAxisScope !== "Yes") return [];

  return [
    { component: "AxisScope", part: "OV9726 Camera Module", qty: qtyNumber(1), unit: "pcs" },
    { component: "AxisScope", part: "5V 3mm White LED (6000–6500K)", qty: qtyNumber(4), unit: "pcs" },
    { component: "AxisScope", part: "6x3 mm Magnet", qty: qtyNumber(4), unit: "pcs" }
  ];
}

function bomSexball(cfg) {
  if (cfg.includeSexball !== "Yes") return [];

  return [
    { component: "Sexball", part: "M4x8 SHCS", qty: qtyNumber(1), unit: "pcs" },
    { component: "Sexball", part: "5mmx20mm Binding Screw", qty: qtyNumber(1), unit: "pcs" },
    { component: "Sexball", part: "M2x8 Self Tapping", qty: qtyNumber(4), unit: "pcs" },
    { component: "Sexball", part: "5x7x8 Sleeve Bearing", qty: qtyNumber(2), unit: "pcs" },
    { component: "Sexball", part: "Z Endstop PCB", qty: qtyNumber(1), unit: "pcs" }
  ];
}

function bomRTVSilicone(cfg) {
  return [{
    component: "Dock Wiper; Dock Blocker",
    part: "RTV Silicone (High-Temp)",
    qty: qtyNumber(1),
    unit: "tube"
  }];
}

function buildBomData(cfg) {
  return [
    ...bomDockFrame(cfg),
    ...bomDock(cfg),
    ...bomDockWiper(cfg),
    ...bomDockBlocker(cfg),
    ...bomDockBase(cfg),
    ...bomUmbilical(cfg),
    ...bomShuttle(cfg),
    ...bomTopHat(cfg),
    ...bomDoorBuffer(cfg),
    ...bomAxisScope(cfg),
    ...bomSexball(cfg),
    ...bomRTVSilicone(cfg)
  ];
}
