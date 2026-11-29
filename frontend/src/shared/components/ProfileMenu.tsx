import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronRight, LogOut, Moon, Sun, UserCircle } from "lucide-react";
import clsx from "clsx";

import { useTheme } from "../theme/ThemeProvider";
import type { PortalRole, ProfileData } from "../layouts/useUserProfile";

import Avatar from "./Avatar";
import ProgressBar from "./ui/ProgressBar";

interface ProfileMenuProps {
  role: PortalRole;
  name: string;
  email: string;
  /** Student numbers. `undefined` means "still loading" (shows placeholders). */
  stats?: Partial<ProfileData>;
  onOpenProfile: () => void;
  onLogout: () => void;
}

const itemClass =
  "cg-focus cg-text-2 cg-hover-surface flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:text-[color:var(--cg-text)]";

function MenuItem({
  icon,
  children,
  right,
  onClick,
}: {
  icon: ReactNode;
  children: ReactNode;
  right?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={itemClass}>
      <span className="flex h-5 w-5 items-center justify-center">{icon}</span>
      <span className="flex-1">{children}</span>
      {right}
    </button>
  );
}

function StatTile({ label, value }: { label: string; value?: number }) {
  return (
    <div className="cg-surface-2 rounded-xl px-2 py-2.5 text-center">
      {value === undefined ? (
        <div className="cg-track mx-auto h-5 w-6 animate-pulse rounded" />
      ) : (
        <p className="cg-text text-lg font-bold leading-none tabular-nums">{value}</p>
      )}
      <p className="cg-text-3 mt-1.5 text-[11px]">{label}</p>
    </div>
  );
}

/**
 * The account dropdown: identity card, learning numbers (students), theme switch and logout.
 * Positioning and open/close are handled by the navbar.
 */
export default function ProfileMenu({
  role,
  name,
  email,
  stats,
  onOpenProfile,
  onLogout,
}: ProfileMenuProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const menuRef = useRef<HTMLDivElement>(null);

  const progress = Math.min(100, Math.max(0, Math.round(Number(stats?.progress ?? 0))));

  // Arrow keys / Home / End move between the menu items.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const nodes = menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]');
    const items: HTMLElement[] = nodes ? Array.from(nodes) : [];
    if (items.length === 0) return;

    const current = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;

    if (e.key === "ArrowDown") next = (current + 1) % items.length;
    else if (e.key === "ArrowUp") next = (current - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;

    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  };

  return (
    <div ref={menuRef} role="menu" aria-label="Account menu" onKeyDown={onKeyDown}>
      {/* Identity card */}
      <button
        type="button"
        role="menuitem"
        onClick={onOpenProfile}
        className="cg-focus cg-hover-surface group flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition-colors"
      >
        <Avatar name={name} size={56} className="shadow-lg shadow-indigo-500/25" />

        <span className="min-w-0 flex-1">
          <span className="cg-text block truncate text-base font-bold">{name}</span>
          <span
            className={clsx(
              "block truncate text-xs",
              email ? "cg-text-3" : "cg-text-3 italic"
            )}
          >
            {email || "Email not available"}
          </span>
          <span className="cg-gradient-soft cg-text-2 mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
            {role}
          </span>
        </span>

        <ChevronRight
          size={18}
          className="cg-text-3 shrink-0 transition-transform group-hover:translate-x-0.5"
        />
      </button>

      {/* Learning snapshot (students) */}
      {role === "student" && (
        <div className="mt-2 px-1">
          <div className="grid grid-cols-3 gap-2">
            <StatTile label="Enrolled" value={stats?.coursesEnrolled} />
            <StatTile label="In progress" value={stats?.inProgressCourses} />
            <StatTile label="Completed" value={stats?.completedCourses} />
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="cg-text-2 font-medium">Overall progress</span>
              <span className="cg-text font-semibold tabular-nums">
                {stats ? `${progress}%` : "—"}
              </span>
            </div>
            <ProgressBar value={stats ? progress : 0} label="Overall progress" />
          </div>
        </div>
      )}

      <div className="cg-border-t my-3" />

      <div className="space-y-0.5">
        <MenuItem icon={<UserCircle size={18} />} onClick={onOpenProfile}>
          My Profile
        </MenuItem>

        {/* Theme switch: stays open so the change is visible straight away. */}
        <button
          type="button"
          role="menuitemcheckbox"
          aria-checked={isDark}
          onClick={toggleTheme}
          className={itemClass}
        >
          <span className="flex h-5 w-5 items-center justify-center">
            {isDark ? <Moon size={18} /> : <Sun size={18} />}
          </span>
          <span className="flex-1">Dark mode</span>
          <span
            aria-hidden="true"
            className={clsx(
              "relative h-5 w-9 rounded-full transition-colors",
              isDark ? "cg-gradient" : "cg-track"
            )}
          >
            <span
              className={clsx(
                "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                isDark ? "left-[1.1rem]" : "left-0.5"
              )}
            />
          </span>
        </button>
      </div>

      <div className="cg-border-t my-3" />

      <button
        type="button"
        role="menuitem"
        onClick={onLogout}
        className="cg-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
      >
        <span className="flex h-5 w-5 items-center justify-center">
          <LogOut size={18} />
        </span>
        Logout
      </button>
    </div>
  );
}
