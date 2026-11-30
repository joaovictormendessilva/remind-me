import { Translation } from "./pt-br";

export const en = {
  tabs: {
    today: "Today",
    calendar: "Calendar",
    dashboard: "Dashboard",
    settings: "Settings",
    add: "New activity",
  },
  sheet: {
    close: "Close",
  },
  categories: {
    health: "Health",
    studies: "Studies",
    work: "Work",
    home: "Home",
    personal: "Personal",
  },
  activityForm: {
    title: "New activity",
    cancel: "Cancel",
    save: "Save",
  },
  datePicker: {
    today: "Today",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    availableFrom: "From {{date}}",
  },
  timePicker: {
    hour: "Hour",
    minute: "Minute",
    period: "AM or PM",
    am: "AM",
    pm: "PM",
  },
} as const satisfies Translation;
