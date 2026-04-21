# CLAUDE.md — Pika Petrol

> Guidance for Claude Code when working in this repository.

---

## 1. Project Overview

**Pika Petrol** is a mobile-first fuel tracking app that replaces a manual Google Sheets workflow with a delightful, insight-rich experience. It is inspired by **Fuelio** but leans heavily into personality, visual design, and smarter analytics.

The owner is a senior engineer — default to industry best practices, type safety, clean architecture, and explicit trade-off discussion. Do not over-explain basics. Do challenge design decisions when you see a better path.

### Core value proposition

1. **Frictionless logging** — add a fuel-up in under 10 seconds.
2. **Actionable insights** — not just "L/100km" but trends, anomalies, cost forecasts, and station comparisons.
3. **Joy** — a cute Pika mascot and cottagecore aesthetic make a boring chore fun.
4. **Private by default** — all data lives on the user's device. No accounts, no servers, no telemetry.

### Target

- **Platforms**: iOS and Android.
- **v1.0 launch target**: **Google Play Store** (owner has paid the $25 Play Developer fee). iOS App Store submission deferred until closer to launch when the owner pays the $99/yr Apple Developer Program fee. **Code must be iOS-ready from day one** — only the store submission step is deferred, not iOS support itself.
- **Primary market (v1.0)**: Australia. Defaults: km, L, AUD, fuel grades 91/95/98/E10/Diesel.

---

## 2. Brand & Design System

### Mascot

- **Pika** — a small, round, cute pika (the alpine mammal, not Pikachu — carefully avoid any Pokémon IP resemblance). Big eyes, soft cheeks, expressive.
- Pika appears in: splash, empty states, loading, milestones, tips, onboarding. Different poses per mood (happy on efficiency wins, concerned on cost spikes, sleeping in empty states, waving on onboarding).

### Visual style

- **Cottagecore cartoony cute**. Hand-drawn chibi stickers meet a forager's journal. Thick rounded outlines, soft shading, playful proportions, star/sparkle/leaf/flower accents.
- Rounded everything: cards 16–24px radius, buttons pill-shaped.
- Generous whitespace.
- Subtle spring-physics micro-animations on interaction (never linear easing).
- Occasional botanical flourishes — a fern leaf in an empty state, a mushroom next to an achievement.

### Colour palette — Cottagecore

Design tokens in `/src/theme/tokens.ts`. **Never hardcode hex in components.**

```ts
// Raw palette (from owner-supplied reference)
const palette = {
  cream: '#F7F0E2', // warm off-white — primary background
  sage: '#D9E1C7', // pale sage — subtle surfaces, chips
  fern: '#A8B88E', // muted green — success, growth, efficiency wins
  terracotta: '#C97E65', // warm clay — primary accent, CTAs
  cocoa: '#6B5A48', // warm brown — primary text, emphasis
} as const;

// Semantic tokens — use these in components, not the raw palette
export const tokens = {
  color: {
    bg: palette.cream, // #F7F0E2
    surface: '#FFFFFF',
    surfaceAlt: palette.sage, // #D9E1C7 — elevated / chip background
    surfaceSunken: '#EFE6D4', // derived — slightly darker than bg

    primary: palette.terracotta, // #C97E65 — CTAs, primary buttons, links
    primaryPressed: '#B36A52', // derived — ~10% darker
    primarySoft: '#F0D5C9', // derived — tinted bg for primary chips

    accent: palette.fern, // #A8B88E — secondary accent
    accentSoft: '#E4EBD4', // derived

    success: palette.fern, // #A8B88E
    warning: '#D9A441', // derived — warm amber, cottagecore-friendly
    danger: palette.terracotta, // #C97E65 — same as primary intentionally

    text: palette.cocoa, // #6B5A48 — primary text
    textMuted: '#8A7A66', // derived
    textInverse: palette.cream, // text on dark surfaces

    border: '#E0D6C2', // derived — soft warm border
    borderStrong: palette.cocoa,
  },
  radius: { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32, '3xl': 48 },
  font: {
    display: 'Fredoka', // rounded, friendly — headings, Pika speech
    body: 'Nunito', // readable, warm — body copy
    mono: 'JetBrainsMono-NL', // numbers where tabular alignment matters
  },
  shadow: {
    card: { color: '#6B5A48', opacity: 0.08, radius: 12, offsetY: 4 },
  },
} as const;
```

