import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { registerLenis, prefersReducedMotion } from './scroll';

gsap.registerPlugin(ScrollTrigger);

// Content is visible by default in the HTML/CSS. Every "hidden" start state
// below is set from JS right before it animates, so if this script fails to
// load, nothing stays invisible.
export function initMotion() {
  if (prefersReducedMotion()) return;

  // ── Smooth scrolling ──
  const lenis = new Lenis({ lerp: 0.1 });
  registerLenis(lenis);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Smooth-scroll for in-page anchor links (quote links are handled by the quote flow)
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]:not([data-quote])').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -80 });
      history.replaceState(null, '', url.hash);
    });
  });

  // ── Generic reveal on scroll ──
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 40 }, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      delay: Number(el.dataset.delay ?? 0),
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // ── Background video: zoom + darken as you scroll through the hero ──
  const bg = document.querySelector<HTMLElement>('[data-bg-video]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (bg && hero) {
    gsap.to(bg, {
      scale: 1.18,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.fromTo('[data-bg-shade]', { opacity: 0.45 }, {
      opacity: 0.9,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('[data-hero-content]', {
      y: -120,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  // ── Hero intro ──
  gsap.from('[data-hero-line]', {
    yPercent: 110,
    duration: 1.2,
    ease: 'power4.out',
    stagger: 0.12,
    delay: 0.15,
  });
  gsap.from('[data-hero-fade]', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.6 });

  // ── Showcase: video window with words sliding across as you scroll ──
  const showcase = document.querySelector<HTMLElement>('[data-showcase]');
  if (showcase) {
    const lines = showcase.querySelectorAll<HTMLElement>('[data-showcase-line]');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: showcase, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
    lines.forEach((line, i) => {
      tl.fromTo(line, { xPercent: i % 2 ? -30 : 30 }, { xPercent: i % 2 ? 15 : -15, ease: 'none' }, 0);
    });
    gsap.fromTo('[data-bg-shade]', { opacity: 0.9 }, {
      opacity: 0.3,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { trigger: showcase, start: 'top bottom', end: 'center center', scrub: true },
    });
  }

  // ── Service cards: staggered entry ──
  gsap.set('[data-card]', { opacity: 0, y: 60 });
  ScrollTrigger.batch('[data-card]', {
    start: 'top 90%',
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }),
  });

  // ── Process: line draws as you scroll ──
  const progress = document.querySelector('[data-process-line]');
  if (progress) {
    gsap.fromTo(progress, { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: '[data-process]', start: 'top 70%', end: 'bottom 60%', scrub: true },
    });
  }

  // ── Subtle parallax helpers ──
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.to(el, {
      yPercent: Number(el.dataset.parallax),
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}
