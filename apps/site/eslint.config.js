import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["build/**", "public/build/**", "node_modules/**", ".cache/**", "functions/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended
);
