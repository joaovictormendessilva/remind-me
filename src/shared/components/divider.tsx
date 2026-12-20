import { View } from "react-native";

type DividerProps = {
  tight?: boolean;
};

export function Divider({ tight = false }: DividerProps) {
  return <View className={`h-px bg-background ${tight ? "" : "my-1"}`} />;
}
