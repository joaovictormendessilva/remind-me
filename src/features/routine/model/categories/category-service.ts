
import { categoryAdapter } from "./category-adapter";
import { createDefaultCategories } from "./category-constants";
import { categoryRepository } from "./category-repository";
import type { CreateDefaultCategoriesParams } from "./category-types";

const list = async () => {
  const rows = await categoryRepository.findAll();
  return rows.map(categoryAdapter.toCategory);
};

const createDefaults = async ({ t }: CreateDefaultCategoriesParams) => {
  if ((await categoryRepository.countAll()) > 0) return;

  const createdAt = new Date().toISOString();
  const rows = createDefaultCategories(t).map((category, index) => categoryAdapter.toCategoryRow({ category, sortOrder: index, createdAt }));
  await categoryRepository.insertMany(rows);
};

export const categoryService = {
  list,
  createDefaults,
};
