const links = [
  {
    linkProps: {
      href: "mailto:doganozturk2005@gmail.com",
    },
    label: "Email",
  },
  {
    linkProps: {
      href: "https://x.com/dodothebird",
      target: "_blank",
      rel: "noopener",
    },
    label: "X",
  },
  {
    linkProps: {
      href: "https://github.com/doganozturk",
      target: "_blank",
      rel: "noopener",
    },
    label: "GitHub",
  },
  {
    linkProps: {
      href: "https://linkedin.com/in/doganozturk",
      target: "_blank",
      rel: "noopener",
    },
    label: "LinkedIn",
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto pt-20 pb-8">
      <ul className="-mx-2 flex flex-wrap">
        {links.map(({ linkProps, label }) => (
          <li key={linkProps.href}>
            <a
              {...linkProps}
              className="flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-muted hover:text-accent"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
