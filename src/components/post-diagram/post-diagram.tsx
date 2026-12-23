type Props = {
  readonly label: string;
  readonly children: React.ReactNode;
};

export function PostDiagram({ label, children }: Props) {
  return (
    <figure className="@container md:diagram-width">
      <figcaption className="mt-0 mb-2 @diagram:hidden">Scroll sideways to read the full diagram.</figcaption>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&_img]:my-0 [&_img]:h-auto [&_img]:w-diagram [&_img]:max-w-none dark:[&_img]:brightness-85"
      >
        {children}
      </div>
    </figure>
  );
}
