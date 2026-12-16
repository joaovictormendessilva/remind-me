import { useTranslation } from "react-i18next";

import { Notice } from "@/shared/components/notice";

type TimeZoneNoticeProps = {
  onClose: () => void;
};

export function TimeZoneNotice({ onClose }: TimeZoneNoticeProps) {
  const { t } = useTranslation();

  return (
    <Notice
      icon="globe"
      title={t("today.otherTimeZone")}
      description={t("today.localTimeReminders")}
      closeLabel={t("today.closeNotice")}
      onClose={onClose}
    />
  );
}
