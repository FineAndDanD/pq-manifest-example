import React, { Fragment } from "react";
import { ProductDetailFragment } from "../__generated__/graphql";
import { ProductCard } from "./ProductCard";
import { ReviewItem } from "./ReviewItem";

interface ProductDetailProps {
  product: ProductDetailFragment;
}

export function ProductDetail({ product }: ProductDetailProps) {
  return (
    <Fragment>
      <div className="product-detail">
        {/* ProductCard accepts ProductCardFragment, which is a subset of ProductDetailFragment */}
        <ProductCard product={product} />

        <div className="shipping-info">
          <p>Weight: {product.weight}g</p>
          <p>Shipping Estimate: ${product.shippingEstimate}</p>
        </div>

        <div className="reviews">
          <h4>Reviews</h4>
          {product.reviews?.map(
            (review) =>
              review && <ReviewItem key={review.id} review={review} />
          )}
        </div>
      </div>
    </Fragment>
  );
}
