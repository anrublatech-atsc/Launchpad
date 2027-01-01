# TriniCart

TriniCart is a client-side local grocery, roti, and essentials delivery prototype. It lets store owners, shoppers, drivers, and residents walk through an entire TTD-priced order—plus includes live unit economics, outreach leads, an 8-slide printable pitch deck, and a standalone mobile barcode shelf scanner (`/scanner.html`)—before investing in backend infrastructure.

---

## 1. System Architecture & Infrastructure Map

TriniCart runs as a static Single-Page Application (SPA) bundled with Vite and React 19, paired with an independent static mobile scanner page (`/scanner.html`). During the validation phase, there is no backend server or cloud database—all orders, catalog edits, pricing levers, and outreach notes persist locally in the browser's `localStorage`. Barcode auto-lookup on `/scanner.html` calls the public, CORS-enabled Open Food Facts API directly from the client.

```text
[Phone / Desktop Browser]
  ├── /              → TriniCart SPA (React 19 + Vite + Tailwind v4)
  │                    ├── Customer Storefront, Cart & Order Tracker
  │                    ├── Shopper Picking & Live Substitution Flow
  │                    ├── Store Portal (Stock, Prices, CSV Template/Import)
  │                    ├── Driver Dispatch Board (Optional 5th Role)
  │                    └── Economics Simulator, Target Stores & 8-Slide Pitch Deck
  │
  ├── /scanner.html  → Standalone Mobile Shelf Scanner (Static HTML/JS)
  │                    ├── Camera Barcode Reader (BarcodeDetector API / manual entry)
  │                    ├── Product Photo Capture (compressed thumbnail)
  │                    └── Exports CSV compatible with Store → Import CSV
  │
  ├── Browser Storage → localStorage
  │                     ├── trinicart_point_fortin_v2
  │                     └── trinicart_standalone_scanner_v1
  │
  └── External API    → https://world.openfoodfacts.org/api/v0/product/{barcode}.json
                        (read-only barcode lookup from /scanner.html; no API key required)

Deployment Pipeline:
[AI Studio] → [GitHub repo] → [Cloudflare Pages (dist/)] → [Custom Domain]
```

### Service & Port Inventory

| Service / Node | Role | Host / Network | Internal Port | External Port |
| :--- | :--- | :--- | :--- | :--- |
| `trinicart-web` (dev) | Local Vite dev server for SPA & `/scanner.html` | `0.0.0.0` (localhost) | `3000` | `3000` (dev only) |
| `trinicart-preview` | Local preview of production `dist/` bundle | localhost | `4173` (Vite default) | Local only |
| Cloudflare Pages | Static CDN hosting for `dist/` (SPA + `/scanner.html`) | Cloudflare Edge | N/A (static) | `443` (HTTPS) |
| Browser `localStorage` | Client-side persistence for demo state & scans | User browser | N/A | Local only |
| Open Food Facts API | Public barcode product-name lookup (scanner only) | `world.openfoodfacts.org` | N/A | `443` (HTTPS) |

---

## 2. Repository Structure

```text
.
├── .env.example                 # Example env vars injected by AI Studio runtime (not required for static deploy)
├── .gitignore                   # Git ignore rules
├── bun.lock                     # Dependency lockfile
├── index.html                   # HTML entry point, SEO/OG metadata & Google Fonts
├── metadata.json                # App metadata manifest
├── package.json                 # Scripts & dependencies (React 19, Vite 8, Tailwind 4, TypeScript 7)
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite build config + copies src/assets/ into dist/src/assets/
├── README.md                    # Project architecture, setup & operations guide
├── public/
│   ├── scanner.html             # Standalone mobile barcode & photo shelf scanner (zero React coupling)
│   └── assets/aistudio/         # Reference attachments (Point Fortin directory JSON, README template)
└── src/
    ├── main.tsx                 # React root mount
    ├── App.tsx                  # Shared app state, localStorage persistence, 3-zone header & role routing
    ├── index.css                # Tailwind v4 entry, font tokens & landscape @media print rules
    ├── types.ts                 # Shared TypeScript interfaces (stores, products, orders, pricing, leads)
    ├── data/
    │   └── seedData.ts          # Point Fortin stores, TT$ catalog, starter orders & 18 outreach leads
    ├── utils/
    │   ├── csvProducts.ts       # TriniCart product CSV template generator & parser
    │   ├── economics.ts         # Shared TT$ unit economics calculator & order status helpers
    │   └── format.ts            # TT$ currency formatting, timestamps & CSV download helper
    ├── components/
    │   ├── CartDrawer.tsx       # Slide-over cart & demo checkout drawer
    │   ├── CategoryVisual.tsx   # Product image wrapper with styled category fallback
    │   ├── CustomerView.tsx     # Storefront hero, store picker, catalog grid & order tracker
    │   ├── ShopperView.tsx      # Aisle picking checklist, swap proposals & chat log
    │   ├── StoreView.tsx        # Stock/price editor, CSV template/import & curbside packing
    │   ├── DriverView.tsx       # Optional 5th role Uber-style pickup & drop-off dispatch board
    │   ├── EconomicsView.tsx    # Live TT$ fee sliders, Target Stores CRM & CSV export
    │   └── PitchDeck.tsx        # 8-slide interactive presentation deck (fullscreen + PDF print)
    └── assets/images/           # Local Trinidad & community market product photography
```

