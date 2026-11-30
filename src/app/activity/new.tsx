import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { ActivityForm } from "@/features/routine/activity-form/activity-form";
import type { NewActivityParams } from "@/features/routine/activity-types";
import { useRoutineMemory } from "@/features/routine/routine-memory-provider";

export default function NewActivityScreen() {
  const { t } = useTranslation();
  const { addActivity } = useRoutineMemory();

  const save = (params: NewActivityParams) => {
    addActivity(params);
    router.back();
  };

  return <ActivityForm title={t("activityForm.title")} onCancel={() => router.back()} onSave={save} />;
}
