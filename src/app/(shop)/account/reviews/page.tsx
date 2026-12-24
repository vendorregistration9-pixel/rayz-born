import type { Metadata } from "next";
import Link from "next/link";
import { deleteReview } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { Empty, Stars } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, parseImages } from "@/lib/format";

export const metadata: Metadata = { title: "My reviews" };

export default async function MyReviews() {
  const user = await requireUser("/account/reviews");
  const list = await db.review.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { product: true } });
  if (!list.length) return <Empty title="No reviews yet" text="Open a product you have used and tell others what you think." href="/account/orders" action="See my orders" />;
  return (
    <>
      <h1 className="h1 mb-7">My reviews</h1>
      <ul className="divide-y divide-line border-y border-line">
        {list.map((r) => (
          <li key={r.id} className="flex gap-4 py-5">
            <img src={parseImages(r.product.images)[0] ?? "/images/placeholder.svg"} alt="" className="size-20 rounded-md border-line plate object-contain lg:border p-1" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{r.product.name}</p>
              <Stars value={r.rating} /> <p className="mt-1 font-semibold">{r.title}</p><p>{r.body}</p><p className="text-sm text-soft">{date(r.createdAt)}</p>
              <div className="mt-2 flex gap-2">
                {r.product.active && <Link href={`/product/${r.product.slug}#reviews`} className="btn btn-sm btn-line">Edit</Link>}
                <ActionButton action={deleteReview.bind(null, r.id)} confirm="Delete this review?" confirmLabel="Delete review" className="btn btn-sm text-bad hover:bg-mist">Delete</ActionButton>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
