import { VariableContextProvider } from "nativewind";
import { PropsWithChildren } from "react";
import { useColorScheme } from "react-native";

import { ColorScheme, colors, ThemeColors } from "./colors";

const toCssVariables = (theme: ThemeColors) =>
  Object.fromEntries(
    Object.entries(theme).map(([token, value]) => [`--color-${token}`, value]),
  ) as Record<`--${string}`, string>;

const cssVariables: Record<ColorScheme, Record<`--${string}`, string>> = {
  light: toCssVariables(colors.light),
  dark: toCssVariables(colors.dark),
};

export function ThemeProvider({ children }: PropsWithChildren) {
  const scheme: ColorScheme = useColorScheme() === "dark" ? "dark" : "light";

  return <VariableContextProvider value={cssVariables[scheme]}>{children}</VariableContextProvider>;
}
