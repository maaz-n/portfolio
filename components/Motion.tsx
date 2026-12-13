"use client";

/**
 * MOTION (learning notes)
 * Motion is declarative and React-idiomatic: you describe the states
 * (initial / animate / exit) and Motion interpolates between them.
 * Here it owns everything driven by React state or mount:
 *  - the load blur stagger (variants + custom delay, top to bottom)
 *  - button hover/tap micro-interactions (whileHover / whileTap)
 * Scroll-driven, timeline-style work is GSAP's job instead
 * (see components/ScrollFx.tsx).
 */
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";

/** One block of the load-in blur stagger. Delay grows top to bottom. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  // Clear the filter once done: a lingering filter creates a containing
  // block that would break fixed-position children (hover preview).
  const [done, setDone] = useState(false);
  return (
    <motion.div
      className={className}
      style={done || reduce ? { filter: "none" } : undefined}
      onAnimationComplete={() => setDone(true)}
      initial={reduce ? false : { opacity: 0, filter: "blur(20px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Anchor button with Motion tap feedback; hover colour stays in CSS. */
export function MotionButton({
  href,
  children,
  className = "icon-btn",
  ariaLabel,
  external = false,
  download = false,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  download?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(download ? { download: true } : {})}
      whileHover={reduce ? undefined : { y: -1 }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      {children}
    </motion.a>
  );
}
