import Link from "next/link";
import { ThemeSwitcher } from "~/components/theme-switcher/theme-switcher";
import type { Lang } from "@data/posts/types";

export const HeaderType = {
  Main: "main",
  Post: "post",
} as const;

export type HeaderType = (typeof HeaderType)[keyof typeof HeaderType];

interface HeaderProps {
  readonly lang: Lang;
  readonly type: HeaderType;
  readonly children: React.ReactNode;
}

export function Header({ lang, type, children }: HeaderProps) {
  return (
    <header className="mx-auto flex w-full max-w-160 items-start justify-between gap-4 pt-6 sm:pt-8 lg:pt-12">
      <Link
        href={`/${lang}`}
        className="flex min-h-11 min-w-0 items-center gap-3 sm:gap-4"
        aria-label={type === HeaderType.Post ? "back" : undefined}
      >
        {children}
      </Link>
      <ThemeSwitcher />
    </header>
  );
}
