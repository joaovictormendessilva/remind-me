# Remind.me — Development plan

Status: draft for review. Each phase ends with something usable on a device, plus lint and typecheck passing. Product rules: [requirements.md](requirements.md). Validation: [scenarios.md](scenarios.md). Technical design: [architecture.md](architecture.md).

Libraries are added in the phase whose code uses them, never ahead of time.

## Phase 0 — Foundation

Branch `feat/project-setup`, then branch `feat/i18n-setup`.

1. Expo Router with routes in `src/app/`, the `@/` alias, the routes constant in `shared/constants`, and the tabs (Today, Calendar, Dashboard, Settings) with empty screens. ✅
2. ESLint (flat config) as in the acervo note. ✅
3. React Compiler. ✅
4. **Timezone spike** in Expo Go: inconclusive on Android without exact alarms, result recorded in `architecture.md`. The test screen was not kept. ✅
5. **i18n** (own branch): `expo-localization`, `i18next`, `react-i18next` and `intl-pluralrules` (Hermes has no `Intl.PluralRules`). The app follows the device language (pt-BR or English, English for any other), and the tab titles are the first translated strings. ✅

**Done when:** the app runs in Expo Go on Android and iOS with translated empty tabs.

## Phase 1 — Design system

Uses the reference apps in `references/` (local only).

- Libraries that enter here: NativeWind v5 (with the Tailwind packages from the acervo note), the Lucide icons, the custom font. ✅
- Direction: delicate and modern, cool pastel tones, identical on iOS and Android (see `architecture.md`). ✅
- Tokens: colors (light and dark), category palette, spacing, radius, typography (custom font), shadows. ✅
- Base components: text, button variants, card, chip, icon, list row, sheet, empty state, snackbar ("Desfazer"), time and date pickers. ✅
- The dev-only catalog route. ✅

**Done when:** every base component is in the catalog, in every state, in light and dark mode.

## Phase 2 — Domain core

The rules, without screens.

- Libraries that enter here: `expo-sqlite`, Drizzle (`drizzle-orm`, `drizzle-kit`, `babel-plugin-inline-import`), `jest-expo`, `date-fns`.
- The DB client in `shared/db`, migrations applied at startup.
- Drizzle schema and first migration (categories, activities, versions, occurrences, events, changes, settings).
- The schedule engine: which occurrences exist on an app day, given versions, occurrences and settings.
- Occurrence actions as services: confirm, done early, postpone, edit this, reschedule, skip, back to pending, correct a past day.
- Activity rules: versioning of facts, start and end limits, end and delete.
- The scenarios as unit tests.

**Done when:** every scenario in `scenarios.md` has a passing test.

## Phase 3 — Categories and activity form

- Libraries that enter here: React Query (`@tanstack/react-query`), with the first hooks that read the database.
- Seeded categories, create and edit categories (palette, icon grid).
- Activity form: name, category, time or period, repetition, date or start and end, tolerance under "Mais opções".
- Duplicate, end, delete with confirmation.

## Phase 4 — Today screen

- Timeline with header summary, cards, late and completed states, period activities, early-done line.
- All actions from the card and the three-dot menu, with the undo snackbar.
- Empty state for the first use.

**Done when:** a full day can be lived in the app without notifications.

## Phase 5 — Notifications

- Android development build: `expo-dev-client` and the EAS profiles (acervo note), the app identifier (`android.package`, which never changes after publishing). Android exact alarm spike and the conclusive timezone test (see `architecture.md`).
- `expo-background-task` for the best-effort refresh.
- Per-app language in the system settings: `supportedLocales` in the `expo-localization` plugin (Android 13+ and iOS, builds only).
- The planner and the reconciler, with tests.
- Permission flow on the first save, the "Lembretes desativados" banner.
- Badge, Android sticky, iOS Time Sensitive, safety notice, background refresh, timezone change notice.

## Phase 6 — Calendar

- Month grid with category dots.
- Day timeline for past (read only, except correcting "não realizada"), today and future (done early, edit this, skip, reschedule, delete one-off).

## Phase 7 — Activity details and change log

- Details screen with the occurrence history and the "Histórico de alterações".
- Occurrence details: informed versus tapped time, postpones, time edits.

## Phase 8 — Dashboard

- Week view, on-time rules, completion, skips, per category, per activity.
- "Atividades sem categoria · Organizar" and the batch recategorization screen.
- Scope to be confirmed (open point in the requirements).

## Phase 9 — Settings and export

- Periods, day end, first day of week, language (Automatic, Português, English) and theme (Automatic, Light, Dark), both saved with the other settings, notification status.
- Export JSON (full backup) and CSV (occurrences) through the share sheet, with `expo-file-system` and `expo-sharing`.

## Phase 10 — Release

- App icon and splash, store metadata, Android preview and production builds, backup check (Android Auto Backup).
- iOS build, Time Sensitive and iCloud backup check wait for access to a Mac and an Apple Developer account.

## Later

- Pause an activity for a date range (D6).
- Import data.
- Deeper dashboard (postpone indicator).
