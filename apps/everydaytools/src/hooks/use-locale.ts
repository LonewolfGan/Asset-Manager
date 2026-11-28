import { useContext } from "react";
import { LocaleContext, LocaleContextValue } from "@/contexts/locale-context";
import { TRANSLATIONS } from "@/i18n/translations";

const FALLBACK_LOCALE_CONTEXT: LocaleContextValue = {
  locale: "EN",
  setLocale: () => {},
  t: TRANSLATIONS.EN,
  isFr: false,
};

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  return ctx ?? FALLBACK_LOCALE_CONTEXT;
}
