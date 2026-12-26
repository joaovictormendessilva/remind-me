# Diem — Device checks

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
2. Have a reminder more than 1 hour ahead and write down the planned time. Closer than that, Android refuses Doze because of the alarm clock ("Unable to go deep idle").
3. Put the device in Doze:
   ```
   adb shell dumpsys battery unplug
   adb shell input keyevent KEYCODE_SLEEP
   adb shell dumpsys deviceidle force-idle
   ```
4. Move the clock to 20 seconds before the reminder: `adb shell settings put global auto_time 0`, then `adb shell cmd alarm set-time <milliseconds>`. Wait and compare the `when` of the notification with the planned time: `adb shell dumpsys notification --noredact`.
5. Leave Doze:
   ```
   adb shell dumpsys deviceidle unforce
   adb shell dumpsys battery reset
   adb shell input keyevent KEYCODE_WAKEUP
   adb shell settings put global auto_time 1
   ```
6. Repeat with the permission turned off.

To see how Android scheduled the alarm: `adb shell dumpsys alarm | grep -A8 com.joaovictor.planner` (`exactAllowReason=permission` means an exact alarm, and `Alarm clock:` means the alarm clock delivery).

**Expected:** with the permission, the device leaves Doze by itself before the reminder, and the reminder shows at the planned second. Without it, it can be late.

**Last result:** 2026-12-23, emulator Android 17: with the alarm clock delivery, planned 18:30:00, shown 18:30:00.04. On 2026-12-12, without the permission, 90 s late.

## Reminders may be late

**Checks:** the Today screen says when exact alarms are off, and turning them on schedules every reminder again as an alarm clock.

1. Allow notifications and turn exact alarms off: `adb shell appops set --uid com.joaovictor.planner SCHEDULE_EXACT_ALARM deny`.
2. Open the app with at least one activity. Count the alarm clocks: `adb shell dumpsys alarm | grep -A9 "RTC_WAKEUP.*com.joaovictor.planner" | grep -c "Alarm clock:"`.
3. Tap "Ativar", turn on the switch and go back. Count again.

**Expected:** step 2 shows "Lembretes podem atrasar · Ativar" and 0 alarm clocks. After step 3 the notice is gone and all the reminders are alarm clocks.

**Last result:** 2026-12-23, emulator Android 17: 0 alarm clocks before, 64 of 64 after.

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

## Reminders follow the app data

**Checks:** the app keeps the scheduled reminders in step with the activities: at most 64, exact alarms, and only the changed ones are replaced.

1. Allow notifications and exact alarms without the permission screens:
   ```
   adb shell pm grant com.joaovictor.planner android.permission.POST_NOTIFICATIONS
   adb shell appops set com.joaovictor.planner SCHEDULE_EXACT_ALARM allow
   ```
2. Open the scenarios screen (`adb shell am start -a android.intent.action.VIEW -d "remindme://scenarios" com.joaovictor.planner`) and create the scenarios.
3. Save the scheduled alarms: `adb shell dumpsys alarm > before.txt`. Count them with `grep -c "RTC_WAKEUP.*com.joaovictor.planner" before.txt`, and list their times with `grep -A2 "RTC_WAKEUP.*com.joaovictor.planner" before.txt | grep -o "origWhen=[0-9-]* [0-9:]*" | sort`.
4. Mark an activity that still has a reminder today as done, and save the alarms again in `after.txt`.
5. Compare the `Alarm{...}` ids of the two files.

**Expected:** 64 alarms with `exactAllowReason=permission`. After step 4, the reminder of the done activity is gone, the list is still 64 long, and only the changed alarms have new ids (the done one, the badge changes of the same day, the new last reminder and the safety notice).

**Last result:** 2026-12-12, emulator Android 17: 64 exact alarms. After marking "Remédio" done: 60 alarms kept their ids, 4 were replaced, and the safety notice moved to 60 minutes after the new last reminder.

## Reminder text and badge

**Checks:** a reminder shows the activity name as the title, the time as the body, the "Lembretes" channel and the badge number.

1. Change the time of an activity for today to a few minutes ahead (Today → the activity → Change time).
2. Check that its alarm moved: `adb shell dumpsys alarm | grep -A2 "RTC_WAKEUP.*com.joaovictor.planner" | grep -o "origWhen=[0-9-]* [0-9:]*" | sort | head -3`.
3. Go to the home screen and wait for the reminder.
4. Read it: `adb shell dumpsys notification --noredact | grep -A60 "pkg=com.joaovictor.planner" | grep -E "android.title=|android.text=|channel=|number="`.

