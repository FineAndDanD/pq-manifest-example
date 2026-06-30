import React, { Fragment } from "react";
import { ReviewItemFragment } from "../__generated__/graphql";
import { UserBadge } from "./UserBadge";

interface ReviewItemProps {
  review: ReviewItemFragment;
}

export function ReviewItem({ review }: ReviewItemProps) {
  return (
    <Fragment>
      <div className="review-item">
        <p className="review-body">{review.body}</p>
        {review.author && <UserBadge user={review.author} />}
      </div>
    </Fragment>
  );
}
