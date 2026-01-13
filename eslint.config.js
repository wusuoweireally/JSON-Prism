import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import prettierConfig from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";

export default [
  {
    ignores: ["dist/**", "node_modules/**", "**/*.cjs"],
  },
  js.configs.recommended,
  ...vue.configs["flat/recommended"],
  prettierConfig,
  {
    files: ["**/*.{js,vue}"],
    plugins: {
      prettier: prettierPlugin,
    },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      "no-console": "off",
      "vue/multi-word-component-names": "off",

      "vue/max-attributes-per-line": "off",
      "vue/html-self-closing": "off",

      "prettier/prettier": "warn",
    },
  },
];
