import { activityAdapter } from "./activity-adapter";
import { activityRepository } from "./activity-repository";
import type { NewActivityParams } from "./activity-types";

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const list = async () => {
  const rows = await activityRepository.findAll();
  return rows.map(activityAdapter.toActivity);
};

const create = async (params: NewActivityParams) => {
  const activity = { ...params, id: createId(), createdAt: new Date().toISOString(), endedOn: null };
  await activityRepository.insert(activityAdapter.toActivityRow(activity));
  return activity;
};

export const activityService = {
  list,
  create,
};
