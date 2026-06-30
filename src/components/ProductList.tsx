import React, { Fragment } from "react";
import { useQuery } from "@apollo/client";
import { TopProductsDocument } from "../__generated__/graphql";
import { ProductCard } from "./ProductCard";

export function ProductList() {
  // Types are automatically inferred from TopProductsDocument!
  // No need for useQuery<TopProductsQuery, TopProductsQueryVariables>(...)
  const { data, loading, error } = useQuery(TopProductsDocument, {
    variables: { first: 5 },
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <Fragment>
      <div className="product-list">
        <h2>Top Products</h2>
        {data?.topProducts?.map(
          (product) =>
            product && <ProductCard key={product.upc} product={product} />
        )}
      </div>
    </Fragment>
  );
}
