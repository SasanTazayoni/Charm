"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/i18n";

export type { Language } from "@/lib/i18n";

const LanguageContext = createContext<{ language: Language } | null>(null);

export function LanguageProvider({ children, language = DEFAULT_LANGUAGE }: { children: ReactNode; language?: Language }) {
  return <LanguageContext.Provider value={{ language }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const languageContext = useContext(LanguageContext);
  if (!languageContext) throw new Error("useLanguage must be used within a LanguageProvider");
  return languageContext;
}
