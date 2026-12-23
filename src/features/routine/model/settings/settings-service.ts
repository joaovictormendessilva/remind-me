import { Appearance } from "react-native";

import { i18n, readDeviceLanguage } from "@/shared/i18n/i18n";

import { settingsAdapter } from "./settings-adapter";
import { settingsRepository } from "./settings-repository";
import { settingsRules } from "./settings-rules";
import type { FirstWeekdayParams, LanguageParams, ThemeParams, TimeZoneParams } from "./settings-types";

const get = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toSettings(rows);
};

const getFrozenUntil = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toFrozenUntil(rows);
};

const getTimeZone = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toTimeZone(rows);
};

const saveTimeZone = async ({ timeZone }: TimeZoneParams) => {
  await settingsRepository.save({ key: "timeZone", value: timeZone });
};

const saveFirstWeekday = async ({ firstWeekday }: FirstWeekdayParams) => {
  await settingsRepository.save({ key: "firstWeekday", value: firstWeekday });
};

const applyLanguage = async () => {
  const { language } = await get();
  const appLanguage = settingsRules.languageOf({ language, deviceLanguage: readDeviceLanguage() });

  if (i18n.language === appLanguage) return;

  await i18n.changeLanguage(appLanguage);
};

const saveLanguage = async ({ language }: LanguageParams) => {
  await settingsRepository.save({ key: "language", value: language });
  await applyLanguage();
};

const applyTheme = async () => {
  const { theme } = await get();

  Appearance.setColorScheme(theme);
};

const saveTheme = async ({ theme }: ThemeParams) => {
  await settingsRepository.save({ key: "theme", value: theme });
  await applyTheme();
};

const keepFirstTimeZone = async ({ timeZone }: TimeZoneParams) => {
  if ((await getTimeZone()) !== null) return;

  await saveTimeZone({ timeZone });
};

export const settingsService = {
  get,
  getFrozenUntil,
  getTimeZone,
  saveTimeZone,
  saveFirstWeekday,
  applyLanguage,
  saveLanguage,
  applyTheme,
  saveTheme,
  keepFirstTimeZone,
};
