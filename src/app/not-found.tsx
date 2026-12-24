import ShopLayout from "./(shop)/layout";
import NotFound from "./(shop)/not-found";

// Any unknown address shows this page with the normal header and footer
export default function Missing() {
  return (
    <ShopLayout>
      <NotFound />
    </ShopLayout>
  );
}
