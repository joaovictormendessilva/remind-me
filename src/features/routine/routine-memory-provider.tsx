import { createContext, PropsWithChildren, useContext, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Activity, NewActivityParams } from "./activity-types";
import type { Category } from "./categories/category-types";
import { createDefaultCategories } from "./categories/default-categories";

type RoutineMemory = {
  activities: Activity[];
  categories: Category[];
  addActivity: (params: NewActivityParams) => void;
};

const RoutineMemoryContext = createContext<RoutineMemory | null>(null);

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function RoutineMemoryProvider({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [categories] = useState(() => createDefaultCategories(t));

  const addActivity = (params: NewActivityParams) => {
    const activity = { ...params, id: createId(), createdAt: new Date().toISOString() };
    setActivities((current) => [...current, activity]);
  };

  return <RoutineMemoryContext value={{ activities, categories, addActivity }}>{children}</RoutineMemoryContext>;
}

export const useRoutineMemory = () => {
  const memory = useContext(RoutineMemoryContext);

  if (!memory) {
    throw new Error("useRoutineMemory must be used inside RoutineMemoryProvider");
  }

  return memory;
};
