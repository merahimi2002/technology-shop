import { ProductComparison } from '@/components/store/product-comparison';

export default function ComparePage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-full min-w-0 flex-1 py-6 outline-none lg:py-8"
    >
      <ProductComparison />
    </main>
  );
}