**Expected:** the title is the activity name, the body is the time in the app format, the channel is `reminders`, and the number counts the open activities of the day up to that time.

**Last result:** 2026-12-13, emulator Android 17: "05 Yoga" moved to 14:55 showed at 14:55:00 with the body "14:55", channel `reminders` and number 4 (the two "Caminhar" entries, "Água" and "Yoga" were open).

## Reminders after a restart

**Checks:** scheduled reminders come back after the device restarts, without opening the app.

1. With reminders scheduled, turn the device off and on.
2. Wait about a minute after the boot and count the alarms: `adb shell dumpsys alarm | grep -c "RTC_WAKEUP.*com.joaovictor.planner"`.

**Expected:** the alarms are back. Reminders whose time passed while the device was off are not shown.

**Last result:** 2026-12-13, emulator Android 17, cold boot: 60 of the 64 alarms came back right after the boot (the other 4 had passed while the emulator was off), and no missed reminder was shown. Opening the app filled the list back to 64.

## Reminders move with the timezone when the app opens

**Checks:** after a timezone change, opening the app moves the reminders to the local clock time of the new timezone.

1. With reminders scheduled in São Paulo, list the first ones: `adb shell dumpsys alarm | grep -A2 "RTC_WAKEUP.*com.joaovictor.planner" | grep -o "origWhen=[0-9-]* [0-9:]*" | sort | head -3`.
2. Switch to Manaus (`adb shell settings put global auto_time_zone 0`, then `adb shell cmd alarm set-timezone America/Manaus`) and list them again.
3. Open the app and list them again.
4. Restore São Paulo (`adb shell cmd alarm set-timezone America/Sao_Paulo`, then `adb shell settings put global auto_time_zone 1`) and open the app.

**Expected:** in step 2 the reminders keep the instant (19:00 becomes 18:00 on the Manaus clock). In step 3 they go back to the planned clock time (19:00 in Manaus). Reminders of today that are in the future again on the new clock are scheduled again.

**Last result:** 2026-12-13, emulator Android 17: 19:00 → 18:00 with the app closed, back to 19:00 after opening it. At 13:55 in Manaus, the 14:00 afternoon notice and the 14:55 "Yoga" were scheduled again. Back in São Paulo, the list returned to the São Paulo times, 64 alarms.

## Permission request on the first save

**Checks:** after saving an activity, the app asks for notifications with its own screen, then for exact alarms, and shows "Lembretes desativados" while notifications are off.

1. Start from a fresh permission state:
   ```
   adb shell pm revoke com.joaovictor.planner android.permission.POST_NOTIFICATIONS
   adb shell pm clear-permission-flags com.joaovictor.planner android.permission.POST_NOTIFICATIONS user-set user-fixed
   adb shell appops set --uid com.joaovictor.planner SCHEDULE_EXACT_ALARM default
   ```
2. Save an activity with a time. Tap "Permitir lembretes", then "Allow" in the Android dialog, then turn on the switch in "Alarms & reminders" and go back.
3. Count the exact alarms: `adb shell dumpsys alarm | grep -A2 "RTC_WAKEUP.*com.joaovictor.planner" | grep -c exactAllowReason=permission`.
4. Repeat step 1 without the last command. Save an activity, tap "Permitir lembretes" and "Don't allow". Save another one and refuse again.
5. Tap "Ativar" on the Today banner, turn notifications on and go back.
6. Turn notifications off with the first two commands of step 1 and open the app.

The app only knows the Android dialog cannot show again after a refusal in that dialog. Until then "Ativar" opens the app screen; after it, the app info screen. To forget past refusals: `adb shell run-as com.joaovictor.planner rm shared_prefs/expo.modules.permissions.asked.xml`.

**Expected:** the app screen shows the saved time. After step 2 every alarm is exact. After the first refusal the Today screen shows "Lembretes desativados · Ativar", and "Ativar" opens the app screen; after the second refusal it opens the app info screen. After step 5 the banner is gone. After step 6 the banner is back.

**Last result:** 2026-12-13, emulator Android 17: as expected, 64 of 64 alarms exact after step 2. The app info screen is one tap away from the notification switch.

## Reminders leave the notification bar when resolved

**Checks:** a shown reminder stays fixed on Android while the activity is open, goes away when it is done or postponed, and a period reminder changes its text without ringing again.

1. Create an activity with a time a few minutes ahead and leave the app. When the reminder shows, read it:
   ```
   adb shell dumpsys notification --noredact | grep -A40 "pkg=com.joaovictor.planner" | grep -E "flags=|android.text=|mInterruptionTimeMs"
   ```
