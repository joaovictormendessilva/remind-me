import { ListRow } from "@/shared/components/list-row";

import { CategoryTile } from "./category-tile";

import type { Category } from "../model/categories/category-types";

type CategoryOptionsProps = {
  categories: Category[];
  onChoose: (category: Category) => void;
};

export function CategoryOptions({ categories, onChoose }: CategoryOptionsProps) {
  return categories.map((category) => (
    <ListRow
      key={category.id}
      leading={<CategoryTile category={category} size="sm" />}
      title={category.name}
      hasChevron={false}
      onPress={() => onChoose(category)}
    />
  ));
}