**Usage rules:**

- Primary CTAs: `color.primary` (terracotta) on `color.bg` (cream).
- Success states: `color.success` (fern).
- Text on cream: `color.text` (cocoa). Text on terracotta: `color.textInverse` (cream).
- Never pair fern and terracotta directly — always separate with cream or cocoa. The contrast is muddy otherwise.
- Dark mode deferred to v1.1. Tokens are abstracted so it's a swap, not a rewrite.

### Typography

- **Display / headings**: **Fredoka**.
- **Body**: **Nunito**.
- **Numbers**: tabular-nums variant (`fontVariant: ['tabular-nums']`) so history columns align.
- Load via `expo-font`. Do not mix more than these two families.

### Iconography

- **Phosphor Icons** (`phosphor-react-native`). Rounded, friendly, huge set.

---

## 3. Tech Stack — Confirmed

This stack is **chosen and confirmed**. Do not re-debate without a strong reason.

### Core

- **Framework**: **React Native** with **Expo** (SDK 52+), managed workflow. Industry-standard cross-platform stack used by Shopify, Discord, Coinbase, Microsoft Teams, and Meta itself.
- **Language**: **TypeScript**, `"strict": true`. No `any` without a commented justification.
- **Navigation**: **Expo Router** v4 (file-based, type-safe links).
- **Build & submit**: **EAS Build** + **EAS Submit**. **EAS Update** for post-launch OTA JS patches.

### Data & storage — local only

- **Local database**: **SQLite via `expo-sqlite`** with **Drizzle ORM**. Type-safe schemas, real migrations.
- **Where the data lives**: the SQLite file sits in the app's private sandbox on the device (`FileSystem.documentDirectory` on iOS/Android). It never leaves the phone. No cloud, no server, no account, no network calls for user data.
- **No accounts, no auth, no sign-up.** Users open the app and start logging immediately.
- **Backup & portability**: CSV import and export are the user's backup story. See §8.
- **Server state library**: **TanStack Query v5** — even for a local DB, we use it for caching, optimistic updates, and keeping the UI reactive to mutations.
- **Client state**: **Zustand** for UI state only (selected vehicle, modals). No Redux.
- **Forms**: **React Hook Form** + **Zod**. Zod schemas are the source of truth — derive TS types via `z.infer`.

### Future-proofing note

Cloud sync is **not** in v1.0. If it ships in v1.1+, it will be local-first with Supabase as a sync backend (SQLite stays the source of truth on device, background sync reconciles to Postgres). To keep that door open, v1.0 code must:

- Treat all DB access as async (even though SQLite is fast).
- Never assume a single user — the schema should have room for a `userId` column later, even if v1.0 hardcodes it to a local-only sentinel like `'local'`.
- Use UUIDs for all primary keys, generated client-side. No auto-increment integers.

### UI & styling

- **Styling**: **NativeWind v4** (Tailwind for RN). Tokens from §2 wired into `tailwind.config.js`.
- **Charts**: **Victory Native XL** (Skia-powered, 60fps). Fallback to `react-native-gifted-charts` if VNXL blocks a chart type.
- **Icons**: `phosphor-react-native`.
- **Animations**: **Reanimated 3** for gestures and spring physics; **Moti** as a higher-level wrapper where simpler.
- **Haptics**: `expo-haptics` — light tap on save, success bump on milestones.
- **File handling**: `expo-document-picker` (CSV import), `expo-file-system` (read/write), `expo-sharing` (share exported CSV out of the app).

### Tooling

