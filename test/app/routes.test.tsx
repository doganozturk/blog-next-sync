import { expect, test, mock } from "bun:test";
import type { MDXContent } from "mdx/types";
import { render, screen, within } from "@testing-library/react";
import RootPage from "../../src/app/page";
import RootLayout, { metadata } from "../../src/app/layout";
import LangLayout, { generateStaticParams as languages } from "../../src/app/[lang]/layout";
import HomePage, {
  generateMetadata as homeMetadata,
  generateStaticParams as homeParams,
} from "../../src/app/[lang]/page";
import PostPage, {
  generateMetadata as postMetadata,
  generateStaticParams as postParams,
} from "../../src/app/[lang]/[slug]/page";

test("root redirects and retains site metadata and children", () => {
  expect(RootPage).toThrow("NEXT_REDIRECT");
  expect(RootLayout({ children: "child" })).toBe("child");
  expect(String(metadata.metadataBase)).toBe("https://doganozturk.dev/");
});

test("localized routes expose supported languages and reject unknown languages", async () => {
  expect(languages()).toEqual([{ lang: "en" }, { lang: "tr" }]);
  expect(homeParams()).toEqual(languages());
  for (const lang of ["en", "tr"]) {
    const params = Promise.resolve({ lang });
    expect((await homeMetadata({ params })).alternates?.canonical).toBe(`https://doganozturk.dev/${lang}/`);
    expect(await HomePage({ params })).toBeTruthy();
    expect((await LangLayout({ params, children: "child" })).props.lang).toBe(lang);
  }
  const params = Promise.resolve({ lang: "invalid" });
  expect(await homeMetadata({ params })).toEqual({});
  await expect(HomePage({ params })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
});

test("post routes derive static metadata and reject missing content", async () => {
  const entries = postParams();
  expect(entries.length).toBeGreaterThan(0);
  const entry = entries[0]!;
  const metadata = await postMetadata({ params: Promise.resolve(entry) });
  expect(metadata.title).toBeTruthy();
  expect(metadata.alternates?.canonical).toBe(`https://doganozturk.dev/${entry.lang}/${entry.slug}/`);
  for (const lang of ["invalid", "en"]) {
    const params = Promise.resolve({ lang, slug: "missing-post-713" });
    expect(await postMetadata({ params })).toEqual({});
    await expect(PostPage({ params })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  }
});

test("post routes render the loaded document inside the article", async () => {
  await mock.module("@content/posts/en/bosphorus-metal-fest-2026/index.mdx", () => ({
    default: () => <p>Loaded post document</p>,
  }));
  const page = await PostPage({ params: Promise.resolve({ lang: "en", slug: "bosphorus-metal-fest-2026" }) });
  render(page);
  expect(within(screen.getByRole("article")).getByText("Loaded post document")).toBeInTheDocument();
});

test("post routes name focusable Markdown table regions from their headers", async () => {
  const content: MDXContent = ({ components }) => {
    const Table = components?.table;
    if (!Table || typeof Table === "string") throw new Error("Expected a Markdown table component");
    return (
      <>
        {["Column", "Status", ""].map((heading) => (
          <Table key={heading}>
            <thead>
              <tr>
                <th>{heading}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Value</td>
              </tr>
            </tbody>
          </Table>
        ))}
      </>
    );
  };

  for (const [lang, label] of [
    ["en", "Scrollable table"],
    ["tr", "Kaydırılabilir tablo"],
  ] as const) {
    const slug = "cross-platform-development-react-native-web";
    await mock.module(`@content/posts/${lang}/${slug}/index.mdx`, () => ({ default: content }));
    const page = await PostPage({ params: Promise.resolve({ lang, slug }) });
    const view = render(page);

    for (const name of [`${label} Column`, `${label} Status`, label]) {
      const region = screen.getByRole("region", { name });
      expect(region).toHaveAttribute("tabindex", "0");
      const table = within(region).getByRole("table");
      expect(within(table).getByRole("cell", { name: "Value" })).toBeInTheDocument();
    }
    view.unmount();
  }
});

test("a broken post stops the build with the module error", async () => {
  const entry = { lang: "en", slug: "amsterdam-jsnation-2019" };
  await mock.module(`@content/posts/${entry.lang}/${entry.slug}/index.mdx`, () => {
    throw new Error("post module failed");
  });
  await expect(PostPage({ params: Promise.resolve(entry) })).rejects.toThrow("post module failed");
});
