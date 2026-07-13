import Link from "next/link";
import { Search, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-16 h-16 mx-auto rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
          <Search className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-black text-white">404</h1>
          <h2 className="text-xl font-bold text-slate-300">Sayfa Bulunamadı</h2>
          <p className="text-sm text-slate-400">
            Aradığınız sayfa mevcut değil veya taşınmış olabilir.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2.5 px-5 text-sm font-semibold cursor-pointer transition-all"
        >
          <Home className="w-4 h-4" />
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
