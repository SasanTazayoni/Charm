"use client";

import Image from "next/image";
import { IoClose } from "react-icons/io5";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { MAX_IMAGE_DIMENSION } from "@/constants/upload";
import Modal from "@/components/modals/Modal";
import type { Photo } from "@/types/photo";

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
  photo: Photo | null;
  alt: string;
};

export default function LightboxModal({ isOpen, isVisible, onClose, photo, alt }: Props) {
  const { language } = useLanguage();

  return (
    <Modal
      isOpen={isOpen && photo !== null}
      isVisible={isVisible}
      onClose={onClose}
      className="lightbox-dialog"
      label={alt}
    >
      {photo && (
        <div className="lightbox-modal">
          <button className="lightbox-close" onClick={onClose} aria-label={tr.gallery.closeLabel[language]}>
            <IoClose size={32} className="text-brand-gold" aria-hidden="true" />
          </button>
          <Image
            src={photo.url}
            alt={alt}
            width={MAX_IMAGE_DIMENSION}
            height={MAX_IMAGE_DIMENSION}
            sizes="90vw"
            className="lightbox-image"
          />
        </div>
      )}
    </Modal>
  );
}
