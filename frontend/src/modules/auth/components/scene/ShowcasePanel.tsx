import { Component, Suspense, lazy, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Theme } from "../../../../shared/theme/ThemeProvider";
import { useMediaQuery } from "../../../../shared/hooks/useMediaQuery";

// three.js + react-three-fiber only download when the panel actually mounts
// (desktop widths with WebGL), keeping the initial login bundle small.
const HeroScene = lazy(() => import("./HeroScene"));

type Variant = "login" | "register";

const COPY: Record<
  Variant,
  { eyebrow: string; title: string; text: string; chips: string[] }
> = {
  login: {
    eyebrow: "Cognify learning platform",
    title: "Learn with focus. Teach with clarity.",
    text: "Video lessons, assignments and progress insights — together in one calm workspace for students and teachers.",
    chips: ["Video lessons", "Progress insights", "Study planner", "Assignments"],
  },
  register: {
    eyebrow: "Join Cognify",
    title: "Start your learning journey.",
    text: "Create a student or teacher account and get a workspace built around how learning actually happens.",
    chips: ["For students", "For teachers", "Track progress"],
  },
};

function canUseWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** If the 3D chunk fails to load or WebGL crashes, fall back silently. */
class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticArt() {
  return (
    <div aria-hidden="true">
      <span className="auth-orb auth-orb--1" />
      <span className="auth-orb auth-orb--2" />
      <span className="auth-orb auth-orb--3" />
    </div>
  );
}

interface ShowcasePanelProps {
  theme: Theme;
  variant: Variant;
}

export default function ShowcasePanel({ theme, variant }: ShowcasePanelProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [webgl] = useState(canUseWebGL);
  const copy = COPY[variant];

  return (
    <div className="auth-showcase">
      <div className="auth-showcase-canvas" aria-hidden="true">
        {isDesktop && webgl ? (
          <SceneBoundary fallback={<StaticArt />}>
            <Suspense fallback={null}>
              <HeroScene theme={theme} variant={variant} reducedMotion={reducedMotion} />
            </Suspense>
          </SceneBoundary>
        ) : (
          <StaticArt />
        )}
      </div>

      <div className="auth-showcase-copy">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={variant}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <p className="auth-eyebrow">{copy.eyebrow}</p>
            <h2 className="auth-showcase-title">{copy.title}</h2>
            <p className="auth-showcase-text">{copy.text}</p>
            <div className="auth-chips">
              {copy.chips.map((c) => (
                <span key={c} className="auth-chip">
                  {c}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
