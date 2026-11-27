import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { translations as tr } from "@/constants/translations";
import AdminPage from "./page";
import { LanguageProvider } from "@/context/LanguageContext";
import axios from "axios";
import { prepareImageForUpload } from "@/lib/prepareImageForUpload";
import { MAX_UPLOAD_BYTES } from "@/constants/upload";

const mockPush = vi.fn();

vi.mock("axios");
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));
vi.mock("@/components/modals/ConfirmDeleteModal", async () => {
  const { useLanguage } = await import("@/context/LanguageContext");
  const { translations: tr } = await import("@/constants/translations");
  function MockConfirmDeleteModal({ isOpen, onConfirm, onCancel }: { isOpen: boolean; isVisible: boolean; onConfirm: () => void; onCancel: () => void }) {
    const { language } = useLanguage();
    if (!isOpen) return null;
    return (
      <div className="admin-confirm-backdrop" onClick={onCancel}>
        <div className="admin-confirm-modal">
          <button onClick={onCancel}>{tr.admin.cancel[language]}</button>
          <button onClick={onConfirm}>{tr.admin.delete[language]}</button>
        </div>
      </div>
    );
  }
  return { default: MockConfirmDeleteModal };
});
vi.mock("@/lib/fetchWithRetry", () => ({
  fetchWithRetry: vi.fn((operation: () => Promise<unknown>) => operation()),
}));
vi.mock("@/lib/prepareImageForUpload", () => ({
  prepareImageForUpload: vi.fn(async (file: File) => file),
}));

const mockPhotos = [
  { url: "https://blob.vercel.com/gallery/photo1.jpg", pathname: "gallery/photo1.jpg" },
  { url: "https://blob.vercel.com/gallery/photo2.jpg", pathname: "gallery/photo2.jpg" },
];

