import { createStoredValue } from "@/lib/utils/stored-value";

/** "true" while the desktop sidebar is collapsed to icons. */
export const sidebarPreference = createStoredValue("sidebarCollapsed");
