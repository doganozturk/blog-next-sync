"use client";

import { useTheme } from "next-themes";

const themeOptions = ["system", "light", "dark"] as const;

type ThemeOption = (typeof themeOptions)[number];

const themePaths: Readonly<Record<ThemeOption, string>> = {
  system: "M3 4h18v13H3z M12 17v3 M8 20h8",
  light:
    "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  dark: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
};

export function ThemeSwitcherClient() {
  const { theme, setTheme } = useTheme();
  const selectedTheme: ThemeOption = theme === "light" || theme === "dark" ? theme : "system";
  const nextTheme = themeOptions[(themeOptions.indexOf(selectedTheme) + 1) % themeOptions.length];

  const toggleTheme = () => {
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      className="flex size-11 shrink-0 items-center justify-center cursor-pointer text-muted hover:text-accent"
      onClick={toggleTheme}
      aria-label={`Theme: ${selectedTheme}. Switch to ${nextTheme}`}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={themePaths[selectedTheme]} />
      </svg>
    </button>
  );
}
