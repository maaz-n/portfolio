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
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 0.18 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
        ],
        { duration: 420, easing: "cubic-bezier(.22,.61,.36,1)" }
      ).onfinish = () => glow.remove();

      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      document.body.appendChild(ripple);
      ripple.animate(
        [
          { transform: "translate(-50%,-50%) scale(.25)", opacity: 0.22 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
        ],
        { duration: 520, easing: "cubic-bezier(.22,.61,.36,1)" }
      ).onfinish = () => ripple.remove();

      const count = 4 + Math.floor(Math.random() * 2); // 4-5 particles
      for (let i = 0; i < count; i++) {
        const p = document.createElement("span");
        p.className = "click-particle";
        const size = 2 + Math.random() * 1.5;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        document.body.appendChild(p);
        const angle = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * 12; // 10-22px
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        p.animate(
          [
            { transform: "translate(-50%,-50%)", opacity: 0.55 },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`,
              opacity: 0,
            },
          ],
          { duration: 480 + Math.random() * 160, easing: "cubic-bezier(.22,.61,.36,1)" }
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
