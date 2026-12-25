const PizzaSkeleton = () => (
  <div className="glass-panel overflow-hidden rounded-3xl p-4">
    <div className="skeleton-shimmer aspect-square w-full rounded-2xl" />
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="skeleton-shimmer h-5 w-2/3 rounded-full" />
        <div className="skeleton-shimmer h-5 w-12 rounded-full" />
      </div>
      <div className="skeleton-shimmer h-3.5 w-full rounded-full" />
      <div className="skeleton-shimmer h-3.5 w-4/5 rounded-full" />
      <div className="flex items-center justify-between pt-2">
        <div className="skeleton-shimmer h-7 w-20 rounded-full" />
        <div className="skeleton-shimmer h-10 w-28 rounded-full" />
      </div>
    </div>
  </div>
);

export default PizzaSkeleton;
