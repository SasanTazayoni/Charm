import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from "vitest";
import { render, act, screen, fireEvent } from "@testing-library/react";
import Hero from "./Hero";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { INSTAGRAM_URL, WHATSAPP_URL } from "@/constants/contact";
import { REDUCED_MOTION_QUERY } from "@/constants/media";
import { translations as tr } from "@/constants/translations";
import { nth } from "@/test/nth";

vi.mock("@/components/Divider", () => ({
  default: () => <div className="divider" />,
}));

const DISPLAY_DURATION = 10000;
const FADE_DURATION = 2000;

const renderHero = (language: Language = "English") => {
  const { container, unmount } = render(
    <LanguageProvider language={language}>
      <Hero />
    </LanguageProvider>,
  );
  const videos = container.querySelectorAll("video");
  return { first: nth(videos, 0), second: nth(videos, 1), videos, unmount };
};

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const toggle = (label: string) => screen.getByRole("button", { name: label });
const preferReducedMotion = () =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({
      matches: query === REDUCED_MOTION_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList,
  );

let play: Mock<() => Promise<void>>;
let pause: Mock<() => void>;

describe("Hero", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    play = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    pause = vi.fn<() => void>();
    window.HTMLMediaElement.prototype.play = play;
    window.HTMLMediaElement.prototype.pause = pause;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows two muted, looping, decorative videos", () => {
    const { videos } = renderHero();
    expect(videos).toHaveLength(2);
    videos.forEach((video) => {
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("streams the videos from Cloudinary in an automatic format and quality, capped at 1920px wide", () => {
    const { videos } = renderHero();
    videos.forEach((video) => {
      expect(video.getAttribute("src")).toMatch(/^https:\/\/res\.cloudinary\.com\/.+\/f_auto,q_auto,c_limit,w_1920\/.+\.mp4$/);
    });
  });

  it("shows a still of the first video while it loads, and only fetches the second when it is needed", () => {
    const { first, second } = renderHero();
    expect(first.getAttribute("poster")).toMatch(/\/so_0,f_auto,q_auto,c_limit,w_1920\/.+\.jpg$/);
    expect(first).toHaveAttribute("preload", "metadata");
    expect(second).not.toHaveAttribute("poster");
    expect(second).toHaveAttribute("preload", "none");
  });

  it("links to WhatsApp and Instagram in new tabs", () => {
    renderHero();
    const whatsapp = screen.getByRole("link", { name: "WhatsApp" });
    const instagram = screen.getByRole("link", { name: "Instagram" });
    expect(whatsapp).toHaveAttribute("href", WHATSAPP_URL);
    expect(instagram).toHaveAttribute("href", INSTAGRAM_URL);
    for (const link of [whatsapp, instagram]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("starts by showing and playing the first video", () => {
    const { first, second } = renderHero();
    expect(first.style.opacity).toBe("1");
    expect(second.style.opacity).toBe("0");
    expect(play.mock.contexts).toEqual([first]);
  });

  it("fades over to the next video before the first one's time is up", () => {
    const { first, second } = renderHero();
    advance(DISPLAY_DURATION - FADE_DURATION);

    expect(first.style.opacity).toBe("0");
    expect(second.style.opacity).toBe("1");
    expect(play.mock.contexts).toEqual([first, second]);
  });

  it("pauses and rewinds the previous video once the fade has finished", () => {
    const { first } = renderHero();
    advance(DISPLAY_DURATION - FADE_DURATION);
    first.currentTime = 7;
    pause.mockClear();

    advance(FADE_DURATION);

    expect(pause.mock.contexts).toEqual([first]);
    expect(first.currentTime).toBe(0);
  });

  it("loops back to the first video after the second", () => {
    const { first, second } = renderHero();
    advance(DISPLAY_DURATION);
    advance(DISPLAY_DURATION - FADE_DURATION);

    expect(second.style.opacity).toBe("0");
    expect(first.style.opacity).toBe("1");
  });

  describe("pause button", () => {
    it("pauses the videos and stops them changing", () => {
      const { first, second } = renderHero();
      fireEvent.click(toggle(tr.hero.pauseVideo.English));

      expect(pause.mock.contexts).toEqual(expect.arrayContaining([first, second]));
      expect(vi.getTimerCount()).toBe(0);
      advance(DISPLAY_DURATION * 2);
      expect(first.style.opacity).toBe("1");
      expect(toggle(tr.hero.playVideo.English)).toBeInTheDocument();
    });

    it("carries on from the same video when pressed again", () => {
      const { second } = renderHero();
      advance(DISPLAY_DURATION);
      fireEvent.click(toggle(tr.hero.pauseVideo.English));
      play.mockClear();

      fireEvent.click(toggle(tr.hero.playVideo.English));

      expect(play.mock.contexts).toEqual([second]);
      expect(second.style.opacity).toBe("1");
      expect(toggle(tr.hero.pauseVideo.English)).toBeInTheDocument();
    });

    it.each(["English", "Serbian"] as const)("is labelled in %s", (language) => {
      renderHero(language);
      fireEvent.click(toggle(tr.hero.pauseVideo[language]));
      expect(toggle(tr.hero.playVideo[language])).toBeInTheDocument();
    });
  });

  describe("for visitors who prefer reduced motion", () => {
    it("starts paused on the still image", () => {
      preferReducedMotion();
      renderHero();

      expect(play).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
      expect(toggle(tr.hero.playVideo.English)).toBeInTheDocument();
    });

    it("plays when the visitor asks for it", () => {
      preferReducedMotion();
      const { first } = renderHero();
      fireEvent.click(toggle(tr.hero.playVideo.English));

      expect(play.mock.contexts).toEqual([first]);
      expect(toggle(tr.hero.pauseVideo.English)).toBeInTheDocument();
    });
  });

  it("clears its timers when it unmounts", () => {
    const { unmount } = renderHero();
    expect(vi.getTimerCount()).toBe(2);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps going when the browser refuses to autoplay", async () => {
    play.mockRejectedValue(new Error("NotAllowedError"));
    const { second } = renderHero();
    await act(async () => { await Promise.resolve(); });
    advance(DISPLAY_DURATION - FADE_DURATION);
    expect(second.style.opacity).toBe("1");
  });
});