describe("AdminPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a loading spinner initially", () => {
    vi.mocked(axios.get).mockReturnValue(new Promise(() => {}));
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    expect(container.querySelector(".gallery-spinner")).toBeTruthy();
  });

  it("shows photos after successful fetch", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => {
      expect(container.querySelectorAll(".admin-photo-item")).toHaveLength(2);
    });
  });

  it("shows error message when fetch fails", async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error("Network error"));
    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => {
      expect(screen.getByText(tr.admin.loadError.English)).toBeTruthy();
    });
  });

  it("shows empty state when no photos", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => {
      expect(screen.getByText(tr.admin.empty.English)).toBeTruthy();
    });
  });

  it("shows success message after upload", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockResolvedValue({ data: { url: "https://blob.vercel.com/gallery/test.jpg", pathname: "gallery/test.jpg" } });

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadSuccess.English)).toBeTruthy();
    });
  });

  it("does nothing when file input fires with no files", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    fireEvent.change(input, { target: { files: [] } });
    expect(screen.queryByText(tr.admin.uploadSuccess.English)).toBeNull();
  });

  it("shows the generic upload error when upload throws a non-axios error", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockRejectedValue(new Error("unexpected"));
    vi.spyOn(axios, "isAxiosError").mockReturnValue(false);

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadError.English)).toBeTruthy();
    });
  });

  it("uploads the shrunk version of the selected photo", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockResolvedValue({ data: { url: "https://blob.vercel.com/gallery/big.jpg", pathname: "gallery/big.jpg" } });
    const shrunk = new File(["small"], "big.jpg", { type: "image/jpeg" });
    vi.mocked(prepareImageForUpload).mockResolvedValueOnce(shrunk);

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const original = new File(["a much larger original"], "big.png", { type: "image/png" });
    fireEvent.change(screen.getByTestId("upload-input"), { target: { files: [original] } });

    await waitFor(() => expect(vi.mocked(axios.post)).toHaveBeenCalled());
    expect(prepareImageForUpload).toHaveBeenCalledWith(original);
    const sent = vi.mocked(axios.post).mock.calls[0][1] as FormData;
    expect(sent.get("file")).toBe(shrunk);
  });

  it("refuses a photo that is still too large after shrinking, without uploading", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(prepareImageForUpload).mockResolvedValueOnce(
      new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "huge.jpg", { type: "image/jpeg" }),
    );

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    fireEvent.change(screen.getByTestId("upload-input"), {
      target: { files: [new File(["x"], "huge.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadErrorFileTooLarge.English)).toBeTruthy();
    });
    expect(vi.mocked(axios.post)).not.toHaveBeenCalled();
  });

  it("spots a duplicate by the cleaned-up name the server will store", async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: [{ url: "https://blob.vercel.com/gallery/My-nails.jpg", pathname: "gallery/My-nails.jpg" }],
    });

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    fireEvent.change(screen.getByTestId("upload-input"), {
      target: { files: [new File(["x"], "My nails.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadErrorDuplicate.English)).toBeTruthy();
    });
    expect(vi.mocked(axios.post)).not.toHaveBeenCalled();
  });

  it("shows the duplicate error when the server reports a name clash", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockRejectedValue({ isAxiosError: true, response: { status: 409, data: {} } });
    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    fireEvent.change(screen.getByTestId("upload-input"), {
      target: { files: [new File(["x"], "test.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadErrorDuplicate.English)).toBeTruthy();
    });
  });

  it("shows invalid file type error on 400", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: {} },
    });
    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    const file = new File(["content"], "test.gif", { type: "image/gif" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadErrorInvalidFile.English)).toBeTruthy();
    });
  });

  it("shows error when uploading a file with a duplicate name", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    const file = new File(["content"], "photo1.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadErrorDuplicate.English)).toBeTruthy();
    });
    expect(vi.mocked(axios.post)).not.toHaveBeenCalled();
  });

  it("shows error message when upload fails", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockRejectedValue({
      isAxiosError: true,
      response: { status: 500, data: {} },
    });
    vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    const input = screen.getByTestId("upload-input");
    const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(tr.admin.uploadError.English)).toBeTruthy();
    });
  });

  it("shows confirm modal when delete button is clicked", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-delete-button")).toBeTruthy());

    fireEvent.click(container.querySelector(".admin-delete-button")!);
    expect(container.querySelector(".admin-confirm-modal")).toBeTruthy();
  });

  it("hides confirm modal when cancel is clicked", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));

    fireEvent.click(screen.getByText(tr.admin.cancel.English));
    await waitFor(() => {
      expect(container.querySelector(".admin-confirm-modal")).toBeNull();
    });
  });

  it("shows success message after delete", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.delete).mockResolvedValue({});

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));
    fireEvent.click(screen.getByText(tr.admin.delete.English));

    await waitFor(() => {
      expect(screen.getByText(tr.admin.deleteSuccess.English)).toBeTruthy();
    });
  });

  it("shows error message when delete fails", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.delete).mockRejectedValue(new Error("Network error"));

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));
    fireEvent.click(screen.getByText(tr.admin.delete.English));

    await waitFor(() => {
      expect(screen.getByText(tr.admin.deleteError.English)).toBeTruthy();
    });
  });

  it("clicking the upload button triggers the file input", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

    const fileInput = container.querySelector("input[type='file']") as HTMLInputElement;
    const clickSpy = vi.spyOn(fileInput, "click");
    fireEvent.click(screen.getByText(tr.admin.upload.English));
    expect(clickSpy).toHaveBeenCalled();
  });

  it("clicking the confirm backdrop dismisses the modal", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));

    fireEvent.click(container.querySelector(".admin-confirm-backdrop")!);
    await waitFor(() => {
      expect(container.querySelector(".admin-confirm-modal")).toBeNull();
    });
  });

  describe("replace photo", () => {
    it("clicking the replace button triggers the replace file input", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      const replaceInput = screen.getByTestId("replace-input") as HTMLInputElement;
      const clickSpy = vi.spyOn(replaceInput, "click");
      fireEvent.click(container.querySelector(".admin-replace-button")!);
      expect(clickSpy).toHaveBeenCalled();
    });

    it("does nothing when replace file input fires with no files", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      fireEvent.change(replaceInput, { target: { files: [] } });
      expect(vi.mocked(axios.put)).not.toHaveBeenCalled();
    });

    it("does nothing when replace file input fires without clicking replace button first", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });
      expect(vi.mocked(axios.put)).not.toHaveBeenCalled();
    });

    it("shows the replace error when replace throws a non-axios error", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockRejectedValue(new Error("unexpected"));
      vi.spyOn(axios, "isAxiosError").mockReturnValue(false);

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.replaceError.English)).toBeTruthy();
      });
    });

    it("allows replacing a photo with a file of the same name", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockResolvedValue({
        data: { url: "https://blob.vercel.com/gallery/photo1-x7k2.jpg", pathname: "gallery/photo1-x7k2.jpg" },
      });

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelectorAll(".admin-replace-button")[0]);
      fireEvent.change(screen.getByTestId("replace-input"), {
        target: { files: [new File(["edited"], "photo1.jpg", { type: "image/jpeg" })] },
      });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.replaceSuccess.English)).toBeTruthy();
      });
      const sent = vi.mocked(axios.put).mock.calls[0][1] as FormData;
      expect(sent.get("url")).toBe(mockPhotos[0].url);
    });

    it("shows success message after replace", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockResolvedValue({ data: { url: "https://blob.vercel.com/gallery/new.jpg", pathname: "gallery/new.jpg" } });

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.replaceSuccess.English)).toBeTruthy();
      });
    });

    it("shows error when replacing with a duplicate file name from another photo", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "photo2.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorDuplicate.English)).toBeTruthy();
      });
      expect(vi.mocked(axios.put)).not.toHaveBeenCalled();
    });

    it("shows error message when replace fails with 400", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockRejectedValue({ isAxiosError: true, response: { status: 400 } });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorInvalidFile.English)).toBeTruthy();
      });
    });

    it("shows error message when replace fails with 413", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockRejectedValue({ isAxiosError: true, response: { status: 413 } });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorFileTooLarge.English)).toBeTruthy();
      });
    });

    it("shows generic error message when replace fails with unexpected status", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.put).mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-replace-button")).toBeTruthy());

      fireEvent.click(container.querySelector(".admin-replace-button")!);
      const replaceInput = screen.getByTestId("replace-input");
      const file = new File(["content"], "new.jpg", { type: "image/jpeg" });
      fireEvent.change(replaceInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.replaceError.English)).toBeTruthy();
      });
    });
  });

  describe("when the page is restored with Back or Forward", () => {
    const restoreFromBackForwardCache = () =>
      fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));

    it("redirects to login if the session has ended", async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({ data: [] });
      render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

      vi.mocked(axios.get).mockRejectedValueOnce({ isAxiosError: true, response: { status: 401 } });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);
      restoreFromBackForwardCache();

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/login"));
      expect(axios.get).toHaveBeenLastCalledWith("/api/admin/session");
    });

    it("keeps a still-logged-in admin on the page", async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({ data: [] });
      render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

      vi.mocked(axios.get).mockResolvedValueOnce({ status: 204 });
      restoreFromBackForwardCache();

      await waitFor(() => expect(axios.get).toHaveBeenLastCalledWith("/api/admin/session"));
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("keeps the admin on the page if the check itself cannot reach the server", async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({ data: [] });
      render(<LanguageProvider><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

      vi.mocked(axios.get).mockRejectedValueOnce({ isAxiosError: true, response: undefined });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);
      restoreFromBackForwardCache();

      await waitFor(() => expect(axios.get).toHaveBeenLastCalledWith("/api/admin/session"));
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  it("does not redirect when pageshow fires without bfcache restore", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: false }));

    expect(mockPush).not.toHaveBeenCalled();
  });

  it("redirects to login on logout", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    vi.mocked(axios.post).mockResolvedValue({});

    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

    fireEvent.click(screen.getByText(tr.admin.logout.English));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/admin/login");
    });
  });

  it("shows an error and stays on the page when logging out fails", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    vi.mocked(axios.post).mockRejectedValue(new Error("Network error"));

    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

    fireEvent.click(screen.getByText(tr.admin.logout.English));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(tr.admin.logoutError.English);
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("disables the upload button and says it is uploading while a photo uploads", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    vi.mocked(axios.post).mockReturnValue(new Promise(() => {}));

    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.English)).toBeTruthy());

    fireEvent.change(screen.getByTestId("upload-input"), {
      target: { files: [new File(["x"], "new.jpg", { type: "image/jpeg" })] },
    });

    const button = await screen.findByRole("button", { name: tr.admin.uploading.English });
    expect(button).toBeDisabled();
  });

  it("announces status messages to screen readers", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.post).mockResolvedValue({ data: { url: "https://blob.vercel.com/gallery/new.jpg", pathname: "gallery/new.jpg" } });

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

    fireEvent.change(screen.getByTestId("upload-input"), {
      target: { files: [new File(["x"], "new.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(tr.admin.uploadSuccess.English);
    });
  });

  it("gives the loading spinner an accessible name", () => {
    vi.mocked(axios.get).mockReturnValue(new Promise(() => {}));
    render(<LanguageProvider><AdminPage /></LanguageProvider>);
    const label = screen.getByText(tr.admin.loadingPhotos.English);
    expect(label.closest('[role="status"]')).toContainElement(document.querySelector(".gallery-spinner") as HTMLElement);
  });

  it("deletes only once when Delete is clicked twice before the dialog closes", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
    vi.mocked(axios.delete).mockResolvedValue({});

    const { container } = render(<LanguageProvider><AdminPage /></LanguageProvider>);
    await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));

    const deleteButton = screen.getByText(tr.admin.delete.English);
    fireEvent.click(deleteButton);
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText(tr.admin.deleteSuccess.English)).toBeTruthy();
    });
    expect(axios.delete).toHaveBeenCalledOnce();
  });

  it("redirects to the Serbian login on logout from the Serbian admin", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: [] });
    vi.mocked(axios.post).mockResolvedValue({});

    render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
    await waitFor(() => expect(screen.getByText(tr.admin.empty.Serbian)).toBeTruthy());

    fireEvent.click(screen.getByText(tr.admin.logout.Serbian));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/sr/admin/login");
    });
  });

  describe("when language is Serbian", () => {
    it("shows Serbian error message when fetch fails", async () => {
      vi.mocked(axios.get).mockRejectedValue(new Error("Network error"));
      render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => {
        expect(screen.getByText(tr.admin.loadError.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian empty state when no photos", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: [] });
      render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => {
        expect(screen.getByText(tr.admin.empty.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian error when uploading a duplicate file name", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

      const input = screen.getByTestId("upload-input");
      const file = new File(["content"], "photo1.jpg", { type: "image/jpeg" });
      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorDuplicate.Serbian)).toBeTruthy();
      });
      expect(vi.mocked(axios.post)).not.toHaveBeenCalled();
    });

    it("shows Serbian success message after upload", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.post).mockResolvedValue({ data: { url: "https://blob.vercel.com/gallery/test.jpg", pathname: "gallery/test.jpg" } });

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

      const input = screen.getByTestId("upload-input");
      const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadSuccess.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian error message when upload fails with 400", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.post).mockRejectedValue({
        isAxiosError: true,
        response: { status: 400, data: {} },
      });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

      const input = screen.getByTestId("upload-input");
      const file = new File(["content"], "test.gif", { type: "image/gif" });
      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorInvalidFile.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian generic upload error for unexpected status", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.post).mockRejectedValue({
        isAxiosError: true,
        response: { status: 500, data: {} },
      });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

      const input = screen.getByTestId("upload-input");
      const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadError.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian error message when upload fails with 413", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.post).mockRejectedValue({
        isAxiosError: true,
        response: { status: 413, data: {} },
      });
      vi.spyOn(axios, "isAxiosError").mockReturnValue(true);

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => expect(container.querySelector(".admin-photo-item")).toBeTruthy());

      const input = screen.getByTestId("upload-input");
      const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByText(tr.admin.uploadErrorFileTooLarge.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian success message after delete", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.delete).mockResolvedValue({});

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));
      fireEvent.click(screen.getByText(tr.admin.delete.Serbian));

      await waitFor(() => {
        expect(screen.getByText(tr.admin.deleteSuccess.Serbian)).toBeTruthy();
      });
    });

    it("shows Serbian error message when delete fails", async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: mockPhotos });
      vi.mocked(axios.delete).mockRejectedValue(new Error("Network error"));

      const { container } = render(<LanguageProvider language="Serbian"><AdminPage /></LanguageProvider>);
      await waitFor(() => fireEvent.click(container.querySelector(".admin-delete-button")!));
      fireEvent.click(screen.getByText(tr.admin.delete.Serbian));

      await waitFor(() => {
        expect(screen.getByText(tr.admin.deleteError.Serbian)).toBeTruthy();
      });
    });
  });
});
