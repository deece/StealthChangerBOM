/************************************************************
 * DOM helpers
 ************************************************************/

function el(id) {
  return document.getElementById(id);
}

function clampInt(v, min, max, fallback) {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/************************************************************
 * Quantity helpers (UI-side)
 ************************************************************/

function qtyToString(q) {
  if (!q) return "";
  if (q.kind === "number") return String(q.n);
  if (q.kind === "range") return `${q.min}–${q.max}`;
  if (q.kind === "text") return q.text;
  return String(q);
}

function qtyAdd(a, b) {
  if (a.kind === "number" && b.kind === "number") {
    return { kind: "number", n: a.n + b.n };
  }
  if (a.kind === "range" && b.kind === "range") {
    return { kind: "range", min: a.min + b.min, max: a.max + b.max };
  }
  if (a.kind === "range" && b.kind === "number") {
    return { kind: "range", min: a.min + b.n, max: a.max + b.n };
  }
  if (a.kind === "number" && b.kind === "range") {
    return { kind: "range", min: a.n + b.min, max: a.n + b.max };
  }

  const ta = qtyToString(a);
  const tb = qtyToString(b);
  if (ta === tb) return { kind: "text", text: ta };
  return { kind: "text", text: `${ta} + ${tb}` };
}

/************************************************************
 * Toolhead picker UI
 ************************************************************/

function createToolheadPickers(count, existingValues) {
  const host = el("toolheadPickers");
  host.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const wrap = document.createElement("div");

    const label = document.createElement("label");
    label.textContent = `Dock #${i + 1} toolhead`;
    label.setAttribute("for", `toolhead_${i}`);

    const sel = document.createElement("select");
    sel.id = `toolhead_${i}`;

    for (const t of TOOLHEAD_TYPES) {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = t;
      sel.appendChild(opt);
    }

    const val = existingValues?.[i] || "DragonBurner";
    sel.value = TOOLHEAD_TYPES.includes(val) ? val : "DragonBurner";

    wrap.appendChild(label);
    wrap.appendChild(sel);
    host.appendChild(wrap);
  }
}

function getToolheadSelections(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const s = el(`toolhead_${i}`);
    out.push(s ? s.value : "DragonBurner");
  }
  return out;
}

function summarizeToolheads(toolheads) {
  const map = new Map();
  for (const t of toolheads) map.set(t, (map.get(t) || 0) + 1);
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, v]) => `${v}× ${k}`)
    .join(", ");
}

/************************************************************
 * Build config
 ************************************************************/

function buildConfigFromUI() {
  const toolheadCount = clampInt(el("toolheadCount").value, 1, 12, 1);
  const toolheads = getToolheadSelections(toolheadCount);

  return {
    printerModel: el("printerModel").value,
    extrusionSize: el("extrusionSize").value,
    toolheadCount,
    toolheads,
    dockWidth: el("dockWidth").value,
    dockHeight: el("dockHeight").value,
    frameType: el("frameType").value,
    blockerType: el("blockerType").value,
    wiperType: el("wiperType").value,
    ptfeAddon: el("ptfeAddon").value,
    shuttleType: el("shuttleType").value,
    topHatType: el("topHatType").value,
    doorBufferType: el("doorBufferType").value,
    includeAxisScope: el("includeAxisScope").value,
    includeSexball: el("includeSexball").value
  };
}

/************************************************************
 * Crossbar + warnings
 ************************************************************/

function refreshCrossbarPill(cfg) {
  const cb = CROSSBAR_LENGTHS[cfg.printerModel] || {};
  let msg = "Crossbar: (none)";

  if (cfg.doorBufferType === "Standard") {
    if (cb.draftshift != null) msg = `Crossbar: ${cb.draftshift} mm (DraftShift)`;
  } else if (cfg.doorBufferType === "LDO") {
    if (cb.ldo != null) msg = `Crossbar: ${cb.ldo} mm (LDO)`;
    else if (cb.draftshift != null)
      msg = `Crossbar: ${cb.draftshift} mm (DraftShift fallback)`;
  }

  el("crossbarInfo").textContent = msg;
}

function computeWarnings(cfg) {
  const w = [];
  if (cfg.printerModel.startsWith("Micron") && cfg.extrusionSize !== "1515") {
    w.push("Micron selected but extrusion is not 1515.");
  }
  if (cfg.frameType === "Short") {
    w.push("Short frame: ensure tool compatibility.");
  }
  return w;
}

/************************************************************
 * Sorting / rendering
 ************************************************************/

let sortMode = "part"; // "part" | "component"
let sortAsc = true;

let lastUnmergedRows = [];
let lastRenderedRows = [];

