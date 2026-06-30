import { gql } from "@apollo/client";

// ============================================
// FRAGMENTS
// ============================================

export const USER_BADGE_FRAGMENT = gql`
  fragment UserBadge on User {
    id
    name
    username
  }
`;

export const PRODUCT_CARD_FRAGMENT = gql`
  fragment ProductCard on Product {
    upc
    name
    price
    inStock
  }
`;

export const REVIEW_ITEM_FRAGMENT = gql`
  fragment ReviewItem on Review {
    id
    body
    author {
      ...UserBadge
    }
  }
  ${USER_BADGE_FRAGMENT}
`;

export const PRODUCT_DETAIL_FRAGMENT = gql`
  fragment ProductDetail on Product {
    ...ProductCard
    weight
    shippingEstimate
    reviews {
      ...ReviewItem
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
  ${REVIEW_ITEM_FRAGMENT}
`;

// ============================================
// QUERIES
// ============================================

export const TOP_PRODUCTS_QUERY = gql`
  query TopProducts($first: Int) {
    topProducts(first: $first) {
      ...ProductCard
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const CURRENT_USER_QUERY = gql`
  query CurrentUser {
    me {
      ...UserBadge
    }
  }
  ${USER_BADGE_FRAGMENT}
`;

export const PRODUCT_WITH_REVIEWS_QUERY = gql`
  query ProductWithReviews($first: Int) {
    topProducts(first: $first) {
      ...ProductDetail
    }
  }
  ${PRODUCT_DETAIL_FRAGMENT}
`;

// ============================================
// MUTATIONS
// ============================================

export const CREATE_REVIEW_MUTATION = gql`
  mutation CreateReview($upc: ID!, $id: ID!, $body: String) {
    createReview(upc: $upc, id: $id, body: $body) {
      ...ReviewItem
    }
  }
  ${REVIEW_ITEM_FRAGMENT}
`;
