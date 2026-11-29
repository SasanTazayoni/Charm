"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { WHATSAPP_URL, INSTAGRAM_URL } from "@/constants/contact";
import { OWNER_NAME } from "@/constants/site";
import { REDUCED_MOTION_QUERY } from "@/constants/media";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { FaWhatsapp, FaInstagram, FaPause, FaPlay } from "react-icons/fa";
import Divider from "@/components/Divider";

const CLOUDINARY_VIDEOS = "https://res.cloudinary.com/dfpneqsxy/video/upload";
const DELIVERY = "f_auto,q_auto,c_limit,w_1920";
const VIDEO_IDS = [
  "v1775236738/Charm/hero-video2_xkcmhn",
  "v1775236741/Charm/hero-video3_bt3ffi",
] as const;

const VIDEOS = VIDEO_IDS.map((id) => `${CLOUDINARY_VIDEOS}/${DELIVERY}/${id}.mp4`);
const POSTER = `${CLOUDINARY_VIDEOS}/so_0,${DELIVERY}/${VIDEO_IDS[0]}.jpg`;

const FADE_DURATION = 2000;
const DISPLAY_DURATION = 10000;

export default function Hero() {
  const { language } = useLanguage();
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedByVisitor, setPausedByVisitor] = useState<boolean | null>(null);
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const paused = pausedByVisitor ?? prefersReducedMotion;

  useEffect(() => {
    const videos = videoRefs.current.filter((video) => video !== null);

    if (paused) {
      videos.forEach((video) => video.pause());
      return;
    }

    videos[activeIndex]?.play().catch(() => {});

    const fadeTimer = setTimeout(() => {
      videos.forEach((video, index) => {
        if (index === activeIndex) return;
        video.pause();
        video.currentTime = 0;
      });
    }, FADE_DURATION);

    const displayTimer = setTimeout(() => {
      setActiveIndex((activeIndex + 1) % VIDEOS.length);
    }, DISPLAY_DURATION - FADE_DURATION);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(displayTimer);
    };
  }, [activeIndex, paused]);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {VIDEOS.map((videoSrc, videoIndex) => (
        <video
          key={videoSrc}
          ref={(el) => {
            videoRefs.current[videoIndex] = el;
          }}
          src={videoSrc}
          muted
          playsInline
          loop
          poster={videoIndex === 0 ? POSTER : undefined}
          preload={videoIndex === 0 ? "metadata" : "none"}
          style={{
            opacity: videoIndex === activeIndex ? 1 : 0,
            transition: `opacity ${FADE_DURATION}ms ease-in-out`,
          }}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ))}

      <div className="hero-overlay absolute inset-0 flex items-center justify-center">
        <div className="text-center px-6 text-brand-pink">
          <p className="text-lg sm:text-xl md:text-2xl font-semibold tracking-[0.3em] uppercase mb-2">
            {tr.hero.subtitle[language]}
          </p>
          <h1 className="text-[48px] sm:text-[60px] md:text-7xl font-bold tracking-wide mb-2">
            Charm
          </h1>
          <p className="text-xl sm:text-2xl md:text-3xl font-light tracking-widest mb-8">
            {OWNER_NAME}
          </p>
          <div className="mb-5 md:mb-8">
            <Divider />
          </div>
          <div className="hero-social-icons flex items-center justify-center gap-6 md:gap-8">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-link"
              aria-label="WhatsApp"
            >
              <FaWhatsapp size={40} />
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-link"
              aria-label="Instagram"
            >
              <FaInstagram size={40} />
            </a>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="hero-motion-toggle"
        onClick={() => setPausedByVisitor(!paused)}
        aria-label={paused ? tr.hero.playVideo[language] : tr.hero.pauseVideo[language]}
      >
        {paused ? <FaPlay size={14} aria-hidden="true" /> : <FaPause size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}
