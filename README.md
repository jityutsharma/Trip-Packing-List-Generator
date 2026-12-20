# PackSmart — Trip Packing List Generator

A responsive, client-side web application that generates an interactive, categorized packing checklist based on your **destination**, **weather condition**, **trip length**, and optional **trip type**. All state persists automatically in `localStorage`—no backend or authentication required.

## Features

- **Smart Trip Setup:** Enter any destination, pick from 6 weather conditions (`Sunny / Hot`, `Mild / Pleasant`, `Cold / Winter`, `Rainy / Monsoon`, `Snowy / Freezing`, `Mixed / Unpredictable`), choose trip length (`1–30` days), and toggle optional travel styles (`Business`, `Beach`, `Hiking/Outdoor`, `City Break`, `Family`).
- **Rule-Based Generation Engine (`src/data/packingRules.ts`):**
  - Scales base quantities dynamically for underwear, socks, tops, bottoms, and sleepwear.
  - Caps clothing quantities and recommends travel laundry detergent for trips longer than 7 days.
  - Applies weather-specific gear modifiers for every condition.
  - Detects destination keywords (e.g., international cities, beach/island keywords, mountain/alpine keywords) to suggest relevant essentials like passport/universal adapter, swimwear, or hiking boots.
- **6 Collapsible Categories:**
  1. Clothing & Footwear
  2. Toiletries & Personal Care
  3. Electronics & Gadgets
  4. Documents & Money
  5. Health, Safety & Misc
  6. Weather & Activity Extras
- **Interactive Checklist:** Check/uncheck items with strikethrough styling, overall & per-category progress bars, inline custom item creation, `- / +` quantity editing, item deletion, search, *All / Unpacked / Packed* filter tabs, and bulk actions (*Uncheck All*, *Clear Completed*).
- **Persistence & Export:** Auto-saves to `localStorage`, copies plain-text checklist to clipboard, downloads as `.txt` or `.md`, and includes a clean `@media print` view.
- **Responsive UI & Theme Toggle:** Minimalist dark mode by default with a persisted light/dark toggle and quick-fill example presets on the empty state.

## Tech Stack

- **Framework:** React 19 + TypeScript (Vite)
- **Styling:** Tailwind CSS v4
- **Icons:** `lucide-react`
- **Persistence:** Browser `localStorage`

## Project Structure

```text
trip-packing-list-generator/
├── public/
├── src/
│   ├── components/
│   │   ├── ChecklistCategory.tsx
│   │   ├── ProgressBar.tsx
│   │   └── TripForm.tsx
│   ├── data/
│   │   └── packingRules.ts
│   ├── App.tsx
│   ├── config.ts
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js `>= 18`
- npm `>= 9`

### Installation & Local Development

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Environment Variables

No API keys or secrets are required. You can optionally copy `.env.example` to `.env.local` to customize defaults:

```env
VITE_APP_NAME=PackSmart
VITE_STORAGE_KEY=packsmart_trip_plan_v1
VITE_THEME_STORAGE_KEY=packsmart_theme_v1
VITE_MAX_TRIP_DAYS=30
```

### Production Build & Checks

```bash
npm run build
npm run preview
npm run lint
```
