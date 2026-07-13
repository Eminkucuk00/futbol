export default function OyuncularLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="h-4 w-80 bg-slate-900 rounded" />
      </div>
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 h-14" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 h-48" />
        ))}
      </div>
    </div>
  );
}
