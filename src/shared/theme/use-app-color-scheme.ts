import { useColorScheme } from "react-native";

import { ColorScheme } from "./colors";

export const useAppColorScheme = (): ColorScheme =>
  useColorScheme() === "dark" ? "dark" : "light";
