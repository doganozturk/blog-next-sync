import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const site = "https://doganozturk.dev";
const routes = ["en", "tr"].flatMap((lang) => [
  { lang, slug: "", route: `/${lang}/` },
  ...readdirSync(`content/posts/${lang}`)
    .filter((slug) => existsSync(`content/posts/${lang}/${slug}/index.mdx`))
    .map((slug) => ({ lang, slug, route: `/${lang}/${slug}/` })),
]);

const translations = [
  ["/en/javascript-basics-hoisting/", "/tr/javascript-temelleri-hoisting/"],
  [
    "/en/understanding-decorators-through-basic-concepts-of-expressjs/",
    "/tr/decoratorleri-expressjs-temel-konseptleri-uzerinden-anlamak/",
  ],
  [
    "/en/micro-frontends-architecture-with-webpack-module-federation-part-2/",
    "/tr/webpack-module-federation-ile-micro-frontend-mimarisi-bolum-2/",
  ],
];

for (const { lang, slug, route } of routes) {
  test(`${route} renders with links to its published languages`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(route);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (slug) {
      await expect(page.locator("article h1")).toHaveText(/\S/);
      const body = page
        .locator("article p")
        .filter({ hasText: /\S/, hasNotText: /This article is also available|Bu makale İngilizce/ });
      await expect(body.first()).toBeVisible();
    }
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", site + route);
    const pair = translations.find((paths) => paths.includes(route));
    const expected = routes.filter((entry) => (pair ? pair.includes(entry.route) : entry.slug === slug));
    if (pair) expect(expected).toHaveLength(2);
    const links = await page
      .locator("head link[hreflang]")
      .evaluateAll((elements) =>
        elements.map((link) => [link.getAttribute("hreflang"), link.getAttribute("href"), link.getAttribute("rel")]),
      );
    expect(links.sort()).toEqual(expected.map((entry) => [entry.lang, site + entry.route, "alternate"]).sort());
  });
}

test("root opens the English listing", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/en/");
  await expect(page.locator("main h2").first()).toBeVisible();
});

test("the listing and manifest reference published icons", async ({ page, request }) => {
  await page.goto("/en/");
  await expect(page.locator('head link[rel="manifest"]')).toHaveAttribute("href", "/manifest.json");
  const icons = page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]');
  const paths = await icons.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(paths).toContain("/favicon/favicon-16x16.png");
  expect(paths).toContain("/favicon/favicon-32x32.png");
  expect(paths).toContain("/favicon/apple-touch-icon.png");
  const manifest = await request.get("/manifest.json");
  await expect(manifest).toBeOK();
  const data = await manifest.json();
  expect(data).toMatchObject({ icons: expect.any(Array) });
  expect(data.icons.length).toBeGreaterThan(0);
  for (const icon of data.icons) {
    expect(icon).toMatchObject({ src: expect.any(String) });
    paths.push(icon.src);
  }
  for (const path of paths) {
    if (typeof path !== "string" || !/^\/[^/]/.test(path)) throw new Error(`Expected a local icon path, got ${path}`);
    const image = await request.get(path);
    await expect(image).toBeOK();
    expect(image.headers()["content-type"]).toMatch(/^image\//);
  }
});

test("robots advertises a sitemap containing every listing and post", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  await expect(robots).toBeOK();
  const directives = (await robots.text()).split(/\r?\n/).filter((line) => line && !line.startsWith("#"));
  expect(directives).toEqual(["User-agent: *", "Allow: /", `Host: ${site}`, `Sitemap: ${site}/sitemap.xml`]);
  const sitemap = await request.get("/sitemap.xml");
  await expect(sitemap).toBeOK();
  const locations = await page.evaluate(
    (xml) => {
      const document = new DOMParser().parseFromString(xml, "application/xml");
      return Array.from(document.querySelectorAll("urlset > url > loc"), (loc) => loc.textContent);
    },
    await sitemap.text(),
  );
  expect(locations.sort()).toEqual([`${site}/`, ...routes.map(({ route }) => site + route)].sort());
});