2. Tap the reminder. The app opens. Read it again.
3. Postpone the activity 5 minutes, read again, and wait for the new reminder.
4. Mark it as done and read again.
5. Create two activities in the same period and wait for the period alert. Mark one as done and read again.
6. Turn the device clock to 12 hours while a reminder with a time is shown (`adb shell settings put system time_12_24 12`), stop the app with `adb shell am kill com.joaovictor.planner` from the home screen, open it and read again. `am force-stop` is not the same: it removes every shown notification of the app.

**Expected:** the reminder has `flags=ONGOING_EVENT` and stays after the tap. After postponing it is gone, and it shows again at the new time. After "done" it is gone. In step 5 the text loses the done activity. In step 6 the text follows the new clock, with `flags=ONGOING_EVENT|SILENT`, so it does not ring again.

**Last result:** 2026-12-13, emulator Android 17: as expected. Postponed from 18:45, the reminder came back at 18:51 and left right after "Feita agora". The evening reminder went from "03 Ler, Jantar" to "03 Ler". Before the text update was made silent, `mInterruptionTimeMs` moved and the reminder rang again.

## App icon badge

**Checks:** each reminder carries the number of open activities whose reminder already came today, and the app sends the same number to the icon when it syncs.

1. With some activities of today already late, create an activity with a time a few minutes ahead and leave the app.
2. When the reminder shows, read its number:
   ```
   adb shell dumpsys notification --noredact | grep -A40 "pkg=com.joaovictor.planner" | grep -E "android.title=|number="
   ```
3. Open the app and look for the icon update in the log: `adb logcat -d | grep -i shortcutbadger`.

**Expected:** `number` is the count of late activities plus the new one. On launchers without number support (Pixel), step 3 shows `ShortcutBadgeException: unable to resolve intent`, the sync goes on, and the icon shows a dot while a reminder is in the bar.

**Last result:** 2026-12-13, emulator Android 17 (Pixel launcher): as expected, 7 late activities and the new one gave `number=8`. The number on the icon itself needs a launcher with badge numbers (Samsung) or an iPhone.

## Background refresh

**Checks:** with the app closed, the system wakes the background task and it runs the same sync as opening the app.

1. Open the app once, so the task is registered. Find its job id:
   ```
   adb shell dumpsys jobscheduler | grep -oE "androidx.work.systemjobscheduler:u0a[0-9]+/[0-9]+ #BackgroundTaskWork" | sort -u
   ```
2. Leave the app with Home and close its process: `adb shell am kill com.joaovictor.planner`. The job id changes after each run, so read it again before repeating step 4.
3. Change something that only the sync applies, such as the clock format: `adb shell settings put system time_12_24 12`.
4. Run the job now, with the id from step 1:
   ```
   adb shell cmd jobscheduler run -f -u 0 -n androidx.work.systemjobscheduler com.joaovictor.planner <id>
   ```
5. Read the log: `adb logcat -d | grep -E "Executing task|Worker result"`.
6. Read the stored alarms (debug build only): `adb shell run-as com.joaovictor.planner cat shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml`. Each value is base64; decoded, it holds the title and the body.
7. Put the clock back with `time_12_24 24` and repeat steps 4 to 6.

**Expected:** step 5 shows `Executing task 'routine-refresh'` and `Worker result SUCCESS`, and the process starts even though it was closed. The alarm bodies change from `18:30` to `6:30 PM` (Android puts a narrow no-break space before PM), and back in step 7.

**Last result:** 2026-12-13, emulator Android 17: as expected, the 54 alarms with a time changed to the 12-hour format with the app closed and back to 24 hours in a second run. The first forced run after the install only made WorkManager schedule the job again (`Application was force-stopped, rescheduling`), and the next forced run executed the task.

## Timezone change

**Checks:** the app follows the local clock after a timezone change, reloads when the change happens while it runs, and shows the notice until it is closed.

1. Turn off the automatic timezone: `adb shell settings put global auto_time_zone 0`. Switch timezones with `adb shell service call alarm 3 s16 America/Manaus` (`cmd time_zone_detector` is refused for the shell user).
2. Open the app in São Paulo. Read the trigger of a known alarm from the stored alarms (debug build only): `adb shell run-as com.joaovictor.planner cat shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml`, decode the value of the activity and read `"at"`.
3. With the app open, switch to Manaus. Watch `adb logcat -s ReactNativeJS:*` for a new `Running "main"` line.
4. Read the same alarm again and look at the Today screen. Tap the X.
5. Leave the app with Home (the process stays alive), switch back to São Paulo and run the background job (see "Background refresh"). Read the alarm again.
6. Open the app from the launcher (`adb shell monkey -p com.joaovictor.planner -c android.intent.category.LAUNCHER 1`). A deep link to the development client reloads the bundle by itself, so it does not test this step.
7. Close the notice, close the process with `am kill`, switch to Manaus and open the app from the launcher.
8. Put the timezone back to São Paulo and turn on `auto_time_zone`.

