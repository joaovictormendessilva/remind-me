# Remind.me — Development plan

Status: draft for review. Each phase ends with something usable on a device, plus lint and typecheck passing. Product rules: [requirements.md](requirements.md). Validation: [scenarios.md](scenarios.md). Technical design: [architecture.md](architecture.md).

## Phase 0 — Foundation

Set up the project so every later phase only adds features.

- Expo Router with routes in `src/app/`, the `@/` alias, and the tab layout (Today, Calendar, Dashboard, Settings) with empty screens.
- ESLint (flat config), React Compiler, NativeWind v5, the Lucide icons.
- `expo-sqlite` + Drizzle + drizzle-kit, migrations applied at startup, the DB client in `shared/db`.
- React Query provider.
- `jest-expo` with one passing domain test.
- EAS development build profile for Android. iOS runs in Expo Go (no Apple account), so every library must work there.
- **Spikes:** timezone behavior (Android build and iOS Expo Go), Android exact alarm permission, local notifications in Expo Go on iOS.

**Done when:** the app runs on an Android development build and in Expo Go on iOS with empty tabs, and the spike results are recorded in `architecture.md`.

## Phase 1 — Design system

Blocked on the owner's reference apps.

- Direction: delicate and modern, cool pastel tones, identical on iOS and Android (see `architecture.md`).
- Tokens: colors (light and dark), category palette, spacing, radius, typography (custom font), shadows.
- Base components: text, button variants, card, chip, icon, list row, sheet, empty state, snackbar ("Desfazer"), time and date pickers.
- The dev-only catalog route.

**Done when:** the owner approves the catalog.

## Phase 2 — Domain core

The rules, without screens.

- Drizzle schema and first migration (categories, activities, versions, occurrences, events, changes, settings).
- The schedule engine: which occurrences exist on an app day, given versions, occurrences and settings.
- Occurrence actions as services: confirm, done early, postpone, edit this, reschedule, skip, back to pending, correct a past day.
- Activity rules: versioning of facts, start and end limits, end and delete.
- The scenarios as unit tests.

**Done when:** every scenario in `scenarios.md` has a passing test.

## Phase 3 — Categories and activity form

- Seeded categories, create and edit categories (palette, icon grid).
- Activity form: name, category, time or period, repetition, date or start and end, tolerance under "Mais opções".
- Duplicate, end, delete with confirmation.

## Phase 4 — Today screen

- Timeline with header summary, cards, late and completed states, period activities, early-done line.
- All actions from the card and the three-dot menu, with the undo snackbar.
- Empty state for the first use.

**Done when:** a full day can be lived in the app without notifications.

## Phase 5 — Notifications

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

- Periods, day end, first day of week, notification status.
- Export JSON (full backup) and CSV (occurrences) through the share sheet.

## Phase 10 — Release

- App icon and splash, store metadata, Android preview and production builds, backup check (Android Auto Backup).
- iOS build, Time Sensitive and iCloud backup check wait for access to a Mac and an Apple Developer account.

## Later

- Pause an activity for a date range (D6).
- Import data.
- Deeper dashboard (postpone indicator).
