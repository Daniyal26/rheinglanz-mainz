import type Lenis from 'lenis';

// Holds the Lenis instance when smooth scrolling is active, so other scripts
// can scroll without caring whether Lenis is running (it is off for
// prefers-reduced-motion, and absent if the motion script fails to load).
let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis) {
  lenis = instance;
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scroll an element into view below the fixed header. */
export function scrollToElement(el: HTMLElement, offset = 96) {
  if (lenis) {
    lenis.scrollTo(el, { offset: -offset });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