- **Linting**: ESLint flat config + Prettier + `eslint-plugin-unicorn` + `eslint-plugin-drizzle`.
- **Testing**: **Vitest** for units, **React Native Testing Library** for components, **Maestro** for E2E.
- **Pre-commit**: Husky + lint-staged.
- **CI**: GitHub Actions — lint, typecheck, test on every PR. EAS Build on tagged releases.
- **Error tracking**: **Sentry** (opt-in during onboarding, off by default).

---

## 4. Local Development & Testing on Device

The owner wants to test on their physical phone during development without paying for the Apple Developer Program yet. Here's the setup.

### Tier 1 — Expo Go (daily driver, free, instant)

Expo Go is an app you install on your phone from the App Store / Play Store. It loads your Pika Petrol bundle over Wi-Fi from your dev machine.

```bash
npx expo start
# Scan the QR code with Expo Go (Android) or the Camera app (iOS)
```

**Use for**: most UI work, component development, styling, navigation, anything that doesn't need native modules outside Expo's standard set.

**Doesn't support**: native modules that aren't bundled into Expo Go. For this project, that means **SQLite + Drizzle needs a development build** (Tier 2). Plan for Tier 2 from day one — it's the real dev environment.

### Tier 2 — Development builds (the real dev environment)

A "development build" is a custom build of Pika Petrol that includes all our native dependencies plus the dev client (hot reload, dev menu). Install it once on a device, then iterate with `npx expo start --dev-client`.

**Android (free, always):**

```bash
# First time — build the APK in the cloud
eas build --profile development --platform android
# Download and install the .apk on your phone, then:
npx expo start --dev-client
```

**iOS without paying Apple — two options:**

1. **iOS Simulator on Mac (recommended, free, unlimited):**

   ```bash
   eas build --profile development --platform ios --simulator
   # Drag the resulting .app onto an open simulator, then start the dev server
   ```

   This works forever with no Apple account. It's genuinely fine for 90% of development.

2. **Free Apple ID sideload to a physical iPhone:** possible but painful — certificates expire every 7 days and must be re-signed. **Not recommended.** Wait until you pay the $99/yr, then installs last a year.

**Plan of action for the owner:**

- Android physical phone via EAS development build → primary device
- iOS Simulator on Mac → secondary, for iOS-specific checks
- iOS physical device → deferred until Apple Developer Program is paid

### `eas.json` profiles

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Useful commands

```bash
npx expo start --dev-client       # start Metro for a dev build
npx expo start --clear            # clear cache if things get weird
npx expo prebuild --clean         # regenerate native folders (rarely needed in managed)
eas build --profile development --platform android
eas build --profile production --platform android
eas submit --platform android
```

---

## 5. Data Model

All primary keys are client-generated UUIDs.

```ts
// Vehicles — user can track multiple
Vehicle {
  id: string (uuid)
  name: string            // "Daily Driver"
  make: string
  model: string
  year: number
  fuelType: 'petrol_91' | 'petrol_95' | 'petrol_98' | 'e10' | 'diesel' | 'lpg' | 'ev'
  tankCapacity: number    // litres
  odometerUnit: 'km' | 'mi'
  volumeUnit: 'L' | 'gal_us' | 'gal_uk'
  currency: string        // ISO 4217, default 'AUD'
  createdAt: Date
  archivedAt: Date | null
}

// The core entity — one fuel-up
FillUp {
  id: string (uuid)
  vehicleId: string
  date: Date
  odometer: number               // total odometer reading at fill
  volume: number                 // volume added (in vehicle.volumeUnit)
  pricePerUnit: number           // price per L/gal
  totalCost: number              // stored alongside — audit and rounding safety
  isFullTank: boolean            // CRITICAL for consumption math — see §7
  missedPreviousFill: boolean    // CRITICAL — breaks consumption chain
  stationId: string | null
  fuelGrade: string | null       // "98", "Diesel", etc.
  notes: string | null
  location: { lat: number; lng: number } | null
  createdAt: Date
}

// Stations
Station {
  id: string (uuid)
  name: string                   // "BP Bondi Junction"
  brand: string | null           // "BP", "Shell", "7-Eleven"
  location: { lat: number; lng: number } | null
  address: string | null
}

// Non-fuel costs — v1.1
Expense {
  id: string (uuid)
  vehicleId: string
  category: 'service' | 'rego' | 'insurance' | 'tyres' | 'repair' | 'wash' | 'other'
  date: Date
  amount: number
  odometer: number | null
  notes: string | null
}

// Reminders — v1.1
Reminder {
  id: string (uuid)
  vehicleId: string
  type: 'odometer' | 'date' | 'both'
  title: string
  dueOdometer: number | null
  dueDate: Date | null
  repeatEveryKm: number | null
  repeatEveryDays: number | null
  completedAt: Date | null
}
```

