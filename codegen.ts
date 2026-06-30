import { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,

  // Use the local supergraph schema
  schema: "./schema.graphql",

  // Find all GraphQL operations in source files
  documents: ["src/**/*.{ts,tsx}", "!src/__generated__/**"],

  // Don't fail when no documents found
  ignoreNoDocuments: true,

  generates: {
    // Single output file with all types + TypedDocumentNode exports
    "./src/__generated__/graphql.ts": {
      plugins: [
        "typescript",            // Base schema types
        "typescript-operations", // Operation/fragment types
        "typed-document-node",   // TypedDocumentNode exports
      ],
      config: {
        // Apollo Client always adds __typename
        nonOptionalTypename: true,

        // Don't add __typename to root Query/Mutation/Subscription
        skipTypeNameForRoot: true,
      },
    },
  },
};

export default config;
