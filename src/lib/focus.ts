export function restoreFocus(element: Element | null) {
  if (element instanceof HTMLElement || element instanceof SVGElement) element.focus();
}
