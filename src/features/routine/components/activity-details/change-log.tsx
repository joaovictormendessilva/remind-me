import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { calendarDateOf } from "@/shared/utils/date-time";

import { ChangeRow } from "./change-row";
import { LogRow } from "./log-row";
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
        <LogRow
          day={calendarDateOf(new Date(activity.createdAt))}
          title={t("activityDetails.created")}
          detail={ruleParts({ activity: firstRule }).join(" · ")}
        />
      </View>
    </Card>
  );
}
