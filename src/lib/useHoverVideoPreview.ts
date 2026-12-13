"use client";

import { useCallback, useRef } from "react";

export type PreviewSources = {
  mp4: string;
  webm?: string;
  mobileMp4?: string;
};

// Start fetching a preview's metadata/first frames this far before its
// card scrolls into view, so hovering starts playback near-instantly
// without every preview downloading on page load.
const PREFETCH_MARGIN = "600px 0px";
const MOBILE_QUERY = "(max-width: 767px)";
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Only one preview plays at a time across the whole wall (e.g. keyboard
// focus on one card while the mouse rests on another).
let stopActivePreview: (() => void) | null = null;

/**
 * Hover/focus-to-play video preview, modelled on the reference Project
 * Wall: the video sits under the cover image; on pointer enter or focus it
 * plays, and only once a real frame has been painted is `data-playing` set
 * on the trigger (CSS then drops the cover instantly, so there's never a
 * blank frame). On leave/blur the video pauses and rewinds to its first
 * frame while the cover fades back over it.
 *
 * Touch-only devices and reduced-motion users keep the static cover and
 * never download the video.
 *
 * Returns a callback ref for the trigger element (the card) and a ref for
 * the <video>.
 */
export function useHoverVideoPreview({ mp4, webm, mobileMp4 }: PreviewSources) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const triggerRef = useCallback(
    (trigger: HTMLElement | null) => {
      const video = videoRef.current;
      if (!trigger || !video) return;
      if (
        !window.matchMedia(HOVER_QUERY).matches ||
        window.matchMedia(REDUCED_MOTION_QUERY).matches
      ) {
        return;
      }

      let armed = false;
      let active = false;
      let frameRequest: number | null = null;

      const arm = () => {
        if (armed) return;
        armed = true;
        const useMobile = Boolean(mobileMp4) && window.matchMedia(MOBILE_QUERY).matches;
        const sources = useMobile
          ? [{ src: mobileMp4 as string, type: "video/mp4" }]
          : [...(webm ? [{ src: webm, type: "video/webm" }] : []), { src: mp4, type: "video/mp4" }];
        video.replaceChildren(
          ...sources.map(({ src, type }) => {
            const source = document.createElement("source");
            source.src = src;
            source.type = type;
            return source;
          })
        );
        video.preload = "metadata";
        video.load();
      };

      const setPlaying = (playing: boolean) => {
        trigger.toggleAttribute("data-playing", playing);
      };

      const cancelFrame = () => {
        if (frameRequest !== null) video.cancelVideoFrameCallback(frameRequest);
        frameRequest = null;
      };

      const reveal = () => {
        frameRequest = null;
        if (active && !video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          setPlaying(true);
        }
      };

      const stop = () => {
        active = false;
        cancelFrame();
        video.pause();
        if (video.readyState > HTMLMediaElement.HAVE_NOTHING) video.currentTime = 0;
        setPlaying(false);
        if (stopActivePreview === stop) stopActivePreview = null;
      };

      const start = () => {
        if (active) return;
        if (stopActivePreview && stopActivePreview !== stop) stopActivePreview();
        stopActivePreview = stop;
        active = true;
        arm();
        video.play().catch(() => setPlaying(false));
      };

      const onPlaying = () => {
        if (!active) {
          video.pause();
          return;
        }
        cancelFrame();
        if ("requestVideoFrameCallback" in video) {
          frameRequest = video.requestVideoFrameCallback(reveal);
        } else {
          reveal();
        }
      };

      const onPointerEnter = (event: PointerEvent) => {
        if (event.pointerType === "mouse") start();
      };
      const onError = () => setPlaying(false);

      const prefetchObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            arm();
            prefetchObserver.disconnect();
          }
        },
        { rootMargin: PREFETCH_MARGIN }
      );
      const visibilityObserver = new IntersectionObserver((entries) => {
        if (active && entries.every((entry) => !entry.isIntersecting)) stop();
      });

      prefetchObserver.observe(trigger);
      visibilityObserver.observe(trigger);
      video.addEventListener("playing", onPlaying);
      video.addEventListener("error", onError, true);
      trigger.addEventListener("pointerenter", onPointerEnter);
      trigger.addEventListener("pointerleave", stop);
      trigger.addEventListener("focus", start);
      trigger.addEventListener("blur", stop);

      return () => {
        prefetchObserver.disconnect();
        visibilityObserver.disconnect();
        video.removeEventListener("playing", onPlaying);
        video.removeEventListener("error", onError, true);
        trigger.removeEventListener("pointerenter", onPointerEnter);
        trigger.removeEventListener("pointerleave", stop);
        trigger.removeEventListener("focus", start);
        trigger.removeEventListener("blur", stop);
        stop();
      };
    },
    [mp4, webm, mobileMp4]
  );

  return { triggerRef, videoRef };
}
