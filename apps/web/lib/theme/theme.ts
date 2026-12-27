import { createStoredValue } from "@/lib/utils/stored-value";

export type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const storedTheme = createStoredValue(STORAGE_KEY);

/**
 * Runs in <head> before the first paint so that the page never flashes the wrong theme.
 * It must stay in step with `applyTheme`.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${STORAGE_KEY}");document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("${DARK_QUERY}").matches))}catch(e){}`;

export function getTheme(): Theme {
  const value = storedTheme.get();
  return value === "light" || value === "dark" ? value : "system";
}

export const subscribeToTheme = storedTheme.subscribe;

function applyTheme() {
  const theme = getTheme();
  const isDark = theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", isDark);
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-transition");
  storedTheme.set(theme === "system" ? null : theme);
  applyTheme();
  window.setTimeout(() => root.classList.remove("theme-transition"), 300);
}

/** Follows theme changes made in other tabs or in the operating system. */
export function watchTheme() {
  const media = matchMedia(DARK_QUERY);
  const unsubscribe = storedTheme.subscribe(applyTheme);
  media.addEventListener("change", applyTheme);
  return () => {
    unsubscribe();
    media.removeEventListener("change", applyTheme);
  };
}
