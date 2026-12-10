import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { StepHeader } from "@/shared/components/step-header";
import { Text } from "@/shared/components/text";

import type { Activity } from "../../model/activities/activity-types";
import { useRecordCount } from "../../model/activities/use-record-count";

type RemoveActivityStepProps = {
  activity: Activity;
  disabled: boolean;
  onBack: () => void;
  onRemove: () => void;
};

export function RemoveActivityStep({ activity, disabled, onBack, onRemove }: RemoveActivityStepProps) {
  const { t } = useTranslation();
  const { data: count } = useRecordCount({ activity });
  const message = count ? t("activityActions.removeRecords", { count }) : t("activityActions.removeNoRecords");

  return (
    <View className="gap-4">
      <StepHeader title={t("activityActions.removeTitle", { name: activity.name })} onBack={onBack} />
      <Text variant="body" color="text-muted">
        {count === undefined ? " " : message}
      </Text>
      <Button
        label={t("activityActions.confirmRemove")}
        variant="danger"
        size="lg"
        disabled={disabled || count === undefined}
        onPress={onRemove}
      />
    </View>
  );
}
