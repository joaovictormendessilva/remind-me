# Diem — Architecture

Status: draft for review. Product rules live in [requirements.md](requirements.md) (pt-BR) and are validated in [scenarios.md](scenarios.md). This document describes how the app is built.

The architecture follows the acervo laws (`C:\Projects\acervo`, "Leis de arquitetura"). Rule codes such as `L2.1` refer to that note. Where this app needs something the acervo does not cover yet, the gap is listed in [Acervo candidates](#acervo-candidates).

## Stack

| Concern | Choice | Notes |
| --- | --- | --- |
| Runtime | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 | Blank TypeScript template |
| Navigation | Expo Router, routes in `src/app/` | Acervo note: expo-router first route |
| Styling | NativeWind v5 (RC) + Tailwind CSS v4 | Acervo note: nativewind-v5. Tokens in `@theme`, mirrored in TypeScript for non-`className` props |
| Icons | `@react-native-vector-icons/lucide` | Single family app-wide. Never mix with `@expo/vector-icons` (font conflicts) |
| Database | `expo-sqlite` + Drizzle ORM (stable 0.45.x) + drizzle-kit | Migrations bundled with `useMigrations`. Needs babel `inline-import` and Metro `sql` source extension |
| Data access | `@tanstack/react-query` over the local DB | Invalidate after every write (see [Data layers](#data-layers)) |
| Dates | `date-fns` | Local-day arithmetic, formatting with the device locale (pt-BR or en) |
| Notifications | `expo-notifications` | Date triggers, badge, Android `sticky`, iOS `interruptionLevel` |
| Background | `expo-background-task` + `expo-task-manager` | Best-effort queue refresh only: every 15 minutes at the earliest, the system picks the time |
| Locale | `expo-localization` | Device language, 12 or 24 hour clock, default first day of week, timezone |
| Translations | `i18next` + `react-i18next` + `intl-pluralrules` | pt-BR and English, plural rules per language (the polyfill adds `Intl.PluralRules`, missing in Hermes), typed keys. Language preference: Automatic (device), Português or English. `settingsService.applyLanguage` sets it on startup before the first screen, after a change or a restored copy, and in the background task |
| Export | `expo-file-system` + `expo-sharing` | JSON copy of the data through the system share sheet |
| Controls (pickers, sheets, menus) | Own components built on React Native primitives | Not `@expo/ui`: it renders SwiftUI and Jetpack Compose, which look different on each platform (see [Same experience on both platforms](#same-experience-on-both-platforms)) |
| Font | A custom font loaded with `expo-font` | Same typography on iOS and Android, instead of San Francisco and Roboto. Manrope, local files with `useFonts` (works in Expo Go) |
| Compiler | React Compiler on (L7.1) | No manual `memo`/`useCallback` without a measured reason |
| Lint | ESLint flat config (`eslint-config-expo`) | Acervo note: configurando-eslint |
| Tests | `jest-expo` | Domain rules and the notification planner are pure functions, tested without a device |

This table is the target stack, not a shopping list. Each library is installed only in the phase whose code uses it (see [plan.md](plan.md)), with `npx expo install`, and its API is checked against the SDK 58 docs before use (see `AGENTS.md`).

### Devices and builds

- **Android:** the development build is compiled locally (`npx expo run:android`). Preview and production builds go through EAS (free plan) in Phase 10. Until then, the release for daily use is built locally (see [Local Android release](#local-android-release)).
- **iOS (iPhone and iPad 9):** there is no Apple Developer account and no Mac, so iOS is tested only in **Expo Go**. Every library must work in Expo Go, or the iOS experience cannot be checked. Native iOS builds (and features that need them, such as Time Sensitive) wait until there is access to a Mac and an account.

### Local Android release

The release runs without Metro. The signing key and its password stay outside the repository. Android only accepts an update signed with the same key, so losing the key means uninstalling the app and losing its data.

1. Raise `version` and `android.versionCode` in `app.json`.
2. Generate the native project: `npx expo prebuild --platform android`. It changes the `ios` script in `package.json`; undo that change.
3. Build, inside `android/`: `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a` (add `,x86_64` to run it on the emulator).
4. Sign the APK with `apksigner`, from the Android SDK `build-tools` folder. Without this step the APK has the debug signature:

```bash
apksigner sign --ks <key.jks> --ks-pass file:<password.txt> --out diem.apk android/app/build/outputs/apk/release/app-release.apk
```

The release removes unused native code (R8). It also removed the constructor of the WorkManager database, used by `expo-background-task`, and the app closed on open. The `extraProguardRules` of `expo-build-properties` in `app.json` keeps it. This only happens in the release, so always open a new APK on the emulator before installing it on a phone.

The development build has the same app id and another signature, so the two cannot be installed on the same device.

## Folder structure

Following the acervo structure (`src/app` only has routes, L1.1):

```
src/
├── app/
│   ├── _layout.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx              → Today
│   │   ├── calendar.tsx
│   │   ├── dashboard/             → stack inside the tab, the tab bar stays
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx
│   │   │   └── organize.tsx       → activities with no category
│   │   └── settings/              → stack inside the tab, the tab bar stays
│   │       ├── _layout.tsx
│   │       ├── index.tsx
│   │       └── categories.tsx
│   ├── day/[date].tsx             → timeline of any day
│   ├── activity/
│   │   ├── new.tsx
│   │   └── [id].tsx               → details, change log, edit
│   └── (dev)/catalog.tsx          → design system catalog, dev only
├── features/
│   └── routine/                   → the domain (see below)
├── shared/
│   ├── components/                → design system components
│   ├── constants/                 → routes, keys
│   ├── db/                        → SQLite + Drizzle client
│   ├── theme/                     → TypeScript mirror of the tokens
│   └── utils/                     → domain-free helpers (date and time)
└── global.css                     → Tailwind/NativeWind + @theme tokens
drizzle/                           → generated migrations
```

### One domain feature

L1.4 forbids imports between features. In this app, almost everything depends on everything else:

- The occurrence card needs the category color.
- The notification planner needs activities, occurrences, periods and the day end.
- The dashboard needs all of them.

Splitting into `activities`, `categories`, `notifications` and `dashboard` features would force constant cross imports or push domain code into `shared` (which breaks L1.5). Following the third option of L1.4 ("an entity that only exists inside another stays in the main feature"), the domain is **one feature, `routine`**, with one folder per subject:

How to read it: **`routine/` has two folders. `components/` is the UI (what draws the screen). `model/` is the data and the rules, with one folder per subject.** It is the View and Model split of MVC: components receive the model (L5.1). Every file name ends with its layer (`-types`, `-constants`, `-schema`, `-repository`, `-api`, `-adapter`, `-rules`, `-actions`, `-service`, see [Data layers](#data-layers)). The functions of a layer are grouped in one object at the end of the file (L4.3), so a call reads `scheduleRules.toAppDay`.

```
src/features/routine/
├── components/                        → UI, one folder per screen
│   ├── activity-form/                 → the form, its fields, its types and its zod validation
│   ├── today/                         → rows, header, week strip of the Today screen
│   └── category-tile.tsx              → used by more than one screen
└── model/
    ├── activities/
    │   ├── activity-types.ts          → Activity
    │   ├── activity-constants.ts      → timing and repeat kinds
    │   ├── activity-schema.ts         → tables and Row types
    │   ├── activity-repository.ts
    │   ├── activity-adapter.ts
    │   └── activity-service.ts        → create, edit (write past days first), end, delete
    ├── categories/
    │   ├── category-types.ts
    │   └── category-constants.ts      → the categories created on first use
    ├── occurrences/
    │   ├── occurrence-types.ts
    │   ├── occurrence-schema.ts
    │   ├── occurrence-repository.ts
    │   ├── occurrence-adapter.ts
    │   ├── occurrence-rules.ts        → which past days to write, which actions a card offers, the next day, postpone times
    │   ├── occurrence-actions.ts      → confirm, done early, postpone, edit this, reschedule, skip, undo, correct a past day
    │   └── occurrence-service.ts
    ├── schedule/                      → which occurrences exist on a day
    │   ├── schedule-types.ts          → OccurrenceStatus
    │   ├── schedule-rules.ts          → toAppDay, occursOn, happensOn, statusOn, daySections
    │   ├── schedule-rules.test.ts
    │   └── schedule-service.ts
    ├── settings/                      → periods, day end, week start
    │   ├── settings-types.ts          → AppDay, Period, PeriodStarts, DayClock
    │   ├── settings-constants.ts      → default period starts and day end
    │   ├── settings-repository.ts
    │   ├── settings-adapter.ts        → rows → Settings, defaults when a key is missing
    │   ├── settings-service.ts
    │   ├── settings-rules.ts          → clockOn: the periods and the day end of a day
    │   ├── use-language-sync.ts       → applies the language again when the device language changes
    │   ├── use-first-weekday.ts       → the chosen first day of the week, or the one of the device
    │   └── use-settings.ts
    ├── day-periods/                   → changing the periods and the day end: limits, moved reminders, past days
    ├── notifications/                 → planner (rules) and reconciler (expo-notifications)
    ├── insights/                      → dashboard calculations
    └── use-routine-startup.ts         → app open: default categories, past days
```

The tree is the target. Files are created when their code is written. A subject folder exists from its first file, so a file never moves when its subject grows.

Where code goes:

- **`routine/` only has `components/` and `model/`.** There is no `routine/hooks/`, `routine/contexts/`, `routine/services/` or `routine/utils/`: that code goes to its subject in `model/`.
- **A file at the root of `model/` joins several subjects** (`use-routine-startup.ts`). Anything that belongs to one subject goes to that subject.
- **A screen folder inside `components/`** groups what only that screen uses, `.ts` files included (`activity-form-types.ts`). A component used by more than one screen sits directly in `components/`.
- **`-schema` means Drizzle tables.** Form checks with zod end in `-validation`.
- **HTTP adds files, not folders.** A subject that talks to a server gets `<subject>-api.ts` and `<subject>-api-types.ts` next to (or in place of) the repository. The adapter, service, hook and rules do not change.
- **A hook goes to the subject it talks about** (`activities/use-activities.ts`). A hook used by many subjects still stays in its own subject, and the others import it. A hook that combines many subjects goes to the subject whose question it answers (`schedule/use-day-sections.ts`: "what happens on this day?"). A hook that only keeps screen state stays next to its component. A hook that knows nothing about the domain goes to `shared/`.
- **A context follows the same rule as a hook**, in a `-provider.tsx` file with its context and its read hook. Data of one subject goes to that subject (`settings/settings-provider.tsx`), and state of one screen goes next to its components (`components/today/today-provider.tsx`). Data that comes from the database lives in the React Query cache, not in a context.

This follows L1.4 as written. Two follow-ups are left for later, once real code exists:

- **Internal dependency order between subfolders.** Inside one feature, L1.4 no longer prevents a web of imports. A one-way order (for example `categories/settings → activities → schedule → occurrences → notifications/insights`), enforced with ESLint `no-restricted-imports`, is a candidate.
- **A `core` layer** between `features` and `shared`, if more apps share this shape (one large cohesive domain plus satellite features). That would change the acervo laws.

Genuinely independent parts added later (journal, sync, onboarding) become their own features and talk to `routine` only through screens.

## Data layers

The acervo layers (L2) are written for HTTP. With a local database, the same flow becomes:

```
screen → hook → service → repository → db client
                   ↓      (adapter converts Row → model)
                 rules
```

| Layer | HTTP version | Local version | Never does |
| --- | --- | --- | --- |
| **client** | `shared/api/` axios instance | `shared/db/` opens SQLite (WAL, foreign keys) and creates the Drizzle instance | know a table |
| **schema** | — | `<subject>-schema.ts`: Drizzle tables and the `...Row` types | import anything but other schemas |
| **repository** | `api` | `<subject>-repository.ts`: Drizzle queries, returns raw rows (`...Row`) | import the adapter or the model |
| **adapter** | same | `toActivity`, `toOccurrence`: Row → model (camelCase, ISO strings) | query the database |
| **rules** | lives in the backend | `<subject>-rules.ts`: pure functions over models (which occurrences exist today and later, which past days to write, what an action changes) | touch the database, the clock or the device |
| **service** | same | loads models (repository + adapter), calls the rules, writes the result in a transaction | be called by the repository or the screen |
| **hook** | React Query | React Query with `queryKey: ["routine", type, params]` | call the repository |

- **Why a rules layer:** in an HTTP app, the business rules run in the backend. Here the app is its own backend, so the rules need a place of their own. Keeping them pure (models in, answer out) lets every scenario be a unit test without SQLite. The pattern is known as *functional core, imperative shell*: rules are the core, services are the shell.
- **Rules and actions:** the rules layer has two kinds of file, both pure. `<subject>-rules.ts` answers a question about the data: which past days to write, whether a card is late, which actions a card offers. It decides what is allowed, but changes nothing. `<subject>-actions.ts` applies one user intent to one record ("skip this one") and returns the record as it is after, or the reason it is blocked. It checks again before the change, because the data can change between drawing the button and the tap. A subject gets its `-actions.ts` file when it has several actions. Until then they stay in `-rules.ts` (`activityRules.end`).
- **Row types** are inferred from the Drizzle schema (`typeof activities.$inferSelect`) and play the role of `...Response` (L3.3). They live next to their table in `<subject>-schema.ts`.
- **Writes** are React Query mutations that call a service, then `invalidateQueries({ queryKey: ["routine"] })` (L2.4) and request a notification reconcile.
- **Why not `useLiveQuery`:** it needs the Drizzle query inside the hook. The hook would then skip the service and repository (L2.1) and convert rows itself (L2.3). Every write happens inside the app (notifications have no action buttons), so invalidation after mutations is enough.
- **Who imports whom is checked by ESLint** (`no-restricted-imports` in `eslint.config.js`):

  ```
  screen / component (.tsx)
      ↓ only hooks
  hook (use-*.ts)
      ↓ only services
  service (-service.ts)
      ↓                ↓              ↓
  api / repository   adapter        rules
  ```

  - A `.tsx` file cannot import a `-service`, `-api`, `-repository` or `-adapter` file. A `use-*.ts` file cannot import an `-api`, `-repository` or `-adapter` file. The check works with `@/`, `./` and `../` paths.
  - `import type` is always allowed: a component can use the type of any layer, but it cannot call that layer.
  - `-api-types` files are not blocked, because they only hold types and constants.
  - `-rules` files are not blocked. They are pure, and the screens use them to build the day from the data the hooks return.
  - **An exception is a conscious decision.** Write `// eslint-disable-next-line no-restricted-imports -- <reason>` on the line, and give the reason in the commit. If the same exception shows up again, the rule is wrong and it changes here.
- **Client and schema:** the Drizzle instance in `shared/db` is created without the schema object, so `shared` never imports from `features` (L1.3). Each subject keeps its tables in `<subject>-schema.ts`, and `drizzle.config.ts` reads them all with a glob. Repositories import the tables of their own subject. The relational query API (`db.query.*`) is not used.

## Time model

Time is the main source of bugs in this app, so the rules are explicit:

| Value | Stored as | Example |
| --- | --- | --- |
| App day (what a day belongs to) | `YYYY-MM-DD` string | `2026-11-26` |
| Wall-clock time of a rule | `HH:mm` string | `08:00` |
| Instant (confirmation, tap, change) | ISO UTC string + IANA timezone | `2026-11-26T11:05:00.000Z`, `America/Sao_Paulo` |

- **App day:** `toAppDay(instant, dayEnd)`. With the day ending at 03:00, 00:30 belongs to the previous day.
- **Floating local time:** an occurrence at `08:00` means 08:00 in whatever timezone the device is in. The instant is computed when scheduling notifications, never stored as the plan.
- Changes to facts (activity rules, periods, day end) apply from now on. Activity rules are not versioned, because past days are already written (see the data model). Periods and the day end are: a past day is grouped, sorted and measured with the ones it had.

## Data model

```
categories                                  → name in the device language on first use, then user data
  id, name, color, icon, sort_order, created_at

activities                                  → labels, identity and the current rule
  id, name, category_id (nullable: "sem categoria"),
  timing_kind ('time' | 'period'), time (HH:mm), tolerance_minutes, period,
  remind_before_minutes (0 to 30),
  repeat_kind ('once' | 'daily' | 'weekdays'), date (once), weekdays (JSON, weekdays),
  start_on, end_on (nullable: no end), ended_on (nullable: active), created_at

occurrences                                 → every past day, and today only when something happens
  id, activity_id, origin_day (the day the rule generated it),
  day (current app day, indexed), planned_time / planned_period / planned_tolerance_minutes (the rule on that day),
  time / period (now, after postpones or edits), status ('pending' | 'done' | 'skipped' | 'not_done' | 'rescheduled'),
  confirmed_at (the time the user gave), confirmed_tz (the time zone to read it in), recorded_at (the moment of the tap),
  postpone_count, rescheduled_from_id, time_edited_at, done_early

settings                                    → periods, day end, past_day_clocks, week start, frozen_until
  key, value (JSON)

activity_changes                            → the change log, one row per changed fact
  id, activity_id (indexed), from_day (the first app day with the new value), changed_at,
  field ('timing' | 'days' | 'date' | 'start' | 'end'), old_value / new_value (JSON)
```

- Column names follow the model (`repeat_kind` for `repeat.kind`, `timing_kind` for `timing.kind`), so the adapter only joins and splits them.
- The postponed time is `time`, not `current_time`: `CURRENT_TIME` is a SQLite keyword that returns the clock time.
- "Late" is never stored: it depends on the current time, so it is always calculated.
- **Database rules:** deleting an activity deletes its occurrences and its changes (`cascade`). Deleting a category sets `category_id` to null (`set null`). A unique index on `(activity_id, origin_day)`, for rows that do not come from a reschedule, keeps a past day from being written twice.
- **The rule at creation is not stored:** it comes from the current rule, undoing each change from the newest to the oldest.
- **Later table:** `occurrence_events` (id, occurrence_id, type, at, tz, payload JSON) for the details and undo.

**A copy of the data** (`model/backup/`) is one JSON file: `app`, `version`, `createdAt` and `data`, with every row of every table, in the shape the schemas give. A new table must be added to `BackupData`. A change that an older app cannot read must raise `backupVersion`. The file is written to the cache folder and handed to the system share sheet, so the app needs no storage permission. The folder is emptied before each new copy, not after sharing, because the app that receives the file may still be reading it.

Restoring replaces every row in one transaction, so a failure leaves the data as it was. Two details of that transaction:

- **Links are checked at the end** (`PRAGMA defer_foreign_keys`), because `rescheduled_from_id` can point to a row that is inserted later.
- **Occurrences are inserted 500 at a time.** SQLite accepts 32,766 values per statement, about 1,900 occurrences, and ten daily activities pass that in six months.

After it, `writePastDays` fills the days between the copy and today.

**Past days are written, today and later are calculated.** A day that has ended is written to `occurrences` with its final state, using the rule that was in force. Today and the future are calculated from the current rule, and a row is written only when the user acts (confirm, skip, postpone, edit, reschedule, done early).

- **When past days are written:** on app open and before any rule change (activity, periods, day end), every day from `frozen_until` + 1 to yesterday. An occurrence with no row yet is written as `not_done`, and `frozen_until` moves to yesterday. No nightly job is needed, which mobile systems do not run reliably.
- **Today, before a rule change:** today's occurrence is also written if it is resolved or its time has passed, with its current status. It keeps the old time, and only later occurrences use the new rule.
- A rule change never touches the past, so there are no fact versions to choose from.
- **Periods and day end of past days:** the `pastDayClocks` setting is a list of `{ until, dayEnd, periodStarts }`, oldest first. `settingsRules.clockOn({ ...settings, day })` gives the ones of a day: the first item whose `until` is that day or later, or the current ones. Changing the periods adds an item that ends yesterday, so several changes on one day add only one. It is a setting and not a column, because it belongs to the day, not to each occurrence, and it goes into the copy of the data with no extra work.
- **Changing the day end after midnight can move today.** At 00:20, going from 00:00 to 03:00 makes yesterday the current day again: its `not_done` rows go back to `pending` and `frozen_until` goes back one day, in the same transaction. In the other direction, the day that just ended is written right after the change.
- D1 (correcting a past day) changes the `not_done` row. Its `recorded_at`, on a later day, shows "registrado em 27/11". On the same day, a `recorded_at` different from `confirmed_at` shows "registrado às 10:00".
- A rescheduled occurrence is a new row on the destination day pointing to its origin (`rescheduled_from_id`). The origin row gets status `rescheduled`, and the new row takes the chosen time as its planned time. This also covers two occurrences of the same activity on one day (D3).

## Notifications

The queue is split into a pure **planner** and an impure **reconciler**:

1. **Planner** (pure, unit tested):
   - **Input:** `now`, activities, occurrences, settings (day end, period starts, period alert times), the frozen day and the limit (64 on both platforms).
   - **Output:** a sorted list of desired notifications for the next 30 days, each with a deterministic id (`activity:<activityId>:<originDay>:<day>`, `period:<day>:<period>`, `safety`), trigger instant, badge number and content (activity, period or safety). Titles and bodies are built from the content when scheduling.
   - Covers grouping by period, skipping resolved or skipped occurrences, the badge count at delivery time and the final safety notice, 60 minutes after the last reminder.
   - **Early reminders:** an activity with a time can be reminded up to 30 min early. The trigger moves, the badge counts the activity from the moment the reminder arrives, and the reminder stays on screen. The badge must never be 0 while a reminder is shown: on Android, `setBadgeCountAsync(0)` removes every notification of the app. Period reminders keep the alert time of the period.
2. **Reconciler:** reads what is scheduled, cancels what is no longer desired, schedules what is missing, and dismisses presented notifications of resolved occurrences (Android sticky).
3. **Triggers:** app start and foreground, every mutation, timezone change, and the background task (best effort). The task runs the same steps as the app start (migrations, past days, sync). It is defined in `index.ts`, the app entry, because with the app closed no route loads.

The scenarios in [scenarios.md](scenarios.md) become test cases for the schedule engine and the planner.

### Timezone test (first run, Expo Go on Android, 2026-11-26)

A `date` trigger was scheduled 3 minutes ahead (17:05 in São Paulo) and the device timezone was switched to Manaus (one hour west).

- **Result:** it did not fire at 16:05 in Manaus (the same instant). It fired only when the timezone went back to São Paulo, at 17:07.
- **Why it is inconclusive:** Expo Go has no exact alarm permission, so Android may delay any notification. The result fits both "follows the local clock" and "delayed, then released when the system re-evaluated alarms after the timezone change".
- **Also learned:** local notifications work in Expo Go on Android. Creating a custom notification channel (`setNotificationChannelAsync`) fails in Expo Go with a native `NullPointerException`, so the test used the default channel.
- **Decision:** keep `expo-notifications` (Notifee does not run in Expo Go, which is the only way to run on iOS). The queue is recalculated on every timezone change regardless of the result.

### Notification tests (Android development build, Android 17 emulator, 2026-12-12)

A temporary test screen scheduled `date` triggers 2 minutes ahead and compared the planned time with the time the notification was shown. The steps to repeat these tests are in [device-checks.md](device-checks.md). `expo-notifications` 58.1 uses `setExactAndAllowWhileIdle()` when the app can schedule exact alarms, and an inexact alarm when it cannot.

| Test | Planned | Shown | Result |
| --- | --- | --- | --- |
| Custom channel (`setNotificationChannelAsync`) | — | — | Works on the development build |
| No exact alarm permission, device in Doze | 22:33:23 | 22:34:53 | 90 s late |
| Exact alarm permission, device in Doze | 22:38:02 | 22:38:02 | On time |
| Timezone switched from São Paulo to Manaus after scheduling | 22:40:38 São Paulo | 21:40:38 Manaus | Same instant, on time |
| `delivery: 'alarmClock'` | 22:43:05 | 22:43:05 | On time, registered as the device's next alarm clock |

- **Channel:** reminders use their own channel, so the user can change their sound and importance in the system settings.
- **Sound:** `assets/sounds/diem_reminder.wav`, added to the native project by the `sounds` option of `expo-notifications` in `app.json`. Android does not let an app change the sound of a channel that exists, so a new sound needs a new `reminderChannelId`, the old id in `oldReminderChannelId`, and a new native build. The scheduled reminders keep the channel id, so the next sync schedules again the ones of the old channel.
- **Alarm sound (not used):** a channel with the alarm audio usage is not enough on Android 15 and later. The system changes the usage to notification unless the notification has the `alarm` category ([`NotificationChannelExtractor`](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/notification/NotificationChannelExtractor.java)), and `expo-notifications` does not set a category. Seen on the Android 17 emulator on 2026-12-22: the notification arrived on vibrate with `usage=USAGE_NOTIFICATION` and made no sound.
- **Watches:** Android does not send ongoing notifications to Wear OS watches, so the sticky reminders stay on the phone.
- **Exact alarms:** use `SCHEDULE_EXACT_ALARM`. It starts denied on Android 17, and `requestExactAlarmPermissionsAsync` opens the "Alarms & reminders" screen of the app. `USE_EXACT_ALARM` is not used, because Google Play allows it only for alarm, timer and calendar apps. Without the permission, reminders can arrive late (90 s on the emulator, more on real devices).
- **Timezone:** Android keeps the scheduled instant, not the local clock time. An 08:00 reminder scheduled in São Paulo shows at 07:00 in Manaus. This confirms that the queue must be recalculated on every timezone change. While the app is closed, reminders keep the old instant until the app opens or the background task runs.
- **Timezone change while the app runs:** `getCalendars()` and `Intl` see the new timezone at once, but Hermes keeps the old offset in `Date` until the JavaScript restarts (it has `resetTimezoneCache()`, which React Native does not call). Returning to the app does not fix it. Local times computed then (the app day, an 08:00 trigger) use the old timezone. The app compares the `Intl` offset of the current timezone with `Date`; when they differ it reloads the JavaScript with `reloadAppAsync()` from `expo`, and the background task skips the sync. The app saves the timezone it was in, and the Today screen shows the timezone notice while the device is in another one.
- **`alarmClock` delivery:** used for every reminder when the app can schedule exact alarms. Some phones (Xiaomi, for example) hold `setExactAndAllowWhileIdle()` alarms for minutes to save battery, and leave alarm clocks alone. The cost: the status bar can show an alarm icon, and the next reminder can show as the next alarm of the phone. The delivery is saved in the notification data, so reminders scheduled another way are scheduled again on the next sync.

### Open technical spikes

- **Timezone on iOS (Expo Go):** test the non-repeating `calendar` trigger without a timezone.
- **iOS Time Sensitive:** check whether it needs the capability in the Apple Developer account. Deferred until there is an iOS build.
- **Expo Go on iOS:** confirm that local notifications (scheduling, badge) work in Expo Go, since it is the only way to test on iOS for now.

## Design system

**Direction:** delicate and modern. Cool pastel tones, **blue-lavender** (periwinkle): soft, never saturated and never washed out. One dominant base hue with a single accent. White cards on a lightly tinted background, large radius, no borders, almost no shadow, generous whitespace, thin line icons. Typeface: **Manrope**. The category shows in the **icon tile** of the card (a tinted square with the category icon), not in a side bar; category colors also appear as calendar dots, so the interface stays nearly monochrome. No greetings, no illustrations, no gamification. References are inspiration, not something to copy.

### App icon and splash

- **Symbol:** a flower with seven petals, one for each day of the week, each with its own color. The vector source is `assets/icon.svg`.
- **Splash:** the system splash shows only the yellow center, because it cannot animate. `AnimatedSplash` (`src/shared/components/animated-splash.tsx`) draws the same center in the same place, opens the petals one by one while the app loads, and fades out. The center in `assets/splash-center-*.png` and the sizes in the component must match. The system splash follows the theme of the phone, not the one chosen in the app, so the petals only start after the chosen theme is read. With reduced motion on, the app opens right after the center, without the petals.

### Same experience on both platforms

What a person sees on iOS and on Android must be the same:

- Every control is an own component (buttons, switches, pickers, sheets, menus, snackbar), never the platform's native look.
- Custom font, same icons (Lucide), same colors and spacing on both.
- Navigation uses the same header and tab bar on both. Platform-specific transitions and gestures are kept only where users expect them (Android back button, iOS swipe back).
- The only unavoidable differences are owned by the system: notifications, the permission dialog and the share sheet.

### Building blocks

- **Tokens:** see [Theme and tokens](#theme-and-tokens).
- **Card titles:** a titled card uses `SectionCard`, with the title inside, small and muted, and an optional hint or action on the right. A card goes without a title only when the screen title or the button right above already names it (Categorias, Alterações, "Mais opções"). The period cards on the Today screen and the week ring have their own look.
- **Base components** in `shared/components/` are the only way to build screens: no loose colors, sizes or spacings in feature code.
- **Catalog:** `src/app/(dev)/catalog.tsx` shows every component in every state, on the real device and theme. It is reachable only in development builds.
- The visual direction is based on reference apps kept locally in `references/` (not versioned).

### Theme and tokens

Components use semantic classes (`bg-surface`, `text-text-muted`, `rounded-lg`), never raw values. The same class works in light and dark mode, because the value behind each color variable changes with the theme.

- **Source of the colors:** `src/shared/theme/colors.ts`, with the light and dark values. Props that do not accept `className` (icon colors) read this file.
- **`src/global.css`:** `@theme` declares every token so Tailwind generates the classes, and `:root` repeats the light color values as runtime defaults (the NativeWind v5 themes guide asks for both). The light values must match `colors.ts`.
- **Switching:** `ThemeProvider` (`src/shared/theme/theme-provider.tsx`) wraps the app in NativeWind's `VariableContextProvider` with the values for the current `useColorScheme()`. A fixed theme (the Light or Dark setting) is applied with `Appearance.setColorScheme` (`settingsService.applyTheme`: on startup, after a change and after a restored copy), which `useColorScheme()` follows, so everything themed switches together; "auto" returns to the system theme. The dev catalog uses the same call to preview both themes.
- **Metro:** `inlineVariables: false` in `withNativewind`, so the compiler does not freeze the color variables at build time.

**Colors** (light / dark):

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `background` | screen background | `#F1F4FC` | `#12151F` |
| `surface` | cards, tab bar | `#FFFFFF` | `#1B1F2D` |
| `text` | main text | `#1F2438` | `#E9ECF6` |
| `text-muted` | secondary text | `#646B84` | `#9EA4BA` |
| `accent` | primary button, active tab, "+" | `#5468D4` | `#9AA8F2` |
| `on-accent` | text and icons on accent | `#FFFFFF` | `#12151F` |
| `accent-soft` | chips, secondary button | `#E4E9FB` | `#262D4F` |
| `accent-ink` | text on `accent-soft` | `#3A4BB0` | `#C5CEFA` |
| `inverse` | snackbar background (floats over cards) | `#1F2438` | `#E9ECF6` |
| `on-inverse` | text on `inverse` | `#F1F4FC` | `#12151F` |
| `inverse-accent` | action on `inverse` ("Desfazer") | `#9AA8F2` | `#3A4BB0` |
| `scrim` | backdrop behind sheets, shown at 40% opacity | `#1F2438` | `#000000` |
| `danger` | text and icon of a form error (a missing required field) | `#C2415D` | `#F2A0B0` |

**Category palette:** rose, blue, amber, sage, lilac, teal, peach, sky, lime and graphite, each with `category-<name>-tone` (icon and calendar dots) and `category-<name>-tile` (icon tile background), in light and dark. Values in `colors.ts`.

**Scales:**

| Group | Tokens |
| --- | --- |
| Font | Manrope, one family per weight: `font-sans-regular`, `font-sans-medium`, `font-sans-semibold`, `font-sans-bold` (files in `src/shared/assets/fonts/manrope/`, loaded with `useFonts` while the splash screen stays up). Weight classes like `font-bold` are not used, because the weight comes from the file |
| Spacing | `--spacing: 4px` (`p-4` = 16 px) |
| Radius | `sm` 10, `icon` 12, `md` 14 (buttons), `lg` 20 (cards), `xl` 24 (panels) |
| Text | `caption` 12/16, `small` 13/18, `body` 15/22, `title` 18/24, `display` 30/36 (size / line height). Line heights are written as ratios (`calc(16 / 12)`): with `inlineVariables: false`, NativeWind reads a px line height at runtime as a multiplier of the font size |
| Shadow | `card` (light mode only; dark cards stand out by color) |

## Acervo candidates

Generic patterns from this app that may become acervo notes:

- **Local data layers:** client, repository, adapter, service and hook over SQLite and Drizzle (the local version of "Camadas de acesso à API").
- **Drizzle with expo-sqlite:** setup, migrations, Row types.
- **A rules layer for apps without a backend:** pure `-rules.ts` files next to the service (functional core, imperative shell).
- **Testing pure domain logic** with `jest-expo`.
- **Design tokens and light/dark themes** with NativeWind v5: `@theme`, `VariableContextProvider`, the colors file for non-`className` props, and a dev-only catalog route.
- **Local notifications:** scheduling, the 64 limit on iOS, badge, Android channels and exact alarms.
- **Icons** with `@react-native-vector-icons/*` (the replacement for `@expo/vector-icons`).
