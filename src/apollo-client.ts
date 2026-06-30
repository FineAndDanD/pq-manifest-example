import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { createPersistedQueryLink } from "@apollo/client/link/persisted-queries";
import { generatePersistedQueryIdsFromManifest } from "@apollo/persisted-query-lists";

// Create the persisted query link using the generated manifest
const persistedQueryLink = createPersistedQueryLink(
  generatePersistedQueryIdsFromManifest({
    // Dynamically import the manifest to avoid bundling it
    loadManifest: () => import("../persisted-query-manifest.json"),
  })
);

// Create the HTTP link pointing to your GraphOS Router
const httpLink = new HttpLink({
  uri: "https://your-router.example.com/graphql",
});

// Create the Apollo Client instance
export const client = new ApolloClient({
  cache: new InMemoryCache(),
  // Chain: PersistedQueryLink → HttpLink
  link: persistedQueryLink.concat(httpLink),
});
