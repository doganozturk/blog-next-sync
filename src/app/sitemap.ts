import type { MetadataRoute } from "next";
import { getPostParams } from "@data/posts/server";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPostParams().map(({ lang, slug }) => `/${lang}/${slug}/`);
  return ["/", "/en/", "/tr/", ...posts].map((path) => ({
    url: `https://doganozturk.dev${path}`,
  }));
}
