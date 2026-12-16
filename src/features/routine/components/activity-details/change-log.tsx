import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import { calendarDateOf } from "@/shared/utils/date-time";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import { useRuleParts } from "./use-rule-parts";
import type { Activity } from "../../model/activities/activity-types";

type ChangeLogProps = {
  activity: Activity;
};

export function ChangeLog({ activity }: ChangeLogProps) {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const ruleParts = useRuleParts();

  return (
    <Card>
      <View className="flex-row items-center gap-3 py-2.5">
        <LabelChip label={formatShortDate(calendarDateOf(new Date(activity.createdAt)))} />
        <View className="flex-1 gap-1">
          <Text variant="body-strong">{t("activityDetails.created")}</Text>
          <Text variant="caption" color="text-muted">
            {ruleParts({ activity }).join(" · ")}
          </Text>
        </View>
      </View>
    </Card>
  );
}
