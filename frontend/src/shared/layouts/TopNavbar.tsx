import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, Plus, X } from "lucide-react";
import clsx from "clsx";

import logoMark from "../../assets/brand/logo-mark.png";

import Avatar from "../components/Avatar";
import MyProfile from "../components/MyProfile";
import ProfileMenu from "../components/ProfileMenu";
import ThemeToggle from "../components/ThemeToggle";
import { clearSession } from "../utils/session";

import type { NavItem } from "./navigation";
import { useDismiss } from "./useDismiss";
import { useUserProfile, type PortalRole, type ProfileData } from "./useUserProfile";

export interface TopNavbarProps {
  role: PortalRole;
  /** Main navigation. The item flagged `cta` becomes the call-to-action button. */
  items: NavItem[];
  /** Optional slot rendered between the CTA and the theme toggle (e.g. a notification bell). */
  notifications?: ReactNode;
  /** Real numbers for the My Profile card (overrides the placeholder zeros). */
  profileStats?: Partial<ProfileData>;
  /** Called when the My Profile card is opened (lets a layout load `profileStats` lazily). */
  onProfileOpen?: () => void;
}

export default function TopNavbar({
  role,
  items,
  notifications,
  profileStats,
  onProfileOpen,
}: TopNavbarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userName, profileData } = useUserProfile(role);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const closeProfile = useCallback(() => setProfileOpen(false), []);
  useDismiss(profileRef, profileOpen, closeProfile);

  const links = items.filter((item) => !item.cta);
  const cta = items.find((item) => item.cta);
  const homePath = links[0]?.path ?? "/";

  const isActive = (item: NavItem) =>
    pathname === item.path ||
    pathname.startsWith(`${item.path}/`) ||
    (item.activePrefixes ?? []).some((prefix) => pathname.startsWith(prefix));

  // Close any open menu when the page changes.
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const toggleProfile = () => {
    if (!profileOpen) onProfileOpen?.(); // lets the layout load the numbers shown in the menu
    setProfileOpen((open) => !open);
  };

  const openProfileModal = () => {
    setProfileOpen(false);
    setShowProfileModal(true);
    onProfileOpen?.();
  };

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  const CtaIcon = cta?.icon ?? Plus;

  return (
    <>
    <header className="cg-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 w-full max-w-[88rem] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="cg-focus cg-text-2 cg-hover-surface flex h-10 w-10 items-center justify-center rounded-xl transition-colors lg:hidden"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Brand */}
        <Link to={homePath} className="cg-focus flex shrink-0 items-center gap-2.5 rounded-lg">
          <img src={logoMark} alt="" className="h-8 w-auto" />
          <span className="cg-gradient-text text-xl font-extrabold tracking-tight">Cognify</span>
          <span className="cg-gradient-soft cg-text-2 hidden rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-block">
            {role === "teacher" ? "Teacher" : "Student"}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "cg-focus flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "cg-surface-2 cg-text" : "cg-text-2 cg-hover-surface"
                )}
              >
                <Icon size={17} className={active ? "text-cyan-500" : undefined} />
                {item.title}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {cta && (
            <Link
              to={cta.path}
              aria-label={cta.title}
              className="cg-gradient cg-on-accent cg-focus inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold shadow-lg shadow-indigo-500/25 transition hover:opacity-95 hover:shadow-indigo-500/40 sm:px-4"
            >
              <CtaIcon size={18} />
              <span className="hidden md:inline">{cta.title}</span>
            </Link>
          )}

          {notifications}

          <ThemeToggle />

          {/* Profile dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={toggleProfile}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              className="cg-focus cg-hover-surface flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5 transition-colors sm:pr-2.5"
            >
              <Avatar name={userName} size={36} className="shadow-md" />
              <span className="hidden text-left leading-tight md:block">
                <span className="cg-text block max-w-[120px] truncate text-sm font-semibold">
                  {userName}
                </span>
                <span className="cg-text-3 block text-[11px] capitalize">{role}</span>
              </span>
              <ChevronDown
                size={16}
                className={clsx("cg-text-3 hidden transition-transform md:block", profileOpen && "rotate-180")}
              />
            </button>

            {profileOpen && (
              <div className="cg-card cg-pop absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] p-3">
                <ProfileMenu
                  role={role}
                  name={userName}
                  email={profileData.email}
                  stats={role === "student" ? profileStats : undefined}
                  onOpenProfile={openProfileModal}
                  onLogout={handleLogout}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / tablet navigation panel */}
      {mobileOpen && (
        <nav aria-label="Mobile" className="cg-border-t cg-fade-up px-4 pb-4 pt-2 sm:px-6 lg:hidden">
          <ul className="mx-auto grid max-w-[88rem] gap-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors",
                      active ? "cg-gradient-soft cg-text" : "cg-text-2 cg-hover-surface"
                    )}
                  >
                    <Icon size={19} className={active ? "text-cyan-500" : undefined} />
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>

    {/* Outside <header>: its backdrop-filter would otherwise trap this fixed overlay. */}
    <MyProfile
      isOpen={showProfileModal}
      onClose={() => setShowProfileModal(false)}
      student={{ ...profileData, ...profileStats }}
      role={role}
      statsLoading={role === "student" && !profileStats}
    />
    </>
  );
}
