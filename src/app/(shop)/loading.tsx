export default function Loading() {
  return (
    <div className="wrap pt-10" role="status" aria-label="Loading">
      <div className="skeleton mb-8 h-12 w-2/3 max-w-sm rounded-md" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 8 }, (_, i) => <div key={i}><div className="skeleton aspect-square rounded-md" /><div className="skeleton mt-3 h-4 w-3/4 rounded" /><div className="skeleton mt-2 h-4 w-1/3 rounded" /></div>)}
      </div>
    </div>
  );
}
