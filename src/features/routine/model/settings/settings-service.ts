import { settingsAdapter } from "./settings-adapter";
import { settingsRepository } from "./settings-repository";

const get = async () => {
  const rows = await settingsRepository.findAll();
  return settingsAdapter.toSettings(rows);
};

export const settingsService = {
  get,
};
