"use client";

import Link from "next/link";
import { User, LogOut, Settings2, ChevronLeft } from "lucide-react";

const SIDEBAR_ITEMS = [
  {
    icon: User,
    label: "My Profile",
    href: "/mp/profile",
    isActive: (pathname: string) => pathname === "/mp/profile",
  },
  {
    icon: Settings2,
    label: "Preferences",
    href: "/mp/settings",
    isActive: (pathname: string) => pathname.includes("/mp/settings"),
  },
] as const;

interface ProfileSidebarProps {
  userName: string;
  isOpen: boolean;
  currentPath: string;
  onClose: () => void;
  onLogout: () => void;
}

const ProfileSidebar = ({
  userName,
  isOpen,
  currentPath,
  onClose,
  onLogout
}: ProfileSidebarProps) => {
  const sidebarClasses = `
    fixed md:relative
    md:w-[20vw] w-[260px]
    bg-gradient-to-b from-amber-50 to-amber-100
    text-amber-900 p-5
    h-full
    flex flex-col justify-between
    rounded-xl
    transition-transform duration-300
    md:translate-x-0 overflow-hidden
    ${isOpen ? "translate-x-0" : "-translate-x-full"}
    z-40
    top-0
    left-0
  `
    .replace(/\s+/g, " ")
    .trim();

  const renderSidebarItem = (item: (typeof SIDEBAR_ITEMS)[number], index: number) => {
    const isActive = item.isActive(currentPath);
    const itemClasses = `
      flex items-center gap-2 relative px-2 py-2 rounded-lg transition-colors duration-200
      ${isActive ? "bg-amber-100/60" : "hover:bg-amber-50"}
    `
      .replace(/\s+/g, " ")
      .trim();

    const content = (
      <>
        <item.icon className="size-5 flex-shrink-0" />
        <span className="text-base">{item.label}</span>
      </>
    );

    return (
      <li key={index} className={itemClasses}>
        <Link href={item.href} className="flex items-center gap-2 w-full" onClick={onClose}>
          {content}
        </Link>
      </li>
    );
  };

  return (
    <aside className="md:p-2 h-screen overflow-hidden">
      <div className={sidebarClasses}>
        {/* Header Section */}
        <div className="mt-[3.5rem] space-y-8">
          <header>
            <Link href={"/mp"} className="flex items-center gap-1 mb-2">
              <ChevronLeft className="size-5 text-amber-700" />
              <p className="text-sm text-amber-900">Back</p>
            </Link>
            <h2 className="text-xl font-medium mb-1 text-amber-800">Welcome, {userName}</h2>
            <p className="text-sm text-amber-900/70">Manage your MyPath account</p>
          </header>

          {/* Navigation */}
          <nav>
            <ul className="space-y-2">{SIDEBAR_ITEMS.map(renderSidebarItem)}</ul>
          </nav>
        </div>

        {/* Logout Section */}
        <div className="mb-6">
          <button
            onClick={onLogout}
            className="group flex w-full items-center gap-2 rounded-lg bg-amber-100/30 px-2 py-2 
                     hover:bg-amber-100 transition-colors duration-200"
            role="menuitem"
            aria-label="Log out of account"
          >
            <LogOut className="size-5 flex-shrink-0 group-hover:text-amber-700 transition-colors duration-200" />
            <span className="text-base group-hover:text-amber-700 transition-colors duration-200">
              Log Out
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default ProfileSidebar; 