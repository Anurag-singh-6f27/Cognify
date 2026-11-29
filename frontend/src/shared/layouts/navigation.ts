import type { LucideIcon } from "lucide-react";

/** One entry of a role's main navigation (sidebar or top navbar). */
export interface NavItem {
  title: string;
  icon: LucideIcon;
  path: string;
  /** Render as the prominent call-to-action button instead of a plain link. */
  cta?: boolean;
  /** Extra URL prefixes that should keep this item highlighted (e.g. detail pages). */
  activePrefixes?: string[];
}
