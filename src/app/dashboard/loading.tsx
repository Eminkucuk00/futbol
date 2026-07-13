export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-slate-800 rounded-lg" />
          <div className="h-4 w-64 bg-slate-900 rounded" />
        </div>
        <div className="h-10 w-52 bg-slate-900 rounded-lg" />
      </div>

      {/* Stat Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 h-24" />
        ))}
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 h-80" />
        <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 h-80" />
      </div>
    </div>
  );
}
