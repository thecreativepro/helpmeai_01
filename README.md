# HELPME AI — Voice-First, Postcode-Powered Emergency Dispatch for Kwara State

**HELPME AI** is a civic emergency triage and dispatch web application designed for Kwara State, Nigeria. It converts panicked English, Yoruba, or Nigerian Pidgin voice notes and text reports into verified Nigerian Digital Postcodes, clinical severity classifications, nearest-unit routing, and two-way responder/caller SMS guidance.

---

## Key Features

- **Multilingual Emergency Intake & Simulation**
  - Supports **one-click Kwara demo scenarios** (`Tanke Maternal Trauma`, `Sabo Line Fire Outbreak`, `Post Office Flyover RTA`) with animated 4-stage pipeline progression.
  - Supports **custom text input**, **live browser speech-to-text** (`Speak Note`), and **device GPS location** (`Use Live GPS`).
- **Real-Time NIPOST Postcode & Coordinate Resolution (`/api/resolve-postcode`)**
  - Combines live OpenStreetMap Nominatim geocoding / reverse geocoding with Gemini structured JSON resolution (`@google/genai`).
  - Returns GPS coordinates, verified NIPOST 6-digit district codes (e.g., `240103` for Tanke/Fate/Gaa Akanbi, `240223` for Sabo Line, `240001` for Post Office GPO, `240243` for Adewole), and coordinate-anchored 11-character Digital Postcodes (`KW 07 A09 DB 09`).
  - Links directly to Nigeria's official [postcode.gov.ng](https://postcode.gov.ng) portal for building-parcel verification.
- **4-Step Autonomous Triage Pipeline**
  1. **Caller Intake & Translation** — Detects English, Yoruba, or Nigerian Pidgin and normalizes into clinical dispatch summaries.
  2. **Severity Classification** — Assigns `CRITICAL`, `URGENT`, or `MODERATE` severity and matches responder capabilities.
  3. **Postcode & Last-100-Meters Spatial Lock** — Resolves LGA jurisdiction, coordinates, and turn-by-turn final-100-meter road access notes.
  4. **Two-Way Actionable Dispatch** — Generates copyable CAD/SMS responder bulletins alongside calm, actionable first-aid instructions for the caller.
- **Ilorin Pilot Roadmap & Stakeholder Showcase**
  - Highlights the **Before vs. With HELPME AI** comparison, a 3-phase Day-1 Ilorin rollout (`Tanke–UNILORIN–Post Office` → `Hospital & Fire Sync` → `All 16 Kwara LGAs`), and a validated pilot partnership registration form.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend:** Express (`server.ts`), `@google/genai` SDK, OpenStreetMap Nominatim API
- **Typography:** `Plus Jakarta Sans` (UI & display) + `JetBrains Mono` (postcodes, coordinates, and CAD payloads)

---

## Project Structure

```text
├── index.html                  # HTML entry point & Google Fonts
├── metadata.json               # Applet metadata & permissions
├── package.json                # Dependencies & npm scripts
├── server.ts                   # Express server, Vite middleware, /api/resolve-postcode & /api/triage
├── vite.config.ts              # Vite + Tailwind v4 configuration
└── src/
    ├── App.tsx                 # Main HELPME AI landing & simulator layout
    ├── index.css               # Tailwind v4 theme & base typography styles
    ├── main.tsx                # React root mount
    ├── assets/images/          # Generated civic dispatch & postcode grid visuals
    ├── components/
    │   ├── LandingHeader.tsx              # Sticky 3-zone header
    │   ├── HeroSection.tsx                # Split hero & live intake preview card
    │   ├── ProblemAndPipelineSections.tsx # Last-100-Meters triad, 4-step pipeline, Postcode Advantage
    │   ├── InteractiveMiniSimulator.tsx   # Interactive 3-scenario + Live GPS / custom resolver
    │   ├── PilotAndFooterSection.tsx      # 3-phase Kwara roadmap, pilot form & footer
    │   └── SafeImage.tsx                  # Resilient image wrapper with fallback UI
    ├── data/
    │   ├── helpmeLandingData.ts           # Kwara scenarios, problem pillars, pipeline & pilot phases
    │   └── ilorinData.ts                  # Ilorin NIPOST postcodes & responder assets registry
    └── types/
        └── triage.ts                      # Shared TypeScript interfaces
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development and set:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

- `GEMINI_API_KEY`: Required server-side by `/api/resolve-postcode` and `/api/triage` for live AI translation, triage, and spatial postcode resolution. The 3 preset landing-page simulator scenarios work even without an API key.

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server (Express + Vite on port 3000)**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

3. **Type-check and build for production**

   ```bash
   npm run lint
   npm run build
   ```

4. **Run the production server**

   ```bash
   NODE_ENV=production npm start
   ```

---

## API Endpoints

- `GET /api/health` — Returns server readiness and API key configuration status.
- `POST /api/resolve-postcode` — Accepts `{ reportText?, latitude?, longitude?, channelLabel? }` and returns live geocoded coordinates, NIPOST 6-digit district postcode, 11-character Digital Postcode, clinical triage, CAD SMS payload, and caller first-aid guidance.
- `POST /api/triage` — Accepts `{ reportText?, channel?, postcodeHint?, audioBase64?, audioMimeType? }` for structured 4-step emergency triage.
