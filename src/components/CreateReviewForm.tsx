import React, { Fragment, useState } from "react";
import { useMutation } from "@apollo/client";
import { CreateReviewDocument } from "../__generated__/graphql";

interface CreateReviewFormProps {
  productUpc: string;
}

export function CreateReviewForm({ productUpc }: CreateReviewFormProps) {
  const [body, setBody] = useState("");

  // Types are automatically inferred from CreateReviewDocument!
  const [createReview, { loading, error }] = useMutation(CreateReviewDocument);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // TypeScript knows exactly what variables are required
    await createReview({
      variables: {
        upc: productUpc,
        id: crypto.randomUUID(),
        body,
      },
    });

    setBody("");
  };

  return (
    <Fragment>
      <form onSubmit={handleSubmit} className="create-review-form">
        <h4>Write a Review</h4>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your review..."
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Review"}
        </button>
        {error && <p className="error">{error.message}</p>}
      </form>
    </Fragment>
  );
}
