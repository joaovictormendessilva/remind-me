import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { seedScenarios } from "@/features/routine/model/seed/seed-scenarios";
import { useRunSeed } from "@/features/routine/model/seed/use-run-seed";
import { defaultSettings } from "@/features/routine/model/settings/settings-constants";
import { useSettings } from "@/features/routine/model/settings/use-settings";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { ErrorText } from "@/shared/components/error-text";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";

export default function ScenariosScreen() {
  const { data: settings = defaultSettings } = useSettings();
  const runSeed = useRunSeed();
  const [isConfirming, setIsConfirming] = useState(false);
  const scenarios = seedScenarios({ now: new Date(), dayEnd: settings.dayEnd, categoryIds: [] });

  if (!__DEV__) {
    return <Redirect href={routes.today} />;
  }

  const run = () => runSeed.mutate({ now: new Date() }, { onSuccess: () => router.navigate(routes.today) });

  return (
    <Screen>
      <View className="gap-6">
        <View className="flex-row items-center justify-between">
          <Text variant="display">Cenários</Text>
          <Button label="Voltar" variant="plain" icon="chevron-left" onPress={() => router.back()} />
        </View>
        <Text variant="body" color="text-muted">
          Apaga todas as atividades e registros e cria um caso para cada regra. As categorias ficam. Os dias são contados a partir de hoje.
        </Text>
        {isConfirming ? (
          <View className="gap-2">
            <Button label="Apagar tudo e criar" variant="danger" size="lg" disabled={runSeed.isPending} onPress={run} />
            <Button label="Cancelar" variant="plain" onPress={() => setIsConfirming(false)} />
          </View>
        ) : (
          <Button label="Criar cenários" size="lg" onPress={() => setIsConfirming(true)} />
        )}
        {runSeed.isError && <ErrorText message={runSeed.error.message} />}
        {scenarios.map(({ number, activity, check }) => (
          <Card key={number}>
            <Text variant="body-strong">{activity.name}</Text>
            <Text variant="small" color="text-muted">
              {check}
            </Text>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
