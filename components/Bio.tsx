"use client";

/**
 * MOTION: the cycling chip is the textbook AnimatePresence case.
 * Each word is keyed; when the key changes Motion runs the old word's
 * `exit` and the new word's `initial -> animate` for you, instead of
 * hand-juggling classes and timeouts. An invisible sizer (the longest
 * word) keeps the chip width fixed so the sentence never reflows.
 */
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandX,
  IconCheck,
  IconDownload,
  IconFileText,
  IconMail,
  IconMapPin,
  IconSchool,
} from "@tabler/icons-react";
import { cycleWords, EMAIL, links } from "@/lib/data";
import { MotionButton } from "./Motion";
import SceneShader from "./SceneShader";

function CycleChip() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % cycleWords.length),
      2200,
    );
    return () => clearInterval(id);
  }, [reduce]);
  const word = cycleWords[index];
  return (
    <span className="cycle-chip" aria-hidden="true">
      {/* One hidden sizer per word: the grid cell is max-content, so it
          always sizes to the widest word and the chip never resizes. */}
      {cycleWords.map((w) => (
        <span key={w} className="cycle-sizer">
          {w}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className="cycle-word"
          initial={{ opacity: 0, y: "0.35em" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-0.35em" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Copy text with a fallback for browsers/contexts without the async clipboard. */
function legacyCopy(text: string) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export default function Bio() {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  async function copyEmail() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = legacyCopy(EMAIL);
    if (!ok) {
      // last resort: let the mail client handle it
      window.location.href = links.email;
      return;
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section className="profile">
      <SceneShader />
      <div className="avatar-row">
        <div className="avatar avatar--photo">
          <Image
            src="/images/pfp1_1_1.webp"
            alt="Profile picture of Maaz"
            width={128}
            height={128}
            priority
            draggable={false}
          />
        </div>
        <div>
          <p className="greeting">Hey there, I&apos;m</p>
          <h1 className="name">Maaz Naeem</h1>
          <p className="handle">
            <a href={links.github} target="_blank" rel="noopener noreferrer">
              @maaz-n
            </a>{" "}
            · Full-Stack Product Engineer
          </p>
        </div>
      </div>

      <ul className="bio-points">
        <li>
          I&apos;m a{" "}
          <span className="sr-only">developer, student, and philomath</span>
          <CycleChip />. I ship software and build side projects for fun.
        </li>
        <li>I have a bad habit of paying too much attention to detail.</li>
      </ul>

      <p className="currently-line">
        <span className="currently-pill">
          <span className="currently-asterisk" aria-hidden="true">
            *
          </span>
          <span className="currently-label">Right now:</span>{" "}
          <span className="currently-project">building CampusCare, my FYP</span>
        </span>
      </p>

      <div className="meta-line">
        <span className="meta-item">
          <IconMapPin size={15} /> Islamabad, Pakistan
        </span>
        <span className="meta-dot" aria-hidden="true">
          ·
        </span>
        <span className="meta-item">
          <IconSchool size={15} /> CS undergraduate
        </span>
      </div>

      <div className="icon-row">
        <MotionButton href={links.resume} download>
          <IconFileText size={14} /> Resume <IconDownload size={14} />
        </MotionButton>
        <span className="icon-sep" aria-hidden="true" />
        <MotionButton
          href={links.github}
          className="icon-btn icon-only"
          ariaLabel="GitHub"
          external
        >
          <IconBrandGithub size={18} />
        </MotionButton>
        <MotionButton
          href={links.x}
          className="icon-btn icon-only"
          ariaLabel="X"
          external
        >
          <IconBrandX size={18} />
        </MotionButton>
        <MotionButton
          href={links.linkedin}
          className="icon-btn icon-only"
          ariaLabel="LinkedIn"
          external
        >
          <IconBrandLinkedin size={18} />
        </MotionButton>
        <motion.button
          type="button"
          className="icon-btn icon-only"
          aria-label={copied ? "Email address copied" : "Copy email address"}
          title={copied ? "Copied" : `Copy ${EMAIL}`}
          onClick={copyEmail}
          whileHover={reduce ? undefined : { y: -1 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          {copied ? <IconCheck size={18} /> : <IconMail size={18} />}
        </motion.button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Email address copied to clipboard" : ""}
        </span>
      </div>
    </section>
  );
}
