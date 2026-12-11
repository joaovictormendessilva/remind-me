import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { Button } from "./button";
import { Icon, IconName } from "./icon";
import { scrimOpacity } from "./sheet";
import { Text } from "./text";

const stackedFontScale = 1.3;

type ConfirmDialogProps = {
  visible: boolean;
  icon: IconName;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({ visible, icon, title, message, cancelLabel, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
  const scheme = useAppColorScheme();
  const { fontScale } = useWindowDimensions();
  const isStacked = fontScale > stackedFontScale;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center px-7">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          onPress={onCancel}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors[scheme].scrim, opacity: scrimOpacity }]}
        />
        <View accessibilityViewIsModal className="w-full max-w-sm items-center gap-2 rounded-xl bg-surface px-5 pb-5 pt-7">
          <View className="mb-1.5 size-13 items-center justify-center rounded-full bg-danger-soft">
            <Icon name={icon} size="lg" color="danger" />
          </View>
          <Text variant="title" align="center" accessibilityRole="header">
            {title}
          </Text>
          <Text color="text-muted" align="center">
            {message}
          </Text>
          <View className={`mt-4 gap-2.5 self-stretch ${isStacked ? "" : "flex-row"}`}>
            <Button label={cancelLabel} variant="secondary" expand={!isStacked} onPress={onCancel} />
            <Button label={confirmLabel} variant="danger" expand={!isStacked} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
