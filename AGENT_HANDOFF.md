# HELPME AI — Full Development to Demo Deployment Agent Handoff

> **How to use this document:** Give this entire file as the task prompt to the next coding agent working in `/home/ad/helpmeai_01`. Everything below reflects the exact verified state of the codebase, what has already been completed and pushed, and the exact remaining work required to finish full development, polish the design, verify quality, push every milestone, and deploy the live demo to Vercel.

---

## 1. Mission Prompt (Execute End-to-End)

You are taking over full-stack development, UI/UX design polish, verification, and Vercel demo deployment for **HELPME AI** — a voice-first, multilingual civic emergency triage and NIPOST digital postcode dispatch platform built for **Ilorin, Kwara State, Nigeria** (Kwara AI Summit 2.0 showcase).

### Hard Rules
1. **Use the relevant skills in `/home/ad/.agents/skills/` and `/home/ad/.gemini/antigravity-cli/skills/`** before editing UI or motion:
   - `impeccable` (and `reference/craft-floor.md` + `reference/polish.md`)
   - `better-interface`
   - `frontend-ui-engineering`
   - `landing-page-design`
   - `animate` + `transitions-polish`
   - `humanize`
   - `agent-browser` (or headless Chrome `/usr/bin/google-chrome`) for final visual verification
2. **Keep pushing every change you make.** After each logical milestone (and after final verification/deployment config), run `npm run typecheck`, commit with a clear conventional commit message, and run `git push origin helpmeai_01`.
3. **Preserve the incumbent brand identity while elevating craft:** Clean Swiss-civic emergency command aesthetic (`#F8FAFC` / `#FFFFFF` surfaces, `#0F172A` slate-navy, `#1E3A8A` civic cobalt, `#DC2626` critical emergency red, `#059669` verified postcode emerald, `#D97706` urgent amber; `Plus Jakarta Sans` + `JetBrains Mono`). Unify all leftover `"Emerge AI"` references to **`HELPME AI`**.
4. **Zero broken demo paths:** The app MUST work cleanly both **with** a live `GEMINI_API_KEY` (Gemini 2.5 Flash) and **without** a key (via the built-in Kwara Spatial & Multilingual Triage Engine). Never let missing API keys cause HTTP 500 errors during a demo.

---

## 2. Environment & Repository State

- **Workspace path:** `/home/ad/helpmeai_01`
- **GitHub repository:** `https://github.com/thecreativepro/helpmeai_01.git`
- **Active branch:** `helpmeai_01` (push access verified via `gh` / `Adeoye100`)
- **Runtime:** Node `v24.14.1`, npm `11.11.0`, Vite `8.x`, React `19.x`, Tailwind CSS `4.x`, TypeScript `7.x`, Express `4.x`, Motion `12.x`, Lucide icons
- **Deployment target:** **Vercel** (static Vite frontend + Vercel Serverless Functions under `api/`)
- **Dependencies:** Already installed cleanly (`npm install` succeeded with 0 vulnerabilities after fixing the `esbuild` peer conflict)

---

## 3. What Is Already Completed

The backend architecture, shared spatial triage engine, data enrichment, and Vercel deployment scaffolding are already built and typecheck cleanly:

| Area | Files | Status |
| --- | --- | --- |
| Package & Vite config | `package.json`, `vite.config.ts` | Fixed `vite@8` ↔ `esbuild@^0.28.0` peer conflict; renamed package to `helpme-ai`; replaced `__dirname` with `import.meta.dirname`; added `typecheck` script. |
| Types & Ilorin Spatial Data | `src/types/triage.ts`, `src/data/ilorinData.ts` | Added `digitalPostcode` (11-char format like `KW 07 A09 DB 09`), `nipostSixDigit` (e.g. `240103`), `engineMode`, and `PilotInquiry` types; expanded authoritative Ilorin zones to 12 zones (added `Adewole Estate` and `Gaa Akanbi`). |
| Shared Triage & Postcode Engine | `src/server/triageEngine.ts` | Replaced invalid Gemini model IDs (`gemini-4-hydrogen` / `gemini-3.1-flash-lite`) with real `gemini-2.5-flash` (fallback `gemini-2.0-flash`, configurable via `GEMINI_MODEL`). Implemented a deterministic Kwara Spatial & Multilingual Triage Engine (Yoruba, Pidgin, English + Haversine unit matching + Nominatim geocoding + localized first-aid instructions) so `/api/triage` and `/api/resolve-postcode` work cleanly with or without `GEMINI_API_KEY`. |
| Stateful Runtime Store | `src/server/store.ts` | Added runtime store for incidents, responder asset dispatch statuses, asset reset, and pilot partnership inquiries. |
| Local Express Server | `server.ts` | Unified to `HELPME AI`, lazy Gemini initialization (no startup warnings), security headers, Express 5-safe SPA fallback (`/{*splat}`), and full REST API: `/api/health`, `/api/postcodes`, `/api/assets`, `/api/assets/reset`, `/api/incidents`, `/api/incidents/:incidentId/dispatch`, `/api/triage`, `/api/resolve-postcode`, `/api/pilot-inquiries`. |
| Vercel Serverless Functions & Config | `vercel.json`, `api/health.ts`, `api/triage.ts`, `api/resolve-postcode.ts`, `api/incidents.ts`, `api/assets.ts`, `api/pilot-inquiries.ts`, `api/postcodes.ts` | Complete Vercel deployment routing, security headers, SPA fallback, and serverless API endpoints mirroring `server.ts`. |

