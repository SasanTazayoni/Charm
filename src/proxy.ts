import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { ROUTES } from "@/constants/routes";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  languageFromLocale,
  localeFromLanguage,
  localizedPath,
  parseLanguage,
  splitLocale,
} from "@/lib/i18n";

const DEFAULT_LOCALE = localeFromLanguage(DEFAULT_LANGUAGE);

function redirectTo(request: NextRequest, pathname: string, status: 307 | 308 = 307) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, status);
}

function isProtectedAdminPath(path: string) {
  const isAdmin = path === ROUTES.admin || path.startsWith(`${ROUTES.admin}/`);
  return isAdmin && path !== ROUTES.adminLogin;
}

export function proxy(request: NextRequest) {
  const { locale, path } = splitLocale(request.nextUrl.pathname);

  if (locale === DEFAULT_LOCALE) return redirectTo(request, path, 308);

  if (locale === null) {
    const preferred = parseLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value);
    if (preferred && preferred !== DEFAULT_LANGUAGE) {
      return redirectTo(request, localizedPath(preferred, path));
    }
  }

  const language = locale ? languageFromLocale(locale) : DEFAULT_LANGUAGE;

  if (isProtectedAdminPath(path) && !isAdminRequest(request)) {
    return redirectTo(request, localizedPath(language, ROUTES.adminLogin));
  }

  if (path === ROUTES.adminLogin && isAdminRequest(request)) {
    return redirectTo(request, localizedPath(language, ROUTES.admin));
  }

  if (locale === null) {
    const url = request.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${path === "/" ? "" : path}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
