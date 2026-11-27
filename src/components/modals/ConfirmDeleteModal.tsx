"use client";

import CascadeButton from "@/components/CascadeButton";
import Modal from "@/components/modals/Modal";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDeleteModal({ isOpen, isVisible, onConfirm, onCancel }: Props) {
  const { language } = useLanguage();

  return (
    <Modal
      isOpen={isOpen}
      isVisible={isVisible}
      onClose={onCancel}
      className="confirm-delete-dialog"
      labelledBy="confirm-delete-heading"
    >
      <div className="admin-confirm-modal">
        <p id="confirm-delete-heading" className="admin-confirm-text">{tr.admin.confirmDelete[language]}</p>
        <div className="admin-confirm-actions">
          <CascadeButton
            variant="pink-outline"
            className="pink-outline-button admin-confirm-cancel"
            onClick={onCancel}
          >
            {tr.admin.cancel[language]}
          </CascadeButton>
          <CascadeButton
            variant="gold"
            className="gold-button admin-confirm-delete"
            onClick={onConfirm}
          >
            {tr.admin.delete[language]}
          </CascadeButton>
        </div>
      </div>
    </Modal>
  );
}
