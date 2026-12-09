import { Fragment, useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Card } from "@/shared/components/card";
import { HeaderButton } from "@/shared/components/header-button";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { SummaryPill } from "@/shared/components/summary-pill";
import { Text } from "@/shared/components/text";

import { CategorySheet, CategorySheetHandle } from "./category-sheet/category-sheet";
import { CategoryTile } from "./category-tile";
import { useActivities } from "../model/activities/use-activities";
import { useCategories } from "../model/categories/use-categories";

type CategoryListProps = {
  onBack: () => void;
};

export function CategoryList({ onBack }: CategoryListProps) {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const { data: activities = [] } = useActivities();
  const categorySheet = useRef<CategorySheetHandle>(null);

  return (
    <Screen className="gap-4">
      <BackgroundBubbles />
      <BackButton label={t("tabs.settings")} onPress={onBack} />
      <PageHeader
        label={t("settings.organization")}
        labelIcon="tag"
        title={t("settings.categories")}
        action={<HeaderButton icon="plus" label={t("categorySheet.newTitle")} onPress={() => categorySheet.current?.open()} />}
      />
      <SummaryPill
        parts={[
          <Text key="categories" variant="small-strong" color="text-muted">
            {t("categoryList.categoryCount", { count: categories.length })}
          </Text>,
          <Text key="activities" variant="small-strong" color="text-muted">
            {t("categoryList.activityCount", { count: activities.length })}
          </Text>,
        ]}
      />

      <Card>
        <View>
          {categories.map((category, index) => (
            <Fragment key={category.id}>
              {index > 0 && <View className="my-1 h-px bg-background" />}
              <ListRow
                leading={<CategoryTile category={category} />}
                title={category.name}
                description={t("categoryList.activityCount", {
                  count: activities.filter((activity) => activity.categoryId === category.id).length,
                })}
                onPress={() => categorySheet.current?.open({ category })}
              />
            </Fragment>
          ))}
        </View>
      </Card>

      <CategorySheet ref={categorySheet} />
    </Screen>
  );
}
