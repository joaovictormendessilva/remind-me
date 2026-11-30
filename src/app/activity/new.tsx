import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { ActivityForm } from "@/features/routine/activity-form/activity-form";

export default function NewActivityScreen() {
  const { t } = useTranslation();

  return <ActivityForm title={t("activityForm.title")} onCancel={() => router.back()} />;
}
