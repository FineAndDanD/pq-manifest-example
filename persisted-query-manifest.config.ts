import { PersistedQueryManifestConfig } from "@apollo/generate-persisted-query-manifest";

const config: PersistedQueryManifestConfig = {
  // ⚠️ MUST match the documents pattern in codegen.ts
  documents: [
    "src/**/*.{ts,tsx}",
    "!src/__generated__/**",
  ],

  // Output manifest file
  output: "persisted-query-manifest.json",
};

export default config;