### Migrations

- Drizzle migrations only. Every schema change is versioned. Never mutate the DB ad-hoc.
- The app runs pending migrations at startup before first render. If a migration fails, show a sad Pika and offer to export current data as CSV before proceeding.
- Dev seed: demo vehicle with ~30 realistic fill-ups over 6 months, including at least one `missedPreviousFill` and one partial (`isFullTank: false`) to exercise consumption logic.

---

## 6. Feature Scope

### v1.0 — MVP

1. **Onboarding** — add first vehicle. Pika introduces itself. **No sign-up, no account.** Two screens max.
2. **Add fill-up** — hero flow. One screen. Big inputs. Auto-fills date, last odometer, last station. Target **< 10 seconds**.
3. **History** — chronological list grouped by month, virtualized with `FlashList`. Swipe to edit/delete.
4. **Dashboard**:
   - Last fill-up summary card
   - Current 30-day L/100km with trend arrow vs previous 30 days
   - Cost this month vs last month
   - Distance this month
   - Next predicted fill-up date
5. **Charts**:
   - Consumption over time (line)
   - Cost per month (bar)
   - Price per litre trend (line)
   - Distance per month (bar)
6. **Vehicle management** — add / edit / archive multiple vehicles.
7. **CSV import** — map columns from the owner's Google Sheet (or any CSV). See §8.
8. **CSV export** — full data download, everything the user has logged. See §8.
9. **Settings** — units, currency, about, crash reporting toggle, import, export.

### v1.1 — Delight & depth

- Local notifications for service/rego reminders
- Non-fuel expense tracking (total cost of ownership)
- Station memory + map view
- Anomaly detection ("18% more per litre than your 30-day average at this station")
- Milestone celebrations (Pika confetti at 10k km, 100 fill-ups)
- Achievements / streaks
- Dark mode

### v1.2+ — Stretch

- **Optional cloud sync** via Supabase (local-first pattern, email sign-up offered _after_ users have real data — never a launch wall)
- FuelCheck NSW / regional price APIs
- Annual cost forecasting
- CO₂ estimate
- iOS/Android home widget
- Shareable monthly summary card (Pika-branded)

**Do not build v1.1+ features until v1.0 ships.** Resist scope creep.

---

## 7. Architecture & Code Conventions

### Folder structure

```
/app                  # Expo Router routes
  /(tabs)
    dashboard.tsx
    history.tsx
    charts.tsx
    vehicles.tsx
  /fillup
    new.tsx
    [id].tsx
  /onboarding
  /settings
    index.tsx
    import.tsx
    export.tsx
/src
  /components
    /ui               # Button, Card, Input, Chip — primitives
    /pika             # Mascot poses
    /charts
  /features
    /fillups
      api.ts          # TanStack Query hooks over Drizzle
      schema.ts       # Zod schemas
      components/
    /vehicles
    /analytics        # pure functions, heavily tested
    /csv              # import + export
  /db
    schema.ts         # Drizzle schema
    migrations/
    client.ts         # DB open + migration runner
    seed.ts           # dev seed
  /lib
    consumption.ts    # PURE — see §8
    units.ts          # PURE — conversions
    currency.ts
    date.ts
    uuid.ts
  /theme
    tokens.ts
    typography.ts
  /hooks
  /stores             # Zustand
/assets
  /pika               # Mascot illustrations (SVG preferred)
  /fonts              # Fredoka, Nunito
/tests
```

