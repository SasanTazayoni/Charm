import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import Divider from "./Divider";

describe("Divider", () => {
  it("draws a line on each side of the decorative icon", () => {
    const { container } = render(<Divider />);
    expect(container.querySelectorAll(".divider-line")).toHaveLength(2);
  });

  it("hides the decorative icon from screen readers", () => {
    const { container } = render(<Divider />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
