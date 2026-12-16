import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { ActivityForm } from "@/features/routine/components/activity-form/activity-form";
import { editValuesOf } from "@/features/routine/components/activity-form/activity-form-values";
import { useActivity } from "@/features/routine/model/activities/use-activity";

export default function EditActivityScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: activity, isSuccess } = useActivity({ activityId: id });

  if (!activity) return <MissingActivity isMissing={isSuccess} />;

  return (
    <ActivityForm
      title={t("activityForm.editTitle")}
      initialValues={editValuesOf({ activity })}
      isEditing
      onCancel={() => router.back()}
      onSave={() => router.back()}
    />
  );
}