### Rules

- **Pure logic in `/src/lib`**, ≥95% branch coverage. Consumption, units, currency math — trust-critical.
- **Components are dumb.** Data and logic live in hooks / feature modules.
- **Zod schemas are the source of truth.** `type FillUp = z.infer<typeof fillUpSchema>`.
- **All DB access is async** even though SQLite is synchronous-fast — this future-proofs for sync.
- **All IDs are UUIDs** generated client-side via `/src/lib/uuid.ts`. No auto-increment.
- **No prop drilling beyond 2 levels.** Use context or Zustand.
- **Accessibility is not optional.** `accessibilityLabel` on every interactive element, 44×44 tap targets, dynamic type support.
- **Error boundaries** at route level — errors show a sad Pika, never a white screen.
- **Empty states** are a feature. Every list has a designed empty state with Pika.

### Naming

- Files: `kebab-case.tsx` for routes, `PascalCase.tsx` for components.
- Hooks: `useThing`. Queries: `useThingQuery`. Mutations: `useThingMutation`.
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`).

---

## 8. CSV Import & Export

CSV is **the** backup and data-portability mechanism for Pika Petrol. Because all data is local, CSV export is how users protect themselves from phone loss, and CSV import is how they restore or migrate. Treat both as first-class features — no half-baked "dump JSON to a file" shortcuts.

### 8.1 Canonical CSV format

Pika Petrol's own export format. UTF-8, comma-separated, RFC 4180 quoting, `\n` line endings, header row required. One CSV per entity, bundled into a single `.zip` on export.

**`fill_ups.csv`** — the core file:

```
id,vehicle_id,date,odometer,volume,volume_unit,price_per_unit,total_cost,currency,is_full_tank,missed_previous_fill,fuel_grade,station_name,station_brand,latitude,longitude,notes
```

- `date` is ISO 8601 (`2026-04-11T08:30:00+10:00`). Always include timezone.
- `is_full_tank` and `missed_previous_fill` are `true` / `false`.
- Numeric fields use `.` as decimal separator regardless of locale. No thousand separators.
- Empty optional fields are empty strings, not `null`.

**`vehicles.csv`**:

```
id,name,make,model,year,fuel_type,tank_capacity,odometer_unit,volume_unit,currency,created_at,archived_at
```

**`stations.csv`**:

```
id,name,brand,latitude,longitude,address
```

**`expenses.csv`** (v1.1):

```
id,vehicle_id,category,date,amount,currency,odometer,notes
```

Bundle: `pika-petrol-export-{YYYY-MM-DD}.zip` containing all CSVs plus a `manifest.json` with export timestamp, app version, and schema version.

### 8.2 Export flow

Settings → Export → tap "Export all data".

1. Show a confirmation sheet: "This will export all your vehicles, fill-ups, and stations as a ZIP file. Nothing is uploaded — the file is saved to your device and you choose where to share it."
2. Generate CSVs in memory, zip via a JS-side zip library (`fflate` — small, fast, pure JS, works in RN without native deps).
3. Write zip to `FileSystem.cacheDirectory` (cache dir so the OS can clean it up later).
4. Open the OS share sheet via `expo-sharing` — user can save to Files/Drive/Dropbox, email it to themselves, send to another device, etc.
5. Show success state with Pika holding a tiny scroll.

**Critical**: the export must be **losslessly re-importable**. Round-tripping (export → wipe app → install → import) must reproduce identical data. Write a test for this exact flow.

### 8.3 Import flow

Settings → Import → "Import from CSV".

**Two modes**, detected automatically:

1. **Pika Petrol export** — zip containing our canonical format. Just import it, preserving IDs, deduping by ID.
2. **Foreign CSV** — a single CSV file (the owner's Google Sheets export, a Fuelio backup, etc.). Run the mapping wizard.

**Mapping wizard (for foreign CSVs):**

1. Pick file via `expo-document-picker` (accept `text/csv`, `text/comma-separated-values`, `application/vnd.ms-excel`).
2. Detect delimiter (`,` `;` `\t`), parse with `papaparse`.
3. Preview first 5 rows.
4. Column mapping UI — for each required field (date, odometer, volume, price or total cost), show a dropdown of detected CSV columns. Attempt smart auto-detection from header names (`"Date"`, `"Km"`, `"Litres"`, `"Price"`, `"Total"`).
5. Pick target vehicle (or create a new one inline).
6. Toggle **"Mark all as full tank"** — default **on**. The owner's historical Google Sheet is all full tanks.
7. Toggle **"Calculate price per litre from total cost and volume"** — default **on** if the source has total cost but not price per unit.
8. Date format picker with smart guess (`YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`).
9. Validate every row against a Zod schema.
10. Show summary: _"{N} rows parsed. {X} imported. {Y} skipped as duplicates. {Z} skipped as invalid."_ Invalid rows are listed with the reason (e.g. "Row 14: odometer must be a positive number").
11. Dedupe rule: `(vehicleId, date, odometer)` — same vehicle on the same date at the same odometer is treated as a duplicate.
12. All-or-nothing: the import runs in a single DB transaction. Any unhandled error rolls back completely — no half-imports.

### 8.4 Testing

- Unit tests: parser, mapper, validator, each with good and bad fixture files (including mangled quotes, mixed line endings, BOM, empty rows, extra columns).
- Integration test: round-trip export → fresh import → assert DB state is identical.
- Fixture: the owner's real Google Sheets export. If the import doesn't handle it, the feature isn't done.

---

## 9. Consumption Math — The Hard Rule

**Fuel consumption can only be computed across a "full-to-full chain":** a span anchored by a full tank and closed by the next full tank. Partial fills in between are included in the chain's total volume but do not close the chain. Any fill-up marked `missedPreviousFill` breaks the chain entirely.

This is how Fuelio, the EPA, and every manufacturer compute it honestly. Getting it wrong is the #1 way fuel apps silently lie to users.

### The algorithm — implement in `/src/lib/consumption.ts`

```ts
export type ChainableFillUp = {
  id: string;
  date: Date;
  odometer: number;
  volume: number;
  isFullTank: boolean;
  missedPreviousFill: boolean;
};

