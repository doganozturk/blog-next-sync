import type { Lang } from "@data/posts/types";
import { Header, HeaderType } from "~/components/header/header";
import ExportedImage from "next-image-export-optimizer";

export function MainHeader({ lang }: { readonly lang: Lang }) {
  return (
    <Header lang={lang} type={HeaderType.Main}>
      <ExportedImage
        src="/images/avatar.jpg"
        alt="Doğan Öztürk"
        width={48}
        height={48}
        sizes="48px"
        loading="eager"
        className="size-12 shrink-0 rounded-full"
      />
      <div className="min-w-0">
        <h1 className="font-serif tracking-tight">Doğan Öztürk</h1>
        <p className="mt-1 text-balance text-sm leading-snug text-muted">
          Reflections on technology, culture, and life
        </p>
      </div>
    </Header>
  );
}
