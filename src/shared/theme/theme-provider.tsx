import * as SystemUI from "expo-system-ui";
import { VariableContextProvider } from "nativewind";
import { PropsWithChildren, useEffect } from "react";

import { ColorScheme, colors, ThemeColors } from "./colors";
import { useAppColorScheme } from "./use-app-color-scheme";

const toCssVariables = (theme: ThemeColors) =>
  Object.fromEntries(
    Object.entries(theme).map(([token, value]) => [`--color-${token}`, value]),
  ) as Record<`--${string}`, string>;

const cssVariables: Record<ColorScheme, Record<`--${string}`, string>> = {
  light: toCssVariables(colors.light),
  dark: toCssVariables(colors.dark),
};

export function ThemeProvider({ children }: PropsWithChildren) {
  const scheme = useAppColorScheme();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors[scheme].background);
  }, [scheme]);

  return <VariableContextProvider value={cssVariables[scheme]}>{children}</VariableContextProvider>;
}
