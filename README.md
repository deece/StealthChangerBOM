# StealthChangerBOM

A browser-based, configuration-driven **Bill of Materials (BOM) generator** for the [StealthChanger](https://stealthchanger.com) ecosystem and related modular printer assemblies.

This project is designed to handle complex, variant-driven builds (toolheads, shuttles, docks, frames, top hats, accessories, etc.) while keeping parts centralized, deduplicated, and linkable to real-world suppliers.

---

## 🚀 How to Use

This project requires **no build system**, **no backend**, and **no dependencies**.

### 1. Clone the repository

```bash
git clone https://github.com/deece/StealthChangerBOM.git
```

### 2. Open the project in a browser

Navigate to the project directory and open `index.html` directly:

```text
file:///path/to/StealthChangerBOM/index.html
```

For example:

```text
file:///home/youruser/StealthChangerBOM/index.html
```

Any modern browser (Firefox, Chrome, Chromium) should work.

---

### 3. Configure your build

- Select printer model
- Choose toolheads
- Select shuttle type
- Enable optional accessories
- The BOM updates automatically

---


## 📁 File Overview

- `index.html`
  UI entry point

- `data.js`
  Parts registry, component definitions, BOM logic, supplier URLs

- `app.js`
  UI logic, configuration handling, rendering

- `style.css`
  Styling

---

## 📜 License

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)**.

You are free to:
- Use
- Modify
- Share
- Distribute

Under the terms of the GPL-3.0 license.

---

## © Copyright

Copyright © 2025
**Alastair D'Silva**
