"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-16 h-16 mx-auto rounded-full bg-red-950/50 border border-red-900/40 flex items-center justify-center text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-white">Bir Hata Oluştu</h1>
          <p className="text-sm text-slate-400">
            Beklenmeyen bir hata meydana geldi. Lütfen sayfayı yenileyerek tekrar deneyin.
          </p>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2.5 px-5 text-sm font-semibold cursor-pointer transition-all flex items-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" />
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg py-2.5 px-5 text-sm font-semibold transition-all flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            Ana Sayfa
          </Link>
        </div>
      </div>
    </div>
  );
}
