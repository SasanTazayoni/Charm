import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdminLogin from "./page";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { jsonResponse, requestTo, stubFetch } from "@/test/fetch";

const mockPush = vi.fn();

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

let fetchMock: ReturnType<typeof stubFetch>;

const renderLogin = (language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <AdminLogin />
    </LanguageProvider>,
  );

const submitPassword = (password: string, language: Language = "English") => {
  fireEvent.change(screen.getByPlaceholderText(tr.adminLogin.passwordPlaceholder[language]), {
    target: { value: password },
  });
  fireEvent.submit(screen.getByRole("button", { name: tr.adminLogin.submit[language] }));
};

describe("AdminLogin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = stubFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the password input", () => {
    renderLogin();
    expect(screen.getByPlaceholderText(tr.adminLogin.passwordPlaceholder.English)).toBeInTheDocument();
  });

  it("sends the password as JSON", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { success: true }));
    renderLogin();
    submitPassword("correct");

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const request = requestTo(fetchMock, "/api/admin/login");
    expect(request?.method).toBe("POST");
    expect(request?.body).toBe(JSON.stringify({ password: "correct" }));
  });

  it.each([
    ["English", "/admin"],
    ["Serbian", "/sr/admin"],
  ] as const)("redirects to the %s admin page after logging in", async (language, path) => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { success: true }));
    renderLogin(language);
    submitPassword("correct", language);

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(path));
  });

  it("disables the submit button and says it is logging in while waiting", async () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    renderLogin();
    submitPassword("correct");

    const button = await screen.findByRole("button", { name: tr.adminLogin.submitting.English });
    expect(button).toBeDisabled();
  });

  it("announces login errors to screen readers and marks the field invalid", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(401, { error: "Invalid password" }));
    renderLogin();
    submitPassword("wrong");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(tr.adminLogin.errorWrongPassword.English);
    });
    expect(screen.getByLabelText(tr.adminLogin.passwordPlaceholder.English)).toHaveAttribute("aria-invalid", "true");
  });

  describe.each(["English", "Serbian"] as const)("errors in %s", (language) => {
    it.each([
      ["a wrong password (401)", () => jsonResponse(401), "errorWrongPassword"],
      ["too many attempts (429)", () => jsonResponse(429), "errorTooManyAttempts"],
      ["a server error (500)", () => jsonResponse(500), "errorServer"],
      ["an unexpected status (418)", () => jsonResponse(418), "errorGeneric"],
    ] as const)("shows the right message for %s", async (_label, response, key) => {
      fetchMock.mockResolvedValueOnce(response());
      renderLogin(language);
      submitPassword("anything", language);

      await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(tr.adminLogin[key][language]));
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("says there is no connection when the request cannot reach the server", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      renderLogin(language);
      submitPassword("anything", language);

      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(tr.adminLogin.errorNoConnection[language]);
      });
    });

    it("shows the generic message for any other failure", async () => {
      fetchMock.mockRejectedValueOnce(new Error("unexpected"));
      renderLogin(language);
      submitPassword("anything", language);

      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(tr.adminLogin.errorGeneric[language]);
      });
    });
  });
});
