import { expect, test } from "@playwright/test";

const posts = [
  { slug: "how-i-built-a-software-factory", count: 5 },
  { slug: "improvements-on-my-software-factory-and-agentic-workflows", count: 2 },
] as const;

test.use({ reducedMotion: "reduce" });

for (const { slug, count } of posts) {
  test(`diagrams stay readable without widening the page in ${slug}`, async ({ page }) => {
    await page.goto(`/en/${slug}/`);
    const article = page.locator("article");
    const figures = article.locator("figure").filter({ has: page.getByRole("region") });
    await expect(figures).toHaveCount(count);

    for (const width of [1280, 390, 768, 1007, 1008, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      const column = await article.boundingBox();
      if (!column) throw new Error("Missing article");
      for (const figure of await figures.all()) {
        const region = figure.getByRole("region", { name: /.+/ });
        const image = region.getByRole("img", { name: /.+/ });
        await expect(region).toHaveAttribute("tabindex", "0");
        await expect(image).toHaveCSS("width", "960px");
        const bounds = await region.boundingBox();
        if (!bounds) throw new Error("Missing diagram region");
        expect(bounds.x + bounds.width / 2).toBeCloseTo(column.x + column.width / 2, 0);
        expect(bounds.width).toBe(width < 768 ? column.width : Math.min(960, width - 48));

        const hint = figure.getByText("Scroll sideways to read the full diagram.", { exact: true });
        await expect(hint).toBeVisible({ visible: width < 1008 });
        const ends = await region.evaluate((element) => {
          element.scrollLeft = element.scrollWidth;
          const right = element.scrollLeft;
          element.scrollLeft = 0;
          return [element.scrollLeft, right];
        });
        expect(ends).toEqual([0, 960 - bounds.width]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}
