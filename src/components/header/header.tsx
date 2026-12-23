import Link from "next/link";
import { ThemeSwitcher } from "~/components/theme-switcher/theme-switcher";

const HOME_ROUTE = "/en";

export enum HeaderType {
  Main = "main",
  Post = "post",
}

interface HeaderProps {
  readonly type: HeaderType;
  readonly children: React.ReactNode;
}

export function Header({ type, children }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 pt-6 md:pt-14">
      <Link
        href={HOME_ROUTE}
        className="flex min-h-11 min-w-0 items-center gap-4"
        aria-label={type === HeaderType.Post ? "back" : undefined}
      >
        {children}
      </Link>
      <ThemeSwitcher />
    </header>
  );
}
