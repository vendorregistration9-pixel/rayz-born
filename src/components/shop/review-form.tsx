"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { saveReview } from "@/app/actions/shop";
import { ActionForm, Field, FieldError, Submit, TextArea } from "@/components/form";

export function ReviewForm({ productId, review }: { productId: number; review?: { rating: number; title: string; body: string } }) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  return (
    <ActionForm action={saveReview.bind(null, productId)} className="space-y-4">
      <h3 className="h3">{review ? "Edit your review" : "Write a review"}</h3>
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex size-11 cursor-pointer items-center justify-center rounded-[3px] has-focus-visible:outline-3 has-focus-visible:outline-ink">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" aria-label={`${n} star${n > 1 ? "s" : ""}`} />
              <Star size={28} strokeWidth={1.5} className={n <= rating ? "fill-ink" : "text-soft"} />
            </label>
          ))}
        </div>
        <FieldError name="rating" />
      </fieldset>
      <Field name="title" label="Title" defaultValue={review?.title} maxLength={100} />
      <TextArea name="body" label="Your review" defaultValue={review?.body} maxLength={1500} />
      <Submit busy="Saving">Save review</Submit>
    </ActionForm>
  );
}
