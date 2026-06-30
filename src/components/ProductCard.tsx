import React, { Fragment } from "react";
import { ProductCardFragment } from "../__generated__/graphql";

interface ProductCardProps {
  product: ProductCardFragment;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Fragment>
      <div className="product-card">
        <h3>{product.name}</h3>
        <p className="price">${product.price}</p>
        <span className={product.inStock ? "in-stock" : "out-of-stock"}>
          {product.inStock ? "In Stock" : "Out of Stock"}
        </span>
      </div>
    </Fragment>
  );
}
