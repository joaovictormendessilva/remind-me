import { settingsAdapter } from "./settings-adapter";
import { settingsRepository } from "./settings-repository";

const get = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toSettings(rows);
};

const getFrozenUntil = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toFrozenUntil(rows);
};

export const settingsService = {
  get,
  getFrozenUntil,
};
