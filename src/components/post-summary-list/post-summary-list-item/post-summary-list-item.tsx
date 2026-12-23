import Link from "next/link";
import { formatDate, Locale } from "@lib/format-date";

type PostRoute = `/${string}/${string}`;

export interface PostSummary {
  readonly title: string;
  readonly description: string;
  readonly permalink: string;
  readonly date: string;
  readonly lang: string;
}

function toPostRoute(permalink: string): PostRoute {
  const route = permalink.endsWith("/") ? permalink.slice(0, -1) : permalink;
  if (!/^\/[^/]+\/[^/]+$/u.test(route)) {
    throw new Error(`Invalid post permalink: ${permalink}`);
  }

  return route as PostRoute;
}

export function PostSummaryListItem({
  title,
  description,
  permalink,
  date,
  lang,
}: PostSummary) {
  const locale = lang === "tr" ? Locale.tr : Locale.en;

  return (
    <Link
      href={toPostRoute(permalink)}
      prefetch={false}
      className="group block wrap-anywhere"
    >
      <h2 className="font-serif text-2xl leading-snug tracking-tight text-pretty group-hover:text-accent group-focus-visible:text-accent">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{formatDate(date, locale)}</p>
      <p className="mt-2 text-muted">{description}</p>
    </Link>
  );
}
