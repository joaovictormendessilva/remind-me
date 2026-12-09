import { createId } from "@/shared/utils/create-id";

import { categoryAdapter } from "./category-adapter";
import { createDefaultCategories } from "./category-constants";
import { categoryRepository } from "./category-repository";
import type { CreateDefaultCategoriesParams, NewCategoryParams } from "./category-types";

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

const create = async (params: NewCategoryParams) => {
  const category = { ...params, id: createId(), name: params.name.trim() };
  const lastSortOrder = await categoryRepository.findLastSortOrder();
  const sortOrder = lastSortOrder === null ? 0 : lastSortOrder + 1;
  await categoryRepository.insert(categoryAdapter.toCategoryRow({ category, sortOrder, createdAt: new Date().toISOString() }));
  return category;
};

export const categoryService = {
  list,
  createDefaults,
  create,
};
