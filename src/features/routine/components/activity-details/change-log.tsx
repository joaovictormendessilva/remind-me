import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import { calendarDateOf } from "@/shared/utils/date-time";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import { ChangeRow } from "./change-row";
import { useRuleParts } from "./use-rule-parts";

import type { Activity } from "../../model/activities/activity-types";
import { activityChangeRules } from "../../model/activity-changes/activity-change-rules";
import type { ActivityChange } from "../../model/activity-changes/activity-change-types";

type ChangeLogProps = {
  activity: Activity;
  changes: ActivityChange[];
};

export function ChangeLog({ activity, changes }: ChangeLogProps) {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const ruleParts = useRuleParts();
  const firstRule = activityChangeRules.ruleAtCreation({ activity, changes });

  return (
    <Card>
      <View>
        {activityChangeRules.newestFirst(changes).map((change) => (
          <Fragment key={change.id}>
            <ChangeRow change={change} />
            <Divider />
          </Fragment>
        ))}
        <View className="flex-row items-center gap-3 py-2.5">
          <LabelChip label={formatShortDate(calendarDateOf(new Date(activity.createdAt)))} />
          <View className="flex-1 gap-1">
            <Text variant="body-strong">{t("activityDetails.created")}</Text>
            <Text variant="caption" color="text-muted">
              {ruleParts({ activity: firstRule }).join(" · ")}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}