**Expected:** no notice in step 2. In step 3 the app reloads within a minute, the alarm moves to the Manaus time (an 18:30 activity goes from `21:30Z` to `22:30Z`) and the notice shows; the X hides it. In step 5 the task finishes without the sync (no badge line in the log) and the alarm keeps its time. In step 6 the app reloads, the alarm goes back to `21:30Z` and the notice shows again. In step 7 the alarm is `22:30Z` and the notice shows.

**Last result:** 2026-12-13, emulator Android 17: as expected. The reload in step 3 came 3 seconds after the switch, at the next minute tick.

## Month grid

**Checks:** the month grid shows the days in the device week order, a dot for each category of the day, and a tap opens the Today screen on that day.

1. Open the Calendar tab. Compare the dots of a few days with the Today screen for the same days.
2. Tap a future day, then tap today in the week strip. Go back to the Calendar tab and tap today.
3. Tap the arrows until a month that needs 6 rows (January 2027 with a Sunday start) and back.
4. Change the app language: `adb shell cmd locale set-app-locales com.joaovictor.planner --locales pt-PT`, then `en-GB` for a Monday start. Clear it with `--locales ""`.
5. Turn on dark mode with `adb shell cmd uimode night yes`, then back with `no`.
6. Hold a day and today to see the pressed state.

**Expected:** each day shows up to 3 dots in the category colors, and frozen past days with nothing written show no dots. In step 2 the Today screen opens on the tapped day, the week strip moves back to today, and a tap on today in the grid opens the normal Today screen. In step 3 the year in the label changes with the month. In step 4 the texts and weekday letters follow the language, and with `en-GB` the week starts on Monday. The pressed day turns light blue, and the pressed today turns dark blue.

**Last result:** 2026-12-13, emulator Android 17: as expected. January 2027 shows 6 rows with a Sunday start and 5 rows with a Monday start.

## Fixing a not done activity on a past day

**Checks:** on a past day, only a not done activity opens the sheet, with done on time, done at another time and skip, and the undo goes back to not done.

1. Open the Calendar tab and tap yesterday.
2. Tap a not done activity with a time. Tap "Done on time".
3. Tap a second one, "Done on time", and tap "Undo" on the snackbar right away.
4. Tap the second one again, "Done at another time", and pick an hour later than the current clock time (the day already passed).
5. Tap a third one and "Skip this day".
6. Tap the activity from step 2 again. Then tap a not done activity with a period (no time) and "Done at another time".

**Expected:** step 2 shows "Done at" with the planned time of that day (the edited time, if it was changed). In step 3 it goes back to "Not done". In step 4 the confirm button stays on and the row shows the chosen time. In step 5 the row shows skipped and the summary counts it. In step 6 the done activity opens nothing, and the period activity shows only "Done at another time" and "Skip this day", with the clock starting at the period start.

**Last result:** 2026-12-14, emulator Android 17: as expected. Yoga with its time changed to 14:55 was done at 14:55, and Tea was done at 23:55 on Sunday while the clock showed 22:15 on Monday. A morning activity opened the clock at 06:00.

## Activity details

**Checks:** "See details" in the sheet opens the summary with the rule and the last 7 days, and its two rows open all occurrences and the change log.

1. On the Today screen, tap an activity and "See details".
2. Tap "All occurrences". Tap "Show more" if it shows. Go back and tap "Changes".
3. Open the details of an activity fixed on a past day (done on another day).
4. Open an activity with a long name, and its occurrences screen. Open one with some weekdays.
5. Change the app language with `adb shell cmd locale set-app-locales com.joaovictor.planner --locales pt-BR` and turn on dark mode with `adb shell cmd uimode night yes`.

**Expected:** the summary shows the category, the name, the rule, up to 7 days from today back and the two rows with the record count. Each day shows the same status texts as the Today screen and the planned time on the right. All occurrences shows the weeks newest first, and "Show more" adds 2 weeks and only shows when there are older written days. In step 3 the day shows "Recorded on" the day of the fix. In step 4 the long name wraps in the summary title and stays on one line, cut with "…", above the occurrences title. The changes screen shows "Created" with the creation date and the rule.

**Last result:** 2026-12-15, emulator Android 17: as expected. Tea shows 3 days, with Sunday Dec 13 "Recorded on 14/12" and 15:55 on the right. "15 Revisar o relatório trimestral de despesas da equipe" wraps in 3 lines in the summary and is cut on one line in the occurrences screen. Pilates, Monday to Saturday, shows "Seg, Ter, Qua, Qui, Sex, Sáb".

