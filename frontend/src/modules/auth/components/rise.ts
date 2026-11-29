import type { CSSProperties } from "react";

/** Staggered entrance: <div className="auth-rise" style={rise(2)}> (see auth.css). */
export const rise = (index: number): CSSProperties =>
  ({ "--i": index } as CSSProperties);
