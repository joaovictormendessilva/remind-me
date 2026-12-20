import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";

import { categoryAdapter } from "./category-adapter";
import { createDefaultCategories } from "./category-constants";
import { categoryRepository } from "./category-repository";
import type { Category, CreateDefaultCategoriesParams, NewCategoryParams, RemoveCategoryParams } from "./category-types";

import { activityRepository } from "../activities/activity-repository";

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

const update = async (category: Category) => {
  const row = await categoryRepository.findById({ id: category.id });

  if (!row) throw new Error("notFound");

  const saved = { ...category, name: category.name.trim() };
  await categoryRepository.update(categoryAdapter.toCategoryRow({ category: saved, sortOrder: row.sortOrder, createdAt: row.createdAt }));
  return saved;
};

const remove = async ({ id, moveToId }: RemoveCategoryParams) => {
  const row = await categoryRepository.findById({ id });

  if (!row) throw new Error("notFound");

  if (moveToId !== null && !(await categoryRepository.findById({ id: moveToId }))) throw new Error("notFound");

  db.transaction((tx) => {
    activityRepository.moveCategory({ fromId: id, toId: moveToId, tx });
    categoryRepository.remove({ id, tx });
  });
};

export const categoryService = {
  list,
  createDefaults,
  create,
  update,
  remove,
};
