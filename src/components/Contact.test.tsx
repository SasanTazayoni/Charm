import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Contact from "./Contact";
import { LanguageProvider } from "@/context/LanguageContext";
import { PHONE_DISPLAY, WHATSAPP_URL } from "@/constants/contact";

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));

describe("Contact", () => {
  it("renders the phone number", () => {
    render(<LanguageProvider><Contact /></LanguageProvider>);
    expect(screen.getByText(PHONE_DISPLAY)).toBeInTheDocument();
  });

  it("renders a WhatsApp link that opens safely in a new tab", () => {
    render(<LanguageProvider><Contact /></LanguageProvider>);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", WHATSAPP_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
