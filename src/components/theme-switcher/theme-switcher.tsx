"use client";

import dynamic from "next/dynamic";

export const ThemeSwitcher = dynamic(
  () =>
    import("./theme-switcher-client").then(
      (module) => module.ThemeSwitcherClient,
    ),
  {
    ssr: false,
    loading: () => (
      <span aria-hidden="true" className="invisible size-11 shrink-0">&nbsp;</span>
    ),
  },
);
