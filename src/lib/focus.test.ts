import { describe, it, expect, afterEach } from "vitest";
import { restoreFocus } from "./focus";

describe("restoreFocus", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("focuses an HTML element", () => {
    const button = document.createElement("button");
    document.body.append(button);
    restoreFocus(button);
    expect(document.activeElement).toBe(button);
  });

  it("focuses an SVG element such as an icon button", () => {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("tabindex", "0");
    document.body.append(icon);
    restoreFocus(icon);
    expect(document.activeElement).toBe(icon);
  });

  it("does nothing when nothing was focused", () => {
    expect(() => restoreFocus(null)).not.toThrow();
  });
});
