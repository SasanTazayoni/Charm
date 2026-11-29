"use client";

import { useEffect, useState, type TransitionEvent } from "react";
import { FaArrowUp } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { REDUCED_MOTION_QUERY } from "@/constants/media";

export default function ScrollToTop() {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight) {
        setVisible(true);
      } else {
        setPulsing(false);
        requestAnimationFrame(() => requestAnimationFrame(() => setVisible(false)));
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const startPulsingOnceShown = (event: TransitionEvent<HTMLButtonElement>) => {
    if (event.propertyName === "opacity" && visible) setPulsing(true);
  };

  return (
    <button
      onClick={() =>
        window.scrollTo({ top: 0, behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? "auto" : "smooth" })
      }
      onTransitionEnd={startPulsingOnceShown}
      className={[
          "scroll-to-top",
          visible && "scroll-to-top-visible",
          pulsing && "scroll-to-top-pulsing",
        ]
          .filter(Boolean)
          .join(" ")}
      aria-label={tr.scrollToTop.label[language]}
      inert={!visible}
    >
      <FaArrowUp size={20} aria-hidden="true" />
    </button>
  );
}
