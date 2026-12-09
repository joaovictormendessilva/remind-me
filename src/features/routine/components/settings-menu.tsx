import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Icon } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";

import { useCategories } from "../model/categories/use-categories";

export function SettingsMenu() {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();

  return (
    <View className="gap-2">
      <Text variant="small-strong" color="text-muted">
        {t("settings.organization")}
      </Text>
      <Card>
        <ListRow
          leading={
            <View className="size-10 items-center justify-center rounded-icon bg-accent-soft">
              <Icon name="tag" size="md" color="accent-ink" />
            </View>
          }
          title={t("settings.categories")}
          description={t("categoryList.categoryCount", { count: categories.length })}
          onPress={() => router.push(routes.categories)}
        />
      </Card>
    </View>
  );
}
