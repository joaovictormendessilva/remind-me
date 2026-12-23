import "intl-pluralrules";

import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import { en } from "./locales/en";
import { ptBR } from "./locales/pt-br";

export const defaultNS = "translation";

export const resources = {
  "pt-BR": { translation: ptBR },
  en: { translation: en },
} as const;

export type AppLanguage = keyof typeof resources;

const toAppLanguage = (languageCode: string | null): AppLanguage =>
  languageCode === "pt" ? "pt-BR" : "en";

export const readDeviceLanguage = () => toAppLanguage(getLocales()[0]?.languageCode ?? null);

export const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  defaultNS,
  lng: readDeviceLanguage(),
  fallbackLng: "en",
  supportedLngs: ["pt-BR", "en"],
  interpolation: {
    escapeValue: false,
  },
});