---

## 4. Remaining Development & Polish Plan (Execute In Order)

### Phase 1 — Wire the Complete Full-Stack Application (`App.tsx` + Command Console)
Currently, `src/App.tsx` ONLY renders the landing page, leaving five complete operational components (`TopBar.tsx`, `CitizenIntakePanel.tsx`, `CommandDispatchPanel.tsx`, `IlorinZoneMap.tsx`, `DirectoryAndAssetViews.tsx`) completely unwired and unreachable!

1. **Create a clean unified navigation / view controller in `src/App.tsx`** (using lightweight History API / hash or URL path sync so `/`, `/console`, `/console/postcodes`, `/console/assets`, `/console/history` work seamlessly with browser Back/Forward and refresh, plus a branded 404 fallback for unknown routes):
   - **Landing Showcase (`/`):** `LandingHeader`, `HeroSection`, `ProblemAndPipelineSections`, `InteractiveMiniSimulator`, `PilotAndFooterSection`.
   - **Full Command & Dispatch Center (`/console`):** `TopBar` + 4 views (`Dispatch Console`, `Postcode Directory`, `Responder Assets`, `Incident History`) with a clear button in `TopBar` to return to the Landing Showcase (`← Overview`).
2. **Connect every interactive flow to live backend APIs:**
   - **Command Console (`CitizenIntakePanel` + `CommandDispatchPanel`):**
     - Submit text, voice note (`audioBase64` + `audioMimeType`), or postcode to `POST /api/triage`.
     - Display active engine badge (`Gemini 2.5 Flash` vs `Kwara Spatial Engine`) from `/api/health` or `triageResult.engineMode` so demo presenters know the live mode at a glance.
     - Confirm dispatch via `POST /api/incidents` (or `/api/incidents/:id/dispatch` on Express / `POST /api/incidents` with `{ incidentId, unitId }` on Vercel — unify the client & both servers on `POST /api/incidents/dispatch` or `POST /api/incidents` so local Express and Vercel behave 100% identically!).
     - Load and persist session incidents & responder asset statuses cleanly (syncing server + client state so serverless cold starts never wipe the user's active demo session).
     - Reset responder statuses via `POST /api/assets` / `POST /api/assets/reset` (make sure Express and Vercel accept the exact same route and HTTP method!).
   - **Landing → Console Handoff:**
     - Add an **"Open Command Console"** link/button in `LandingHeader` and a **"Hand Off to Command Console →"** action inside `InteractiveMiniSimulator` that opens `/console` with the currently simulated scenario preloaded and ready to dispatch on the live Ilorin Zone Map!
   - **Pilot Partnership Form (`PilotAndFooterSection.tsx`):**
     - Wire submission to `POST /api/pilot-inquiries` with loading state, inline validation, error recovery, and display of the returned confirmation receipt ID (`inquiry.id`).
3. **Unify Branding Everywhere:**
   - Replace every remaining `"Emerge AI"` string with **`HELPME AI`** in `metadata.json`, `src/components/TopBar.tsx`, and any comments/labels.

> **Milestone Commit & Push #1:** `feat(app): wire full HELPME AI Command Dispatch Console, live API flows, and routing` → `git push origin helpmeai_01`

---

### Phase 2 — Fix Identified Functional, Data & Responsive Defects
Fix every defect already spotted in the codebase audit and baseline screenshots:

1. **Factual postcode mismatch in `src/components/ProblemAndPipelineSections.tsx` (lines 257–294):**
   - The map callouts and prose currently show `KW 02 A09 DB 09` (02 = Baruten LGA) right above `LGA: 07 (Ilorin South)`.
   - Change the callouts and prose to `KW 07 A09 DB 09`, `KW 07 A09 DB 14`, and `KW 07 A09 DB 04` so all parcel labels accurately match **Ilorin South (LGA 07)**.
2. **Missing mobile navigation in `src/components/LandingHeader.tsx`:**
   - Currently the nav links use `hidden md:flex` with no mobile menu toggle.
   - Add an accessible mobile menu drawer/popover with animated menu icon toggle, `aria-expanded`, `Escape` key close, and link to both landing sections and the full Command Console.
3. **Hero layout & mobile polish in `src/components/HeroSection.tsx`:**
   - Fix the awkward line break where `"—not 20 minutes."` orphans onto line 3 on desktop and mobile. Rewrite cleanly without em-dash (e.g., `"Emergency dispatch that finds callers in seconds, not 20 minutes."`).
   - Fix the metadata line above the H1 that wraps onto mobile with a stray leading `·` dot; make it a crisp, balanced single-row or clean wrapped metadata strip without awkward leading separators.
   - Fix the bottom overlay bar on the hero dispatch image so `"Live Intake Transformation"` and `"Ilorin South · Verified"` never wrap clumsily on 390px screens.
4. **Update `src/components/IlorinZoneMap.tsx` for all 12 Ilorin zones & richer telemetry:**
   - Add label offset overrides for the 2 newly added zones (`240243-KW-ILR-076` Adewole Estate and `240103-KW-ILR-142` Gaa Akanbi) and verify zero label collisions across the SVG viewport.
   - Show both the 11-character Digital Postcode (`KW 07 A09 DB 09`) and 6-digit NIPOST code (`240103`) in the Zone Inspector footer and `CommandDispatchPanel.tsx` / `PostcodeDirectoryView`.
   - Add a subtle animated flow along the active dispatch route line (gated by `@media (prefers-reduced-motion: no-preference)`).
5. **Normalize Express vs. Vercel API routes:**
   - Ensure the frontend calls ONLY endpoints that exist identically in BOTH `server.ts` and `api/`:
     - `GET /api/health`
     - `GET /api/postcodes`
     - `GET /api/assets` and `POST /api/assets` (action: reset)
     - `GET /api/incidents` and `POST /api/incidents` (body `{ incidentId, unitId }` to confirm dispatch)
     - `POST /api/triage`
     - `POST /api/resolve-postcode`
     - `GET /api/pilot-inquiries` and `POST /api/pilot-inquiries`
   - Update `server.ts` to support `POST /api/incidents` and `POST /api/assets` in addition to the existing routes so local Express and Vercel are 100% route-compatible.
6. **Production ship requirements (`index.html`, `public/favicon.svg`, `PilotAndFooterSection.tsx`):**
   - Create a crisp branded SVG favicon at `public/favicon.svg` and link it in `index.html`.
   - Add a keyboard **Skip to main content** link (`sr-only focus:not-sr-only`) at the top of the app.
   - Add concise **FAQ / Operational Readiness** accordion or Q&A section (covering NIPOST digital postcode accuracy, 2G/USSD offline fallback, Yoruba/Pidgin voice processing, and hospital onboarding) right before the final CTA.
   - Add Privacy & Terms modal/links in the footer (no dead `#` links).

> **Milestone Commit & Push #2:** `fix(ui): resolve postcode data mismatch, mobile nav, map zones, and API route parity` → `git push origin helpmeai_01`

---

### Phase 3 — Visual Design, Typography, Motion & Copy Polish
Apply the exact standards from the installed skills:

1. **Design Tokens & Browser Surfaces (`src/index.css`):**
   - Add motion tokens:
     ```css
     :root {
       --ease-smooth-out: cubic-bezier(0.22, 1, 0.36, 1);
       --ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1);
       --duration-stagger: 40ms;
       --duration-quick: 150ms;
       --duration-fast: 250ms;
       --duration-medium: 350ms;
     }
     ```
   - Theme browser surfaces: `::selection` (deep cobalt tint), `caret-color`, clean thin scrollbar styling, consistent `:focus-visible` outlines, `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
   - Gate hover lifts with `@media (hover: hover) and (pointer: fine)`.
   - Keep `prefers-reduced-motion` gentle (preserve opacity feedback while removing motion/transforms).
2. **Motion Hygiene (`animate` + `transitions-polish`):**
   - Eliminate any `transition-all` classes — specify exact properties (`transition-colors`, `transition-transform`, `transition-opacity`).
   - Use the already-installed `motion` library purposefully for:
     - Smooth view transition between Landing Showcase and Command Console.
     - Crisp 4-stage reveal choreography in `InteractiveMiniSimulator` and `CommandDispatchPanel` (stagger 40–80ms, `ease: [0.22, 1, 0.36, 1]`, starting from `y: 8, opacity: 0`, respecting `useReducedMotion()`).
   - Ensure `active:scale-[0.98]` tactile press feedback on primary buttons.
3. **Copy Humanization (`humanize`):**
   - Scan all user-facing strings across `src/data/helpmeLandingData.ts`, `src/components/*.tsx`, and `index.html`:
     - Remove em-dashes (`—`) and en-dashes (`–`) where they read as AI punctuation tells (replace with clean commas, colons, periods, or `"to"` in ranges like `"Days 1 to 30"`).
     - Keep copy direct, specific, and grounded in Kwara State / Ilorin geography and clinical dispatch realism.
     - Remove redundant kicker/eyebrow clutter where headings already carry the full context cleanly.
4. **Accessibility & Responsive Audit (`better-interface` + `frontend-ui-engineering`):**
   - Verify every icon-only button has `aria-label` and decorative icons have `aria-hidden="true"`.
   - Verify WCAG AA contrast (≥ 4.5:1 body, ≥ 3:1 large text/controls), including dark navy CTA banner and responder SMS console cards.
   - Ensure minimum 44×44px touch targets on mobile interactive controls.
   - Verify no horizontal overflow at `320px`, `390px`, `768px`, `1024px`, and `1440px`.

> **Milestone Commit & Push #3:** `style(polish): refine design tokens, motion choreography, copy, and accessibility` → `git push origin helpmeai_01`

---

### Phase 4 — Build, Automated Audit & Visual Verification

Run all verification checks before deploying:

1. **Static typecheck & production build:**
   ```bash
   cd /home/ad/helpmeai_01
   npm run typecheck
   npm run build
   ls -la dist/src/assets/images
   ```
2. **Impeccable mechanical UI detector:**
   ```bash
   node /home/ad/.gemini/antigravity-cli/skills/impeccable/scripts/detect.mjs --json src/
   ```
   Fix any genuine P0/P1 findings (contrast, missing focus rings, `transition-all`, accessibility issues).
3. **Live API & production server smoke test:**
   ```bash
   PORT=3010 npm run start &
   # Verify health, postcodes, triage (Pidgin + Yoruba + Civic), resolve-postcode, and pilot-inquiries
   curl -s http://localhost:3010/api/health
   curl -s -X POST http://localhost:3010/api/triage \
     -H "Content-Type: application/json" \
     -d '{"reportText":"Abeg help us! Okada jam pregnant woman near Tanke Tipper Garage, she dey bleed plenty!","channel":"voice"}'
   curl -s -X POST http://localhost:3010/api/resolve-postcode \
     -H "Content-Type: application/json" \
     -d '{"reportText":"Fire at Adewole Estate, Ilorin"}'
   curl -s -X POST http://localhost:3010/api/pilot-inquiries \
     -H "Content-Type: application/json" \
     -d '{"orgName":"UITH Emergency Department","contactEmail":"dispatch@uith.org.ng","stakeholderRole":"Hospital / Emergency Medical Unit"}'
   ```
4. **Visual inspection (one batched desktop + mobile pass):**
   - Capture desktop (`1440x900`) and mobile (`390x844`) screenshots of both `/` (Landing) and `/console` (Command & Dispatch Center) using `agent-browser` or `/usr/bin/google-chrome --headless=new --screenshot=...` and verify zero console errors, zero broken images, and clean layout.

> **Milestone Commit & Push #4:** `chore(verify): apply audit fixes and verify production build` → `git push origin helpmeai_01`

---

### Phase 5 — Demo Deployment on Vercel

Deploy the verified project to Vercel:

1. **Check Vercel CLI availability / authentication:**
   ```bash
   npx vercel --version
   npx vercel whoami
   ```
   - If authenticated, link and deploy directly:
     ```bash
     cd /home/ad/helpmeai_01
     npx vercel --prod --yes
     ```
   - If the user wants live Gemini AI enabled in production (optional, since the Kwara Spatial Engine works seamlessly without it), configure `GEMINI_API_KEY` via `npx vercel env add GEMINI_API_KEY production` (ask the user for the key — never fabricate or commit secrets).
   - If `npx vercel whoami` requires login, run `npx vercel login` or provide the user with the one-click Vercel GitHub Import URL (`https://vercel.com/new/clone?repository-url=https://github.com/thecreativepro/helpmeai_01/tree/helpmeai_01`) after confirming `helpmeai_01` is pushed and `npm run build` succeeds.
2. **Post-deployment smoke check:**
   - Hit `https://<deployment-url>/`, `https://<deployment-url>/console`, `https://<deployment-url>/api/health`, and test a live `POST https://<deployment-url>/api/triage` request.
   - Verify all 5 photography assets under `/src/assets/images/*.jpg` load with HTTP 200 on the deployed URL.
3. **Final Report to User:**
   - Live demo URL (Landing + Command Console)
   - Latest pushed commit SHA on `origin/helpmeai_01`
   - Summary of completed features, design/UX refinements, and verification results.
