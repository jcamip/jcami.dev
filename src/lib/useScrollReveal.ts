"use client";

import { useCallback } from "react";
import { getRevealChars, setRevealProgress } from "@/components/RevealText";

// Scroll mode: the reveal starts when the element's top reaches 90% of the
// viewport height and completes 50% of a viewport later.
const START_LINE = 0.9;
const DISTANCE = 0.5;
// Fraction of the remaining distance covered per frame, so the text eases
// toward the scroll position (same feel as the Services intro).
const SMOOTHING = 0.1;
// Intro mode: text already on screen at load plays the same sweep over time.
const INTRO_DURATION = 1600;
// View mode: share of the element that must be visible before the sweep plays.
const VIEW_THRESHOLD = 0.4;
const DEFAULT_VIEW_DURATION = 2800;

type ScrollRevealOptions = {
  // "scroll" ties progress to scroll position; "view" plays the sweep over
  // `duration` once the element is in view and resets once it fully leaves.
  // Use "view" inside scroll-snapped sections, where a snap would otherwise
  // jump through the whole reveal in a few frames.
  trigger?: "scroll" | "view";
  duration?: number;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);

/**
 * Drives the character reveal of every RevealText inside the element it is
 * attached to, in reading order. Below the fold the reveal follows scroll
 * (both ways); text already on screen when the page is shown plays once
 * over time instead, starting after the splash screen lifts. Reduced-motion
 * users get the text fully revealed.
 *
 * Returns a callback ref.
 */
export function useScrollReveal<T extends HTMLElement>({
  trigger = "scroll",
  duration = DEFAULT_VIEW_DURATION,
}: ScrollRevealOptions = {}) {
  return useCallback((root: T | null) => {
    if (!root) return;
    const chars = getRevealChars(root);
    if (!chars.length) return;
    if (trigger === "view") return playInView(root, chars, duration);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Splashscreen marks #site-content inert while it covers the page.
    const siteContent = document.getElementById("site-content");
    let frame = 0;
    let current = -1;
    let mode: "intro" | "scroll" | null = null;
    let introStart = 0;

    const scrollTarget = () => {
      const viewport = window.innerHeight;
      return clamp((viewport * START_LINE - root.getBoundingClientRect().top) / (viewport * DISTANCE));
    };

    const isOnScreen = () => {
      const rect = root.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    };

    const update = (now: number) => {
      frame = 0;
      if (reducedMotion.matches) {
        current = 1;
        setRevealProgress(chars, 1);
        return;
      }
      if (siteContent?.hasAttribute("inert")) {
        // Decide intro vs. scroll (and start any intro) only once the
        // splash has lifted — it can cover the page after this mounts.
        mode = null;
        current = -1;
        setRevealProgress(chars, 0);
        return;
      }

      if (mode === null) {
        mode = isOnScreen() && scrollTarget() >= 1 ? "intro" : "scroll";
        introStart = now;
      }

      if (mode === "intro") {
        const elapsed = clamp((now - introStart) / INTRO_DURATION);
        current = easeOutCubic(elapsed);
        setRevealProgress(chars, current);
        if (elapsed < 1) {
          frame = requestAnimationFrame(update);
        } else {
          mode = "scroll";
        }
        return;
      }

      const target = scrollTarget();
      const snap = current < 0 || Math.abs(target - current) < 0.001;
      current = snap ? target : current + (target - current) * SMOOTHING;
      setRevealProgress(chars, current);
      if (current !== target) frame = requestAnimationFrame(update);
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const splashObserver = new MutationObserver(requestUpdate);
    if (siteContent) splashObserver.observe(siteContent, { attributes: true, attributeFilter: ["inert"] });

    update(performance.now());
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    reducedMotion.addEventListener("change", requestUpdate);

    return () => {
      cancelAnimationFrame(frame);
      splashObserver.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      reducedMotion.removeEventListener("change", requestUpdate);
    };
  }, [trigger, duration]);
}

function playInView(root: HTMLElement, chars: HTMLElement[], duration: number) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const siteContent = document.getElementById("site-content");
  let frame = 0;
  let playStart: number | null = null;
  let inView = false;
  let played = false;

  const update = (now: number) => {
    frame = 0;
    if (reducedMotion.matches) {
      setRevealProgress(chars, 1);
      return;
    }
    if (!inView || siteContent?.hasAttribute("inert")) {
      if (!played) setRevealProgress(chars, 0);
      return;
    }
    if (played) return;
    playStart ??= now;
    const elapsed = clamp((now - playStart) / duration);
    setRevealProgress(chars, easeOutCubic(elapsed));
    if (elapsed < 1) {
      frame = requestAnimationFrame(update);
    } else {
      played = true;
    }
  };

  const requestUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const viewObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        // Fully out of view: reset so the sweep plays again on return.
        inView = false;
        played = false;
        playStart = null;
      } else if (entry.intersectionRatio >= VIEW_THRESHOLD) {
        inView = true;
      }
      requestUpdate();
    },
    { threshold: [0, VIEW_THRESHOLD] },
  );
  viewObserver.observe(root);

  const splashObserver = new MutationObserver(requestUpdate);
  if (siteContent) splashObserver.observe(siteContent, { attributes: true, attributeFilter: ["inert"] });

  update(performance.now());
  reducedMotion.addEventListener("change", requestUpdate);

  return () => {
    cancelAnimationFrame(frame);
    viewObserver.disconnect();
    splashObserver.disconnect();
    reducedMotion.removeEventListener("change", requestUpdate);
  };
}
