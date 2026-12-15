export default [
  {
    files: ["src/**/*.{js,jsx}", "*.mjs", "tests/*.mjs"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-unreachable": "error",
      "no-duplicate-case": "error",
      "no-dupe-keys": "error",
      "no-const-assign": "error",
      "no-redeclare": "error",
      "no-func-assign": "error",
      "no-self-assign": "error",
      "no-unexpected-multiline": "error",
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z]" }],
    },
  },
];
