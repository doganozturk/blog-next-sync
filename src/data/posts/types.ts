export const LANGS = ["en", "tr"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(value: string): value is Lang {
  return LANGS.includes(value as Lang);
}

export interface PostFrontmatter {
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly permalink: string;
  readonly lang: Lang;
}

export interface PostData {
  readonly frontmatter: PostFrontmatter;
  readonly slug: string;
}

export interface PostParams {
  readonly lang: Lang;
  readonly slug: string;
}
