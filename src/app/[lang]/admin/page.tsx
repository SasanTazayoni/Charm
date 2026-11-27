"use client";

import { useEffect, useRef, useState } from "react";
import { useModalState } from "@/hooks/useModalState";
import Image from "next/image";
import axios from "axios";
import { useRouter } from "next/navigation";
import { IoClose } from "react-icons/io5";
import { Loader2, ImageUp } from "lucide-react";
import CascadeButton from "@/components/CascadeButton";
import Footer from "@/components/Footer";
import ConfirmDeleteModal from "@/components/modals/ConfirmDeleteModal";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { ROUTES } from "@/constants/routes";
import { IMAGE_INPUT_ACCEPT, MAX_UPLOAD_BYTES } from "@/constants/upload";
import { fetchWithRetry } from "@/lib/fetchWithRetry";
import { localizedPath } from "@/lib/i18n";
import { toGalleryPathname } from "@/lib/galleryPath";
import { prepareImageForUpload } from "@/lib/prepareImageForUpload";
import type { Photo } from "@/types/photo";

type StatusMessage = { text: string; type: "success" | "error" } | null;

export default function AdminPage() {
  const { language } = useLanguage();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [replacingUrl, setReplacingUrl] = useState<string | null>(null);
  const { isOpen: confirmOpen, isVisible: confirmVisible, open: openConfirm, close: closeConfirm } = useModalState();
  const confirmUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetRef = useRef<string | null>(null);
  const languageRef = useRef(language);
  const router = useRouter();

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    fetchWithRetry(() => axios.get<Photo[]>("/api/photos", { timeout: 8000 }))
      .then((photosResponse) => setPhotos(photosResponse.data))
      .catch(() => setStatus({ text: tr.admin.loadError[languageRef.current], type: "error" }))
      .finally(() => setLoadingPhotos(false));
  }, []);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      axios.get("/api/admin/session").catch((error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          router.push(localizedPath(languageRef.current, ROUTES.adminLogin));
        }
      });
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [router]);

  const uploadErrorText = (error: unknown, fallback: string) => {
    const code = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (code === 400) return tr.admin.uploadErrorInvalidFile[language];
    if (code === 409) return tr.admin.uploadErrorDuplicate[language];
    if (code === 413) return tr.admin.uploadErrorFileTooLarge[language];
    return fallback;
  };

  const prepareSelectedFile = async (selectedFile: File, replacingUrl?: string) => {
    const file = await prepareImageForUpload(selectedFile);
    const pathname = toGalleryPathname(file.name);
    if (photos.some((photo) => photo.pathname === pathname && photo.url !== replacingUrl)) {
      setStatus({ text: tr.admin.uploadErrorDuplicate[language], type: "error" });
      return null;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setStatus({ text: tr.admin.uploadErrorFileTooLarge[language], type: "error" });
      return null;
    }
    return file;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setStatus(null);

    try {
      const file = await prepareSelectedFile(files[0]);
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);
      const response = await axios.post<Photo>("/api/upload", formData);
      setPhotos((prev) => [...prev, response.data]);
      setStatus({ text: tr.admin.uploadSuccess[language], type: "success" });
    } catch (error) {
      setStatus({ text: uploadErrorText(error, tr.admin.uploadError[language]), type: "error" });
    } finally {
      setUploading(false);
      fileInputRef.current!.value = "";
    }
  };

  const handleDelete = async () => {
    const url = confirmUrlRef.current;
    if (!url) return;
    setDeletingUrl(url);
    closeConfirm();
    confirmUrlRef.current = null;
    setStatus(null);
    try {
      await axios.delete("/api/delete", { data: { url } });
      setPhotos((prev) => prev.filter((photo) => photo.url !== url));
      setStatus({ text: tr.admin.deleteSuccess[language], type: "success" });
    } catch {
      setStatus({ text: tr.admin.deleteError[language], type: "error" });
    } finally {
      setDeletingUrl(null);
    }
  };

  const handleReplaceClick = (url: string) => {
    replaceTargetRef.current = url;
    replaceFileInputRef.current?.click();
  };

  const handleReplaceSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    const targetUrl = replaceTargetRef.current;
    if (!files || files.length === 0 || !targetUrl) return;

    setReplacingUrl(targetUrl);
    setStatus(null);

    try {
      const file = await prepareSelectedFile(files[0], targetUrl);
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("url", targetUrl);
      const response = await axios.put<Photo>("/api/replace", formData);
      setPhotos((prev) => prev.map((photo) => (photo.url === targetUrl ? response.data : photo)));
      setStatus({ text: tr.admin.replaceSuccess[language], type: "success" });
    } catch (error) {
      setStatus({ text: uploadErrorText(error, tr.admin.replaceError[language]), type: "error" });
    } finally {
      setReplacingUrl(null);
      replaceTargetRef.current = null;
      replaceFileInputRef.current!.value = "";
    }
  };

  const handleLogout = async () => {
    setStatus(null);
    try {
      await axios.post("/api/admin/logout");
      router.push(localizedPath(language, ROUTES.adminLogin));
    } catch {
      setStatus({ text: tr.admin.logoutError[language], type: "error" });
    }
  };

  return (
    <>
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="section-heading admin-heading">
          {tr.admin.heading[language]}
        </h1>
        <div className="admin-status" role="status">
          {status && (
            <p className={status.type === "success" ? "admin-upload-success" : "admin-upload-error"}>
              {status.text}
            </p>
          )}
        </div>
        <div className="admin-actions">
          <CascadeButton
            variant="gold"
            className="gold-button admin-upload-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? tr.admin.uploading[language] : tr.admin.upload[language]}
          </CascadeButton>
          <CascadeButton
            variant="pink-outline"
            className="pink-outline-button admin-logout-button"
            onClick={handleLogout}
          >
            {tr.admin.logout[language]}
          </CascadeButton>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_INPUT_ACCEPT}
          className="admin-file-input"
          data-testid="upload-input"
          onChange={handleUpload}
        />
        <input
          ref={replaceFileInputRef}
          type="file"
          accept={IMAGE_INPUT_ACCEPT}
          className="admin-file-input"
          data-testid="replace-input"
          onChange={handleReplaceSelect}
        />
      </div>

      {loadingPhotos ? (
        <div className="gallery-loading" role="status">
          <Loader2 size={60} className="gallery-spinner" aria-hidden="true" />
          <span className="sr-only">{tr.admin.loadingPhotos[language]}</span>
        </div>
      ) : photos.length === 0 ? (
        <p className="admin-empty">
          {tr.admin.empty[language]}
        </p>
      ) : (
        <div className="admin-grid">
          {photos.map((photo) => (
            <div key={photo.url} className="admin-photo-item">
              <Image
                src={photo.url}
                alt={tr.gallery.photoAlt[language]}
                fill
                sizes="25vw"
                className="admin-photo-image"
              />
              <div className="admin-photo-actions">
                <button
                  className="admin-replace-button"
                  onClick={() => handleReplaceClick(photo.url)}
                  disabled={replacingUrl === photo.url || deletingUrl === photo.url}
                  aria-label={tr.admin.replacePhotoLabel[language]}
                >
                  <ImageUp size={16} />
                </button>
                <button
                  className="admin-delete-button"
                  onClick={() => { confirmUrlRef.current = photo.url; openConfirm(); }}
                  disabled={deletingUrl === photo.url || replacingUrl === photo.url}
                  aria-label={tr.admin.deletePhotoLabel[language]}
                >
                  <IoClose size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={confirmOpen}
        isVisible={confirmVisible}
        onConfirm={handleDelete}
        onCancel={() => { closeConfirm(); confirmUrlRef.current = null; }}
      />
    </div>
    <Footer />
    </>
  );
}
