import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { ActivityForm } from "@/features/routine/components/activity-form/activity-form";
import { editValuesOf } from "@/features/routine/components/activity-form/activity-form-values";
import type { NewActivityParams } from "@/features/routine/model/activities/activity-types";
import { useActivity } from "@/features/routine/model/activities/use-activity";
import { useEditActivity } from "@/features/routine/model/activities/use-edit-activity";

export default function EditActivityScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: activity, isSuccess } = useActivity({ activityId: id });
  const editActivity = useEditActivity();

  if (!activity) return <MissingActivity isMissing={isSuccess} />;

  const save = (changes: NewActivityParams) => {
    editActivity.mutate({ activity, changes, now: new Date() }, { onSuccess: () => router.back() });
  };

  return (
    <ActivityForm
      title={t("activityForm.editTitle")}
      initialValues={editValuesOf({ activity })}
      isEditing
      onCancel={() => router.back()}
      onSave={save}
    />
  );
}
