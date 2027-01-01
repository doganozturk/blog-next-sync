import nextPlugin from "@next/eslint-plugin-next";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import * as mdxPlugin from "eslint-plugin-mdx";
import { plugin as shadcnPlugin } from "@shadcn/lint";
import {
  allowDefaultExports,
  mechanicalConfig,
  maintainabilityConfig,
  tsconfigRootDirFromMetaUrl,
  tseslint,
  typeAwareTypescriptConfig,
  typescriptParserRootConfig,
  unusedVarsRule,
  workspaceIgnores,
} from "../../eslint.shared.mjs";

const tsconfigRootDir = tsconfigRootDirFromMetaUrl(import.meta.url);

const shadcnRules = {
  "shadcn/no-unknown-classes": "error",
  "shadcn/no-arbitrary-values": "error",
  "shadcn/no-inline-styles": "error",
};

const postMedia = {
  create(context) {
    return {
      "MDImage, MDImageReference"(node) {
        context.report({
          node,
          message: "Replace Markdown images with PostImage, or use <img> inside PostDiagram for wide diagrams.",
        });
      },
      "JSXOpeningElement[name.name='img']"(node) {
        const inDiagram = context.sourceCode
          .getAncestors(node)
          .some((ancestor) => ancestor.type === "JSXElement" && ancestor.openingElement.name.name === "PostDiagram");
        if (!inDiagram) {
          context.report({ node, message: "Use PostImage or wrap wide diagrams in PostDiagram." });
        }
      },
      "JSXOpeningElement[name.name='iframe'], JSXOpeningElement[name.name='video']"(node) {
        context.report({
          node,
          message: "Raw video and iframe elements are unsupported. Use PostVideo for YouTube videos.",
        });
      },
    };
  },
};

export default [
  {
    ignores: workspaceIgnores,
  },
  ...tseslint.configs.recommended,
  mechanicalConfig,
  allowDefaultExports([
    "eslint.config.mjs",
    "next-sitemap.config.js",
    "playwright.config.ts",
    "test/browser/config.ts",
    "src/app/**/{page,layout}.{js,jsx,ts,tsx}",
  ]),
  maintainabilityConfig,
  typescriptParserRootConfig({
    tsconfigRootDir,
  }),
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      "@next/next": nextPlugin,
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      shadcn: shadcnPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
      ...reactHooksPlugin.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "@typescript-eslint/no-unused-vars": unusedVarsRule,
      ...shadcnRules,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        tsconfigRootDir,
      },
    },
  },
  {
    ...mdxPlugin.flat,
    files: ["content/**/*.mdx"],
    plugins: {
      ...mdxPlugin.flat.plugins,
      shadcn: shadcnPlugin,
      blog: { rules: { "post-media": postMedia } },
    },
    rules: {
      ...mdxPlugin.flat.rules,
      "blog/post-media": "error",
      // The MDX parser emits article expressions that these JS rules mistake for unused code.
      "no-unused-expressions": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "@typescript-eslint/no-unused-vars": "off",
      ...shadcnRules,
    },
  },
  typeAwareTypescriptConfig({
    files: ["**/*.{ts,tsx}"],
    parserOptions: {
      projectService: true,
    },
    tsconfigRootDir,
  }),
];
