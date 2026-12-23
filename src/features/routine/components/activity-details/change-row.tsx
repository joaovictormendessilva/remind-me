import { useTranslation } from "react-i18next";

import { LogRow } from "./log-row";

import type { ActivityChange } from "../../model/activity-changes/activity-change-types";
import { useFactText } from "../use-fact-text";

type ChangeRowProps = {
  change: ActivityChange;
};

export function ChangeRow({ change }: ChangeRowProps) {
  const { t } = useTranslation();
  const { timingText, daysText, dayText } = useFactText();

  const textsOf = () => {
    if (change.field === "timing") {
      const { from, to } = change;

      if (from.kind === "time" && to.kind === "time" && from.time === to.time) {
        const minutes = (count: number) => t("activityForm.minutes", { count });

        return { title: t("activityForm.tolerance"), detail: `${minutes(from.toleranceMinutes)} → ${minutes(to.toleranceMinutes)}` };
      }

      const titles = { time: t("activityForm.time"), period: t("activityForm.inPeriod") };
      const title = from.kind === to.kind ? titles[from.kind] : t("activityForm.when");

      return { title, detail: `${timingText(from)} → ${timingText(to)}` };
    }
    if (change.field === "days") return { title: t("activityDetails.days"), detail: `${daysText(change.from)} → ${daysText(change.to)}` };
    if (change.field === "date") return { title: t("activityForm.date"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };
    if (change.field === "start") return { title: t("activityForm.startOn"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };

    return { title: t("activityForm.endOn"), detail: `${dayText(change.from)} → ${dayText(change.to)}` };
  };

  const { title, detail } = textsOf();

  return <LogRow day={change.fromDay} title={title} detail={detail} />;
}
