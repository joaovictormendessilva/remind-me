import { Redirect, router } from "expo-router";
import { PropsWithChildren } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";
import { ColorToken } from "@/shared/theme/colors";

const noop = () => {};

const categoryTones: ColorToken[] = [
  "category-rose-tone",
  "category-blue-tone",
  "category-amber-tone",
  "category-sage-tone",
  "category-lilac-tone",
  "category-teal-tone",
  "category-peach-tone",
  "category-sky-tone",
  "category-lime-tone",
  "category-graphite-tone",
];

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View className="gap-3">
      <Text variant="small" color="text-muted">
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function CatalogScreen() {
  const insets = useSafeAreaInsets();

  if (!__DEV__) {
    return <Redirect href={routes.today} />;
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 px-5"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }}
    >
      <View className="flex-row items-center justify-between">
        <Text variant="display">Catálogo</Text>
        <Button label="Voltar" variant="plain" icon="chevron-left" onPress={() => router.back()} />
      </View>

      <Section title="Text · variantes">
        <Text variant="display">Display 30</Text>
        <Text variant="title">Title 18</Text>
        <Text variant="body">Body 15 · Remédio X – manhã</Text>
        <Text variant="body-strong">Body strong 15 · 08:00</Text>
        <Text variant="small">Small 13 · 1 confirmada · 1 pulada · 5 no total</Text>
        <Text variant="caption">Caption 12 · era 08:00 · adiada 3x</Text>
      </Section>

      <Section title="Text · cores">
        <Text color="text">text</Text>
        <Text color="text-muted">text-muted</Text>
        <Text color="accent">accent</Text>
        <Text color="accent-ink">accent-ink</Text>
      </Section>

      <Section title="Button · variantes">
        <Button label="Confirmar" onPress={noop} />
        <Button label="Adiar" variant="secondary" onPress={noop} />
        <Button label="Agora não" variant="plain" onPress={noop} />
      </Section>

      <Section title="Button · com ícone, lado a lado e desabilitado">
        <Button label="Nova atividade" icon="plus" onPress={noop} />
        <View className="flex-row gap-2">
          <Button label="Confirmar" icon="check" expand onPress={noop} />
          <Button label="Adiar" variant="secondary" icon="clock" onPress={noop} />
        </View>
        <Button label="Confirmar" disabled onPress={noop} />
        <Button label="Adiar" variant="secondary" disabled onPress={noop} />
      </Section>

      <Section title="Card">
        <Card>
          <Text variant="body-strong">Remédio X – manhã</Text>
          <Text variant="small" color="text-muted">
            Saúde · todo dia às 08:00
          </Text>
          <View className="flex-row gap-2">
            <Button label="Confirmar" expand onPress={noop} />
            <Button label="Adiar" variant="secondary" onPress={noop} />
          </View>
        </Card>
      </Section>

      <Section title="Icon · tamanhos sm, md, lg">
        <View className="flex-row items-center gap-4">
          <Icon name="pill" size="sm" />
          <Icon name="pill" size="md" />
          <Icon name="pill" size="lg" />
        </View>
      </Section>

      <Section title="Icon · cores das categorias">
        <View className="flex-row flex-wrap gap-4">
          {categoryTones.map((tone) => (
            <Icon key={tone} name="circle" size="lg" color={tone} />
          ))}
        </View>
      </Section>
    </ScrollView>
  );
}
