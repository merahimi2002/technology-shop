import { HomeMotion } from '@/components/store/home-motion';
import { ProductComparison } from '@/components/store/product-comparison';

export default function ComparePage() {
  return (
    <main
      data-product-motion
      id="main-content"
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <HomeMotion>
        <ProductComparison />
      </HomeMotion>
    </main>
  );
}
