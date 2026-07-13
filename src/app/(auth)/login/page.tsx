"use client";

import React, { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogIn, Mail, Lock, AlertCircle } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setError("E-posta adresi veya şifre hatalı.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError("Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-950/50 border border-red-800 text-red-400 rounded-lg text-xs font-semibold">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
          E-Posta Adresi
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@futbol.com"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-655 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
          Şifre
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-655 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2.5 px-4 font-semibold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[70vh] px-4">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-white flex items-center justify-center gap-2">
            <LogIn className="w-6 h-6 text-emerald-500" />
            Giriş Yap
          </h1>
          <p className="text-sm text-slate-400">
            Kadro planlamaya başlamak için teknik direktör hesabınızla giriş yapın.
          </p>
        </div>

        {/* Suspense wrapper for SearchParams */}
        <Suspense fallback={<div className="text-center text-xs text-slate-500 py-4">Form yükleniyor...</div>}>
          <LoginForm />
        </Suspense>

        {/* Footer Link */}
        <div className="text-center text-xs text-slate-400">
          Hesabınız yok mu?{" "}
          <Link href="/register" className="text-emerald-400 hover:underline font-semibold">
            Kayıt Olun
          </Link>
        </div>

        {/* Demo credentials tip */}
        <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg text-[11px] text-slate-400 space-y-1">
          <span className="font-bold text-emerald-400">Hızlı Test Bilgileri:</span>
          <div>E-posta: <code className="text-slate-200">admin@futbol.com</code></div>
          <div>Şifre: <code className="text-slate-200">password123</code></div>
        </div>
      </div>
    </div>
  );
}
