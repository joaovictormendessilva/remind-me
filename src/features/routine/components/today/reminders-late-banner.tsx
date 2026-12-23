import { useTranslation } from "react-i18next";
import { Linking } from "react-native";

import { ActionPill } from "@/shared/components/action-pill";

import { useAskExactAlarmPermission } from "../../model/notifications/use-ask-exact-alarm-permission";

export function RemindersLateBanner() {
  const { t } = useTranslation();
  const askPermission = useAskExactAlarmPermission();

  return (
    <ActionPill
      icon="clock-alert"
      text={t("permission.mayBeLate")}
      actionLabel={t("permission.turnOn")}
      onPress={() => askPermission.mutate(undefined, { onError: () => Linking.openSettings() })}
    />
  );
}