## Editing an activity

**Checks:** an edit changes today and later, never the past. The form tells when the edit counts from tomorrow, and each change of fact goes to the change log.

1. Set the clock after the morning: `adb shell date 121522252026` (Dec 15, 22:25). Tap a morning activity not done today and "Edit activity". Change the period to Afternoon and save.
2. Open a one-off for tomorrow from its sheet, change the period and the name, and save.
3. Create a daily activity that starts in 3 days. Edit it and move the start to tomorrow. Then edit an activity that already started.
4. Set the clock to the next morning: `adb shell date 121607412026`. Edit an activity whose morning time already passed, and one in the afternoon. Change the first one to Evening and save.
5. Open the details of the activity from step 4 and tap "Changes". Open the edit form again and tap the X.

**Expected:** in step 1, today keeps the morning with "Late", and tomorrow shows the afternoon. In step 2, the repetition shows a lock with "Once. To repeat it, use Duplicate.", and the row shows the new name and period. In step 3, the start can change and the activity shows tomorrow, not today. For the activity that already started, the start shows "Already started. Past days stay as they are." In step 4, the morning one shows "Today's time has passed" with tomorrow's date at the top of the form, and the afternoon one shows no notice. In step 5, the changes screen shows "17/12 · Period · Morning → Evening" and then "Created" with the first rule. The summary shows the new rule and "2 changes", and the recent days still show the morning. The X with no change closes the form right away.

**Last result:** 2026-12-16, emulator Android 17: as expected. Pilates moved from Manhã to Tarde kept "Manhã · Atrasada" on Dec 15. "04 Água" showed "...a partir de amanhã, 17/12." at 07:41, and its log read "17/12 · Período · Manhã → Noite" and "12/12 · Criada · Manhã · Todo dia · Desde 12/11".

## Week summary

**Checks:** the summary tab shows the week with done out of planned, the day marks, the counts with names, each period, each category and each activity. Today's open activities stay out of the count.

1. Tap "Resumo" on the tab bar.
2. Tap the left arrow to go to the previous week, then the right arrow to come back. On the current week, the right arrow is off.
3. Tap the left arrow until a week before the first activity.
4. Turn on dark mode with `adb shell cmd uimode night yes`, open "Resumo" again, and turn it off with `adb shell cmd uimode night no`.
5. Scroll to "Por atividade" and tap an activity.

**Expected:** the title shows the week ("13 a 19 de dez."). The ring shows the done ones out of the counted ones, with "Em andamento · N de 7 dias" on the current week and "Semana completa" on a past one. A day with all done has a full dot, and a day with one not done has a hollow dot. Each row shows its count and up to 3 names with the day, then "e mais N". The periods add up to the ring total. The categories count the done ones, late ones included, and add up to the same total, in the order of the category list, with "Sem categoria" last and no row for a category with nothing counted. The activities are in the order of their time, with one mark under each day: full for done, hollow for not done, a dash for skipped. The tap opens the details of the activity. A past week with nothing shows "Nenhuma atividade nesta semana". In English the title shows "Dec 13 – Dec 19". In dark mode the ring, the dots and the bars stay readable.

**Last result:** 2026-12-19, emulator Android 17, with the test data: as expected. The current week showed "4 de 114", with the periods at 0 of 9, 1 of 27 and 2 of 78, and dark mode was readable. On 2026-12-20, light mode: the week of Dec 13 to 19 showed "Semana completa" and "4 de 134", an October week showed "Nenhuma atividade nesta semana", and the English title showed "Oct 18 – Oct 24". On 2026-12-22, with an example week of 18 done out of 21: Saúde 12 of 13, a 20-letter name 1 of 2, Trabalho 4 of 5 and "Sem categoria" 1 of 1, with no row for Casa. On 2026-12-23, the same example week: Caminhar 6 of 7 with Monday hollow, Remédio 6 of 6 with a dash on Tuesday, and Inglês opened its details. With the test data, font 1.3 and dark mode, a 55-letter name wrapped in 3 lines without moving the count.

## Organize activities with no category

**Checks:** the notice on the summary tab, the batch change of category, the undo, and the return to the summary when none is left.

