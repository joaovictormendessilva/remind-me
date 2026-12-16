import { useNow } from "@/shared/utils/use-now";

import type { ActivityParams } from "../../model/activities/activity-types";
import { useActivity } from "../../model/activities/use-activity";
import { useCategories } from "../../model/categories/use-categories";
import { useActivityOccurrences } from "../../model/occurrences/use-activity-occurrences";
import { defaultSettings } from "../../model/settings/settings-constants";
import { useFrozenUntil } from "../../model/settings/use-frozen-until";
import { useSettings } from "../../model/settings/use-settings";

export const useActivityHistory = ({ activityId }: ActivityParams) => {
  const activityQuery = useActivity({ activityId });
  const { data: categories = [] } = useCategories();
  const { data: settings = defaultSettings } = useSettings();
  const { data: occurrences = [] } = useActivityOccurrences({ activityId });
  const { data: frozenUntil = null } = useFrozenUntil();
  const now = useNow();
  const activity = activityQuery.data ?? null;
  const category = categories.find(({ id }) => id === activity?.categoryId);
  const { dayEnd, periodStarts } = settings;
  const history = activity && { activity, occurrences, frozenUntil, now, dayEnd, periodStarts };

  return { activity, category, history, isMissing: activityQuery.isSuccess && !activity };
};
