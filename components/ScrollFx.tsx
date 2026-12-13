"use client";

/**
 * GSAP + ScrollTrigger (learning notes)
 * GSAP is imperative and timeline-based: you grab DOM nodes and scrub
 * animations against scroll position. That is exactly what the two
 * scroll-driven effects here need, and what Motion is awkward at:
 *  1. Horizontal section lines drawing left to right, scrubbed to
 *     scroll (progress tied to scroll position, not time).
 *  2. Annotation arrows wiping in once when Experience enters view.
 * Contrast with Motion in components/Motion.tsx, which is declarative
 * and state-driven. Same page, two mental models, each where it fits.
 * gsap.context() scopes selectors and reverts everything on unmount,
 * which is the React-safe way to use GSAP.
 */
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // 1. Section lines: scrubbed draw, clamped to the scroll range so
      //    the endpoints are guaranteed regardless of when layout settles:
      //    end <= maxScroll always (every line is 100% by the absolute
      //    bottom), and start < end always (even the last line, which sits
      //    within 0.92vh of the bottom on tall viewports — the old
      //    `Math.max(start + 1, …)` end could exceed maxScroll and was
      //    therefore unreachable). First-screenful lines are fully drawn
      //    at y = 0 (their end clamps to -1 — never 0: GSAP treats a
      //    numeric end of 0 as falsy and falls back to "max", which left
      //    the first line 84% clipped at the top), but that condition lives
      //    inside the function-based end so every refresh re-evaluates it
      //    with settled layout. The previous mount-time branch froze the
      //    decision on pre-font measurements and had no trigger, so a
      //    misclassified line stayed wrong until a lucky refresh — hence
      //    the intermittency at the top of the page.
      const maxScroll = () =>
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      gsap.utils.toArray<HTMLElement>(".section-line").forEach((line) => {
        const lineTop = () =>
          line.getBoundingClientRect().top + window.scrollY;
        const endAt = () => {
          const top = lineTop();
          const vh = window.innerHeight;
          if (top < vh) return -1;
          return Math.min(top - vh * 0.55, maxScroll());
        };

        gsap.fromTo(
          line,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            ease: "none",
            scrollTrigger: {
              start: () => Math.min(lineTop() - window.innerHeight * 0.92, endAt() - 1),
              end: endAt,
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
      ScrollTrigger.refresh();

      // 2. Annotation arrows: one-time wipe, text stays static.
      //    Triggers are tuned to fire while the user is actually looking
      //    at Experience (the old shared "top 75%" fired while SmilePerks
      //    was still peeking in from the bio, so the wipe played unseen):
      //    the left arrow fires when the section top reaches the upper
      //    third (SmilePerks row in view); the right arrows have their own
      //    trigger on their note entering lower down, plus a small delay
      //    in case both enter view together (fast scroll / mid-page load).
      gsap
        .timeline({
          scrollTrigger: { trigger: "#work", start: "top 60%", once: true },
        })
        .fromTo(
          ".proud-arrow",
          { clipPath: "inset(-20% 100% -20% -20%)" },
          { clipPath: "inset(-20% -6% -20% -20%)", duration: 0.8, ease: "power2.out" },
          0
        );
      gsap
        .timeline({
          scrollTrigger: { trigger: ".own-note", start: "top 70%", once: true },
        })
        .fromTo(
          ".own-arrows",
          { clipPath: "inset(-6% -6% -6% 100%)" },
          { clipPath: "inset(-6% -6% -6% -6%)", duration: 0.8, ease: "power2.out" },
          0.15
        );
    });

    // Keep trigger positions honest after late layout: font swap, window
    // load, and any page-height change (e.g. the Projects list/grid toggle
    // moves every line below it). ScrollTrigger only auto-refreshes on
    // resize/load, and a single mount-time refresh races font loading —
    // that race made the top-of-page state load-dependent. The observer
    // callback is deferred through rAF so refresh() never runs inside
    // the observer callback itself (avoids ResizeObserver loop errors).
    let rafId = 0;
    const refresh = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const ro = new ResizeObserver(refresh);
    ro.observe(document.documentElement);
    if (document.body) ro.observe(document.body);
    window.addEventListener("load", refresh, { once: true });
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);
  return null;
}
