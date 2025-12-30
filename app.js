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
 * Ordered checkbox persistence
 ************************************************************/

const ORDERED_STORAGE_KEY = "sc_bom_ordered_v1";

function loadOrdered() {
  try {
    const raw = localStorage.getItem(ORDERED_STORAGE_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    if (obj && typeof obj === "object") return obj;
    return {};
  } catch {
    return {};
  }
}

function saveOrdered(obj) {
  try {
    localStorage.setItem(ORDERED_STORAGE_KEY, JSON.stringify(obj || {}));
  } catch {
    // ignore (private mode / storage denied)
  }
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

  const ordered = loadOrdered();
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

  // --------------------------------------------------
  // RENDER ROWS
  // --------------------------------------------------

  for (const r of rendered) {
    const isOrdered = !!ordered[r.part];

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="text-align:center;">
        <input type="checkbox"
               data-part="${escapeHtml(r.part)}"
               ${isOrdered ? "checked" : ""}>
      </td>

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

  // --------------------------------------------------
  // CHECKBOX EVENT HANDLING (delegated per render)
  // --------------------------------------------------

  tbody.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener("change", e => {
      const part = e.target.dataset.part;
      const ordered = loadOrdered();

      if (e.target.checked) {
        ordered[part] = true;
      } else {
        delete ordered[part];
      }

      saveOrdered(ordered);
    });
  });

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
 * URL Handling
 ************************************************************/

const URL_PARAMS = [
  "printerModel",
  "extrusionSize",
  "toolheadCount",
  "dockWidth",
  "dockHeight",
  "frameType",
  "blockerType",
  "wiperType",
  "ptfeAddon",
  "shuttleType",
  "topHatType",
  "doorBufferType",
  "includeAxisScope",
  "includeSexball"
];

function updateUrlFromConfig(cfg, { push = true } = {}) {
  const params = new URLSearchParams();

  for (const key of URL_PARAMS) {
    if (cfg[key] != null) {
      params.set(key, cfg[key]);
    }
  }

  if (cfg.toolheads?.length) {
    params.set("toolheads", cfg.toolheads.join(","));
  }

  const url = new URL(window.location.href);
  url.search = params.toString();

  if (push) {
    history.pushState(null, "", url.href);
  } else {
    history.replaceState(null, "", url.href);
  }
}

function applyConfigFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (![...params.keys()].length) return;

  for (const key of URL_PARAMS) {
    if (params.has(key) && el(key)) {
      el(key).value = params.get(key);
    }
  }

  // Toolhead count must be applied BEFORE pickers
  if (params.has("toolheadCount")) {
    el("toolheadCount").value = params.get("toolheadCount");
  }

  // Toolheads applied after pickers exist
  const toolheadsParam = params.get("toolheads");
  const toolheads = toolheadsParam
    ? toolheadsParam.split(",")
    : [];

  return toolheads;
}

async function copyPermalink() {
  const url = window.location.href;

  try {
    await navigator.clipboard.writeText(url);
    alert("Permalink copied to clipboard");
  } catch (err) {
    // Fallback for older browsers / file:// restrictions
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    alert("Permalink copied to clipboard");
  }
}

/************************************************************
 * Init + listeners
 ************************************************************/

function init() {
  let lastToolheads = [];

  // ---------------------------------------------
  // 1) Apply URL config FIRST
  // ---------------------------------------------
  const urlToolheads = applyConfigFromUrl() || [];

  // ---------------------------------------------
  // 2) Toolhead picker builder
  // ---------------------------------------------
  function rebuildPickers(preferred) {
    const count = clampInt(el("toolheadCount").value, 1, 12, 1);
    const existing =
      preferred && preferred.length
        ? preferred
        : getToolheadSelections(lastToolheads.length || count);

    createToolheadPickers(count, existing);
    lastToolheads = getToolheadSelections(count);
  }

  rebuildPickers(urlToolheads);
  recalc();

  // ---------------------------------------------
  // 3) Unified change handler
  // ---------------------------------------------
  let isApplyingPopState = false;

  function onChange() {
    if (isApplyingPopState) return;

    const cfg = buildConfigFromUI();
    updateUrlFromConfig(cfg);
    recalc();
  }

  // ---------------------------------------------
  // 4) Listeners
  // ---------------------------------------------

  // Handele back/forward navigation
  window.addEventListener("popstate", () => {
    // Re-apply config from URL
    const toolheads = applyConfigFromUrl() || [];

    const cfg = buildConfigFromUI();
    updateUrlFromConfig(cfg, { push: false });

    // Rebuild toolhead pickers FIRST
    const count = clampInt(el("toolheadCount").value, 1, 12, 1);
    createToolheadPickers(count, toolheads);

    // Recompute everything
    recalc();
  });

  // Toolhead count (special: rebuild pickers)
  el("toolheadCount").addEventListener("input", () => {
    rebuildPickers();
    onChange();
  });

  // Standard selectors
  const ids = [
    "printerModel",
    "extrusionSize",
    "dockWidth",
    "dockHeight",
    "frameType",
    "blockerType",
    "wiperType",
    "ptfeAddon",
    "shuttleType",
    "topHatType",
    "doorBufferType",
    "includeAxisScope",
    "includeSexball"
  ];

  for (const id of ids) {
    const node = el(id);
    if (node) node.addEventListener("change", onChange);
  }

  // Toolhead selectors
  el("toolheadPickers").addEventListener("change", onChange);

  // CSV export
  el("exportBtn").addEventListener("click", exportCsv);

  // Permalink
  el("copyPermalinkBtn").addEventListener("click", copyPermalink);

  // Sorting
  el("thPart").addEventListener("click", () => {
    if (sortMode === "part") sortAsc = !sortAsc;
    else {
      sortMode = "part";
      sortAsc = true;
    }
    render(lastUnmergedRows);
  });

  el("thComponent").addEventListener("click", () => {
    if (sortMode === "component") sortAsc = !sortAsc;
    else {
      sortMode = "component";
      sortAsc = true;
    }
    render(lastUnmergedRows);
  });
}

init();
