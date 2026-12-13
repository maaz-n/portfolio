"use client";

/**
 * MOTION: two more textbook cases.
 *  - List/Grid toggle: fade the whole list out, swap the layout at
 *    opacity 0, then fade the new layout in. The old `layout` morph
 *    warped cards between the two very different layouts; a plain
 *    fade-out/fade-in reads cleanly. The same DOM nodes stay mounted
 *    (only `data-view` flips), so images never remount or flicker.
 *  - Hover preview: useMotionValue tracks the cursor and useSpring
 *    smooths it, giving real spring physics in a few lines where the
 *    mockup hand-wrote a lerp loop. The preview only exists in List
 *    view and on fine pointers.
 *
 * Technologies: visible by default in List view; in Grid view they sit
 * behind a "Technologies Used" disclosure button (chevron) that a card
 * expands/collapses independently.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  IconExternalLink,
  IconBrandGithub,
  IconChevronDown,
  IconLayoutGrid,
  IconList,
  IconLock,
} from "@tabler/icons-react";
import { links, projects, type Project } from "@/lib/data";

type View = "list" | "grid";
const FADE_OUT_MS = 200;
// Grid view only: the 3-up row order (SmilePerks featured in the middle).
// Applied via inline `order`, which the block List layout ignores, so the
// List order (SmilePerks first) and DOM/tab order are unchanged.
const FEATURED_PROJECT = "SmilePerks";
const GRID_ORDER: Record<string, number> = { Huddle: 1, SmilePerks: 2, Scribly: 3 };

export default function Projects() {
  // `view` is the toggle's target (button active state, flips instantly);
  // `displayView` is what is actually rendered (flips at opacity 0).
  const [view, setView] = useState<View>("list");
  const [displayView, setDisplayView] = useState<View>("list");
  const [fadingOut, setFadingOut] = useState(false);
  const switchTimer = useRef<number | null>(null);
  // Grid-only tech disclosures, keyed by project name, closed by default.
  const [openTech, setOpenTech] = useState<Record<string, boolean>>({});
  const [hovered, setHovered] = useState<Project | null>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 28, mass: 0.6 });
  const wrapRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(
    () => () => {
      if (switchTimer.current !== null) window.clearTimeout(switchTimer.current);
    },
    [],
  );

  function switchView(next: View) {
    if (next === view || fadingOut) return;
    setHovered(null);
    setView(next);
    if (reduce) {
      setDisplayView(next);
      return;
    }
    setFadingOut(true);
    switchTimer.current = window.setTimeout(() => {
      switchTimer.current = null;
      setDisplayView(next);
      setFadingOut(false);
    }, FADE_OUT_MS);
  }

  function toggleTech(name: string) {
    setOpenTech((s) => ({ ...s, [name]: !s[name] }));
  }

  function onMove(e: React.MouseEvent) {
    mx.set(
      Math.min(Math.max(12, e.clientX - 190), window.innerWidth - 392)
    );
    my.set(e.clientY - 248);
  }

  return (
    <section id="projects">
      <h2 className="sec">My Projects</h2>
      <div className="proj-subrow">
        <p className="sec-sub">
          A quick overview of the major projects I&apos;ve worked on so far.
        </p>
        <div className="view-toggle" role="group" aria-label="Projects view">
          <button
            type="button"
            className={`view-btn ${view === "list" ? "is-active" : ""}`}
            onClick={() => switchView("list")}
            disabled={fadingOut}
            aria-pressed={view === "list"}
          >
            <IconList size={13} /> List
          </button>
          <button
            type="button"
            className={`view-btn ${view === "grid" ? "is-active" : ""}`}
            onClick={() => switchView("grid")}
            disabled={fadingOut}
            aria-pressed={view === "grid"}
          >
            <IconLayoutGrid size={13} /> Grid
          </button>
        </div>
      </div>

      <motion.div
        animate={{ opacity: fadingOut ? 0 : 1 }}
        transition={{
          duration: reduce ? 0 : fadingOut ? FADE_OUT_MS / 1000 : 0.3,
          ease: "easeOut",
        }}
      >
      <div
        ref={wrapRef}
        className="projects-wrap"
        data-view={displayView}
        onMouseMove={displayView === "list" && !reduce ? onMove : undefined}
        onMouseLeave={() => setHovered(null)}
      >
        {projects.map((p) => {
          const techId = `tech-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
          const techOpen = !!openTech[p.name];
          const isGrid = displayView === "grid";
          const featured = p.name === FEATURED_PROJECT;
          return (
          <article
            key={p.name}
            className={featured ? "proj proj--featured" : "proj"}
            style={{ order: GRID_ORDER[p.name] ?? 0 }}
            onMouseEnter={() => displayView === "list" && setHovered(p)}
          >
            <a
              className="proj-preview"
              href={p.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit the live ${p.name} site`}
            >
              <span className="preview-media">
                <Image
                  src={p.screenshot}
                  alt={p.screenshotAlt}
                  fill
                  sizes="(max-width: 720px) 100vw, 340px"
                />
              </span>
            </a>
            <div className="proj-content">
              <div className="proj-head">
                <h3>
                  <Image
                    className="proj-logo"
                    src={p.logo}
                    alt=""
                    width={21}
                    height={21}
                  />
                  {p.name}
                </h3>
                <span className="when">{p.when}</span>
                <span className="proj-links">
                  <a href={p.live} target="_blank" rel="noopener noreferrer">
                    <IconExternalLink size={12} /> Live
                  </a>
                  {p.repo ? (
                    <a href={p.repo} target="_blank" rel="noopener noreferrer">
                      <IconBrandGithub size={12} /> {p.repoLabel}
                    </a>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 border-2 border-[#3c3c3c] px-[6px] py-[3px] text-[11px] font-medium text-[#c6c6cd]"
                      style={{
                        background:
                          "linear-gradient(180deg,#2b2b2b 0%,#131313 100%)",
                        minHeight: 25,
                      }}
                    >
                      <IconLock size={12} /> {p.repoLabel}
                    </span>
                  )}
                </span>
              </div>
              <p>{p.description}</p>
              <div className="tech-block">
                {isGrid ? (
                  <button
                    type="button"
                    className="chips-label tech-toggle"
                    aria-expanded={techOpen}
                    aria-controls={techId}
                    onClick={() => toggleTech(p.name)}
                  >
                    Technologies Used <IconChevronDown size={14} />
                  </button>
                ) : (
                  <p className="chips-label">Technologies Used</p>
                )}
                <div
                  id={techId}
                  className="tech-collapse"
                  data-open={isGrid ? techOpen || undefined : true}
                  aria-hidden={isGrid && !techOpen ? true : undefined}
                  {...(isGrid && !techOpen ? { inert: true } : {})}
                >
                  <div className="tech-collapse-inner">
                    <div className="chips">
                      {p.tech.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
          );
        })}
        <p className="smaller-line">
          <b>Smaller stuff:</b> Alpha Notes, BadFly, Flowbit, pebble,
          agent-smith, rag-demo, asteroids, and more on{" "}
          <a href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
      </div>
      </motion.div>

      {/* Cursor-following preview, List view only. Decorative: the same
          screenshots and links live inline above. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {hovered && displayView === "list" && !reduce && (
              <motion.div
                className="exp-preview"
                style={{ x, y }}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
                aria-hidden="true"
              >
                <div
                  className="exp-preview-card"
                  style={{ opacity: 1, transform: "none" }}
                >
                  {/*<div className="exp-preview-bar">
                    <i />
                    <i />
                    <i />
                    <span className="url">{hovered.liveLabel}</span>
                  </div>*/}
                  <div className="exp-preview-media">
                    <Image
                      src={hovered.screenshot}
                      alt=""
                      fill
                      sizes="380px"
                      className="loaded"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