---

## 3. Prerequisites & Setup

### Requirements

- **OS:** Any platform supporting Node.js (Linux, macOS, or Windows / WSL2)
- **Runtime & Tools:** Node.js 22+ (with `npm`), or Bun (lockfile is `bun.lock`); Git
- **Hardware:** Standard laptop/desktop for dev; smartphone with HTTPS browser for camera testing on `/scanner.html` (Android Chrome supports live `BarcodeDetector`; other browsers support manual barcode entry + rear-camera product photo capture)

### Environment Configuration

1. Clone the repository:
   ```bash
   git clone <github-repository-url>
   cd TriniCart
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Copy `.env.example` to `.env` if running inside a runtime that expects those variables. **Static builds and Cloudflare Pages deployments do not require any `.env` variables or API keys.**
   ```bash
   cp .env.example .env
   ```

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Placeholder injected by AI Studio runtime (unused by the static frontend and `/scanner.html`) | `MY_GEMINI_API_KEY` |
| `APP_URL` | Hosted applet URL injected by AI Studio runtime (not required on Cloudflare Pages) | `MY_APP_URL` |

---

## 4. Git Hooks, Lockfiles & State Locks

### Enabling Tracked Git Hooks

This repository does not currently ship a `.githooks/` directory. Once you add one for automated linting and secret scanning, enable it locally with:

```bash
git config core.hooksPath .githooks
chmod +x .githooks/*
```

Recommended hooks:
- `pre-commit`: Run `npm run lint` (`tsc --noEmit`) and scan staged diffs to ensure `.env` or secret tokens are never committed.
- `pre-push`: Run `npm run build` to confirm the Vite production bundle compiles cleanly before pushing to `main`.

### Dependency & Infrastructure Locks

- **Dependency Lockfile (`bun.lock`):** Commit lockfile updates whenever adding or upgrading packages so builds remain reproducible across local machines and Cloudflare Pages. If you standardize on `npm`, commit `package-lock.json` consistently (and avoid mixing multiple lockfiles unintentionally).
- **Deployment / State Locks:** There is no Terraform state or backend database lock in Phase 1. Cloudflare Pages automatically serializes branch builds and keeps atomic deploy history so you can roll back to any previous deployment in one click.

---

## 5. Quickstart & Day-2 Operations

### Start Locally (Development)

```bash
npm run dev
```

Open:
- Main app: `http://localhost:3000/`
- Standalone shelf scanner: `http://localhost:3000/scanner.html`

### Build, Type-Check & Preview

```bash
# Type-check TypeScript
npm run lint

# Build production static bundle into dist/
npm run build

# Preview production dist/ bundle locally
npm run preview

# Clean build output
npm run clean
```

### Deploy via GitHub → Cloudflare Pages

1. Push the repository from **AI Studio** to **GitHub**.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select your **GitHub** repository.
3. Set the build configuration:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Attach your custom domain under **Custom domains** so both `/` (TriniCart) and `/scanner.html` (mobile shelf scanner) are served over HTTPS. Future pushes to GitHub auto-deploy automatically.

### Health Checks & Logs

- **Build & Deploy Logs:** View live build output and deployment status inside **Cloudflare Pages → Deployments**.
- **Client Runtime Verification:** After deploying, open `https://<your-domain>/` and `https://<your-domain>/scanner.html` on a mobile device, verify camera permission on `/scanner.html`, and confirm browser DevTools Console shows zero errors.
- **Note on Phase 1 Browser Storage:** Because there is no server yet, data changes made in one browser do not sync to another phone.

### Backup & Recovery

- **Client-Side Data Keys:**
  - `trinicart_point_fortin_v2` — stores, catalog products, active cart, demo orders, TT$ pricing settings, and Target Stores outreach leads.
  - `trinicart_standalone_scanner_v1` — scanned barcodes, product details, TT$ prices, and compressed shelf photo thumbnails captured on `/scanner.html`.
- **Manual Backup Commands (In-App):**
  - **Target Stores CRM:** Open **Economics → Target stores → Export CSV** (`trinicart-point-fortin-targets.csv`).
  - **Scanned Products:** Open `/scanner.html` → **Download CSV** (`trinicart-scanned-products.csv`), then load into TriniCart via **Store → Import CSV**.
  - **Pitch Deck PDF:** Open **Economics → Pitch slides → Print / Save as PDF** (exports all 8 slides in landscape layout).
- **Reset Demo State:** Click **Reset demo** in the workspace context bar to wipe `trinicart_point_fortin_v2` and restore the default Point Fortin seed data.

---

### Planned Roadmap (Post-Validation)

- **Phase 2:** Walk Point Fortin anchor stores (`Southern Food Basket`, `Lee's Supermarket`, `Persad's Investments LTD`, `Paddy's Roti Shop`, `Souse Master`, `Trini Food Fantasy`), gather real catalogs via `/scanner.html`, and bake approved CSVs into `src/data/seedData.ts`.
- **Phase 3:** Add real user accounts, shared cloud database sync across devices, live payment handling, and revisit WhatsApp Business integration once platform stability improves.
