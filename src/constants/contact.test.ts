import { describe, it, expect } from "vitest";
import { INSTAGRAM_URL, PHONE, PHONE_DISPLAY, WHATSAPP_URL } from "./contact";

describe("contact details", () => {
  it("formats the phone number for display", () => {
    expect(PHONE_DISPLAY).toBe("+387 66 955 693");
  });

  it("builds the WhatsApp link from the same number", () => {
    expect(WHATSAPP_URL).toBe(`https://wa.me/${PHONE.replace("+", "")}`);
  });

  it("builds the Instagram link from the handle", () => {
    expect(INSTAGRAM_URL).toBe("https://www.instagram.com/charm_bymirjana");
  });
});
