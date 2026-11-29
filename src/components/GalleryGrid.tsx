"use client";

import { useState } from "react";
import Image from "next/image";
import { FaInstagram } from "react-icons/fa";
import LightboxModal from "@/components/modals/LightboxModal";
import { useLanguage } from "@/context/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useModalState } from "@/hooks/useModalState";
import { translations as tr } from "@/constants/translations";
import { INSTAGRAM_URL } from "@/constants/contact";
import type { Language } from "@/lib/i18n";
import type { Photo } from "@/types/photo";

export const LIGHTBOX_DISABLED_QUERY = "(max-width: 324px)";

type SelectedPhoto = { photo: Photo; alt: string };

function photoPosition(language: Language, position: number, total: number) {
  return tr.gallery.photoPosition[language]
    .replace("{position}", String(position))
    .replace("{total}", String(total));
}

type ContentProps = {
  photos: Photo[] | null;
  language: Language;
  lightboxDisabled: boolean;
  onOpen: (selected: SelectedPhoto) => void;
};

function GalleryContent({ photos, language, lightboxDisabled, onOpen }: ContentProps) {
  if (photos === null) return <p className="gallery-empty">{tr.gallery.loadError[language]}</p>;
  if (photos.length === 0) return <p className="gallery-empty">{tr.gallery.empty[language]}</p>;

  return (
    <ul className="gallery-grid">
      {photos.map((photo, index) => {
        const position = photoPosition(language, index + 1, photos.length);
        const alt = `${tr.gallery.photoAlt[language]}, ${position}`;
        const image = (
          <span className="gallery-item-inner">
            <Image
              src={photo.url}
              alt={alt}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="gallery-image"
            />
          </span>
        );

        return (
          <li key={photo.url} className="gallery-item">
            {lightboxDisabled ? (
              image
            ) : (
              <button
                type="button"
                className="gallery-item-button"
                aria-label={`${tr.gallery.openPhotoLabel[language]} ${position}`}
                onClick={() => onOpen({ photo, alt })}
              >
                {image}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function GalleryGrid({ photos }: { photos: Photo[] | null }) {
  const { language } = useLanguage();
  const lightboxDisabled = useMediaQuery(LIGHTBOX_DISABLED_QUERY);
  const [selected, setSelected] = useState<SelectedPhoto | null>(null);
  const { isOpen, isVisible, open, close } = useModalState();

  const openLightbox = (photo: SelectedPhoto) => {
    setSelected(photo);
    open();
  };

  return (
    <section id="gallery" className="gallery-section">
      <div className="section-header">
        <h2 className="section-heading">{tr.gallery.heading[language]}</h2>
      </div>

      <GalleryContent
        photos={photos}
        language={language}
        lightboxDisabled={lightboxDisabled}
        onOpen={openLightbox}
      />

      <div className="gallery-instagram">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="gallery-instagram-link"
          aria-label="Instagram"
        >
          <FaInstagram size={24} />
        </a>
        <span className="gallery-instagram-text">{tr.gallery.instagramText[language]}</span>
      </div>

      <LightboxModal
        isOpen={isOpen}
        isVisible={isVisible}
        onClose={close}
        photo={selected?.photo ?? null}
        alt={selected?.alt ?? ""}
      />
    </section>
  );
}
