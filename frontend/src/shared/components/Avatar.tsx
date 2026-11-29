import clsx from "clsx";

/** "Anurag Kumar" -> "AK", "Anurag1" -> "A". */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

interface AvatarProps {
  name: string;
  /** Diameter in px. */
  size?: number;
  /** Adds a ring in the surface colour (for avatars that overlap a banner). */
  bordered?: boolean;
  className?: string;
}

/** Round gradient avatar with the user's initials. */
export default function Avatar({ name, size = 40, bordered = false, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "cg-gradient cg-on-accent inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold",
        bordered && "border-4",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        ...(bordered ? { borderColor: "var(--cg-surface)" } : null),
      }}
    >
      {initials(name)}
    </span>
  );
}
