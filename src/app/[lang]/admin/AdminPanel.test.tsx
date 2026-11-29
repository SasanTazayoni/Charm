import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import AdminPanel from "./AdminPanel";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { MAX_UPLOAD_BYTES } from "@/constants/upload";
import { prepareImageForUpload } from "@/lib/prepareImageForUpload";
import { jsonResponse, requestTo, stubFetch } from "@/test/fetch";
import { nth } from "@/test/nth";
import type { Photo } from "@/types/photo";

const mockPush = vi.fn();

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));
vi.mock("@/lib/prepareImageForUpload", () => ({
  prepareImageForUpload: vi.fn(async (file: File) => file),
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

const STORE = "https://store.public.blob.vercel-storage.com";
const PHOTOS: [Photo, Photo] = [
  { url: `${STORE}/gallery/photo1.jpg`, pathname: "gallery/photo1.jpg" },
  { url: `${STORE}/gallery/photo2.jpg`, pathname: "gallery/photo2.jpg" },
];
const NEW_PHOTO: Photo = { url: `${STORE}/gallery/new.jpg`, pathname: "gallery/new.jpg" };

let fetchMock: ReturnType<typeof stubFetch>;

const renderPanel = (initialPhotos: Photo[] | null = PHOTOS, language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <AdminPanel initialPhotos={initialPhotos} />
    </LanguageProvider>,
  );

const jpeg = (name = "new.jpg") => new File(["content"], name, { type: "image/jpeg" });
const selectUpload = (file: File) => fireEvent.change(screen.getByTestId("upload-input"), { target: { files: [file] } });
const selectReplacement = (photoIndex: number, file: File) => {
  fireEvent.click(nth(document.querySelectorAll(".admin-replace-button"), photoIndex));
  fireEvent.change(screen.getByTestId("replace-input"), { target: { files: [file] } });
};
const openDeleteConfirmation = (photoIndex = 0) =>
  fireEvent.click(nth(document.querySelectorAll(".admin-delete-button"), photoIndex));
const statusText = () => screen.getByRole("status").textContent;

describe("AdminPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = stubFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("initial state", () => {
    it("shows the photos it was given, without a loading step", () => {
      renderPanel();
      expect(document.querySelectorAll(".admin-photo-item")).toHaveLength(2);
    });

    it("shows the empty message when there are no photos", () => {
      renderPanel([]);
      expect(screen.getByText(tr.admin.empty.English)).toBeInTheDocument();
    });

    it("explains when the photos could not be loaded", () => {
      renderPanel(null);
      expect(statusText()).toBe(tr.admin.loadError.English);
    });
  });

  describe("uploading", () => {
    it("clicking Upload opens the file picker", () => {
      renderPanel();
      const clickSpy = vi.spyOn(screen.getByTestId("upload-input"), "click");
      fireEvent.click(screen.getByText(tr.admin.upload.English));
      expect(clickSpy).toHaveBeenCalled();
    });

    it("uploads the shrunk photo, adds it to the grid and announces success", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, NEW_PHOTO));
      const shrunk = jpeg("new.jpg");
      vi.mocked(prepareImageForUpload).mockResolvedValueOnce(shrunk);
      renderPanel();

      const original = new File(["a much larger original"], "new.png", { type: "image/png" });
      selectUpload(original);

      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadSuccess.English));
      expect(prepareImageForUpload).toHaveBeenCalledWith(original);
      const request = requestTo(fetchMock, "/api/upload");
      expect(request?.method).toBe("POST");
      expect((request?.body as FormData).get("file")).toBe(shrunk);
      expect(document.querySelectorAll(".admin-photo-item")).toHaveLength(3);
    });

    it("does nothing when the picker closes without a file", () => {
      renderPanel();
      fireEvent.change(screen.getByTestId("upload-input"), { target: { files: [] } });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("disables the button and says it is uploading while a photo uploads", async () => {
      fetchMock.mockReturnValueOnce(new Promise(() => {}));
      renderPanel();
      selectUpload(jpeg());

      const button = await screen.findByRole("button", { name: tr.admin.uploading.English });
      expect(button).toBeDisabled();
    });

    it("refuses a photo that is still too large after shrinking, without uploading", async () => {
      vi.mocked(prepareImageForUpload).mockResolvedValueOnce(
        new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "huge.jpg", { type: "image/jpeg" }),
      );
      renderPanel();
      selectUpload(jpeg("huge.jpg"));

      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadErrorFileTooLarge.English));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("spots a duplicate by the cleaned-up name the server will store", async () => {
      renderPanel([{ url: `${STORE}/gallery/My-nails.jpg`, pathname: "gallery/My-nails.jpg" }]);
      selectUpload(jpeg("My nails.jpg"));

      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadErrorDuplicate.English));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      [400, "uploadErrorInvalidFile"],
      [409, "uploadErrorDuplicate"],
      [413, "uploadErrorFileTooLarge"],
      [500, "uploadError"],
    ] as const)("explains a %i response", async (status, key) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(status, { error: "nope" }));
      renderPanel();
      selectUpload(jpeg());

      await waitFor(() => expect(statusText()).toBe(tr.admin[key].English));
    });

    it("shows the generic upload error when the request cannot be sent", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      renderPanel();
      selectUpload(jpeg());

      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadError.English));
    });
  });

  describe("deleting", () => {
    it("asks for confirmation first", () => {
      renderPanel();
      openDeleteConfirmation();
      expect(document.querySelector(".admin-confirm-modal")).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("closes the confirmation from Cancel or the backdrop without deleting", async () => {
      renderPanel();
      openDeleteConfirmation();
      fireEvent.click(screen.getByText(tr.admin.cancel.English));
      await waitFor(() => expect(document.querySelector(".admin-confirm-modal")).toBeNull());

      openDeleteConfirmation();
      fireEvent.click(document.querySelector(".admin-confirm-backdrop")!);
      await waitFor(() => expect(document.querySelector(".admin-confirm-modal")).toBeNull());
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("deletes the chosen photo and announces success", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, { success: true }));
      renderPanel();
      openDeleteConfirmation(1);
      fireEvent.click(screen.getByText(tr.admin.delete.English));

      await waitFor(() => expect(statusText()).toBe(tr.admin.deleteSuccess.English));
      const request = requestTo(fetchMock, "/api/delete");
      expect(request?.method).toBe("DELETE");
      expect(request?.body).toBe(JSON.stringify({ url: PHOTOS[1].url }));
      const remaining = [...document.querySelectorAll(".admin-photo-item img")].map((img) => img.getAttribute("src"));
      expect(remaining).toEqual([PHOTOS[0].url]);
    });

    it("keeps the photo and explains when deleting fails", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(500));
      renderPanel();
      openDeleteConfirmation();
      fireEvent.click(screen.getByText(tr.admin.delete.English));

      await waitFor(() => expect(statusText()).toBe(tr.admin.deleteError.English));
      expect(document.querySelectorAll(".admin-photo-item")).toHaveLength(2);
    });

    it("deletes only once when Delete is clicked twice before the dialog closes", async () => {
      fetchMock.mockResolvedValue(jsonResponse(200, { success: true }));
      renderPanel();
      openDeleteConfirmation();
      const deleteButton = screen.getByText(tr.admin.delete.English);
      fireEvent.click(deleteButton);
      fireEvent.click(deleteButton);

      await waitFor(() => expect(statusText()).toBe(tr.admin.deleteSuccess.English));
      expect(fetchMock).toHaveBeenCalledOnce();
    });
  });

  describe("replacing", () => {
    it("clicking Replace opens the file picker", () => {
      renderPanel();
      const clickSpy = vi.spyOn(screen.getByTestId("replace-input"), "click");
      fireEvent.click(document.querySelector(".admin-replace-button")!);
      expect(clickSpy).toHaveBeenCalled();
    });

    it("does nothing when the picker closes without a file", () => {
      renderPanel();
      fireEvent.click(document.querySelector(".admin-replace-button")!);
      fireEvent.change(screen.getByTestId("replace-input"), { target: { files: [] } });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("does nothing if a file arrives without a photo being chosen first", () => {
      renderPanel();
      fireEvent.change(screen.getByTestId("replace-input"), { target: { files: [jpeg()] } });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("swaps in the new photo and announces success", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, NEW_PHOTO));
      renderPanel();
      selectReplacement(0, jpeg());

      await waitFor(() => expect(statusText()).toBe(tr.admin.replaceSuccess.English));
      const request = requestTo(fetchMock, "/api/replace");
      expect(request?.method).toBe("PUT");
      expect((request?.body as FormData).get("url")).toBe(PHOTOS[0].url);
      const sources = [...document.querySelectorAll(".admin-photo-item img")].map((img) => img.getAttribute("src"));
      expect(sources).toEqual([NEW_PHOTO.url, PHOTOS[1].url]);
    });

    it("allows replacing a photo with a file of the same name", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, { url: `${STORE}/gallery/photo1-x7k2.jpg`, pathname: "gallery/photo1-x7k2.jpg" }));
      renderPanel();
      selectReplacement(0, jpeg("photo1.jpg"));

      await waitFor(() => expect(statusText()).toBe(tr.admin.replaceSuccess.English));
    });

    it("refuses a file named like a different photo", async () => {
      renderPanel();
      selectReplacement(0, jpeg("photo2.jpg"));

      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadErrorDuplicate.English));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      [400, "uploadErrorInvalidFile"],
      [413, "uploadErrorFileTooLarge"],
      [500, "replaceError"],
    ] as const)("explains a %i response", async (status, key) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(status));
      renderPanel();
      selectReplacement(0, jpeg());

      await waitFor(() => expect(statusText()).toBe(tr.admin[key].English));
    });

    it("shows the replace error when the request cannot be sent", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      renderPanel();
      selectReplacement(0, jpeg());

      await waitFor(() => expect(statusText()).toBe(tr.admin.replaceError.English));
    });
  });

  describe("logging out", () => {
    it.each([
      ["English", "/admin/login"],
      ["Serbian", "/sr/admin/login"],
    ] as const)("sends %s admins to their login page", async (language, path) => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, { success: true }));
      renderPanel(PHOTOS, language);
      fireEvent.click(screen.getByText(tr.admin.logout[language]));

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith(path));
      expect(requestTo(fetchMock, "/api/admin/logout")?.method).toBe("POST");
    });

    it("shows an error and stays on the page when logging out fails", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      renderPanel();
      fireEvent.click(screen.getByText(tr.admin.logout.English));

      await waitFor(() => expect(statusText()).toBe(tr.admin.logoutError.English));
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("when the page is restored with Back or Forward", () => {
    const restore = (persisted = true) => fireEvent(window, new PageTransitionEvent("pageshow", { persisted }));

    it("redirects to login if the session has ended", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(401));
      renderPanel();
      restore();

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/login"));
      expect(fetchMock).toHaveBeenCalledWith("/api/admin/session", undefined);
    });

    it("keeps a still-logged-in admin on the page", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(204));
      renderPanel();
      restore();

      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("keeps the admin on the page if the check cannot reach the server", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      renderPanel();
      restore();

      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not check the session on a normal page load", () => {
      renderPanel();
      restore(false);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("in Serbian", () => {
    it("shows messages in Serbian", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(200, NEW_PHOTO)).mockResolvedValueOnce(jsonResponse(500));
      renderPanel(PHOTOS, "Serbian");

      selectUpload(jpeg());
      await waitFor(() => expect(statusText()).toBe(tr.admin.uploadSuccess.Serbian));

      openDeleteConfirmation();
      fireEvent.click(screen.getByText(tr.admin.delete.Serbian));
      await waitFor(() => expect(statusText()).toBe(tr.admin.deleteError.Serbian));
    });

    it("explains a load failure in Serbian", () => {
      renderPanel(null, "Serbian");
      expect(statusText()).toBe(tr.admin.loadError.Serbian);
    });
  });
});
