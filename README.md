# HELPME AI — Voice-First, Google Maps & Postcode Emergency Dispatch

**HELPME AI** is a civic emergency triage and dispatch web application for Kwara State, Nigeria. It converts English, Yoruba, or Nigerian Pidgin voice notes and text into pinned Google Map coordinates, NIPOST Digital Postcodes, clinical triage, and live responder routing.

---

## Key Features

- **Google Maps + NIPOST Spatial Lock**: Uses `@vis.gl/react-google-maps` (Maps JS API, Places API New, Routes API, Geocoding API v4) paired with Nigeria's 11-character Digital Postcodes (`KW 07 A09 DB 09`) and verified 6-digit NIPOST district codes.
- **Interactive Map & Pin Drop**: Search Nigerian landmarks via Places autocomplete, use Live GPS, or tap anywhere on the map to resolve coordinates, Plus Codes, nearest hospital/fire bay, and live driving ETAs.
- **Multilingual Intake & Dispatch**: Generates responder CAD SMS briefs with final-100-meter road access notes alongside localized first-aid guidance.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, `@vis.gl/react-google-maps`
- **Backend (Dual Runtime):**
  - **Local / Node:** Express (`server.ts`) on port `3000`

- **AI & Maps:** `@google/genai`, Google Maps Platform (Maps JS, Places New, Routes, Geocoding v4), OpenStreetMap Nominatim fallback

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
APP_URL="http://localhost:3000"
```

---

## Local Development

```bash
npm install
npm run dev
```

Type-check and build:

```bash
npm run lint
npm run build
```

---



