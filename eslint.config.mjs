import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    // React Compiler rules new in eslint-plugin-react-hooks v7. The existing
    // components predate them, so report as warnings until they are refactored.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
    },
  },
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "public/**",
      "sanity_onlineshop/**",
      "next-env.d.ts",
    ],
  },
];

export default config;
