import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { ListRow } from "@/shared/components/list-row";
import { StepHeader } from "@/shared/components/step-header";

import type { Category } from "../../model/categories/category-types";
import { CategoryTile } from "../category-tile";

type MoveToStepProps = {
  categories: Category[];
  onBack: () => void;
  onChoose: (category: Category | null) => void;
};

export function MoveToStep({ categories, onBack, onChoose }: MoveToStepProps) {
  const { t } = useTranslation();

  return (
    <>
      <StepHeader title={t("categorySheet.moveTo")} onBack={onBack} />
      <View>
        {categories.map((category) => (
          <ListRow
            key={category.id}
            leading={<CategoryTile category={category} size="sm" />}
            title={category.name}
            hasChevron={false}
            onPress={() => onChoose(category)}
          />
        ))}
        {categories.length > 0 && <Divider />}
        <ListRow
          leading={<CategoryTile size="sm" />}
          title={t("categorySheet.noCategory")}
          hasChevron={false}
          onPress={() => onChoose(null)}
        />
      </View>
    </>
  );
}
