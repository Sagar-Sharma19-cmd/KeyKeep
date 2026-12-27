"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { getTheme, setTheme, subscribeToTheme, watchTheme, type Theme } from "@/lib/theme/theme";

const OPTIONS = [
  { value: "light", label: "Light theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
  { value: "system", label: "System theme", icon: Monitor },
] as const;

export function ThemeToggle() {
  const name = useId();
  // null on the server, where the saved theme is unknown
  const theme = useSyncExternalStore<Theme | null>(subscribeToTheme, getTheme, () => null);

  useEffect(() => watchTheme(), []);

  return (
    <fieldset className="inline-flex shrink-0 rounded-md border border-border bg-card p-0.5">
      <legend className="sr-only">Theme</legend>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <label key={value} title={label} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
            className="peer sr-only"
          />
          <span className="flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
