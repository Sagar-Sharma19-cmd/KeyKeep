import { Building2, FolderGit2, History, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";

interface NavigationItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** False for features that are not built yet. */
  isAvailable: boolean;
}

export const NAVIGATION_GROUPS: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, isAvailable: true },
      { href: "/organizations", label: "Organizations", icon: Building2, isAvailable: true },
      { href: "/projects", label: "Projects", icon: FolderGit2, isAvailable: true },
    ],
  },
  { label: "Security", items: [{ href: "/audit", label: "Audit logs", icon: History, isAvailable: false }] },
  { label: "Administration", items: [{ href: "/settings", label: "Settings", icon: Settings, isAvailable: false }] },
];

export const NAVIGATION = NAVIGATION_GROUPS.flatMap(({ items }) => items);

/** True for the page itself and for the pages below it. */
export function isWithin(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
