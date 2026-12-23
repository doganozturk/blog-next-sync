import { afterEach, expect, mock } from "bun:test";
import { cleanup } from "@testing-library/react";
import * as matchers from "@testing-library/jest-dom/matchers";
import type { ComponentType } from "react";

export const dynamicComponentLoaders = new Map<
  ComponentType,
  () => Promise<ComponentType>
>();

await mock.module("next/dynamic", () => ({
  default: (
    loader: () => Promise<ComponentType>,
    options?: { loading?: ComponentType },
  ) => {
    const Loading = options?.loading ?? (() => null);
    dynamicComponentLoaders.set(Loading, loader);
    return Loading;
  },
}));

await mock.module("server-only", () => ({}));

await mock.module("next/link", () => ({
  default: ({
    href,
    children,
    prefetch: _prefetch,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    readonly prefetch?: boolean | "auto" | null;
    [key: string]: unknown;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const React = require("react");
    return React.createElement("a", { href, ...props }, children);
  },
}));

await mock.module("next/image", () => ({
  default: ({
    src,
    alt,
    width,
    height,
    priority,
    unoptimized,
    ...props
  }: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    priority?: boolean;
    unoptimized?: boolean;
    [key: string]: unknown;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const React = require("react");
    return React.createElement("img", {
      src,
      alt,
      width,
      height,
      ...(priority && { "data-priority": "true" }),
      ...(unoptimized && { "data-unoptimized": "true" }),
      ...props,
    });
  },
}));

await mock.module("next-image-export-optimizer", () => ({
  default: ({
    src,
    alt,
    width,
    height,
    priority,
    ...props
  }: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    priority?: boolean;
    [key: string]: unknown;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const React = require("react");
    return React.createElement("img", {
      src,
      alt,
      width,
      height,
      ...(priority && { "data-priority": "true" }),
      ...props,
    });
  },
}));

expect.extend(matchers);

afterEach(() => {
  cleanup();
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
