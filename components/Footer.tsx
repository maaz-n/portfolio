"use client";
/** Footer signature: the user's supplied 24 stroke paths, drawn in order
 *  by the CSS sigDraw animations in globals.css once the footer scrolls
 *  into view. This component only flips the class. */
import { useEffect, useRef } from "react";
const PATHS = [
  "M22.7889 47.3677L21.7481 30.3677",
  "M21.2889 22.8677L21.7481 30.3677",
  "M21.2889 22.8677C21.2889 19.4329 23.035 20.1981 26.3326 27.3677",
  "M26.3326 27.3677C27.8353 30.6349 29.6602 35.232 31.7889 41.3677",
  "M31.7889 41.3677C32.9556 44.5344 34.5889 44.4677 31.7889 18.8677",
  "M31.7889 18.8677C32.1223 14.5344 34.2889 13.4677 40.2889 43.8677",
  "M40.2889 43.8677C42.2889 50.2011 47.4889 53.8677 40.2889 3.86774",
  "M40.2889 3.86774C38.2889 -2.63227 22.1889 -0.0322742 3.78894 32.3677",
  "M3.78894 32.3677C-6.56361 50.5972 13.4608 59.1399 38.2889 56.8677",
  "M38.2889 56.8677C68.6209 54.0919 113.615 28.8899 118.289 14.8677",
  "M55.2889 27.8677C53.4556 23.5344 49.3889 17.9677 47.7889 30.3677",
  "M47.7889 30.3677C45.7889 45.8677 55.9952 29.3677 55.2889 27.8677",
  "M55.2889 27.8677C58.1223 30.8677 63.6889 35.5677 63.2889 30.3677",
  "M63.2889 30.3677C66.4925 26.873 68.5086 24.7352 68.6457 22.8677",
  "M68.6457 22.8677C68.7439 21.529 67.8766 20.3291 65.7889 18.8677",
  "M65.7889 18.8677C60.7889 15.3677 57.2889 27.3677 63.2889 30.3677",
  "M68.6457 22.8677C71.7889 27.8677 72.2889 33.8677 74.2889 29.3677",
  "M74.2889 29.3677C75.7889 26.3677 78.1361 23.7534 78.7889 22.8677",
  "M78.7889 22.8677C79.4418 21.9821 79.9345 21.0913 80.2889 20.0989",
  "M80.2889 20.0989C82.2889 14.4989 85.0003 15 83.5003 10.5",
  "M83.7889 10.5989C82.884 9.09888 79.1172 7.69887 71.2889 14.0989",
  "M78.7889 22.8677C77.2889 26.3677 76.2967 30.0937 85.289 24.0989",
  "M85.289 24.0989C91.289 20.0989 101.789 26.8677 90.2889 59.8677",
  "M90.2889 59.8677C78.7889 92.8677 52.7889 54.3677 111.289 12.8677"
];
export default function Footer() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      el.classList.add("sig-done"); return;
    }
    el.classList.add("sig-pending");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        el.classList.remove("sig-pending");
        el.classList.add("sig-play");
      });
    }, { threshold: 0.4, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <footer>
      <span>Designed and built by me, 2026. All rights reserved.</span>
      <span className="foot-sig" ref={ref} role="img" aria-label="Handwritten signature of Maaz">
        <svg width="120" height="74" viewBox="0 0 120 74" fill="none" aria-hidden="true">
          {PATHS.map((d, i) => (
            <path key={i} className={`sig-path sig-s${i + 1}`} pathLength={1000} d={d} />
          ))}
        </svg>
      </span>
    </footer>
  );
}