function render(rowsUnmerged) {
  const tbody = el("bomTable").querySelector("tbody");
  tbody.innerHTML = "";

  let rendered = [];

  if (sortMode === "component") {
    rendered = rowsUnmerged
      .slice()
      .sort((a, b) => {
        const c = a.component.localeCompare(b.component);
        if (c !== 0) return sortAsc ? c : -c;
        return a.part.localeCompare(b.part);
      })
      .map(r => ({
        part: r.part,
        magnetic: !!r.magnetic,
        component: r.component,
        qty: qtyToString(r.qty),
        unit: r.unit || ""
      }));
  } else {
    const map = new Map(); // key = part||unit

    for (const r of rowsUnmerged) {
      const key = `${r.part}||${r.unit || ""}`;
      if (!map.has(key)) {
        map.set(key, {
          part: r.part,
          magnetic: !!r.magnetic,
          unit: r.unit || "",
          qty: r.qty,
          components: new Set([r.component])
        });
      } else {
        const cur = map.get(key);
        cur.qty = qtyAdd(cur.qty, r.qty);
        cur.components.add(r.component);
        cur.magnetic = cur.magnetic || !!r.magnetic;
      }
    }

    rendered = Array.from(map.values())
      .sort((a, b) => {
        const c = a.part.localeCompare(b.part);
        return sortAsc ? c : -c;
      })
      .map(r => ({
        part: r.part,
        magnetic: r.magnetic,
        component: Array.from(r.components).sort().join("; "),
        qty: qtyToString(r.qty),
        unit: r.unit
      }));
  }

  for (const r of rendered) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(r.part)}</strong></td>
      <td style="text-align:center;">
        ${
          r.magnetic
            ? `<span title="Must be ferromagnetic steel (not aluminium or stainless)">✓</span>`
            : ""
        }
      </td>
      <td class="muted">${escapeHtml(r.component)}</td>
      <td>${escapeHtml(r.qty)}</td>
      <td class="muted">${escapeHtml(r.unit)}</td>
    `;
    tbody.appendChild(tr);
  }

  lastRenderedRows = rendered;
  el("sortSummary").textContent =
    sortMode === "part"
      ? `Sorted by Part (${sortAsc ? "A→Z" : "Z→A"}), merged`
      : `Sorted by Component (${sortAsc ? "A→Z" : "Z→A"}), unmerged`;
}

/************************************************************
 * Recompute pipeline
 ************************************************************/

function recalc() {
  const cfg = buildConfigFromUI();

  el("dockSummary").textContent =
    `${cfg.toolheadCount} docks — Width: ${cfg.dockWidth}, Height: ${cfg.dockHeight}`;
  el("toolheadSummary").textContent =
    `Toolheads: ${summarizeToolheads(cfg.toolheads)}`;

  refreshCrossbarPill(cfg);

  const warnings = computeWarnings(cfg);
  const wEl = el("warnings");
  if (warnings.length) {
    wEl.style.display = "";
    wEl.textContent = "⚠ " + warnings.join(" ");
  } else {
    wEl.style.display = "none";
    wEl.textContent = "";
  }

  lastUnmergedRows = buildBomData(cfg);
  render(lastUnmergedRows);
}

/************************************************************
 * CSV export
 ************************************************************/

function csvCell(v) {
  const s = String(v ?? "");
  if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

function exportCsv() {
  const header = ["Part", "Component", "TotalQty", "Unit"];
  const lines = [header.join(",")];

  for (const r of lastRenderedRows) {
    lines.push([
      csvCell(r.part),
      csvCell(r.component),
      csvCell(r.qty),
      csvCell(r.unit)
    ].join(","));
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "stealthchanger_bom.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/************************************************************
 * Init + listeners
 ************************************************************/

function init() {
  let lastToolheads = [];

  function rebuildPickers() {
    const count = clampInt(el("toolheadCount").value, 1, 12, 1);
    const existing = getToolheadSelections(lastToolheads.length || count);
    createToolheadPickers(count, existing);
    lastToolheads = getToolheadSelections(count);
  }

  rebuildPickers();
  recalc();

  el("toolheadCount").addEventListener("input", () => {
    rebuildPickers();
    recalc();
  });

  const ids = [
    "printerModel","extrusionSize","dockWidth","dockHeight","frameType",
    "blockerType","wiperType","ptfeAddon","shuttleType","topHatType",
    "doorBufferType","includeAxisScope","includeSexball"
  ];
  for (const id of ids) el(id).addEventListener("change", recalc);

  el("toolheadPickers").addEventListener("change", recalc);
  el("exportBtn").addEventListener("click", exportCsv);

  el("thPart").addEventListener("click", () => {
    if (sortMode === "part") sortAsc = !sortAsc;
    else { sortMode = "part"; sortAsc = true; }
    render(lastUnmergedRows);
  });

  el("thComponent").addEventListener("click", () => {
    if (sortMode === "component") sortAsc = !sortAsc;
    else { sortMode = "component"; sortAsc = true; }
    render(lastUnmergedRows);
  });
}

init();
