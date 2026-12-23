import { Header, HeaderType } from "~/components/header/header";

export function PostHeader() {
  return (
    <Header type={HeaderType.Post}>
      <span className="flex items-center gap-2 text-muted hover:text-accent">
        <span aria-hidden="true">
          ←
        </span>
        {" "}
        doganozturk.dev
      </span>
    </Header>
  );
}
