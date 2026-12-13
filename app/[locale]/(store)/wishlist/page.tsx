import { StorefrontWishlist } from '@/components/store/storefront-wishlist';

export default function WishlistPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <StorefrontWishlist />
    </main>
  );
}
