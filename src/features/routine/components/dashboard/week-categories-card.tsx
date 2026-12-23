import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { ProgressBar } from "@/shared/components/progress-bar";
import { SectionCard } from "@/shared/components/section-card";
import { Text } from "@/shared/components/text";

import type { CategoryCount } from "../../model/week-summary/week-summary-types";
import { CategoryTile } from "../category-tile";

type WeekCategoriesCardProps = {
  categoryCounts: CategoryCount[];
};

export function WeekCategoriesCard({ categoryCounts }: WeekCategoriesCardProps) {
  const { t } = useTranslation();

  return (
    <SectionCard label={t("dashboard.byCategory")} hint={t("dashboard.byCategoryHint")}>
      <View>
        {categoryCounts.map(({ category, done, counted }, index) => (
          <Fragment key={category?.id ?? "none"}>
            {index > 0 && <Divider />}
            <View className="flex-row items-center gap-3 py-2">
              <CategoryTile category={category} size="sm" />
              <View className="flex-1 gap-2">
                <View className="flex-row items-center gap-2.5">
                  <View className="flex-1">
                    <Text variant="body">{category?.name ?? t("categorySheet.noCategory")}</Text>
                  </View>
                  <Text variant="small-strong" color="text-muted">
                    {t("dashboard.doneOf", { done, counted })}
                  </Text>
                </View>
                <ProgressBar value={done} total={counted} color={category ? `category-${category.color}-tone` : "text-muted"} />
              </View>
            </View>
          </Fragment>
        ))}
      </View>
    </SectionCard>
  );
}
