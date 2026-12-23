import type { MDXContent } from "mdx/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Children, cloneElement, isValidElement, useId, type ComponentPropsWithoutRef } from "react";
import { PostHeader } from "~/components/header/post-header/post-header";
import { Footer } from "~/components/footer/footer";
import { isLang } from "@data/posts/types";
import { getPostParams, getPostBySlug } from "@data/posts/server";

type Props = {
  readonly params: Promise<{ lang: string; slug: string }>;
};

function MarkdownTable({ children, label, ...props }: ComponentPropsWithoutRef<"table"> & { readonly label: string }) {
  const headerId = useId();
  const labelId = `${headerId}-label`;
  const sections = Children.map(children, (section) => {
    if (isValidElement<{ id?: string }>(section) && section.type === "thead") {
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
      <span hidden id={labelId}>{label}</span>
      <table {...props}>{sections}</table>
    </div>
  );
}

export function generateStaticParams() {
  return getPostParams();
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;

  if (!isLang(lang)) {
    return {};
  }

  const post = getPostBySlug(slug, lang);

  if (!post) {
    return {};
  }

  const { title, description, permalink, date } = post.frontmatter;

  return {
    title,
    description,
    alternates: {
      canonical: `https://doganozturk.dev/${lang}/${slug}/`,
      languages: {
        en: `https://doganozturk.dev/en/${slug}/`,
        tr: `https://doganozturk.dev/tr/${slug}/`,
      },
    },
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

  let Content: MDXContent;
  try {
    const mdxModule = await import(`@content/posts/${lang}/${slug}/index.mdx`);
    Content = mdxModule.default;
  } catch {
    notFound();
  }

  return (
    <>
      <PostHeader />
      <main className="mt-10 min-w-0 md:mt-14">
        <article className="prose max-w-none wrap-break-word prose-headings:font-serif prose-headings:font-normal prose-h1:text-balance prose-pre:overflow-x-auto">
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
