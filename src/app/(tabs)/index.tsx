import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

export default function TodayScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text>{t("tabs.today")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
