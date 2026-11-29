import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface CountUpProps {
  to: number;
  /** Turns the animated number into display text, e.g. v => `${Math.round(v)}%`. */
  format?: (value: number) => string;
  /** Start counting when true (drive this from an in-view flag). */
  start: boolean;
  duration?: number;
  delay?: number;
}

/**
 * Counts from 0 to `to`. Writes straight to the DOM node, so a 1s count causes
 * zero React re-renders. Reduced-motion users get the final value immediately.
 */
export default function CountUp({ to, format = (v) => String(Math.round(v)), start, duration = 1.2, delay = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = format(to);
      return;
    }
    if (!start) return;
    const controls = animate(0, to, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = format(v);
      },
    });
    return () => controls.stop();
    // format is intentionally excluded: callers pass inline lambdas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, reduce, to, duration, delay]);

  // Constant initial text, so React never overwrites the animated value on re-render.
  return <span ref={ref}>{format(0)}</span>;
}
