export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-base-300">
      <div className="skeleton aspect-[5/4] rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-2/5" />
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-6 w-24" />
      </div>
    </div>
  );
}
export const productCardGrid =
  'grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
