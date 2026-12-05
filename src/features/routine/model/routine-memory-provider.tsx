import { createContext, PropsWithChildren, useContext, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ClockTime } from "@/shared/utils/date-time";

import type { Activity, NewActivityParams } from "./activities/activity-types";
import { createDefaultCategories } from "./categories/category-constants";
import type { Category } from "./categories/category-types";
import { defaultDayEnd, defaultPeriodStarts } from "./settings/settings-constants";
import type { PeriodStarts } from "./settings/settings-types";

type RoutineMemory = {
  activities: Activity[];
  categories: Category[];
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
  addActivity: (params: NewActivityParams) => void;
};

const RoutineMemoryContext = createContext<RoutineMemory | null>(null);

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const everyDay = { kind: "daily", startOn: "2026-11-01", endOn: null } as const;
const day = "2026-12-02";
const seed = (extreme: boolean): Activity[] =>
  (extreme
    ? [
        { name: "Pneumoultramicroscopicossilicovulcanoconiótico — consulta", categoryId: "health", timing: { kind: "period", period: "morning" } },
        { name: "Revisar apresentação do cliente antes da reunião às 14h!", categoryId: "work", timing: { kind: "time", time: "07:45", toleranceMinutes: 15 } },
        { name: "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW", categoryId: "personal", timing: { kind: "time", time: "08:59", toleranceMinutes: 0 } },
        { name: "Ação & “teste” #1 (ç, ã, é) — 100% ok?", categoryId: "studies", timing: { kind: "period", period: "evening" } },
        { name: "Última dose", categoryId: "health", timing: { kind: "time", time: "23:59", toleranceMinutes: 15 } },
      ]
    : [
        { name: "Organizar a mesa", categoryId: "home", timing: { kind: "period", period: "morning" } },
        { name: "Remédio X", categoryId: "health", timing: { kind: "time", time: "08:00", toleranceMinutes: 15 } },
        { name: "Reunião com o time", categoryId: "work", timing: { kind: "time", time: "14:00", toleranceMinutes: 15 } },
        { name: "Limpar a casa", categoryId: "home", timing: { kind: "period", period: "evening" } },
        { name: "Aula de inglês", categoryId: "studies", timing: { kind: "time", time: "19:00", toleranceMinutes: 15 } },
        { name: "Caminhada", categoryId: "health", timing: { kind: "time", time: "06:30", toleranceMinutes: 15 } },
        { name: "Responder e-mails", categoryId: "work", timing: { kind: "time", time: "09:00", toleranceMinutes: 15 } },
        { name: "Estudar React Native", categoryId: "studies", timing: { kind: "time", time: "10:00", toleranceMinutes: 15 } },
        { name: "Almoço", categoryId: "personal", timing: { kind: "time", time: "12:30", toleranceMinutes: 15 } },
        { name: "Lavar a roupa", categoryId: "home", timing: { kind: "period", period: "afternoon" } },
        { name: "Ligar para a mãe", categoryId: "personal", timing: { kind: "time", time: "16:00", toleranceMinutes: 15 } },
        { name: "Remédio Y", categoryId: "health", timing: { kind: "time", time: "21:00", toleranceMinutes: 15 } },
        { name: "Ler um livro", categoryId: "personal", timing: { kind: "time", time: "22:30", toleranceMinutes: 15 } },
      ]
  ).map((item, index) => ({ ...item, id: `seed-${index}`, repeat: index === 0 ? { kind: "once", date: day } : everyDay, createdAt: "", endedOn: null }) as Activity);

export function RoutineMemoryProvider({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>(() => seed(false));
  const [categories] = useState(() => createDefaultCategories(t));

  const addActivity = (params: NewActivityParams) => {
    const activity = { ...params, id: createId(), createdAt: new Date().toISOString(), endedOn: null };
    setActivities((current) => [...current, activity]);
  };

  return <RoutineMemoryContext value={{ activities, categories, dayEnd: defaultDayEnd, periodStarts: defaultPeriodStarts, addActivity }}>{children}</RoutineMemoryContext>;
}

export const useRoutineMemory = () => {
  const memory = useContext(RoutineMemoryContext);

  if (!memory) {
    throw new Error("useRoutineMemory must be used inside RoutineMemoryProvider");
  }

  return memory;
};
