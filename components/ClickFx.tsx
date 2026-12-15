"use client";

/**
 * Site-wide click effect: a subtle white ripple with a few drifting
 * particles at the click point, plus a click sound (public/sounds/click.mp3).
 * Touch scrolls stay silent, only real taps trigger it.
 */
import { useEffect, useRef } from "react";

export default function ClickFx() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("/sounds/click.mp3");
    audio.preload = "auto";
    audio.volume = 0.4;
    audioRef.current = audio;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let downAt = 0;
    let downX = 0;
    let downY = 0;

    function pop() {
      try {
        const audio = audioRef.current;
        if (!audio) return;
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
      } catch {
        // Audio is decoration, never break the click.
      }
    }

    function splash(x: number, y: number) {
      pop();
      if (reduce) return;

      const glow = document.createElement("span");
      glow.className = "click-glow";
      glow.style.left = `${x}px`;
      glow.style.top = `${y}px`;
      document.body.appendChild(glow);
      glow.animate(
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 0.4 },
          { transform: "translate(-50%,-50%) scale(1.1)", opacity: 0 },
        ],
        { duration: 480, easing: "cubic-bezier(.22,.61,.36,1)" },
      ).onfinish = () => glow.remove();

      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      document.body.appendChild(ripple);
      ripple.animate(
        [
          {
            transform: "translate(-50%,-50%) scale(.2)",
            opacity: 0.58,
            offset: 0,
          },
          {
            transform: "translate(-50%,-50%) scale(.85)",
            opacity: 0.32,
            offset: 0.55,
          },
          {
            transform: "translate(-50%,-50%) scale(1.25)",
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: 620, easing: "cubic-bezier(.22,.61,.36,1)" },
      ).onfinish = () => ripple.remove();

      const count = 5 + Math.floor(Math.random() * 3); // 5-7 particles
      for (let i = 0; i < count; i++) {
        const p = document.createElement("span");
        p.className = "click-particle";
        const size = 2.5 + Math.random() * 2;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        document.body.appendChild(p);
        const angle = Math.random() * Math.PI * 2;
        const dist = 12 + Math.random() * 16; // 12-28px
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        p.animate(
          [
            { transform: "translate(-50%,-50%)", opacity: 0.85 },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`,
              opacity: 0,
            },
          ],
          {
            duration: 500 + Math.random() * 200,
            easing: "cubic-bezier(.22,.61,.36,1)",
          },
        ).onfinish = () => p.remove();
      }
    }

    function onDown(e: PointerEvent) {
      if (e.button !== 0) return;
      downAt = performance.now();
      downX = e.clientX;
      downY = e.clientY;
      if (e.pointerType === "mouse") splash(e.clientX, e.clientY);
    }

    function onUp(e: PointerEvent) {
      if (e.pointerType === "mouse") return;
      const quick = performance.now() - downAt < 300;
      const still = Math.hypot(e.clientX - downX, e.clientY - downY) < 10;
      if (quick && still) splash(e.clientX, e.clientY);
    }

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return null;
}
