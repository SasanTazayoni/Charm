"use client";

import { IoClose } from "react-icons/io5";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import Modal from "@/components/modals/Modal";
import type { Photo } from "@/types/photo";

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
  photo: Photo | null;
};

export default function LightboxModal({ isOpen, isVisible, onClose, photo }: Props) {
  const { language } = useLanguage();

  return (
    <Modal
      isOpen={isOpen && photo !== null}
      isVisible={isVisible}
      onClose={onClose}
      className="lightbox-dialog"
      label={tr.gallery.photoAlt[language]}
    >
      <div className="lightbox-modal">
        <button className="lightbox-close" onClick={onClose} aria-label={tr.gallery.closeLabel[language]}>
          <IoClose size={32} className="text-brand-gold" aria-hidden="true" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo?.url} alt={tr.gallery.photoAlt[language]} className="lightbox-image" />
      </div>
    </Modal>
  );
}
