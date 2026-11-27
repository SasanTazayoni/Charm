import { fireEvent } from "@testing-library/react";

export function pressEscapeOn(dialog: HTMLElement) {
  return fireEvent(dialog, new Event("cancel", { cancelable: true }));
}
