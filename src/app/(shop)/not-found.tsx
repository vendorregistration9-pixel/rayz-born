import { Empty } from "@/components/ui";

export default function NotFound() {
  return <Empty title="We could not find that page" text="It may have moved, or the product may no longer be on sale." href="/shop" action="Shop all products" />;
}
