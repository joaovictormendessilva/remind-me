import { activityChangeAdapter } from "./activity-change-adapter";
import { activityChangeRepository } from "./activity-change-repository";

import type { ActivityParams } from "../activities/activity-types";

const listByActivity = async ({ activityId }: ActivityParams) => {
  const rows = await activityChangeRepository.findByActivity({ activityId });
  return rows.map(activityChangeAdapter.toActivityChange);
};

export const activityChangeService = {
  listByActivity,
};
