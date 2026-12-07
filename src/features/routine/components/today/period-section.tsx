import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { ActivityRow } from "./activity-row";
import type { OpenEntryParams } from "./entry-actions-sheet";
import type { Category } from "../../model/categories/category-types";
import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { DaySection } from "../../model/schedule/schedule-rules";
import type { AppDay, PeriodStarts } from "../../model/settings/settings-types";

const periodLooks = {
  morning: {
    head: "bg-period-morning-head",
    badge: "bg-period-morning-badge",
    tone: "category-amber-tone",
    icon: "sun",
    endsAt: "afternoon",
  },
  afternoon: {
    head: "bg-period-afternoon-head",
    badge: "bg-period-afternoon-badge",
    tone: "category-peach-tone",
    icon: "sunset",
    endsAt: "evening",
  },
  evening: {
    head: "bg-period-evening-head",
    badge: "bg-period-evening-badge",
    tone: "category-lilac-tone",
    icon: "moon",
    endsAt: null,
  },
} as const;

type PeriodSectionProps = {
  section: DaySection;
  categories: Category[];
  periodStarts: PeriodStarts;
  day: AppDay;
  today: AppDay;
  onOpenEntry: (params: OpenEntryParams) => void;
};

export function PeriodSection({ section, categories, periodStarts, day, today, onOpenEntry }: PeriodSectionProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const { period, entries } = section;
  const look = periodLooks[period];
  const end = look.endsAt ? formatTime(periodStarts[look.endsAt]) : t("today.dayEnd");
  const range = t("today.periodRange", { start: formatTime(periodStarts[period]), end });

  return (
    <View className="rounded-xl bg-surface shadow-card dark:shadow-none">
      <View className="overflow-hidden rounded-xl">
        <View className={`flex-row items-center gap-2.5 px-3.5 py-2.5 ${look.head}`}>
          <View className={`absolute -top-[18px] right-[18px] size-[54px] rounded-full opacity-50 ${look.badge}`} />
          <View className={`absolute right-[70px] top-2 size-2 rounded-full opacity-80 ${look.badge}`} />
          <View className={`size-[34px] items-center justify-center rounded-icon ${look.badge}`}>
            <Icon name={look.icon} size="md" color={look.tone} />
          </View>
          <View className="flex-1 flex-row flex-wrap items-baseline gap-x-2">
            <Text variant="body-strong" color="title-ink">
              {t(`periods.${period}`)}
            </Text>
            <Text variant="caption" color="text-muted">
              {range}
            </Text>
          </View>
          <View
            accessibilityLabel={t("today.activityCount", { count: entries.length })}
            className={`min-h-6 min-w-6 items-center justify-center rounded-full px-1.5 ${look.badge}`}
          >
            <Text variant="small-strong">{entries.length}</Text>
          </View>
        </View>
        <View>
          {entries.map((entry, index) => {
            const category = categories.find(({ id }) => id === entry.activity.categoryId);
            const hasActions = occurrenceRules.actionsFor({ entry, day, today }).length > 0;

            return (
              <ActivityRow
                key={entry.occurrence?.id ?? entry.activity.id}
                entry={entry}
                category={category}
                isFirst={index === 0}
                onPress={hasActions ? () => onOpenEntry({ entry, category }) : undefined}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}
