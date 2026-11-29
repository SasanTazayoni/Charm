"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { useModalState } from "@/hooks/useModalState";
import type { Language } from "@/lib/i18n";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoClose } from "react-icons/io5";

export const MOBILE_NAV_QUERY = "(max-width: 768px)";
const MOBILE_MENU_ID = "mobile-menu";

const NAV_LINKS = [
  { id: "about", label: tr.navbar.about },
  { id: "pricing", label: tr.navbar.pricing },
  { id: "gallery", label: tr.navbar.gallery },
  { id: "contact", label: tr.navbar.contact },
] as const;

const subscribeToNothing = () => () => {};

type NavLinksProps = {
  language: Language;
  activeSection: string;
  onNavigate?: () => void;
};

function NavLinks({ language, activeSection, onNavigate }: NavLinksProps) {
  return NAV_LINKS.map(({ id, label }) => (
    <li key={id}>
      <Link
        href={`#${id}`}
        className={`nav-link ${activeSection === id ? "nav-link-active" : ""}`}
        aria-current={activeSection === id ? "location" : undefined}
        onClick={onNavigate}
      >
        {label[language]}
      </Link>
    </li>
  ));
}

export default function Navbar() {
  const [activeSection, setActiveSection] = useState<string>("");
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const {
    isOpen: isMenuOpen,
    isVisible: isMenuVisible,
    open: openMenu,
    close: closeMenu,
  } = useModalState();
  const { language } = useLanguage();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const mobileNav = window.matchMedia(MOBILE_NAV_QUERY);
    const closeOnDesktop = () => {
      if (!mobileNav.matches) closeMenu();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeMenu();
      menuButtonRef.current?.focus();
    };

    mobileNav.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      mobileNav.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen, closeMenu]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 100) setActiveSection("");
    };
    window.addEventListener("scroll", handleScroll);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          } else {
            setActiveSection((current) =>
              current === entry.target.id ? "" : current,
            );
          }
        });
      },
      { threshold: 0, rootMargin: "-30% 0px -30% 0px" },
    );

    NAV_LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const closeWhenFocusLeaves = (event: FocusEvent<HTMLElement>) => {
    if (isMenuOpen && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
  };

  return (
    <>
      <nav
        className="navbar bg-brand-green/70 backdrop-blur-sm"
        aria-label={tr.navbar.mainNavigation[language]}
        onBlur={closeWhenFocusLeaves}
      >
        <div className="navbar-logo">
          <Image src="/logo.png" alt="Charm" width={60} height={60} priority />
          <span className="navbar-brand">Charm</span>
        </div>

        <ul className="navbar-links">
          <NavLinks language={language} activeSection={activeSection} />
        </ul>

        <button
          ref={menuButtonRef}
          className="navbar-hamburger"
          onClick={() => (isMenuOpen ? closeMenu() : openMenu())}
          aria-label={isMenuOpen ? tr.navbar.closeMenu[language] : tr.navbar.openMenu[language]}
          aria-expanded={isMenuOpen}
          aria-controls={MOBILE_MENU_ID}
        >
          {isMenuOpen ? <IoClose size={28} aria-hidden="true" /> : <RxHamburgerMenu size={28} aria-hidden="true" />}
        </button>

        {isMenuOpen && (
          <ul
            id={MOBILE_MENU_ID}
            className={`navbar-mobile-menu ${isMenuVisible ? "navbar-mobile-menu-open" : ""}`}
          >
            <NavLinks language={language} activeSection={activeSection} onNavigate={closeMenu} />
          </ul>
        )}
      </nav>

      {mounted &&
        createPortal(
          <div
            className={`navbar-mobile-backdrop ${isMenuVisible ? "navbar-mobile-backdrop-visible" : ""}`}
            onClick={closeMenu}
          />,
          document.body,
        )}
    </>
  );
}
