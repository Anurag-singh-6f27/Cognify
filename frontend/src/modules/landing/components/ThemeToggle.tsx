import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import type { ThemePreference } from "../theme/useLandingTheme";

const OPTIONS = [
  { value: "light", label: "Light", tip: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark", tip: "Dark theme", Icon: Moon },
  { value: "system", label: "System", tip: "System (matches your device)", Icon: Monitor },
] as const;

interface ThemeToggleProps {
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
}

export default function ThemeToggle({ preference, onChange }: ThemeToggleProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % OPTIONS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index + OPTIONS.length - 1) % OPTIONS.length;
    else return;
    e.preventDefault();
    onChange(OPTIONS[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Color theme" className="landing-theme-toggle">
      {OPTIONS.map(({ value, label, tip, Icon }, i) => {
        const checked = preference === value;
        return (
          <button
            key={value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={`${label} theme`}
            data-tip={tip}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(value)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            className="landing-theme-option"
          >
            <Icon size={15} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
