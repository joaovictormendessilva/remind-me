import { getLocales } from "expo-localization";
import { Redirect, router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Appearance, View } from "react-native";

import { ActionPill } from "@/shared/components/action-pill";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CheckCircle } from "@/shared/components/check-circle";
import { Chip } from "@/shared/components/chip";
import { ConfirmDialog } from "@/shared/components/confirm-dialog";
import { DatePicker } from "@/shared/components/date-picker";
import { EmptyState } from "@/shared/components/empty-state";
import { Icon } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { ProgressBar } from "@/shared/components/progress-bar";
import { Screen } from "@/shared/components/screen";
import { SectionCard } from "@/shared/components/section-card";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { SnackbarPosition, SnackbarProvider, useSnackbar } from "@/shared/components/snackbar";
import { Text } from "@/shared/components/text";
import { TextField } from "@/shared/components/text-field";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import { ToggleCircle } from "@/shared/components/toggle-circle";
import { routes } from "@/shared/constants/routes";
import { toAppLanguage } from "@/shared/i18n/i18n";
import { ColorToken } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { CalendarDate, ClockTime, todayCalendarDate, toLocalDate } from "@/shared/utils/date-time";

const noop = () => {};

const periods = ["Manhã", "Tarde", "Noite"];

const segmentOptions = [
  { value: "time", label: "Horário" },
  { value: "period", label: "Período" },
];

const weekdayLetters = ["D", "S", "T", "Q", "Q", "S", "S"];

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
  const scheme = useAppColorScheme();
  const { i18n } = useTranslation();
  const [period, setPeriod] = useState(periods[0]);
  const [emptyText, setEmptyText] = useState("");
  const [filledText, setFilledText] = useState("Aula de inglês");
  const [segment, setSegment] = useState("time");
  const [days, setDays] = useState([1, 3]);
  const snackbar = useSnackbar();
  const postponeSheet = useRef<SheetHandle>(null);
  const menuSheet = useRef<SheetHandle>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const discard = () => {
    setIsDialogOpen(false);
    snackbar.show({ message: "Alterações descartadas", icon: "trash-2" });
  };

  const postpone = (label: string) => {
    postponeSheet.current?.close();
    snackbar.show({ message: `Adiada ${label}`, icon: "clock" });
  };

  const followDeviceLanguage = () => i18n.changeLanguage(toAppLanguage(getLocales()[0]?.languageCode ?? null));

  return (
    <Screen>
      <View className="gap-8">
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
          <Text color="danger">danger</Text>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Text · cores sobre fundo
          </Text>
          <View className="rounded-md bg-accent p-3">
            <Text color="on-accent">on-accent sobre accent</Text>
          </View>
          <View className="gap-1 rounded-md bg-inverse p-3">
            <Text color="on-inverse">on-inverse sobre inverse</Text>
            <Text color="inverse-accent">inverse-accent sobre inverse</Text>
          </View>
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
          <Button label="Agora não" variant="plain" disabled onPress={noop} />
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            Button · grande (rodapé de formulário)
          </Text>
          <Button label="Salvar atividade" size="lg" onPress={noop} />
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
            SectionCard · simples, com explicação e com ação
          </Text>
          <SectionCard label="Organização">
            <ListRow title="Categorias" icon="tag" onPress={noop} />
          </SectionCard>
          <SectionCard label="Por período" hint="no horário, do que foi planejado">
            <ListRow title="Manhã" icon="sun" value="11 de 14" />
          </SectionCard>
          <SectionCard label="2 atividades" action={{ label: "Selecionar todas", onPress: noop }}>
            <ListRow title="Lavar roupa" leading={<CheckCircle checked />} hasChevron={false} checked onPress={noop} />
            <ListRow title="Faxina" leading={<CheckCircle checked={false} />} hasChevron={false} checked={false} onPress={noop} />
          </SectionCard>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            ActionPill · aviso com uma ação
          </Text>
          <ActionPill icon="tag" text="4 atividades sem categoria" actionLabel="Organizar" onPress={noop} />
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            ProgressBar · uma parte, duas partes e vazia
          </Text>
          <Card>
            <ProgressBar value={12} total={13} color="category-sage-tone" />
            <ProgressBar value={11} fadedValue={13} total={14} />
            <ProgressBar value={0} total={5} />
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
            TextField · vazio e preenchido (toque para ver o foco)
          </Text>
          <Card>
            <TextField value={emptyText} onChangeText={setEmptyText} placeholder="Ex.: Tomar remédio" />
            <TextField value={filledText} onChangeText={setFilledText} placeholder="Nome" />
          </Card>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            SegmentedControl · nada escolhido e escolhido
          </Text>
          <Card>
            <SegmentedControl options={segmentOptions} value={null} onChange={noop} />
            <SegmentedControl options={segmentOptions} value={segment} onChange={setSegment} />
          </Card>
        </View>

        <View className="gap-3">
          <Text variant="small" color="text-muted">
            ToggleCircle · dias da semana (toque para marcar)
          </Text>
          <Card>
            <View className="flex-row justify-between">
              {weekdayLetters.map((letter, index) => (
                <ToggleCircle
                  key={index}
                  label={letter}
                  selected={days.includes(index)}
                  onPress={() =>
                    setDays(days.includes(index) ? days.filter((day) => day !== index) : [...days, index])
                  }
                />
              ))}
            </View>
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
            ConfirmDialog · toque fora ou use o voltar para continuar
          </Text>
          <View className="flex-row gap-2">
            <Button label="Descartar" variant="danger-plain" onPress={() => setIsDialogOpen(true)} />
          </View>
          <ConfirmDialog
            visible={isDialogOpen}
            icon="trash-2"
            title="Descartar alterações?"
            message="O que você preencheu será perdido."
            cancelLabel="Continuar editando"
            confirmLabel="Descartar"
            onCancel={() => setIsDialogOpen(false)}
            onConfirm={discard}
          />
        </View>

        <PickersDemo />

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
    </Screen>
  );
}

