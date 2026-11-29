import type { ReactNode } from "react";

import { useApplyTheme } from "../theme/ThemeProvider";
import TopNavbar from "./TopNavbar";
import type { NavItem } from "./navigation";
import type { PortalRole, ProfileData } from "./useUserProfile";

interface DashboardLayoutProps {
  role: PortalRole;
  items: NavItem[];
  /** Optional notification bell (or any node) shown in the navbar. */
  notifications?: ReactNode;
  /** Real numbers for the My Profile card. */
  profileStats?: Partial<ProfileData>;
  /** Called when the My Profile card is opened. */
  onProfileOpen?: () => void;
  children: ReactNode;
}

/**
 * Shared page shell: sticky top navbar + centred content area, with light/dark
 * theming. Used by the Teacher Portal today; the Student Portal can adopt it by
 * passing its own `items` (see modules/teacher/components/TeacherLayout.tsx).
 */
export default function DashboardLayout({
  role,
  items,
  notifications,
  profileStats,
  onProfileOpen,
  children,
}: DashboardLayoutProps) {
  useApplyTheme();

  return (
    <div className="cg-page cg-glow min-h-screen">
      <a
        href="#main-content"
        className="cg-gradient cg-on-accent sr-only z-50 rounded-lg px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <TopNavbar
        role={role}
        items={items}
        notifications={notifications}
        profileStats={profileStats}
        onProfileOpen={onProfileOpen}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[88rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        <div className="cg-fade-up">{children}</div>
      </main>
    </div>
  );
}
