import type { Variants } from "framer-motion";

/**
 * One easing + one viewport rule for the whole page keeps the motion language consistent.
 * This is a long, soft "ease-out-quint": it decelerates gently instead of snapping, which reads as calm and premium.
 */
export const EASE = [0.25, 0.8, 0.25, 1] as const;
export const VIEWPORT = { once: true, margin: "-80px" } as const;

/** Standard travel distances. Small on purpose: elegant motion is felt, not watched. */
export const TRAVEL = { sm: 8, md: 12, lg: 18 } as const;

/** Rise + fade. Only transform/opacity are animated, so nothing can shift layout. */
export const fadeUp = (distance: number = TRAVEL.md, duration = 0.8): Variants => ({
  hidden: { opacity: 0, y: distance },
  show: { opacity: 1, y: 0, transition: { duration, ease: EASE } },
});

/** Parent variant: children using fadeUp/etc. stagger in sequence. */
export const stagger = (gap = 0.1, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Props that make a container reveal once when scrolled into view and drive its children. */
export const revealOnView = {
  initial: "hidden",
  whileInView: "show",
  viewport: VIEWPORT,
} as const;

/**
 * Headline line entrance: a gentle "tilt up" from a slightly laid-back angle, with a short blur-to-sharp.
 * Needs transformPerspective, which is included so it works without a parent perspective.
 */
export const headlineLine: Variants = {
  hidden: { opacity: 0, y: 20, rotateX: -16, filter: "blur(6px)", transformPerspective: 900 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: "blur(0px)",
    transformPerspective: 900,
    transition: { duration: 1.1, ease: EASE },
  },
};
