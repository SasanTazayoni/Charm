"use client";

import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import CascadeButton from "@/components/CascadeButton";
import Modal from "@/components/modals/Modal";

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
};

export default function PrivacyModal({ isOpen, isVisible, onClose }: Props) {
  const { language } = useLanguage();

  return (
    <Modal
      isOpen={isOpen}
      isVisible={isVisible}
      onClose={onClose}
      className="privacy-dialog"
      labelledBy="privacy-modal-heading"
    >
      <div className="privacy-modal">
        <h2 id="privacy-modal-heading" className="privacy-modal-heading">{tr.footer.privacyHeading[language]}</h2>
        {tr.footer.privacyBody[language].split("\n\n").map((para, i) => (
          <p key={i} className="privacy-modal-text">{para}</p>
        ))}
        <CascadeButton variant="pink-outline" className="pink-outline-button privacy-modal-close" onClick={onClose}>
          {tr.footer.privacyClose[language]}
        </CascadeButton>
      </div>
    </Modal>
  );
}
