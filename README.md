# Persisted Query Manifest Generation for React + Apollo Client

This project demonstrates how to generate and use **Persisted Query (PQ) manifests** with Apollo Client in a React application. It also covers the complementary GraphQL Codegen setup for TypeScript type generation.

## Table of Contents

1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Project Structure](#project-structure)
4. [Persisted Query Manifest Configuration](#persisted-query-manifest-configuration)
5. [GraphQL Codegen Configuration](#graphql-codegen-configuration)
6. [Apollo Client Setup](#apollo-client-setup)
7. [Best Practices](#best-practices)
8. [How It Works](#how-it-works)

---

## Overview

### What is a Persisted Query Manifest?

A **persisted query manifest** is a JSON file containing all your GraphQL operations (queries, mutations, subscriptions) with their:

- **Operation ID**: A SHA-256 hash of the resolved operation
- **Operation body**: The full operation text with fragments resolved

At runtime, instead of sending the full query string to your GraphOS Router, the client sends just the hash. The Router looks up the hash in its **Persisted Query List (PQL)** and executes the corresponding operation.

### Why Use Persisted Queries?

| Benefit | Description |
|---------|-------------|
| **Security** | Only safelisted operations can be executed (operation safelisting) |
| **Performance** | Smaller request payloads (hash vs full query string) |
| **Bandwidth** | Reduced network transfer, especially for large operations |

### Two Tools, Two Purposes

| Tool | Purpose | Output |
|------|---------|--------|
| **PQ Manifest Generator** | Generate operation manifest for Router safelisting | `persisted-query-manifest.json` |
| **GraphQL Codegen** | Generate TypeScript types for developer experience | `graphql.ts` |

Both tools scan your source code for GraphQL operations, but produce different outputs for different purposes.

---

## Quick Start

### Prerequisites

- Node.js 18+
- A GraphQL schema (local file or remote endpoint)
- [Rover CLI](https://www.apollographql.com/docs/rover/) (for publishing to GraphOS)

### Installation

```bash
npm install
```

### Generate Manifest + Types

```bash
# Generate everything (codegen + manifest)
npm run generate

# Or run individually:
npm run codegen        # TypeScript types
npm run pq:generate    # Persisted query manifest
```

### Publish to GraphOS

```bash
export APOLLO_GRAPH_REF="my-graph@production"
export APOLLO_KEY="your-api-key"

npm run pq:publish
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run pq:generate` | Generate persisted query manifest |
| `npm run pq:publish` | Publish manifest to GraphOS PQL |
| `npm run codegen` | Generate TypeScript types (supporting tool) |
| `npm run generate` | Run codegen + pq:generate in sequence |

---

## Project Structure

```
persisted-query-manifest-example/
├── package.json
├── tsconfig.json
│
│   # Manifest Generation
├── persisted-query-manifest.config.ts      # ⭐ PQ manifest config
├── persisted-query-manifest.json           # ⭐ Generated manifest
│
│   # Type Generation (supporting)
├── codegen.ts                              # GraphQL Codegen config
├── schema.graphql                          # GraphQL schema
│
└── src/
    ├── __generated__/
    │   └── graphql.ts                      # Generated TypeScript types
    ├── graphql/
    │   └── operations.ts                   # Your GraphQL operations
    ├── components/                         # React components
    └── apollo-client.ts                    # Apollo Client with PQ link
```

---

## Persisted Query Manifest Configuration

**File:** `persisted-query-manifest.config.ts`

```typescript
import { PersistedQueryManifestConfig } from "@apollo/generate-persisted-query-manifest";

const config: PersistedQueryManifestConfig = {
  // Glob pattern to find GraphQL operations
  documents: [
    "src/**/*.{ts,tsx}",
    "!src/__generated__/**",
  ],

  // Output manifest file location
  output: "persisted-query-manifest.json",
};

export default config;
```

### Configuration Options

| Option | Description | Default |
|--------|-------------|---------|
| `documents` | Glob pattern for finding GraphQL operations | Required |
| `output` | Manifest file path | `persisted-query-manifest.json` |
| `addTypename` | Add `__typename` fields to operations | `true` (matches Apollo Client) |

### What Gets Generated

```json
{
  "format": "apollo-persisted-query-manifest",
  "version": 1,
  "operations": [
    {
      "id": "3da4a1722e2c5878b5f6fc2763fbda53...",
      "name": "TopProducts",
      "type": "query",
      "body": "query TopProducts($first: Int) { ... }"
    }
  ]
}
```

Each operation entry contains:
- **id**: SHA-256 hash of the resolved operation (fragments expanded, `__typename` added)
- **name**: Operation name
- **type**: `query`, `mutation`, or `subscription`
- **body**: Full resolved operation text

---

## GraphQL Codegen Configuration

GraphQL Codegen generates TypeScript types for your operations. This is a **supporting tool** that provides type safety during development.

**File:** `codegen.ts`

```typescript
import { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: "./schema.graphql",

  // IMPORTANT: Must match the documents pattern in PQ manifest config
  documents: ["src/**/*.{ts,tsx}", "!src/__generated__/**"],

  ignoreNoDocuments: true,

  generates: {
    "./src/__generated__/graphql.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typed-document-node",
      ],
      config: {
        nonOptionalTypename: true,
        skipTypeNameForRoot: true,
      },
    },
  },
};

export default config;
```

---

## Apollo Client Setup

**File:** `src/apollo-client.ts`

```typescript
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { createPersistedQueryLink } from "@apollo/client/link/persisted-queries";
import { generatePersistedQueryIdsFromManifest } from "@apollo/persisted-query-lists";

// Load operation IDs from the generated manifest
const persistedQueryLink = createPersistedQueryLink(
  generatePersistedQueryIdsFromManifest({
    // Dynamic import avoids bundling manifest in main chunk
    loadManifest: () => import("../persisted-query-manifest.json"),
  })
);

const httpLink = new HttpLink({
  uri: "https://your-router.example.com/graphql",
});

export const client = new ApolloClient({
  cache: new InMemoryCache(),
  link: persistedQueryLink.concat(httpLink),
});
```

### What Happens at Runtime

```
Client Request (with PQ):
{
  "variables": { "first": 5 },
  "extensions": {
    "persistedQuery": {
      "version": 1,
      "sha256Hash": "3da4a1722e2c5878..."   ← Just the hash, no query string
    }
  }
}
```

The Router looks up the hash in its PQL and executes the corresponding operation.

---

## Best Practices

### 1. Align Document Patterns

Both configs must use the same `documents` pattern:

```typescript
// persisted-query-manifest.config.ts
documents: ["src/**/*.{ts,tsx}", "!src/__generated__/**"]

// codegen.ts
documents: ["src/**/*.{ts,tsx}", "!src/__generated__/**"]
```

### 2. Publish Manifest Before Deploying

The Router must know about operations BEFORE the app uses them:

```bash
npm run pq:publish   # Router ready first
npm run deploy       # App can use operations immediately
```

### 3. Regenerate After Operation Changes

Any change to a query, mutation, or fragment requires regeneration:

```bash
npm run generate     # Regenerate types + manifest
npm run pq:publish   # Publish updated manifest
```

### 4. Dynamically Import the Manifest

```typescript
// ✅ Good - loaded on demand
loadManifest: () => import("../persisted-query-manifest.json")

// ❌ Bad - bundled with app
import manifest from "../persisted-query-manifest.json";
```

---

## How It Works

### Both Tools Read Your Source Code

```
┌─────────────────────────────────────────────────────────────────┐
│  YOUR SOURCE CODE (human-written)                               │
│                                                                 │
│  const PRODUCT_FRAGMENT = gql`                                  │
│    fragment ProductCard on Product { upc name price }           │
│  `;                                                             │
│                                                                 │
│  const TOP_PRODUCTS = gql`                                      │
│    query TopProducts { topProducts { ...ProductCard } }         │
│    ${PRODUCT_FRAGMENT}                                          │
│  `;                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
              ▼                               ▼
    ┌───────────────────┐           ┌───────────────────┐
    │  GraphQL Codegen  │           │  Manifest Generator│
    │  (supporting)     │           │  (primary)        │
    │                   │           │                   │
    │  Reads source     │           │  Reads source     │
    │  files directly   │           │  files directly   │
    └─────────┬─────────┘           └─────────┬─────────┘
              │                               │
              ▼                               ▼
    ┌───────────────────┐           ┌───────────────────┐
    │  TypeScript types │           │  Manifest JSON    │
    │  (dev experience) │           │  (Router PQL)     │
    └───────────────────┘           └───────────────────┘
```

**Key point:** Neither tool depends on the other's output. They both independently parse your GraphQL operations.

### Manifest Generation Process

1. **Scan** source files matching `documents` pattern
2. **Find** all `gql` tagged template literals
3. **Resolve** fragment spreads into full operations
4. **Add** `__typename` fields (if configured)
5. **Hash** each resolved operation (SHA-256)
6. **Output** JSON manifest

### Runtime Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  CLIENT                                                         │
│                                                                 │
│  1. useQuery(TopProductsDocument)                               │
│  2. PersistedQueryLink looks up hash from manifest              │
│  3. Sends hash (not query string) to Router                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  GRAPHOS ROUTER                                                 │
│                                                                 │
│  4. Receives hash                                               │
│  5. Looks up in PQL (published via `pq:publish`)                │
│  6. If found: Execute operation                                 │
│     If not: Reject (not safelisted)                             │
└─────────────────────────────────────────────────────────────────┘
```
---

## Resources

- [Apollo Persisted Queries Docs](https://www.apollographql.com/docs/react/data/persisted-queries)
- [Rover persisted-queries Command](https://www.apollographql.com/docs/rover/commands/persisted-queries)
- [GraphQL Codegen Docs](https://the-guild.dev/graphql/codegen) (supporting tool)
- [Apollo Client TypeScript Docs](https://www.apollographql.com/docs/react/data/typescript)
