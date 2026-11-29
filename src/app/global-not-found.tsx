import type { Metadata } from "next";
import CascadeLink from "@/components/CascadeLink";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { fontClassNames } from "@/lib/fonts";
import { HTML_LANG, localizedPath } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Charm",
};

export default function GlobalNotFound() {
  return (
    <html lang={HTML_LANG.English}>
      <body className={fontClassNames}>
        <LanguageProvider language="English">
          <main className="not-found-page">
            <div className="not-found-body">
              <div className="not-found-content">
                <p className="not-found-code">{tr.notFound.code.English}</p>
                <h1 className="not-found-heading">{tr.notFound.heading.English}</h1>
                <p className="not-found-text">{tr.notFound.text.English}</p>
                <div lang={HTML_LANG.Serbian} className="not-found-translation">
                  <p className="not-found-heading">{tr.notFound.heading.Serbian}</p>
                  <p className="not-found-text">{tr.notFound.text.Serbian}</p>
                </div>
                <div className="not-found-actions">
                  <CascadeLink href={localizedPath("English", "/")} variant="gold" className="gold-button not-found-button">
                    {tr.notFound.button.English}
                  </CascadeLink>
                  <CascadeLink
                    href={localizedPath("Serbian", "/")}
                    lang={HTML_LANG.Serbian}
                    variant="pink-outline"
                    className="pink-outline-button not-found-button"
                  >
                    {tr.notFound.button.Serbian}
                  </CascadeLink>
                </div>
              </div>
            </div>
            <Footer />
          </main>
        </LanguageProvider>
      </body>
    </html>
  );
}