export type ConsumptionSegment = {
  startFillUpId: string; // anchoring full tank (volume NOT counted)
  endFillUpId: string; // closing full tank (volume counted)
  startOdometer: number;
  endOdometer: number;
  distance: number;
  litresConsumed: number; // sum of volumes AFTER start, up to and INCLUDING end
  litresPer100Km: number;
  endDate: Date;
  fillUpIdsInSegment: string[];
};

/**
 * Produce consumption segments from a list of fill-ups.
 *
 * Rules:
 *   1. A segment is anchored by a full tank (isFullTank === true).
 *   2. The segment closes at the next full tank.
 *   3. Partial fills between two full tanks are INCLUDED in litres but do NOT
 *      close the segment.
 *   4. If any fill-up has missedPreviousFill === true, the chain BREAKS at that
 *      fill-up. In-progress accumulation is discarded. A new anchor search
 *      starts from that fill-up (it becomes the new anchor only if full).
 *   5. The anchoring fill-up's volume is NOT counted — it provides only the
 *      starting odometer.
 *   6. A segment requires distance > 0 and litresConsumed > 0 to be emitted.
 *
 * Complexity: O(n) single pass after sorting.
 */
export function computeConsumptionSegments(fillUps: ChainableFillUp[]): ConsumptionSegment[] {
  const sorted = [...fillUps].sort(
    (a, b) => a.date.getTime() - b.date.getTime() || a.odometer - b.odometer,
  );

  const segments: ConsumptionSegment[] = [];
  let anchor: ChainableFillUp | null = null;
  let litresSinceAnchor = 0;
  let idsSinceAnchor: string[] = [];

  for (const fill of sorted) {
    if (fill.missedPreviousFill) {
      anchor = fill.isFullTank ? fill : null;
      litresSinceAnchor = 0;
      idsSinceAnchor = [];
      continue;
    }

    if (anchor === null) {
      if (fill.isFullTank) {
        anchor = fill;
        litresSinceAnchor = 0;
        idsSinceAnchor = [];
      }
      continue;
    }

    litresSinceAnchor += fill.volume;
    idsSinceAnchor.push(fill.id);

    if (fill.isFullTank) {
      const distance = fill.odometer - anchor.odometer;
      if (distance > 0 && litresSinceAnchor > 0) {
        segments.push({
          startFillUpId: anchor.id,
          endFillUpId: fill.id,
          startOdometer: anchor.odometer,
          endOdometer: fill.odometer,
          distance,
          litresConsumed: litresSinceAnchor,
          litresPer100Km: (litresSinceAnchor / distance) * 100,
          endDate: fill.date,
          fillUpIdsInSegment: idsSinceAnchor,
        });
      }
      anchor = fill;
      litresSinceAnchor = 0;
      idsSinceAnchor = [];
    }
  }

  return segments;
}

