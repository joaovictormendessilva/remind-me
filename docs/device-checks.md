# Remind.me — Device checks

Checks that only work on a device or emulator, with no unit test to cover them. Each check says what it confirms, how to run it, the expected result and the last result. Product rules are validated in [scenarios.md](scenarios.md), and technical decisions live in [architecture.md](architecture.md).

## Setup

- Android development build installed (`npm run android`) and Metro running (`npx expo start`).
- Commands use `adb` from the Android SDK `platform-tools` folder. The app id is `com.joaovictor.planner`.
- Wrap long waits in a loop that calls `adb` every 5 seconds or more. Many fast calls can hang the adb server; if that happens, stop every `adb` process and run `adb start-server`.

## Navigation bar color

**Checks:** with 3-button navigation, the app background reaches the bottom edge and the buttons stay visible in both themes.

1. Turn on 3-button navigation: Settings → System → Navigation mode → 3-button navigation.
2. Open the Today screen in the light theme: `adb shell cmd uimode night no`.
3. Switch to the dark theme: `adb shell cmd uimode night yes`.
4. Go back to the light theme.

**Expected:** no white strip under the tab bar. The buttons are dark on the light theme and light on the dark theme.

**Last result:** 2026-12-12, emulator Android 17: as expected in both themes.

## Startup error screen bars

**Checks:** the startup error screen shows the status bar icons and the navigation buttons.

1. In `src/app/_layout.tsx`, replace the value of `startupError` with `new Error("test")`. Do not commit this change.
2. Restart Metro and open the app in the light theme.
3. Undo the change.

**Expected:** dark clock, Wi-Fi and battery icons at the top, and dark buttons at the bottom.

**Last result:** 2026-12-12, emulator Android 17: as expected.

## App language in the system settings

**Checks:** Android lists the app languages, and picking one changes the app.

1. Open the app language screen: `adb shell am start -a android.settings.APP_LOCALE_SETTINGS -d package:com.joaovictor.planner`.
2. Pick Português (Brasil) and open the app.
3. Reset to the system language: `adb shell cmd locale set-app-locales com.joaovictor.planner --locales '""'`.

**Expected:** the list shows System default, English and Português. After step 2 the app is in Portuguese ("Hoje", "Nova atividade").

**Last result:** 2026-12-12, emulator Android 17: as expected.

## Notification channel

**Checks:** the app creates its own "Lembretes" channel with `setNotificationChannelAsync`.

1. Open the app so the channel is created.
2. Open Settings → Apps → the app → Notifications.

**Expected:** a "Lembretes" category is listed, with no error in the app.

**Last result:** 2026-12-12, emulator Android 17: created with no error (it fails in Expo Go).

## Reminder on time in Doze

**Checks:** with the exact alarm permission, a reminder shows at the planned second even in Doze. Without it, Android can delay it.

1. Allow notifications. Check the exact alarm permission in the "Alarms & reminders" screen: `adb shell am start -a android.settings.REQUEST_SCHEDULE_EXACT_ALARM -d package:com.joaovictor.planner`.
2. Schedule a reminder 2 minutes ahead and write down the planned time.
3. Put the device in Doze:
   ```
   adb shell dumpsys battery unplug
   adb shell input keyevent KEYCODE_SLEEP
   adb shell dumpsys deviceidle force-idle
   ```
4. Wait, checking every 10 seconds whether the reminder was shown: `adb shell dumpsys notification --noredact | grep "<reminder title>"`.
5. Leave Doze:
   ```
   adb shell dumpsys deviceidle unforce
   adb shell dumpsys battery reset
   adb shell input keyevent KEYCODE_WAKEUP
   ```
6. Repeat with the permission turned off.

To see how Android scheduled the alarm: `adb shell dumpsys alarm | grep -A8 com.joaovictor.planner` (`exactAllowReason=permission` means an exact alarm).

**Expected:** with the permission, the reminder shows at the planned second. Without it, it can be late.

**Last result:** 2026-12-12, emulator Android 17: with the permission 0 s; without it 90 s late.

## Reminder after a timezone change

**Checks:** a scheduled reminder keeps its instant when the timezone changes.

1. Schedule a reminder 2 minutes ahead in São Paulo.
2. Switch the timezone to Manaus (one hour west):
   ```
   adb shell settings put global auto_time_zone 0
   adb shell cmd alarm set-timezone America/Manaus
   ```
3. Wait for the reminder.
4. Restore the timezone:
   ```
   adb shell cmd alarm set-timezone America/Sao_Paulo
   adb shell settings put global auto_time_zone 1
   ```

**Expected:** the reminder shows at the same instant (2 minutes after scheduling), one hour earlier on the Manaus clock. The app must recalculate the queue after a timezone change.

**Last result:** 2026-12-12, emulator Android 17: planned 22:40:38 São Paulo, shown 21:40:38 Manaus (same instant).
