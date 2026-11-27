import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { act, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal";
import { pressEscapeOn } from "@/test/dialog";

type RenderOptions = {
  isOpen?: boolean;
  isVisible?: boolean;
  onClose?: () => void;
  children?: React.ReactNode;
};

const renderModal = ({ isOpen = true, isVisible = true, onClose = vi.fn(), children }: RenderOptions = {}) =>
  render(
    <Modal isOpen={isOpen} isVisible={isVisible} onClose={onClose} className="test-dialog" label="Test dialog">
      {children ?? (
        <div>
          <p>Body text</p>
          <button>First action</button>
          <button>Second action</button>
        </div>
      )}
    </Modal>,
  );

function Harness() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open</button>
      <Modal isOpen={isOpen} isVisible={isOpen} onClose={() => setIsOpen(false)} className="test-dialog" label="Harness dialog">
        <button onClick={() => setIsOpen(false)}>Close</button>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing when closed", () => {
    renderModal({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens as a modal dialog so the rest of the page is unreachable", () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");
    renderModal();
    expect(screen.getByRole("dialog", { name: "Test dialog" })).toBeInTheDocument();
    expect(showModal).toHaveBeenCalledOnce();
  });

  it("can be named by a heading inside it", () => {
    render(
      <Modal isOpen isVisible onClose={vi.fn()} className="test-dialog" labelledBy="dialog-heading">
        <h2 id="dialog-heading">Named by heading</h2>
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Named by heading" })).toBeInTheDocument();
  });

  it("moves focus to the first focusable element inside", () => {
    renderModal();
    expect(screen.getByRole("button", { name: "First action" })).toHaveFocus();
  });

  it("leaves focus on a field marked autoFocus instead of moving it", () => {
    renderModal({
      children: (
        <div>
          <button>First action</button>
          <input aria-label="Search" autoFocus />
        </div>
      ),
    });
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
  });

  it("focuses the dialog itself when it has nothing focusable", () => {
    renderModal({ children: <p>Only text</p> });
    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("only shows the visible state when isVisible is true", () => {
    const { rerender } = renderModal({ isVisible: false });
    expect(screen.getByRole("dialog")).not.toHaveClass("modal-visible");

    rerender(
      <Modal isOpen isVisible onClose={vi.fn()} className="test-dialog" label="Test dialog">
        <button>First action</button>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("modal", "test-dialog", "modal-visible");
  });

  it("asks to close on Escape without letting the browser close it abruptly", () => {
    const onClose = vi.fn();
    renderModal({ onClose });
    const dialog = screen.getByRole("dialog");

    const notCancelled = pressEscapeOn(dialog);

    expect(onClose).toHaveBeenCalledOnce();
    expect(notCancelled).toBe(false);
    expect(dialog).toHaveAttribute("open");
  });

  it("asks to close when the backdrop is clicked, but not when the content is", async () => {
    const onClose = vi.fn();
    renderModal({ onClose });

    await userEvent.click(screen.getByText("Body text"));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("reports when the browser closes the dialog on its own", () => {
    const onClose = vi.fn();
    renderModal({ onClose });
    fireEvent(screen.getByRole("dialog"), new Event("close"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("returns focus to the button that opened it", async () => {
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open" });

    await userEvent.click(opener);
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("stays in sync when the browser closes the dialog by itself", async () => {
    const close = vi.spyOn(HTMLDialogElement.prototype, "close");
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open" });
    await userEvent.click(opener);

    act(() => (screen.getByRole("dialog") as HTMLDialogElement).close());

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(close).toHaveBeenCalledOnce();
    expect(opener).toHaveFocus();
  });

  it("closes the native dialog when it unmounts", () => {
    const close = vi.spyOn(HTMLDialogElement.prototype, "close");
    const { rerender } = renderModal();

    rerender(
      <Modal isOpen={false} isVisible={false} onClose={vi.fn()} className="test-dialog" label="Test dialog">
        <button>First action</button>
      </Modal>,
    );

    expect(close).toHaveBeenCalledOnce();
  });
});
