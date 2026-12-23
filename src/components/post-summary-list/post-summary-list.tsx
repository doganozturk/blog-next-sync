import {
  PostSummary,
  PostSummaryListItem,
} from "./post-summary-list-item/post-summary-list-item";

interface PostSummaryListProps {
  readonly data: readonly PostSummary[];
}

export function PostSummaryList({ data }: PostSummaryListProps) {
  return (
    <section className="flex min-w-0 flex-col gap-10 md:gap-12">
      {data.map(({ title, description, permalink, date, lang }) => (
        <PostSummaryListItem
          key={permalink}
          title={title}
          description={description}
          permalink={permalink}
          date={date}
          lang={lang}
        />
      ))}
    </section>
  );
}
