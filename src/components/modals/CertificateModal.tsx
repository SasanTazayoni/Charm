"use client";

import { IoClose } from "react-icons/io5";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import Modal from "@/components/modals/Modal";

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
};

export default function CertificateModal({ isOpen, isVisible, onClose }: Props) {
  const { language } = useLanguage();

  return (
    <Modal
      isOpen={isOpen}
      isVisible={isVisible}
      onClose={onClose}
      className="certificate-dialog"
      label={tr.about.certAlt[language]}
    >
      <div className="certificate-modal">
        <button
          className="certificate-modal-close"
          onClick={onClose}
          aria-label={tr.about.closeLabel[language]}
        >
          <IoClose size={32} aria-hidden="true" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/certificate.jpeg"
          alt={tr.about.certAlt[language]}
          className="certificate-modal-image"
        />
      </div>
    </Modal>
  );
}
