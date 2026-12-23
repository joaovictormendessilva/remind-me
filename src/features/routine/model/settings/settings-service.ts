import { settingsAdapter } from "./settings-adapter";
import { settingsRepository } from "./settings-repository";
import type { FirstWeekdayParams, TimeZoneParams } from "./settings-types";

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
  keepFirstTimeZone,
};
