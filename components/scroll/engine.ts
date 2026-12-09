"use client";
import Lenis from "lenis";

// One requestAnimationFrame loop for the page: Lenis advances first, then each scroll-driven section reads its own
// progress and writes styles straight onto its elements, so nothing re-renders while scrolling.
// Adapted from the Scrolltide AI Studio skill's scroll engine pattern (MIT).

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
/** Where v sits between a and b, clamped to 0..1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

type Frame = (time: number) => void;
const subscribers = new Set<Frame>();
let lenis: Lenis | null = null;
let raf = 0;
let users = 0;

/** Start the loop (smooth scrolling only without reduced motion). Returns a stop function. */
export function startScroll() {
  users += 1;
  if (users === 1) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, anchors: { offset: -96 } });
    const loop = (time: number) => {
      lenis?.raf(time);
      subscribers.forEach((fn) => fn(time));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  return () => {
    users -= 1;
    if (users > 0) return;
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll the window to y, through Lenis when it is running. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true });
  else window.scrollTo({ top: y });
}

/** Progress through a tall section whose child is position: sticky: 0 when it pins, 1 when it is about to unpin. */
export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

/** Call render(p) for one pinned section, only while it is on screen and only when its progress moved. */
export function drive(section: HTMLElement, render: (p: number) => void) {
  let last = -1;
  const fn: Frame = () => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p);
  };
  subscribers.add(fn);
  // a resize changes the layout under the same progress, so draw again
  const redraw = () => {
    last = -1;
  };
  window.addEventListener("resize", redraw);
  return () => {
    subscribers.delete(fn);
    window.removeEventListener("resize", redraw);
  };
}
