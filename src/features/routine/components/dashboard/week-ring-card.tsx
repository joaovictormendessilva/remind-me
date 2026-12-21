import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import type { AppDay } from "../../model/settings/settings-types";
import type { DayMark } from "../../model/week-summary/week-summary-types";
import { WeekStrip } from "../week-strip";

const ringSize = 104;
const ringWidth = 12;
const ringRadius = (ringSize - ringWidth) / 2;
const ringLength = 2 * Math.PI * ringRadius;

type WeekRingProps = {
  done: number;
  total: number;
};

function WeekRing({ done, total }: WeekRingProps) {
  const { t } = useTranslation();
  const palette = colors[useAppColorScheme()];
  const filled = total > 0 ? (ringLength * done) / total : 0;

  return (
    <View className="items-center justify-center" style={{ width: ringSize, height: ringSize }}>
      <Svg width={ringSize} height={ringSize} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={ringSize / 2} cy={ringSize / 2} r={ringRadius} fill="none" stroke={palette.surface} strokeWidth={ringWidth} />
        {filled > 0 && (
          <Circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={ringRadius}
            fill="none"
            stroke={palette.accent}
            strokeWidth={ringWidth}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${ringLength}`}
          />
        )}
      </Svg>
      <Text variant="title" color="accent-ink">
        {done}
      </Text>
      <Text variant="caption" color="accent-ink">
        {t("dashboard.ringOf", { total })}
      </Text>
    </View>
  );
}

type WeekRingCardProps = {
  week: AppDay[];
  today: AppDay;
  done: number;
  counted: number;
  dayMarks: Record<AppDay, DayMark>;
};

export function WeekRingCard({ week, today, done, counted, dayMarks }: WeekRingCardProps) {
  const { t } = useTranslation();
  const passedDays = week.filter((day) => day <= today).length;
  const isCurrent = week.includes(today);
  const dayNotes = Object.fromEntries(
    week.flatMap((day) => {
      const mark = dayMarks[day];

      return mark ? [[day, t(`dashboard.dayMarks.${mark}`)]] : [];
    }),
  );

  return (
    <View className="gap-4 rounded-xl bg-accent-soft p-4">
      <View className="flex-row items-center gap-4">
        <WeekRing done={done} total={counted} />
        <View className="flex-1 gap-1">
          <Text variant="small-strong" color="accent-ink">
            {isCurrent ? t("dashboard.inProgress", { count: passedDays }) : t("dashboard.finished")}
          </Text>
          <Text variant="title">{t("dashboard.done")}</Text>
          <Text variant="caption" color="accent-ink">
            {isCurrent ? t("dashboard.outOfCount") : t("dashboard.outOfCountPast")}
          </Text>
        </View>
      </View>
      <WeekStrip
        week={week}
        day={today}
        today={today}
        fullDotDays={week.filter((day) => dayMarks[day] === "allDone")}
        hollowDotDays={week.filter((day) => dayMarks[day] === "missing")}
        dayNotes={dayNotes}
      />
    </View>
  );
}
