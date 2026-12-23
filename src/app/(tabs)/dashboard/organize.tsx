import { router } from "expo-router";

import { OrganizeActivities } from "@/features/routine/components/organize/organize-activities";

export default function OrganizeScreen() {
  return <OrganizeActivities onBack={() => router.back()} />;
}
