# TriniCart Launchpad (Point 14 Sites)

TriniCart Launchpad builds and previews standalone, mobile-first retail websites for Point Fortin (Point 14), Trinidad and Tobago businesses—currently focused on **3 food outlets** (`Paddy's Roti Shop`, `Souse Master`, `Trini Food Fantasy`) and **2 anchor groceries** (`Southern Food Basket Market Place`, `Lee's Supermarket`)—that link directly out to your separate **TriniCart** app. It also includes an Owner Approval & Invoice Desk, a 3- and 6-month **Proof Report** for converting free pilots into monthly contracts, a 4-phase Launch To-Do Plan, and the full Point Fortin Outreach Directory.

---

## 1. System Architecture & Infrastructure Map

TriniCart Launchpad runs as a client-side Single-Page Application (SPA) bundled with Vite 8, React 19, and Tailwind CSS v4. There is no backend server or cloud database in this phase—all preview orders, click/tap counters, pilot contract terms, checklist items, and outreach statuses persist locally in the browser's `localStorage`. Each standalone website links outward to your separate **TriniCart** Cloudflare Pages deployment using SPA-safe query links (`/?store=<slug>&item=<itemId>`) and exports barcode-ready CSV catalogs compatible with TriniCart's `Store → Import CSV`.

```text
[Phone / Desktop Browser]
  ├── /  → TriniCart Launchpad SPA (React 19 + Vite 8 + Tailwind v4)
  │        ├── Client Websites (Paddy's Roti Shop, Souse Master, Trini Food Fantasy,
  │        │                    Southern Food Basket Market Place, Lee's Supermarket)
  │        ├── Link TriniCart Modal (external URL config + per-store CSV export)
  │        ├── Owner Desk (human-in-the-loop order approval & WhatsApp invoicing)
  │        ├── Proof Report (real click counters, 30/90/180-day review & Income CSV)
  │        ├── To-Do Plan (4-phase launch checklist with custom tasks)
  │        └── Outreach Directory (Waves 1–3 from Point Fortin directory JSON)
  │
  ├── Browser Storage → localStorage
  │                     ├── trinicart_orders_v2
  │                     ├── trinicart_tasks_v2
  │                     ├── trinicart_lead_stages_v2
  │                     ├── trinicart_cart_v2
  │                     ├── trinicart_base_url_v1
  │                     ├── trinicart_link_mode_v1
  │                     ├── trinicart_shop_events_v2
  │                     └── trinicart_pilot_configs_v3
  │
  └── Outbound Integrations (zero API keys required)
        ├── External TriniCart App  → https://<trinicart-domain>/?store=<slug>[&item=<id>]
        ├── TriniCart CSV Bridge    → <slug>-trinicart-catalog.csv (Store → Import CSV)
        ├── WhatsApp Deep Links     → https://wa.me/<digits>?text=<encoded-message>
        └── Google Maps Directions  → https://www.google.com/maps/search/?api=1&query=...

Deployment Pipeline:
[AI Studio] → [GitHub repo] → [Cloudflare Pages (dist/)] → [Custom Domain]
```

### Service & Port Inventory

| Service / Node | Role | Host / Network | Internal Port | External Port |
| :--- | :--- | :--- | :--- | :--- |
| `trinicart-launchpad-web` (dev) | Local Vite dev server for the SPA | `0.0.0.0` (localhost) | `3000` | `3000` (dev only) |
| `trinicart-launchpad-preview` | Local preview of production `dist/` bundle | localhost | `4173` (Vite default) | Local only |
| Cloudflare Pages | Static CDN hosting for `dist/` | Cloudflare Edge | N/A (static) | `443` (HTTPS) |
| Browser `localStorage` | Client-side persistence for demo orders, pilots, tasks & click counts | User browser | N/A | Local only |
| External TriniCart App | Separate repo handling cart, picking, delivery & `/scanner.html` | User's Cloudflare Pages domain | N/A (external) | `443` (HTTPS) |

---