1. In "Ajustes", open "Categorias", delete a category with 4 activities, one of them ended, and choose "Sem categoria".
2. Open "Resumo" and tap "4 atividades sem categoria · Organizar".
3. Mark two activities, tap "Mover 2 atividades" and choose a category. Tap "Desfazer".
4. Tap "Selecionar todas", then "Mover 4 atividades", then "Nova categoria". Close the sheet, open it again and save a new category.
5. Tap "Desfazer" on the summary.
6. Repeat with 30 activities, a 55-letter name, font 1.3 (`adb shell settings put system font_scale 1.3`) and dark mode.

**Expected:** the button is off with nothing marked, and says how many will move. The moved ones leave the list, and the others stay. Closing the sheet keeps the marks. Moving the last one goes back to the summary, with no notice, and the message still has "Desfazer". Undo brings them back to the list, and the notice comes back. The ended activity is the last one, with "Encerrada em 12/12". No row is written in `activity_changes`. If the change cannot be saved, "Não deu para mover. Tente de novo." shows and the marks stay.

**Last result:** 2026-12-23, emulator Android 17: as expected, with the failure forced in the code. In the development build, the notice stays on the summary for about half a second after the return.

## Done time after a timezone change

**Checks:** a done activity keeps the time of the place where it was marked, and the week counts stay the same.

1. Turn off the automatic timezone: `adb shell settings put global auto_time_zone 0`. Mark an activity as done in one timezone, with `adb shell service call alarm 3 s16 Atlantic/Azores`.
2. Switch to `America/Sao_Paulo` and open that day and its week in "Resumo".
3. Switch to `America/Manaus` and open both again. Turn the automatic timezone back on.

**Expected:** the "Feita às" time and the counts are the same in every timezone.

**Last result:** 2026-12-20, emulator Android 17: as expected. On Dec 13, "Cha" and "Jantar", done in the Azores, showed 18:51 and 19:01 in São Paulo and in Manaus. The week of Dec 13 to 19 showed 3 on time and 1 after the time in both.

## Release build, icon and splash

**Checks:** the signed release opens without Metro, shows the icon and the animated splash, delivers a reminder, and keeps the data after an update.

1. Use an emulator without the development build. Build and sign the APK (see "Local Android release" in [architecture.md](architecture.md)), and install it with `adb install -r diem.apk`.
2. Open the app from the home screen, in the light theme and in the dark theme. Record it with `adb shell screenrecord --time-limit 5 /sdcard/splash.mp4`.
3. Create a daily activity a few minutes ahead, allow the reminders, go to the home screen and wait.
4. Install a new APK over the first one and open the app.
5. Set `adb shell settings put global animator_duration_scale 0`, open the app again, and set it back to `1`.

**Expected:** the icon is the flower on the indigo background. The splash shows the yellow center, the seven petals open one by one, and the Today screen fades in. The reminder arrives on time with the Diem icon. The activity is still there after the update. With the animations off, the app opens without the petals.

**Last result:** 2026-12-20, emulator Android 17: as expected. The reminder set for 23:45 arrived at 23:45.

## Early reminder

**Checks:** an activity reminds a few minutes early, the text says the time and how many minutes are left, and an activity without an early reminder still arrives on time.

1. Create an activity for today at 10:30 with "Avisar" set to 5 min, and another one at 10:25 with 0 min. Check the hint under "Avisar": "O lembrete chega às 10:25, 5 min antes. A atividade continua às 10:30."
2. Check the triggers: `adb shell dumpsys alarm | grep -A2 "RTC_WAKEUP.*com.joaovictor.planner" | grep -o "origWhen=[0-9-]* [0-9:]*" | sort | head -3`.
3. Go to the home screen and wait until 10:25. Open the notifications.
4. Open the details of the 10:30 activity.
5. With only one open activity in the day, reminding 15 min early, wait for the reminder, read its number (see "App icon badge"), open the app and read the notifications again.

**Expected:** both triggers at 10:25. At 10:25 one notification says "10:25" and the other "10:30 (em 5 min)". The details show "Aviso 5 min antes". In step 5 the reminder has `number=1` and stays in the bar after the app opens. An app that had the activities table before keeps its activities, with 0 min.

**Last result:** 2026-12-22, emulator Android 17: as expected. Both notifications arrived at 10:25:00, and the migration kept the existing activities with 0 min. Step 5 on 2026-12-26: as expected.

## Save a copy of the data

**Checks:** the share sheet opens with a named file, the file has every row of the database, and the file is easy to find later.

1. Open "Ajustes" and tap "Salvar uma cópia". Close the share sheet and tap it again.
2. Read the file: `adb exec-out "run-as com.joaovictor.planner sh -c 'cat cache/backup/*.json'" > copy.json`. Copy the database with `adb exec-out run-as com.joaovictor.planner cat files/SQLite/remind-me.db > copy.db`, and the same for `remind-me.db-wal`. Compare each table with the file.
3. Put the file in the Download folder and open the system picker: `adb shell am start -a android.intent.action.OPEN_DOCUMENT -c android.intent.category.OPENABLE -t application/json`.

