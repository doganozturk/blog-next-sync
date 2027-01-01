import type { MDXContent } from "mdx/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Children, cloneElement, isValidElement, useId, type ComponentPropsWithoutRef } from "react";
import { PostHeader } from "~/components/header/post-header/post-header";
import { Footer } from "~/components/footer/footer";
import { isLang, type Lang } from "@data/posts/types";
import { getAllSlugs, getPostParams, getPostBySlug } from "@data/posts/server";

type Props = {
  readonly params: Promise<{ readonly lang: string; readonly slug: string }>;
};

function MarkdownTable({ children, label, ...props }: ComponentPropsWithoutRef<"table"> & { readonly label: string }) {
  const headerId = useId();
  const labelId = `${headerId}-label`;
  const sections = Children.map(children, (section) => {
    if (isValidElement<{ readonly id?: string }>(section) && section.type === "thead") {
      return cloneElement(section, { id: headerId });
    }
    return section;
  });

  return (
    <div
      className="max-w-full overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      role="region"
      aria-labelledby={`${labelId} ${headerId}`}
      tabIndex={0}
    >
      <span hidden id={labelId}>
        {label}
      </span>
      <table {...props}>{sections}</table>
    </div>
  );
}

export function generateStaticParams() {
  return getPostParams();
}

export const dynamicParams = false;

const translatedSlugs = [
  { en: "javascript-basics-hoisting", tr: "javascript-temelleri-hoisting" },
  {
    en: "understanding-decorators-through-basic-concepts-of-expressjs",
    tr: "decoratorleri-expressjs-temel-konseptleri-uzerinden-anlamak",
  },
  {
    en: "micro-frontends-architecture-with-webpack-module-federation-part-2",
    tr: "webpack-module-federation-ile-micro-frontend-mimarisi-bolum-2",
  },
];

function postAlternates(lang: Lang, slug: string, other: Lang, available: readonly string[]) {
  const canonical = `https://doganozturk.dev/${lang}/${slug}/`;
  const translation = translatedSlugs.find((pair) => pair[lang] === slug)?.[other] ?? slug;
  const languages = { [lang]: canonical };
  if (available.includes(translation)) {
    languages[other] = `https://doganozturk.dev/${other}/${translation}/`;
  }
  return { canonical, languages };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;

  if (!isLang(lang)) {
    return {};
  }

  const post = getPostBySlug(slug, lang);

  if (!post) {
    return {};
  }

  const other = lang === "en" ? "tr" : "en";
  const { title, description, permalink, date } = post.frontmatter;

  return {
    title,
    description,
    alternates: postAlternates(lang, slug, other, getAllSlugs(other)),
    twitter: {
      card: "summary",
      site: "Doğan Öztürk | Blog",
      creator: "Doğan Öztürk",
      title,
      description,
      images: ["https://doganozturk.dev/images/avatar.jpg"],
    },
    openGraph: {
      title,
      type: "article",
      url: `https://doganozturk.dev${permalink}`,
      images: ["https://doganozturk.dev/images/avatar.jpg"],
      description,
      siteName: "doganozturk.dev",
      publishedTime: date,
      authors: ["Doğan Öztürk"],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { lang, slug } = await params;

  if (!isLang(lang)) {
    notFound();
  }

  if (!getPostBySlug(slug, lang)) notFound();
  const { default: Content }: { readonly default: MDXContent } = await import(
    `@content/posts/${lang}/${slug}/index.mdx`
  );

  return (
    <>
      <PostHeader lang={lang} />
      <main className="mt-14 min-w-0">
        <article className="prose max-w-none wrap-break-word prose-headings:font-serif prose-headings:font-normal prose-pre:overflow-x-auto">
          <Content
            components={{
              table: (props) => (
                <MarkdownTable {...props} label={lang === "tr" ? "Kaydırılabilir tablo" : "Scrollable table"} />
              ),
            }}
          />
        </article>
      </main>
      <Footer />
    </>
  );
}
