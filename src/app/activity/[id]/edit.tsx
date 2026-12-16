import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { useActivityHistory } from "@/features/routine/components/activity-details/use-activity-history";
import { ActivityForm } from "@/features/routine/components/activity-form/activity-form";
import { editValuesOf } from "@/features/routine/components/activity-form/activity-form-values";
import type { NewActivityParams } from "@/features/routine/model/activities/activity-types";
import { useEditActivity } from "@/features/routine/model/activities/use-edit-activity";
import { occurrenceRules } from "@/features/routine/model/occurrences/occurrence-rules";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { Notice } from "@/shared/components/notice";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

export default function EditActivityScreen() {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activity, history, isMissing } = useActivityHistory({ activityId: id });
  const editActivity = useEditActivity();

  if (!activity || !history) return <MissingActivity isMissing={isMissing} />;

  const today = scheduleRules.toAppDay({ moment: history.now, dayEnd: history.dayEnd });
  const fromDay = occurrenceRules.changeFromDay(history);

  const save = (changes: NewActivityParams) => {
    editActivity.mutate({ activity, changes, now: new Date() }, { onSuccess: () => router.back() });
  };

  return (
    <ActivityForm
      title={t("activityForm.editTitle")}
      initialValues={editValuesOf({ activity })}
      isEditing
      notice={
        fromDay > today && (
          <Notice icon="clock" title={t("activityForm.fromTomorrowTitle")} description={t("activityForm.fromTomorrow", { day: formatShortDate(fromDay) })} />
        )
      }
      onCancel={() => router.back()}
      onSave={save}
    />
  );
}
