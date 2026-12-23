import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { SectionCard } from "@/shared/components/section-card";
import { routes } from "@/shared/constants/routes";

import { useCategories } from "../../model/categories/use-categories";

export function SettingsMenu() {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();

  return (
    <SectionCard label={t("settings.organization")}>
      <ListRow
        leading={<IconTile icon="tag" />}
        title={t("settings.categories")}
        description={t("categoryList.categoryCount", { count: categories.length })}
        onPress={() => router.push(routes.categories)}
      />
    </SectionCard>
  );
}