## 2. Repository Structure

```text
.
├── .env.example                 # Example env vars injected by AI Studio runtime (unused in static deploy)
├── .gitignore                   # Git ignore rules
├── .node-version                # Pins Node.js 22 for Cloudflare Workers Builds & local tooling
├── bun.lock                     # Dependency lockfile
├── index.html                   # HTML entry point, OG metadata & Google Fonts (Bricolage, DM Sans, IBM Plex Mono)
├── metadata.json                # App metadata manifest
├── package.json                 # Scripts & dependencies (React 19, Vite 8, Tailwind 4, TypeScript 7)
├── README.md                    # Project architecture, setup & operations guide
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite build config + copies src/assets/ into dist/src/assets/
├── wrangler.jsonc               # Cloudflare Workers Static Assets config (serves ./dist as an SPA)
├── public/
│   └── assets/aistudio/         # Source reference attachments
│       ├── Point_Fortin_Retail___Business_Directory_-_Web_Development_Outreach_d79ed672.json
│       ├── README_3cd3ae29.md   # Original TriniCart README reference
│       └── readme_template_9d29c16f.md
└── src/
    ├── main.tsx                 # React root mount
    ├── App.tsx                  # Shared state, localStorage persistence, routing & modals
    ├── index.css                # Tailwind v4 entry, theme tokens, typography & drawer animations
    ├── types.ts                 # Shared TypeScript interfaces (shops, orders, pilots, events, tasks, directory)
    ├── utils.ts                 # TT$ formatting, TriniCart query URL builder, WhatsApp links & CSV exporters
    ├── data/
    │   └── pointFortinData.ts   # Wave 1 stores (3 food + 2 groceries), seed orders, checklist & full directory
    └── components/
        ├── Header.tsx           # 3-zone top bar (Wordmark, 5 nav links, Link TriniCart CTA)
        ├── StorefrontView.tsx   # 5-store selector, Desktop/Phone toggle, CSV export & pitch actions
        ├── ShopWebsite.tsx      # Standalone branded retail website renderer with barcode & TriniCart handoff
        ├── LinkSettingsModal.tsx# TriniCart base URL config, /?store= links & per-store CSV export
        ├── CartDrawer.tsx       # Optional local preview checkout drawer for walk-in demos
        ├── OwnerDeskView.tsx    # Approval queue, invoice follow-up modal & WhatsApp receipts
        ├── ProofReportView.tsx  # Real click tracking, 30/90/180-day review countdown & Income CSV export
        ├── TodoPlanView.tsx     # 4-phase launch checklist with custom task entry & demo deep links
        └── DirectoryView.tsx    # Point Fortin outreach directory sorted into Waves 1–3 + stage tracker
```

---

## 3. Prerequisites & Setup

### Requirements

- **OS:** Any platform supporting Node.js (Linux, macOS, or Windows / WSL2)
- **Runtime & Tools:** Node.js 22+ (with `npm`), or Bun (lockfile is `bun.lock`); Git
- **Hardware:** Standard laptop/desktop for dev; any smartphone browser for walk-in mobile demos (`Phone` preview toggle also available on desktop)

### Environment Configuration

1. Clone the repository:
   ```bash
   git clone <github-repository-url>
   cd <repository-name>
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
| `GEMINI_API_KEY` | Placeholder injected by AI Studio runtime (unused by this static frontend) | `MY_GEMINI_API_KEY` |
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
- `pre-commit`: Run `npm run lint` (`tsc --noEmit`) and scan staged diffs so `.env` or secret tokens are never committed.
- `pre-push`: Run `npm run build` to verify the Vite production bundle compiles cleanly before pushing to `main`.

### Dependency & Infrastructure Locks

- **Dependency Lockfile (`bun.lock`):** Commit lockfile updates whenever adding or upgrading packages so builds remain reproducible across local machines and Cloudflare Pages. If you standardize on `npm`, commit `package-lock.json` consistently rather than mixing lockfiles.
- **Deployment / State Locks:** There is no Terraform state or backend database lock in this phase. Cloudflare Pages serializes branch builds automatically and retains atomic deployment history for one-click rollbacks.

---

## 5. Quickstart & Day-2 Operations

### Start Locally (Development)

```bash
npm run dev
```

Open `http://localhost:3000/` in your browser.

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

