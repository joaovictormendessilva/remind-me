import { getLocales } from "expo-localization";
import { Redirect, router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Appearance, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { Chip } from "@/shared/components/chip";
import { EmptyState } from "@/shared/components/empty-state";
import { Icon } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { SnackbarPosition, SnackbarProvider, useSnackbar } from "@/shared/components/snackbar";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";
import { toAppLanguage } from "@/shared/i18n/i18n";
import { ColorToken } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

const noop = () => {};

const periods = ["Manhã", "Tarde", "Noite"];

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

export default function CatalogScreen() {
  const [snackbarPosition, setSnackbarPosition] = useState<SnackbarPosition>("bottom");

  if (!__DEV__) {
    return <Redirect href={routes.today} />;
  }

  return (
    <SnackbarProvider position={snackbarPosition}>
      <Catalog snackbarPosition={snackbarPosition} onSnackbarPositionChange={setSnackbarPosition} />
    </SnackbarProvider>
  );
}

type CatalogProps = {
  snackbarPosition: SnackbarPosition;
  onSnackbarPositionChange: (position: SnackbarPosition) => void;
};

function Catalog({ snackbarPosition, onSnackbarPositionChange }: CatalogProps) {
  const insets = useSafeAreaInsets();
  const scheme = useAppColorScheme();
  const { i18n } = useTranslation();
  const [period, setPeriod] = useState(periods[0]);
  const snackbar = useSnackbar();
  const postponeSheet = useRef<SheetHandle>(null);
  const menuSheet = useRef<SheetHandle>(null);

  const postpone = (label: string) => {
    postponeSheet.current?.close();
    snackbar.show({ message: `Adiada ${label}`, icon: "clock" });
  };

  const followDeviceLanguage = () => i18n.changeLanguage(toAppLanguage(getLocales()[0]?.languageCode ?? null));

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="gap-8 px-5 pb-8 pt-4">
        <View className="flex-row items-center justify-between">
          <Text variant="display">Catálogo</Text>
          <Button label="Voltar" variant="plain" icon="chevron-left" onPress={() => router.back()} />
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Tema do app (até fechar o app)
          </Text>
          <View className="flex-row gap-2">
            <Button label="Sistema" variant="plain" onPress={() => Appearance.setColorScheme("unspecified")} />
            <Button
              label="Claro"
              variant={scheme === "light" ? "secondary" : "plain"}
              onPress={() => Appearance.setColorScheme("light")}
            />
            <Button
              label="Escuro"
              variant={scheme === "dark" ? "secondary" : "plain"}
              onPress={() => Appearance.setColorScheme("dark")}
            />
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Idioma do app (até fechar o app)
          </Text>
          <View className="flex-row gap-2">
            <Button label="Sistema" variant="plain" onPress={followDeviceLanguage} />
            <Button
              label="Português"
              variant={i18n.language === "pt-BR" ? "secondary" : "plain"}
              onPress={() => i18n.changeLanguage("pt-BR")}
            />
            <Button
              label="English"
              variant={i18n.language === "en" ? "secondary" : "plain"}
              onPress={() => i18n.changeLanguage("en")}
            />
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Text · variantes
          </Text>
          <Text variant="display">Display 30</Text>
          <Text variant="title">Title 18</Text>
          <Text variant="body">Body 15 · Remédio X – manhã</Text>
          <Text variant="body-strong">Body strong 15 · 08:00</Text>
          <Text variant="small">Small 13 · 1 confirmada · 1 pulada · 5 no total</Text>
          <Text variant="caption">Caption 12 · era 08:00 · adiada 3x</Text>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Text · cores
          </Text>
          <Text color="text">text</Text>
          <Text color="text-muted">text-muted</Text>
          <Text color="accent">accent</Text>
          <Text color="accent-ink">accent-ink</Text>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Button · variantes
          </Text>
          <Button label="Confirmar" onPress={noop} />
          <Button label="Adiar" variant="secondary" onPress={noop} />
          <Button label="Agora não" variant="plain" onPress={noop} />
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Button · com ícone, lado a lado e desabilitado
          </Text>
          <Button label="Nova atividade" icon="plus" onPress={noop} />
          <View className="flex-row gap-2">
            <Button label="Confirmar" icon="check" expand onPress={noop} />
            <Button label="Adiar" variant="secondary" icon="clock" onPress={noop} />
          </View>
          <Button label="Confirmar" disabled onPress={noop} />
          <Button label="Adiar" variant="secondary" disabled onPress={noop} />
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Chip · estados
          </Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip label="Todo dia" onPress={noop} />
            <Chip label="Todo dia" selected onPress={noop} />
            <Chip label="15 min" icon="clock" onPress={noop} />
            <Chip label="1 h" icon="clock" disabled onPress={noop} />
            <Chip label="era 08:00" />
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Chip · seleção (toque para escolher)
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {periods.map((item) => (
              <Chip key={item} label={item} selected={item === period} onPress={() => setPeriod(item)} />
            ))}
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Card
          </Text>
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
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            ListRow · navegação, valor, descrição e só leitura
          </Text>
          <Card>
            <ListRow title="Períodos" icon="sun" onPress={noop} />
            <ListRow title="Fim do dia" icon="moon" value="04:00" onPress={noop} />
            <ListRow
              title="Notificações"
              icon="bell"
              description="Lembretes ativos para todas as atividades"
              onPress={noop}
            />
            <ListRow title="Versão" icon="info" value="1.0.0" />
          </Card>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            EmptyState · com ação e sem ação
          </Text>
          <EmptyState
            icon="calendar-plus"
            title="Nenhuma atividade ainda"
            description="Crie sua primeira atividade para ela aparecer aqui no horário certo."
            action={{ label: "Nova atividade", onPress: noop }}
          />
          <Card>
            <EmptyState icon="calendar" title="Nada neste dia" />
          </Card>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Snackbar · toque várias vezes para testar a substituição
          </Text>
          <View className="flex-row gap-2">
            <Chip
              label="Embaixo"
              icon="panel-bottom"
              selected={snackbarPosition === "bottom"}
              onPress={() => onSnackbarPositionChange("bottom")}
            />
            <Chip
              label="Em cima"
              icon="panel-top"
              selected={snackbarPosition === "top"}
              onPress={() => onSnackbarPositionChange("top")}
            />
          </View>
          <View className="flex-row gap-2">
            <Button
              label="Com ação"
              variant="secondary"
              onPress={() =>
                snackbar.show({
                  message: `Confirmada às ${new Date().toLocaleTimeString()}`,
                  icon: "check",
                  action: { label: "Desfazer", onPress: () => snackbar.show({ message: "Desfeito" }) },
                })
              }
            />
            <Button
              label="Sem ação"
              variant="secondary"
              onPress={() => snackbar.show({ message: "Atividade salva" })}
            />
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Sheet · arraste para baixo, toque fora ou use o voltar para fechar
          </Text>
          <View className="flex-row gap-2">
            <Button label="Adiar" variant="secondary" onPress={() => postponeSheet.current?.open()} />
            <Button label="Menu" variant="secondary" onPress={() => menuSheet.current?.open()} />
          </View>
          <Sheet ref={postponeSheet} title="Adiar">
            <View className="flex-row flex-wrap gap-2">
              <Chip label="15 min" icon="clock" onPress={() => postpone("15 min")} />
              <Chip label="30 min" icon="clock" onPress={() => postpone("30 min")} />
              <Chip label="1 h" icon="clock" onPress={() => postpone("1 h")} />
              <Chip label="2 h" icon="clock" disabled onPress={noop} />
            </View>
          </Sheet>
          <Sheet ref={menuSheet}>
            <View>
              <ListRow title="Editar só esta" icon="pencil" onPress={() => menuSheet.current?.close()} />
              <ListRow title="Reagendar" icon="calendar-clock" onPress={() => menuSheet.current?.close()} />
              <ListRow title="Pular" icon="skip-forward" onPress={() => menuSheet.current?.close()} />
            </View>
          </Sheet>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Icon · tamanhos sm, md, lg
          </Text>
          <View className="flex-row items-center gap-4">
            <Icon name="pill" size="sm" />
            <Icon name="pill" size="md" />
            <Icon name="pill" size="lg" />
          </View>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Icon · cores das categorias
          </Text>
          <View className="flex-row flex-wrap gap-4">
            {categoryTones.map((tone) => (
              <Icon key={tone} name="circle" size="lg" color={tone} />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
