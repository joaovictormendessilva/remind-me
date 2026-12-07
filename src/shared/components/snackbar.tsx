import { createContext, PropsWithChildren, use, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, View } from "react-native";
import Animated, { FadeInDown, FadeInUp, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

const visibleMs = 5000;

type SnackbarOptions = {
  message: string;
  icon?: IconName;
  action?: { label: string; onPress: () => void };
};

type Snackbar = SnackbarOptions & { id: number };

type SnackbarContextValue = {
  show: (options: SnackbarOptions) => void;
  hide: () => void;
};

export type SnackbarPosition = "top" | "bottom";

const edgeGap = 12;

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

type SnackbarProviderProps = PropsWithChildren<{
  position?: SnackbarPosition;
  bottomSpace?: number;
}>;

export function SnackbarProvider({ position = "bottom", bottomSpace = 0, children }: SnackbarProviderProps) {
  const insets = useSafeAreaInsets();
  const [snackbar, setSnackbar] = useState<Snackbar | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastId = useRef(0);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  const hide = () => {
    clearTimeout(hideTimer.current);
    setSnackbar(null);
  };

  const show = (options: SnackbarOptions) => {
    clearTimeout(hideTimer.current);
    lastId.current += 1;
    setSnackbar({ ...options, id: lastId.current });
    hideTimer.current = setTimeout(() => setSnackbar(null), visibleMs);

    if (Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(options.message);
    }
  };

  const runAction = () => {
    snackbar?.action?.onPress();
    hide();
  };

  return (
    <SnackbarContext value={{ show, hide }}>
      <View className="flex-1">
        {children}
        <View
          pointerEvents="box-none"
          className="absolute inset-x-4"
          style={position === "top" ? { top: insets.top + edgeGap } : { bottom: insets.bottom + bottomSpace + edgeGap }}
        >
          {snackbar && (
            <Animated.View key={snackbar.id} entering={position === "top" ? FadeInUp : FadeInDown} exiting={FadeOut}>
              <View
                accessibilityLiveRegion="polite"
                className="min-h-14 flex-row items-center gap-3 rounded-md bg-inverse px-4 py-3 shadow-card dark:shadow-none"
              >
                {snackbar.icon && <Icon name={snackbar.icon} size="md" color="on-inverse" />}
                <View className="flex-1">
                  <Text variant="body" color="on-inverse">
                    {snackbar.message}
                  </Text>
                </View>
                {snackbar.action && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={runAction}
                    hitSlop={8}
                    className="active:opacity-70"
                  >
                    <Text variant="body-strong" color="inverse-accent">
                      {snackbar.action.label}
                    </Text>
                  </Pressable>
                )}
              </View>
            </Animated.View>
          )}
        </View>
      </View>
    </SnackbarContext>
  );
}

export function useSnackbar() {
  const context = use(SnackbarContext);

  if (!context) {
    throw new Error("useSnackbar must be used inside SnackbarProvider");
  }

  return context;
}
