# Pika Petrol — TODO

Tracks the v1.0 scope from `CLAUDE.md` §6 and the Definition of Done in §15.
Target is now a **TypeScript web app deployed to Vercel**; native (iOS/Android) still
builds from the same source, but store submission is not the near-term goal.

---

## Active

### Features

- [ ] **Settings is missing half its screen.** Has Export / Import / About / Clear All Data.
      Still needs: default units (km/mi, L/gal), default currency, crash-reporting toggle.
- [ ] **Placeholder feature** referenced in §15 has never been specified. Decide or drop it.
- [ ] Remove the two `DEV:` buttons from the dashboard (`Inject Petrol.csv`, `Purge All Fill-ups`)
      before anything ships publicly.

### Quality gates

- [ ] **`npm run lint` fails** — 9 `no-non-null-assertion` warnings in `app/vehicle/[id].tsx`
      and `tests/lib/consumption.test.ts` (`--max-warnings 0`).
- [ ] **`/src/lib` branch coverage is 72.6%, target is 95%.** `polyfills.ts` is at 0% and drags
      the whole number down; `consumption.ts` is at 91.7% (lines 116, 142 uncovered),
      `currency.ts` 87.5%, `units.ts` 93.8%.
- [ ] **CSV round-trip test is not automated.** §8.4 and §15 both require export → fresh import →
      identical DB state as a test. Verified by hand in a browser, never in CI.
- [ ] No component tests (RNTL) for `FillUpForm`, dashboard cards, or the import wizard.
- [ ] No E2E suite. Maestro is native-only — for web this should become Playwright, since the
      port was verified that way already.
- [ ] `src/components/ErrorBoundary.tsx` exists but **is not mounted on any route.** §7 requires
      route-level boundaries so errors show a sad Pika, not a white screen.
- [ ] Accessibility audit: labels, contrast, 44×44 tap targets.
- [ ] Dashboard load time with 500 fill-ups seeded (< 500ms).

### Web deployment

- [ ] Deploy to Vercel and confirm the OPFS-backed SQLite database persists across sessions on
      a real (non-headless) browser, including Safari.
- [ ] Decide what happens on browsers without OPFS — currently the DB just fails to open.
- [ ] Privacy policy at a stable public URL. Copy in §12 still says "on your device", which is
      still true for the web build (OPFS is local), but the wording should be checked.
- [ ] Favicon, page title, and social preview image.
- [ ] `README.md` — setup, scripts, architecture, the web build flow, CSV format.

### Deferred (was Play Store, §13)

- [ ] App icon 512×512, feature graphic, screenshots, store descriptions, data safety form.
- [ ] EAS production build green on CI for Android and iOS.

---

## Archived — done

### Web port (verified end-to-end in a headless browser)

- [x] Runs as a TypeScript web app: `npm run web` (dev), `npm run build` → static export in `dist/`.
- [x] `vercel.json` build config.
- [x] SQLite moved to `drizzle-orm/sqlite-proxy` over expo-sqlite's async API.
      The synchronous web API is broken upstream — `WorkerChannel.ts:44` writes the result
      length one byte wide, so any query returning >255 bytes of JSON comes back truncated.
- [x] Hand-rolled migration runner (drizzle's expo migrator needs the sync driver; its
      sqlite-proxy migrator reads the migrations folder off disk at run time).
- [x] `withTransaction` helper replacing `db.transaction()`, which the proxy driver lacks —
      keeps CSV import all-or-nothing per §8.3.12.
- [x] CSV export via `Blob` + download anchor (was `expo-file-system` / `expo-sharing`).
- [x] CSV import via `<input type="file">` (was `expo-document-picker`).
- [x] `Alert.alert` shim — it is a silent no-op in react-native-web, which was swallowing all
      8 error paths.
- [x] `Skeleton` moved from moti to reanimated; moti's framer-motion dep crashed static rendering.
- [x] Metro: `.wasm` asset ext, and zustand resolved via its CJS build (the ESM build's
      `import.meta.env` is a parse error in a classic script).
- [x] Dropped `moti`, `expo-document-picker`, `expo-sharing`, `expo-file-system`, `expo-dev-client`.

### Bugs fixed during the port

- [x] Deep link to `/fillup/new` silently failed to save — zustand's persist rehydrates async, so
      the form captured an empty `vehicleId` and failed validation on an invisible field.
      App shell now gates on hydration (`src/stores/useStoresHydrated.ts`).
- [x] `/` landed on the dashboard instead of onboarding on a cold start (same hydration race,
      plus `app/index.tsx` redirecting unconditionally).
- [x] `FlashList` `estimatedItemSize` removed (dropped in v2, was failing typecheck).
- [x] `drizzle-kit` bumped to ^0.31 to match `drizzle-orm` 0.45 (`dialect` was failing typecheck).

### v1.0 features working

- [x] Onboarding — no account, adds first vehicle.
- [x] Add fill-up — single screen, auto-fills date and last odometer.
- [x] History — grouped by month, virtualized with `FlashList`, swipe to edit/delete.
- [x] Dashboard — last fill-up, 30-day L/100km with trend, monthly cost, distance, next-fill forecast.
- [x] Charts — consumption, cost per month, price per litre, distance per month.
- [x] Vehicle management — add / edit / archive / unarchive.
- [x] CSV import — Pika ZIP and foreign CSV with the mapping wizard.
- [x] CSV export — ZIP of `fill_ups.csv`, `vehicles.csv`, `stations.csv`, `manifest.json`.
- [x] Consumption math — `/src/lib/consumption.ts` passes all 13 cases from §9 (89 tests green).
- [x] `tsc --noEmit` clean with `strict: true`.
