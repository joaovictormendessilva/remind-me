# Diem — Development plan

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

## Phase 2 — Activity form and Today screen

Screens come first, with data kept in memory (lost when the app reloads), so the rules can be checked against real use before they are built.

- `jest-expo` and the app day rule (`toAppDay`). ✅
- Activity form: name, category (the five default ones), time or period, repetition, date or start and end, tolerance under "Mais opções". ✅
- Today timeline with header summary, cards, late state, period activities. ✅
- Empty state for the first use. ✅

**Done when:** on a phone, activities can be added and today's timeline shows them, so the open question in Phase 3 can be answered.

## Phase 3 — Domain core

The rules found while using the screens, as pure functions with tests.

- Libraries that enter here: `expo-sqlite`, Drizzle (`drizzle-orm`, `drizzle-kit`, `babel-plugin-inline-import`), `date-fns` if the rules need it. ✅
- Past days are written to the database, and only today and the future are calculated from the current rule. Facts are not versioned. ✅
- Writing past days: on app open and before any rule change, from the last written day to yesterday. ✅
- The DB client in `shared/db`, migrations applied at startup, schema per subject. ✅
- The schedule rules: which occurrences exist on an app day. ✅
- Occurrence actions: confirm, done early, postpone, edit this, reschedule, skip, back to pending, correct a past day. ✅
- Activity rules: start and end limits, end and delete. ✅

**Done when:** every scenario in `scenarios.md` about the schedule, occurrence actions and activity rules has a passing test. Notification scenarios get their tests in Phase 5, and dashboard scenarios ("on time", "40 min late") in Phase 8.

## Phase 4 — Saved data and categories

- Libraries that enter here: React Query (`@tanstack/react-query`), with the first hooks that read the database. ✅
- The screens from Phase 2 read and write the database. ✅
- Card actions: confirm, postpone, skip, back to pending, with the undo snackbar and the completed card state, built on the database from the start. ✅
- Create and edit categories (palette, icon grid). ✅
- Duplicate, end, delete with confirmation, early-done line, edit this, reschedule. ✅
- Leaving the activity form with changes asks to discard them, on every way back (Cancel, Android back, back gesture). ✅

**Done when:** a full day can be lived in the app without notifications, and nothing is lost on reload.

## Phase 5 — Notifications

- Android development build, compiled locally: `expo-dev-client`, `npx expo run:android`, and the app identifier (`android.package`, which never changes after publishing). Android exact alarm spike and the conclusive timezone test (see `architecture.md`). ✅
- `expo-background-task` for the best-effort refresh: the same sync as opening the app, every 15 minutes at the earliest, at a time the system picks. ✅
- `expo-navigation-bar` with `enforceContrast: false`, so the tab bar color reaches the bottom edge with 3-button navigation (the option only works in a build, not in Expo Go). ✅
- Per-app language in the system settings: `supportedLocales` in the `expo-localization` plugin (Android 13+ and iOS, builds only). ✅
- The planner and the reconciler, with tests. ✅
- Permission flow on the first save, the "Lembretes desativados" banner. ✅
- Shown reminders leave the notification bar when resolved, Android sticky, period text kept up to date. ✅
- App icon badge, updated on every sync. ✅
- Safety notice, the last slot of the queue. ✅
- Timezone change notice on the Today screen, the app reloads when the timezone changes while it runs. ✅
- iOS Time Sensitive.

## Phase 6 — Calendar

- Month grid with category dots, a tap opens the Today screen on that day. ✅
- Day timeline for past (read only, except correcting "não realizada"), today and future (done early, edit this, skip, reschedule, delete one-off). ✅

## Phase 7 — Activity details and change log

- Details screen, read only: rule summary, occurrences by week and the change log with the creation. ✅
- Occurrence details: informed versus tapped time, postpones, time edits. ✅
- Edit the activity, with each change of fact in the change log. ✅

## Phase 8 — Dashboard

- Week view: done out of planned, day marks, on time, late, not done, skipped, and each period. ✅
- By category, with counts. ✅
- By activity, with a mark for each day: a list that opens the activity details. ✅
- "Atividades sem categoria · Organizar" and the batch recategorization screen. ✅

## Visual identity

Comes before the next dashboard steps, so the app can be used every day on a phone.

- App name: Diem. ✅
- App icon (Android adaptive and themed, iOS light, dark and tinted), favicon and notification icon. ✅
- Splash screen in light and dark, with the petals opening one by one. ✅
- Signed Android release built locally. ✅

## Phase 9 — Settings and export

- Periods and day end. ✅
- First day of week. ✅
- Language (Automatic, Português, English), saved with the other settings. ✅
- Theme (Automatic, Light, Dark), saved with the other settings. ✅
- Notification status. ✅
- Save a copy of the data (JSON, full backup) through the share sheet, with `expo-file-system` and `expo-sharing`. ✅
- Restore a copy, with a confirmation that shows its date. ✅
- Export the occurrences as CSV through the share sheet.

## Phase 10 — Release

- Store metadata, backup check (Android Auto Backup).
- EAS: `eas.json` with the preview and production profiles (acervo note), and the Android preview and production builds.
- iOS build, Time Sensitive and iCloud backup check wait for access to a Mac and an Apple Developer account.

## Later

- Pause an activity for a date range (D6).
- Import data.
- Deeper dashboard (postpone indicator).
