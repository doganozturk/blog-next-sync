// Use Bun’s HTTP client because happy-dom replaces global fetch.
import { fetch } from "bun";
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";

test("the browser server serves directory indexes and exact export files", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "blog-export-"));
  try {
    await Bun.write(join(cwd, "out/index.html"), "Home");
    await Bun.write(join(cwd, "out/en/index.html"), "English");
    await Bun.write(join(cwd, "out/robots.txt"), "User-agent: *");
    await Bun.write(join(cwd, "out/sitemap.xml"), "<urlset/>");
    await Bun.write(join(cwd, "out/en/$route.txt"), "Route");

    // Match Playwright where available and support Bun-only checkouts.
    const runtime = Bun.which("node") ?? process.execPath;
    const server = Bun.spawn([runtime, join(import.meta.dir, "server.mjs"), "0"], {
      cwd,
      stdout: "pipe",
      timeout: 4000,
    });
    try {
      const lines = createInterface({ input: Readable.from(server.stdout) });
      const { value: origin } = await lines[Symbol.asyncIterator]().next();
      if (typeof origin !== "string") throw new Error("Browser server exited before listening");

      for (const [path, type, body] of [
        ["/", "text/html", "Home"],
        ["/en/", "text/html", "English"],
        ["/robots.txt", "text/plain", "User-agent: *"],
        ["/sitemap.xml", "application/xml", "<urlset/>"],
        ["/en/%24route.txt", "text/plain", "Route"],
      ]) {
        const response = await fetch(origin + path, { redirect: "manual" });
        expect(response.status, path).toBe(200);
        expect(response.headers.get("content-type")?.split(";")[0], path).toBe(type);
        expect(await response.text(), path).toBe(body);
      }

      for (const path of ["/en/index", "/robots.txt/"]) {
        const response = await fetch(origin + path, { redirect: "manual" });
        expect(response.status, path).toBe(404);
      }
    } finally {
      server.kill();
      await server.exited;
    }
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
