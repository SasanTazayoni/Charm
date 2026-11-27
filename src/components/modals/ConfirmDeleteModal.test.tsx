import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { pressEscapeOn } from "@/test/dialog";

const renderConfirm = ({
  isOpen = true,
  onConfirm = vi.fn(),
  onCancel = vi.fn(),
  language = "English" as Language,
} = {}) =>
  render(
    <LanguageProvider initialLanguage={language}>
      <ConfirmDeleteModal isOpen={isOpen} isVisible={isOpen} onConfirm={onConfirm} onCancel={onCancel} />
    </LanguageProvider>,
  );

describe("ConfirmDeleteModal", () => {
  it("renders nothing when closed", () => {
    renderConfirm({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens a dialog named by its question", () => {
    renderConfirm();
    expect(screen.getByRole("dialog", { name: tr.admin.confirmDelete.English })).toBeInTheDocument();
  });

  it("starts with focus on Cancel so Enter cannot delete by accident", () => {
    renderConfirm();
    expect(screen.getByRole("button", { name: tr.admin.cancel.English })).toHaveFocus();
  });

  it("confirms from the Delete button", async () => {
    const onConfirm = vi.fn();
    renderConfirm({ onConfirm });
    await userEvent.click(screen.getByRole("button", { name: tr.admin.delete.English }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("cancels from the Cancel button", async () => {
    const onCancel = vi.fn();
    renderConfirm({ onCancel });
    await userEvent.click(screen.getByRole("button", { name: tr.admin.cancel.English }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("cancels on Escape", () => {
    const onCancel = vi.fn();
    renderConfirm({ onCancel });
    pressEscapeOn(screen.getByRole("dialog"));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("cancels when the backdrop is clicked", async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    renderConfirm({ onCancel, onConfirm });
    await userEvent.click(screen.getByRole("dialog"));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("is shown in Serbian when the language is Serbian", () => {
    renderConfirm({ language: "Serbian" });
    expect(screen.getByRole("dialog", { name: tr.admin.confirmDelete.Serbian })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tr.admin.cancel.Serbian })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tr.admin.delete.Serbian })).toBeInTheDocument();
  });
});