**Expected:** the share sheet shows "Diem <date>.json", both times. Every table has the same rows in the file and in the database. The picker shows the file in the recent files.

**Last result:** 2026-12-22, emulator Android 17: as expected, with 5 categories, 30 activities, 194 occurrences, 1 change and 2 settings.

## Restore a copy of the data

**Checks:** a copy brings everything back, a wrong file changes nothing, and a failure in the middle leaves the data as it was.

1. Save a copy and read the file, as in the check above. From it, make: a file that is not a copy (`{"hello":1}`), one with `version` 2, one with the same occurrence twice, one whose `rescheduledFromId` does not exist, one from two days ago with fewer activities, one with more than 3,000 occurrences, and one with no activities.
2. Push them to `/sdcard/Download`. A file pushed with adb only shows in the recent files after `adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/<name>.json`.
3. In "Ajustes", tap "Restaurar uma cópia" and pick each one. Copy the database before and after each time, and compare the tables.
4. After the file with no activities, pick the first copy.

**Expected:** the first two show their message, with no confirmation. The next two show the confirmation with the date of the copy, then "Não deu para restaurar", and every table is the same as before. The older copy shows only its activities, the days after it are written as not done, and the reminders are only from its activities. The large copy has every row. With no activities in the app, the copy is restored without a confirmation, and every table is the same as in the original data.

**Last result:** 2026-12-22, emulator Android 17: as expected, with 3,800 occurrences in the large copy.

## Changing the periods and the day end

**Checks:** a change applies from today on, past days keep their periods, reminders follow, and a day end changed after midnight opens the day again.

1. In "Ajustes", open "Períodos do dia" and tap "Começa às" of the evening. Choose 11:00, then 20:00, and save.
2. Open today and yesterday, and compare the periods. See the evening reminder: `adb shell dumpsys alarm | grep -A2 "RTC_WAKEUP.*com.joaovictor.planner"`.
3. Move the clock to 00:20 of the next day (`adb shell settings put global auto_time 0`, then `adb shell cmd alarm set-time <milliseconds>`) and open the app again. Change "Meu dia termina às" to 03:00, look at the Today screen, and change it back to 00:00.
4. Restore the clock: `adb shell settings put global auto_time 1`.

**Expected:** 11:00 cannot be saved and shows "Escolha entre 12:05 e 23:55." After 20:00, a message says that the reminder moved to 21:00, and the alarm is at 21:00. Today uses 20:00 and yesterday still uses 18:00. With the day end at 03:00, the Today screen goes back to the day before, with its activities pending. Back at 00:00, they are not done again.

**Last result:** 2026-12-23, emulator Android 17: as expected. The screens were also checked in the dark theme, in English, with the 12-hour clock and the font at 1.3×.

## First day of the week

**Checks:** the choice changes every place that shows a week, stays after a restart, and "Automático" follows the phone.

1. In "Ajustes", choose "Segunda" in "Primeiro dia da semana". Look at Hoje, Calendário and Resumo.
2. Open a new activity with "Alguns dias" and its start date. Open "Mudar de dia" and the occurrences of an activity.
3. Close the app and open it again. Change a reminder in "Períodos do dia" and look at the choice again.
4. Choose "Automático" and set the app to British English, whose week starts on Monday: `adb shell cmd locale set-app-locales com.joaovictor.planner --locales en-GB`. Open the app again.
5. Repeat step 1 with the font at 1.3×.

**Expected:** with "Segunda", every week goes from Monday to Sunday, and the summary covers the same seven days. The choice stays after the restart and after the reminder change. With "Automático", the week starts on Monday in British English and on Sunday in Brazilian Portuguese. The three options are not cut.

**Last result:** 2026-12-23, emulator Android 17: as expected, also with "Domingo" and in the dark theme.

## Language in the app

**Checks:** the choice changes the screens and the scheduled reminders at once, stays after a restart and with the app closed, and "Automático" follows the phone.

1. With the phone in English, choose "Português" in "Language". Look at the tabs, and read the stored alarms (see "Background refresh").
2. Close the app and open it again, recording the screen.
3. Leave the app with Home, close its process, change `time_12_24` and run the background job (see "Background refresh"). Read the alarms again.
4. Choose "Automático" and change the app language of the system: `adb shell cmd locale set-app-locales com.joaovictor.planner --locales pt-BR`, then `en-GB`.
5. Choose "Português", save a copy, change the `language` setting in the file to `en` and restore it.
6. Repeat step 1 with the font at 1.3×.

