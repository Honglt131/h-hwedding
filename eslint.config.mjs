import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "scripts/**", ".clone-src/**", "public/**"]),
  {
    // Theme images are plain static assets sized by the theme's CSS, as in the source markup.
    // Theme stylesheets are linked from <head> in the theme's order; their url()s are relative to /assets.
    // Page copy is converted verbatim from the theme's HTML, apostrophes included.
    rules: {
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-css-tags": "off",
      "@next/next/no-page-custom-font": "off",
      "react/no-unescaped-entities": "off",
    },
  },
]);

export default eslintConfig;
