import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { ActivityForm } from "@/features/routine/components/activity-form/activity-form";
import { copyValuesOf } from "@/features/routine/components/activity-form/activity-form-values";
import type { NewActivityParams } from "@/features/routine/model/activities/activity-types";
import { useActivities } from "@/features/routine/model/activities/use-activities";
import { useCreateActivity } from "@/features/routine/model/activities/use-create-activity";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { defaultSettings } from "@/features/routine/model/settings/settings-constants";
import { useSettings } from "@/features/routine/model/settings/use-settings";

export default function NewActivityScreen() {
  const { t } = useTranslation();
  const { copyOf } = useLocalSearchParams<{ copyOf?: string }>();
  const { data: activities = [] } = useActivities();
  const { data: settings = defaultSettings } = useSettings();
  const createActivity = useCreateActivity();
  const original = copyOf ? activities.find(({ id }) => id === copyOf) : undefined;
  const today = scheduleRules.toAppDay({ moment: new Date(), dayEnd: settings.dayEnd });

  const save = (params: NewActivityParams) => {
    createActivity.mutate(params, { onSuccess: () => router.back() });
  };

  return (
    <ActivityForm
      title={original ? t("activityForm.copyTitle") : t("activityForm.title")}
      initialValues={original && copyValuesOf({ activity: original, today })}
      onCancel={() => router.back()}
      onSave={save}
    />
  );
}
