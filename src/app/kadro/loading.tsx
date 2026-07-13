export default function KadroLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="h-4 w-80 bg-slate-900 rounded" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 h-96" />
        <div className="lg:col-span-2 aspect-[3/4] max-w-2xl mx-auto rounded-xl bg-emerald-950/60 border border-emerald-800" />
      </div>
    </div>
  );
}
