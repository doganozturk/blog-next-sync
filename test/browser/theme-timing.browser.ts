import { expect, test } from "@playwright/test";

for (const lang of ["en", "tr"]) {
  test(`${lang} theme colors share one fade through control and system changes`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto(`/${lang}/`);
    const control = page.getByRole("button", { name: /Theme:/ });
    await expect(control).toHaveAccessibleName("Theme: light. Switch to dark", { timeout: 10000 });

    // Color timing must also stay synchronized while a pointer rests on a control.
    await page.locator("footer a").last().hover();
    const checkFade = async (change: () => Promise<unknown>, effectiveTheme: "light" | "dark") => {
      const fade = await page.evaluateHandle(() => {
        const root = document.documentElement;
        const changed = new Promise<void>((resolve) => {
          const observer = new MutationObserver(() => {
            observer.disconnect();
            resolve();
          });
          observer.observe(root, { attributes: true, attributeFilter: ["class"] });
        });
        const result = changed.then(async () => {
          const animations = root.getAnimations().filter((animation) => animation instanceof CSSTransition);
          // Freeze before yielding. A busy frame can outlast the entire fade.
          for (const animation of animations) {
            if (animation.playState !== "running" || animation.playbackRate !== 1) {
              throw new Error(`Expected ${animation.transitionProperty} to be running at normal speed`);
            }
            animation.pause();
          }
          await Promise.all(animations.map((animation) => animation.ready));
          // Advance by the same amount so any skew between transitions survives.
          for (const animation of animations) {
            if (typeof animation.currentTime !== "number") throw new Error("Missing fade time");
            animation.currentTime += 150;
          }
          const transitions = animations.map((animation) => ({
            timing: {
              duration: animation.effect!.getTiming().duration,
              delay: animation.effect!.getTiming().delay,
              easing: animation.effect!.getTiming().easing,
            },
            progress: animation.effect!.getComputedTiming().progress,
          }));
          const sample = (time: number) => {
            for (const animation of animations) {
              animation.currentTime = time;
            }
            return {
              background: getComputedStyle(document.body).backgroundColor,
              ink: getComputedStyle(document.body).color,
              title: getComputedStyle(document.querySelector("main h2")!).color,
              tagline: getComputedStyle(document.querySelector("header p")!).color,
              footer: getComputedStyle(document.querySelector("footer a")!).color,
            };
          };
          const start = sample(0);
          const midpoint = sample(150);
          const end = sample(300);
          // Seeking alone would hide a fade that never finishes on its own.
          for (const animation of animations) {
            animation.currentTime = 0;
            animation.play();
          }
          await Promise.all(animations.map((animation) => animation.finished));
          return { transitions, start, midpoint, end };
        });
        return { result };
      });
      await change();
      await expect(page.locator("html")).toHaveClass(new RegExp(effectiveTheme));
      const { transitions, start, midpoint, end } = await fade.evaluate(({ result }) => result);
      await fade.dispose();
      expect(transitions.length).toBeGreaterThan(0);
      for (const key of ["background", "ink", "tagline"] as const) {
        expect(midpoint[key]).not.toBe(start[key]);
        expect(midpoint[key]).not.toBe(end[key]);
      }
      for (const transition of transitions)
        expect(transition.timing).toEqual({ duration: 300, delay: 0, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
      const progress = transitions.map((transition) => {
        if (typeof transition.progress !== "number") throw new Error("Fade is outside its active phase");
        return transition.progress;
      });
      expect(Math.min(...progress)).toBeGreaterThan(0);
      expect(Math.max(...progress) - Math.min(...progress)).toBeLessThanOrEqual(0.02);
      expect(midpoint.title).toBe(midpoint.ink);
      expect(midpoint.footer).toBe(midpoint.tagline);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.getAnimations().filter((animation) => animation instanceof CSSTransition).length,
          ),
        )
        .toBe(0);
    };

    await checkFade(() => control.click(), "dark");
    await checkFade(() => control.click(), "light"); // system follows the light device setting
    await checkFade(() => page.emulateMedia({ colorScheme: "dark" }), "dark");
    await checkFade(() => page.emulateMedia({ colorScheme: "light" }), "light");

    await page.emulateMedia({ reducedMotion: "reduce" });
    const checkImmediate = async (change: () => Promise<unknown>, effectiveTheme: "light" | "dark") => {
      await change();
      await expect(page.locator("html")).toHaveClass(new RegExp(effectiveTheme));
      expect(
        await page.evaluate(
          () => document.getAnimations().filter((animation) => animation instanceof CSSTransition).length,
        ),
      ).toBe(0);
    };
    await checkImmediate(() => page.emulateMedia({ colorScheme: "dark" }), "dark");
    await checkImmediate(() => page.emulateMedia({ colorScheme: "light" }), "light");
    await control.click(); // system to light
    await checkImmediate(() => control.click(), "dark");
    await checkImmediate(() => control.click(), "light"); // dark to system
  });

  test(`${lang} repeat post visits return to an immediate homepage without entrance motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`/${lang}/`);
    const post = page.locator("main a").first();
    for (let visit = 0; visit < 2; visit++) {
      for (const region of ["header", "main", "main a", "footer"]) {
        for (const element of await page.locator(region).all())
          await expect(element).toHaveCSS("animation-name", "none");
      }
      await post.focus();
      expect(await post.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
      await post.hover();
      await post.click();
      await expect(page.locator("header")).toHaveCSS("animation-name", "none");
      await expect(page.locator("article")).toHaveCSS("animation-name", "none");
      await expect(page.locator("footer")).toHaveCSS("animation-name", "none");
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`/${lang}/$`));
    }
  });
}

test("code switches its fill alongside syntax colors during the page fade", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/en/testing-google-maps-and-websockets-with-cypress/");
  const button = page.getByRole("button", { name: /Theme:/ });
  await button.click();
  await expect(button).toHaveAccessibleName("Theme: light. Switch to dark");
  const block = page.locator("article pre").first();
  const light = await block.evaluate((element) => getComputedStyle(element).backgroundColor);
  await button.click();
  await expect(button).toHaveAccessibleName("Theme: dark. Switch to system");
  const { during, dark } = await block.evaluate((element) => {
    const animations = document.documentElement.getAnimations();
    for (const animation of animations) animation.currentTime = 100;
    const during = getComputedStyle(element).backgroundColor;
    for (const animation of animations) animation.finish();
    return { during, dark: getComputedStyle(element).backgroundColor };
  });
  expect(dark).not.toBe(light);
  expect(during).toBe(dark);
});
