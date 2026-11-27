"use client";

import { RefreshCw } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { setCookie } from "cookies-next";
import CascadeButton from "./CascadeButton";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import {
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE_SECONDS,
  localizedPath,
  splitLocale,
  type Language,
} from "@/lib/i18n";

const OTHER: Record<Language, Language> = {
  English: "Serbian",
  Serbian: "English",
};

export default function LanguageToggle() {
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  const switchLanguage = () => {
    const nextLanguage = OTHER[language];
    setCookie(LANGUAGE_COOKIE, nextLanguage, {
      maxAge: LANGUAGE_COOKIE_MAX_AGE_SECONDS,
      path: "/",
      sameSite: "lax",
    });
    router.push(localizedPath(nextLanguage, splitLocale(pathname).path), { scroll: false });
  };

  return (
    <div className="language-toggle">
      <p className="language-toggle-text">
        {tr.languageToggle.currentlyIn[language]}{" "}
        <span className="language-toggle-current">
          {tr.languageToggle.currentLanguage[language]}
        </span>
      </p>
      <CascadeButton
        variant="gold"
        className="gold-button language-toggle-button"
        onClick={switchLanguage}
      >
        <RefreshCw size={13} />
        {tr.languageToggle.button[language]}
      </CascadeButton>
    </div>
  );
}
