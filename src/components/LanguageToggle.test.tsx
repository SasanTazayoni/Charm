import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setCookie } from "cookies-next";
import LanguageToggle from "./LanguageToggle";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { LANGUAGE_COOKIE, LANGUAGE_COOKIE_MAX_AGE_SECONDS } from "@/lib/i18n";

const mockPush = vi.fn();
let mockPathname = "/";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));
vi.mock("cookies-next", () => ({ setCookie: vi.fn() }));

const renderToggle = (language: Language, pathname: string) => {
  mockPathname = pathname;
  render(
    <LanguageProvider language={language}>
      <LanguageToggle />
    </LanguageProvider>,
  );
};

describe("LanguageToggle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the current language", () => {
    renderToggle("Serbian", "/sr");
    expect(screen.getByText(tr.languageToggle.currentLanguage.Serbian)).toBeInTheDocument();
  });

  it("switches from English to the Serbian page and remembers the choice", async () => {
    renderToggle("English", "/");
    await userEvent.click(screen.getByRole("button", { name: tr.languageToggle.button.English }));

    expect(setCookie).toHaveBeenCalledWith(LANGUAGE_COOKIE, "Serbian", {
      maxAge: LANGUAGE_COOKIE_MAX_AGE_SECONDS,
      path: "/",
      sameSite: "lax",
    });
    expect(mockPush).toHaveBeenCalledWith("/sr", { scroll: false });
  });

  it("switches from Serbian back to the English page", async () => {
    renderToggle("Serbian", "/sr");
    await userEvent.click(screen.getByRole("button", { name: tr.languageToggle.button.Serbian }));

    expect(setCookie).toHaveBeenCalledWith(LANGUAGE_COOKIE, "English", expect.any(Object));
    expect(mockPush).toHaveBeenCalledWith("/", { scroll: false });
  });

  it("keeps the visitor on the same page in the other language", async () => {
    renderToggle("Serbian", "/sr/admin/login");
    await userEvent.click(screen.getByRole("button"));
    expect(mockPush).toHaveBeenCalledWith("/admin/login", { scroll: false });
  });
});