export function averageConsumption(segments: ConsumptionSegment[]): number | null {
  if (segments.length === 0) return null;
  const totalDistance = segments.reduce((s, seg) => s + seg.distance, 0);
  const totalLitres = segments.reduce((s, seg) => s + seg.litresConsumed, 0);
  if (totalDistance === 0) return null;
  return (totalLitres / totalDistance) * 100;
}

export function consumptionInWindow(
  segments: ConsumptionSegment[],
  windowStart: Date,
  windowEnd: Date,
): number | null {
  const inWindow = segments.filter((s) => s.endDate >= windowStart && s.endDate <= windowEnd);
  return averageConsumption(inWindow);
}
```

### Required test cases — write BEFORE the implementation (TDD)

In `/tests/lib/consumption.test.ts`:

1. **Empty input** → `[]`.
2. **Single full tank** → `[]`.
3. **Two full tanks, no partials** → one segment, correct distance/litres/L100km.
4. **Two full tanks with a partial between** → one segment whose litres includes the partial.
5. **Three consecutive full tanks** → two segments.
6. **Partial fills before any full tank** → discarded.
7. **`missedPreviousFill: true` on a partial mid-chain** → in-progress segment discarded, anchor reset to null.
8. **`missedPreviousFill: true` on a full tank** → discarded, this full tank becomes the new anchor.
9. **`missedPreviousFill` followed by a full tank** → no segment from the break, chain restarts after.
10. **Unsorted input** → sorted defensively, correct output.
11. **Ties on date** → sorted by odometer as tiebreaker.
12. **Zero distance between fills** → segment skipped, no divide-by-zero.
13. **Realistic 30-fill-up fixture** → total L/100km matches hand-calculated value.

### What the UI shows

- Dashboard "current L/100km" = `consumptionInWindow(segments, now - 30d, now)`.
- Trend arrow vs `consumptionInWindow(segments, now - 60d, now - 30d)`. ▲ if worse, ▼ if better, neutral within ±2%.
- Charts plot one point per segment at its `endDate`.
- Fill-up detail screen, if the fill is in a broken/incomplete chain, shows: _"This fill-up isn't part of a complete chain yet — fill up fully next time and Pika can calculate your efficiency."_

### Other calculations

- **Cost per km** over a window: `sum(totalCost of fills in window) / (odometer range in window)`.
- **Forecast next fill**: average daily km over last 30 days × average tank range.

---

## 10. Testing Strategy

- **Unit (Vitest)**: all of `/src/lib`, all Zod schemas, all analytics, CSV parser + serializer.
- **Integration**: CSV round-trip (export → import → DB state identical). Migration runner against a seeded DB.
- **Component (RNTL)**: FillUpForm, Dashboard cards, CSV import wizard.
- **E2E (Maestro)**: four golden flows — onboard, add fill-up, import CSV, export CSV.
- **No reflexive snapshot tests.** They rot.

---

## 11. Performance Targets

- Cold start to interactive: **< 2s** on mid-range Android.
- Add-fillup submit to saved: **< 300ms** after tap.
- History list virtualized (`FlashList`), 60fps with 1000+ entries.
- Chart aggregations memoized; heavy reductions off the JS thread where possible.
- CSV export of 5,000 fill-ups: **< 3s** end-to-end.

---

## 12. Privacy & Data

- **Local-only v1.0.** No data leaves the device. Ever. This is a feature, not a limitation — highlight it in onboarding and in the Play Store description.
- **Privacy policy** must exist at a public URL before Play Store submission. Short version: "Pika Petrol stores all your data on your device. We don't have a server. We don't collect anything. Crash reports (Sentry) are opt-in and anonymized."
- Host the privacy policy on GitHub Pages or a simple static site.
- **Permissions to request in v1.0**: zero. No location, no camera, no contacts, no notifications. Each permission we skip is one less store-review speed bump.

---

## 13. Play Store Submission

Owner has paid the **$25 Google Play Developer fee**. Apple Developer Program deferred.

### Required assets

- **App icon** — 512×512 PNG. Pika's face on cream.
- **Feature graphic** — 1024×500.
- **Phone screenshots** — minimum 2, recommended 4–8. Use the iOS Simulator or a real device with seeded demo data.
- **Short description** — 80 char.
- **Full description** — up to 4000 char. Warm Pika voice.
- **Privacy policy URL**.
- **Support email**.
- **Data safety form**: honest "no data collected". App is offline-only.
- **Content rating**: 4+ / Everyone.

### Build & submit

```bash
eas build --profile production --platform android
eas submit --platform android
```

EAS Submit uploads to the Internal Testing track by default — use this to test the production build yourself before promoting to Closed Testing → Open Testing → Production.

### Rollout

- **Internal testing** (up to 100 testers, instant): you and any friends.
- **Closed testing** (beta): invited email list.
- **Open testing**: public beta link.
- **Production**: phased rollout 10% → 50% → 100% over a week.

### iOS — when the time comes

- Pay $99 USD/yr Apple Developer Program.
- Add iOS bundle ID to `app.config.ts`.
- `eas build --profile production --platform ios`
- `eas submit --platform ios` → TestFlight → App Store review (24–48h typical in 2026).
- Prepare iOS screenshots at 6.9" and 6.5".

---

## 14. When Working in This Repo

- **Before making architectural changes**, surface the trade-offs and wait for confirmation.
- **When adding a dependency**, justify it. Every package is a liability.
- **When touching consumption, currency, or unit math**, write tests first.
- **When designing a new screen**, sketch the empty and error states before the happy path.
- **When touching CSV import/export**, the round-trip test is non-negotiable.
- **If something feels generic or AI-default**, stop and ask "what would make this delightful?" The answer is usually Pika.
- **Challenge the owner** when a request would make the app worse. Push back politely with reasoning.

---

## 15. Definition of Done for v1.0

- [ ] All MVP features in §6 functional (plus the placeholder feature once specified).
- [ ] `/src/lib/consumption.ts` passes every test case in §9.
- [ ] `/src/lib` overall ≥ 95% branch coverage.
- [ ] CSV import successfully imports the owner's real Google Sheets export.
- [ ] CSV export → wipe → re-import round-trip produces identical DB state (automated test).
- [ ] Dashboard loads in < 500ms with 500 fill-ups seeded.
- [ ] Zero ESLint warnings, zero TypeScript errors, `strict: true`.
- [ ] Every screen has empty, loading, and error states with Pika.
- [ ] Accessibility audit passes (labels, contrast, tap targets).
- [ ] EAS production build runs green on CI for Android (iOS build must also succeed; store submission deferred).
- [ ] Privacy policy published at a stable URL.
- [ ] App icon, screenshots, and Play Store listing prepared.
- [ ] Submitted to Play Internal Testing, tested on a real device.
- [ ] README covers setup, scripts, architecture, dev-build flow, and CSV format.

---

_Last updated: 2026-04-11_