### Deploy via GitHub → Cloudflare (Workers Builds & Static Assets)

This repo includes `wrangler.jsonc` (configured to serve `./dist` as a Single-Page Application) and `.node-version` (pins Node.js `22`).

1. Push the repository from **AI Studio** to **GitHub**.
2. In **Cloudflare Dashboard → Workers & Pages → Create**, connect your **GitHub** repository.
3. Configure the build:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Node version:** automatically read from `.node-version` (`22`)
   - **Static assets directory:** automatically read from `wrangler.jsonc` (`./dist`)
4. Attach your custom domain under **Settings → Domains & Routes → Add Custom Domain**. Future pushes to GitHub auto-deploy automatically.

### Health Checks & Logs

- **Build & Deploy Logs:** Monitor builds inside **Workers & Pages → your project → Deployments**.
- **Runtime Verification:** Open the deployed URL on desktop and mobile, confirm all 5 websites render cleanly in both **Desktop** and **Phone** previews, test **Export CSV**, and verify the browser DevTools Console has zero errors.
- **Client-Side Note:** Because persistence uses `localStorage`, orders, tap counters, and pilot settings entered on one device do not automatically sync to another phone.

### Backup & Recovery

- **Browser Storage Keys:**
  - `trinicart_orders_v2` — preview & manually logged website-attributed orders
  - `trinicart_tasks_v2` — Launch To-Do Plan completion state and custom tasks
  - `trinicart_lead_stages_v2` — outreach status per Point Fortin directory lead
  - `trinicart_cart_v2` — active local preview cart items
  - `trinicart_base_url_v1` & `trinicart_link_mode_v1` — configured external TriniCart URL & link mode
  - `trinicart_shop_events_v2` — real tracked clicks (Menu/TriniCart, WhatsApp, Google Maps)
  - `trinicart_pilot_configs_v3` — 30/90/180-day pilot start dates, targets, monthly fees & ownership setting
- **Manual CSV Backups (In-App):**
  - **Catalog CSV (for TriniCart):** Open **Websites → Export CSV** (or **Link TriniCart → CSV**) to download `<slug>-trinicart-catalog.csv` with `barcode, name, category, price_ttd, description, unit_or_prep, in_stock`.
  - **Pilot Income Report CSV:** Open **Proof Report → Export Income CSV** to download `<slug>-pilot-income-report.csv` for 3- or 6-month owner keep-or-pay review meetings.
- **Resetting Demo Data:** Use **Owner Desk → Reset Sample Orders**, **Proof Report → Reset Tap Counters**, or **To-Do Plan → Reset** inside the UI.

---

### Integration Workflow with TriniCart & Roadmap

1. **Connect your live TriniCart URL:** Open **Link TriniCart**, switch to **External TriniCart URL**, and paste your deployed Cloudflare Pages URL. Every button generates `/?store=<slug>&item=<id>`.
2. **Replace starter items with real data:** Collect actual menu board prices for **Paddy's Roti Shop**, **Souse Master**, and **Trini Food Fantasy**, and scan the top 50–100 barcode staples at **Southern Food Basket Market Place** and **Lee's Supermarket** using TriniCart's `/scanner.html`.
3. **Run 3- or 6-month pilots:** Place counter QR cards, track clicks and attributed orders in **Proof Report**, do a quick Day-30 check-in, and export the Income CSV at review time so owners can decide to keep and pay monthly or pause.
4. **Next Waves (after paying Wave 1 clients):** Expand to **Wave 2** (`Amorette Cafe`, `Persad's Investments LTD`, salons & boutiques) and later connect **Odoo Community** for **Wave 3** heavy-catalog hardware and auto-parts stores.
