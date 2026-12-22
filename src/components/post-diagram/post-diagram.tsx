type Props = {
  readonly label: string;
  readonly children: React.ReactNode;
};

export function PostDiagram({ label, children }: Props) {
  return (
    <figure className="@container md:diagram-width">
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 [&_img]:my-0 [&_img]:h-auto [&_img]:w-diagram [&_img]:max-w-none"
      >
        {children}
      </div>
      <figcaption className="@diagram:hidden">Scroll sideways to read the full diagram.</figcaption>
    </figure>
  );
}