type DateField = "start" | "end";

type TimeField = "form" | "correction" | "twelveHour";

const timeFields = {
  form: { title: "Horário", minuteStep: 5, uses24HourClock: undefined },
  correction: { title: "Horário em que fez", minuteStep: 1, uses24HourClock: undefined },
  twelveHour: { title: "Horário (12h)", minuteStep: 5, uses24HourClock: false },
} as const satisfies Record<TimeField, { title: string; minuteStep: number; uses24HourClock?: boolean }>;

function PickersDemo() {
  const { i18n } = useTranslation();
  const dateSheet = useRef<SheetHandle>(null);
  const timeSheet = useRef<SheetHandle>(null);
  const [dates, setDates] = useState<Record<DateField, CalendarDate>>(() => ({
    start: todayCalendarDate(),
    end: todayCalendarDate(),
  }));
  const [times, setTimes] = useState<Record<TimeField, ClockTime>>({
    form: "07:47",
    correction: "07:47",
    twelveHour: "20:30",
  });
  const [dateField, setDateField] = useState<DateField>("start");
  const [timeField, setTimeField] = useState<TimeField>("form");
  const [draftDate, setDraftDate] = useState(dates.start);
  const [draftTime, setDraftTime] = useState(times.form);

  const dateLabel = (date: CalendarDate) =>
    new Intl.DateTimeFormat(i18n.language, { weekday: "short", day: "numeric", month: "short" }).format(
      toLocalDate(date),
    );

  const openDate = (field: DateField) => {
    setDateField(field);
    setDraftDate(dates[field]);
    dateSheet.current?.open();
  };

  const openTime = (field: TimeField) => {
    setTimeField(field);
    setDraftTime(times[field]);
    timeSheet.current?.open();
  };

  const confirmDate = () => {
    setDates((current) => {
      const next = { ...current, [dateField]: draftDate };

      return next.end < next.start ? { ...next, end: next.start } : next;
    });
    dateSheet.current?.close();
  };

  const confirmTime = () => {
    setTimes((current) => ({ ...current, [timeField]: draftTime }));
    timeSheet.current?.close();
  };

  return (
    <>
      <View className="gap-3">
        <Text variant="small" color="text-muted">
          DatePicker · o término não pode ser antes do início
        </Text>
        <Card>
          <ListRow title="Começa em" icon="calendar" value={dateLabel(dates.start)} onPress={() => openDate("start")} />
          <ListRow
            title="Termina em"
            icon="calendar-check"
            value={dateLabel(dates.end)}
            onPress={() => openDate("end")}
          />
        </Card>
        <Sheet ref={dateSheet} title={dateField === "start" ? "Começa em" : "Termina em"}>
          <DatePicker
            key={`${dateField}-${dates[dateField]}`}
            value={draftDate}
            onChange={setDraftDate}
            minDate={dateField === "end" ? dates.start : undefined}
          />
          <Button label={`Confirmar · ${dateLabel(draftDate)}`} onPress={confirmDate} />
        </Sheet>
      </View>

      <View className="gap-3">
        <Text variant="small" color="text-muted">
          TimePicker · passo de 5 min (07:47 fora do passo), de 1 min na correção e 12h forçado
        </Text>
        <Card>
          <ListRow title="Formulário" icon="clock" value={times.form} onPress={() => openTime("form")} />
          <ListRow title="Correção" icon="history" value={times.correction} onPress={() => openTime("correction")} />
          <ListRow title="12h" icon="sun-moon" value={times.twelveHour} onPress={() => openTime("twelveHour")} />
        </Card>
        <Sheet ref={timeSheet} title={timeFields[timeField].title}>
          <TimePicker
            key={timeField}
            value={draftTime}
            onChange={setDraftTime}
            minuteStep={timeFields[timeField].minuteStep}
            uses24HourClock={timeFields[timeField].uses24HourClock}
          />
          <Button label={`Confirmar · ${draftTime}`} onPress={confirmTime} />
        </Sheet>
      </View>
    </>
  );
}
