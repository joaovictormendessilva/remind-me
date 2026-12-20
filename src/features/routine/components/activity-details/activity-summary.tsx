import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { PageHeader } from "@/shared/components/page-header";
import { SummaryPill } from "@/shared/components/summary-pill";
import { Text } from "@/shared/components/text";

import { useRuleParts } from "./use-rule-parts";

import type { Activity } from "../../model/activities/activity-types";
import type { Category } from "../../model/categories/category-types";

type ActivitySummaryProps = {
  activity: Activity;
  category?: Category;
  action?: ReactNode;
};

export function ActivitySummary({ activity, category, action }: ActivitySummaryProps) {
  const { t } = useTranslation();
  const ruleParts = useRuleParts();

  return (
    <>
      <PageHeader
        label={category ? t("activityDetails.kindIn", { category: category.name }) : t("activityDetails.kind")}
        labelIcon={category?.icon ?? "tag"}
        title={activity.name}
        action={action}
      />
      <SummaryPill
        parts={ruleParts({ activity }).map((part) => (
          <Text key={part} variant="small-strong" color="text-muted">
            {part}
          </Text>
        ))}
      />
    </>
  );
}
