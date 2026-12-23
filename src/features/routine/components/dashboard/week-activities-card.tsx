import { router } from "expo-router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { SectionCard } from "@/shared/components/section-card";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";
import { toLocalDate } from "@/shared/utils/date-time";

import { WeekActivityRow } from "./week-activity-row";

import type { Category } from "../../model/categories/category-types";
import type { AppDay } from "../../model/settings/settings-types";
import type { ActivityCount } from "../../model/week-summary/week-summary-types";

type WeekActivitiesCardProps = {
  week: AppDay[];
  activityCounts: ActivityCount[];
  categories: Category[];
};

export function WeekActivitiesCard({ week, activityCounts, categories }: WeekActivitiesCardProps) {
  const { t, i18n } = useTranslation();
  const letterFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "narrow" });

  return (
    <SectionCard label={t("dashboard.byActivity")} hint={t("dashboard.doneHint")}>
      <View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="flex-row justify-end gap-3">
          <View className="flex-row">
            {week.map((day) => (
              <View key={day} className="w-4 items-center">
                <Text variant="caption" color="text-muted">
                  {letterFormat.format(toLocalDate(day)).toLocaleUpperCase(i18n.language)}
                </Text>
              </View>
            ))}
          </View>
          <View className="w-4" />
        </View>
        {activityCounts.map((activityCount, index) => {
          const { id, categoryId } = activityCount.activity;

          return (
            <Fragment key={id}>
              {index > 0 && <Divider />}
              <WeekActivityRow
                week={week}
                activityCount={activityCount}
                category={categories.find((category) => category.id === categoryId)}
                onPress={() => router.push({ pathname: routes.activityDetails, params: { id } })}
              />
            </Fragment>
          );
        })}
      </View>
    </SectionCard>
  );
}