**Expected:** after step 1 the screens and the titles of the period reminders are in Portuguese. No English text shows in step 2. In step 3 the times change format and the titles stay in Portuguese. In step 4 the screens and the alarms follow the system. In step 5 the app changes to English. The three options are not cut.

**Last result:** 2026-12-23, emulator Android 17: as expected, with 64 alarms. The message "Cópia restaurada." of step 5 was still in the language used before the copy.

## Theme in the app

**Checks:** the choice changes every screen at once, stays after a restart, and the splash does not start in the other theme.

1. With the phone in the light theme, choose "Escuro" in "Tema". Look at the tabs and the bars of the system.
2. With the phone in the dark theme (`adb shell cmd uimode night yes`), choose "Claro" and open the app again.
3. Choose "Automático" and change the theme of the phone with the app open.
4. Save a copy, change the `theme` setting in the file and restore it.
5. Install a signed APK, choose "Escuro" with the phone in the light theme, close the app and record the opening (see "Release build, icon and splash").

**Expected:** the screens and the bars change together, and the choice stays. With "Automático" the app follows the phone. The restored copy brings its theme. In step 5 the yellow center shows on the light background of the phone theme, the background changes once to dark, and the petals open one time.

**Last result:** 2026-12-23, emulator Android 17: as expected, also with the font at 1.3×.

## Reminder status in the settings

**Checks:** "Ajustes" shows if the reminders are on, may be late or are off, in line with the notice on the Today screen, and the row opens the right place.

1. With notifications and exact alarms allowed, look at "Lembretes" in "Ajustes" and tap it.
2. Turn the exact alarms off and open the app again: `adb shell appops set --uid com.joaovictor.planner SCHEDULE_EXACT_ALARM deny`. Tap the row, turn the option on and go back.
3. Turn off only the "Lembretes" category and go back to the app: `adb shell am start -a android.settings.CHANNEL_NOTIFICATION_SETTINGS --es android.provider.extra.APP_PACKAGE com.joaovictor.planner --es android.provider.extra.CHANNEL_ID diem-reminders`. Look at "Ajustes" and at Hoje, and tap "Ativar". With the category still off, change the app language, open the app and read the stored alarms (see "Background refresh"). Turn the category on again.
4. Remove the notification permission (see "Permission request on the first save"). Tap the row and allow the notifications.
5. Look at the row in the dark theme, in English and with the font at 1.3×.

**Expected:** step 1 shows "Ligados" and opens the app info screen. Step 2 shows "Podem atrasar", opens "Alarms & reminders", and shows "Ligados" after going back. In step 3 the row shows "Desligados", Hoje shows "Lembretes desativados · Ativar", "Ativar" opens the app info screen, the stored alarms change to the new language, and the notice is gone after the category is on again. Step 4 shows "Desligados", opens the app screen that asks for the permission, and shows "Ligados" after it. No text is cut.

**Last result:** 2026-12-23, emulator Android 17: as expected.

## Deleting a late one-off

**Checks:** a one-off whose time has passed can be deleted until its day ends, and its shown reminder leaves the notification bar.

1. Create a one-off for today with a time that has passed. Open its sheet, choose "Excluir" and confirm.
2. Create a one-off a few minutes ahead and wait for its reminder. Read the shown notifications (see "Reminders leave the notification bar when resolved"), delete the activity and read them again.
3. Mark a one-off of today as done and open its sheet.

**Expected:** in step 1 the late activity leaves the list and the counts of the day go down. In step 2 the reminder is gone after the activity is deleted. In step 3 there is no "Excluir".

**Last result:** 2026-12-23, emulator Android 17: as expected.

## Reminder sound

**Checks:** the reminders play the Diem sound, and an update moves the reminders already scheduled to the channel that has it.

1. Install an APK from before the sound, with activities in the next days, and open it. Install the new signed APK over it and open it.
2. Read the channels: `adb shell dumpsys notification | grep -oE "mId='(diem-)?reminders'.*mSound=[^,]*"`.
3. Go to the home screen and wait for a reminder that was scheduled before the update. To wait less, move the clock: `adb shell settings put global auto_time 0` and `adb shell cmd alarm set-time <milliseconds>`.
4. Read what played: `adb logcat -d | grep RingtonePlayer`.

**Expected:** after the update only the `diem-reminders` channel is active, with `mSound=android.resource://com.joaovictor.planner/raw/diem_reminder`. The reminder plays `raw/diem_reminder` until `onCompletion`.

**Last result:** 2026-12-26, emulator Android 17: as expected, 2.5 s between the start and the end.
