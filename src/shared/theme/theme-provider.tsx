import { VariableContextProvider } from "nativewind";
import { PropsWithChildren } from "react";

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

  return <VariableContextProvider value={cssVariables[scheme]}>{children}</VariableContextProvider>;
}
