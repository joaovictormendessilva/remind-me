import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { ActivityForm } from "@/features/routine/components/activity-form/activity-form";
import type { NewActivityParams } from "@/features/routine/model/activities/activity-types";
import { useCreateActivity } from "@/features/routine/model/activities/use-create-activity";

export default function NewActivityScreen() {
  const { t } = useTranslation();
  const createActivity = useCreateActivity();

  const save = (params: NewActivityParams) => {
    createActivity.mutate(params, { onSuccess: () => router.back() });
  };

  return <ActivityForm title={t("activityForm.title")} onCancel={() => router.back()} onSave={save} />;
}
