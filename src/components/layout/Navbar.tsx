"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, LayoutDashboard, ShoppingCart, LogOut, LogIn, Menu, X, Settings } from "lucide-react";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  
  // NextAuth v5 Session on Client Side (using useSession from next-auth/react)
  // Note: For NextAuth v5 client session to work, a SessionProvider is required in layout.tsx.
  // We will add it.
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";

  const navItems = [
    { name: "Takım Paneli", href: "/dashboard", icon: LayoutDashboard },
    { name: "Taktik Tahtası", href: "/kadro", icon: Users },
    { name: "Oyuncular", href: "/oyuncular", icon: Users },
    { name: "Transfer Pazarı", href: "/transfer-pazari", icon: ShoppingCart },
    { name: "Ayarlar", href: "/ayarlar", icon: Settings },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/80 border-b border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 font-black text-xl tracking-wider text-white">
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-sm font-bold uppercase">PRO</span>
              KADRO
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-emerald-400 border border-slate-800"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* User Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-semibold">
                  Teknik Direktör: <strong className="text-slate-200">{session?.user?.name}</strong>
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="bg-slate-900 hover:bg-slate-850 hover:text-red-400 text-slate-400 px-3 py-2 rounded-lg text-xs font-bold border border-slate-800 flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Çıkış
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-emerald-900/20"
              >
                <LogIn className="w-3.5 h-3.5" />
                Giriş Yap
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-400 hover:text-slate-200 p-2 rounded-lg cursor-pointer"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-900 px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-base font-semibold transition-all ${
                  isActive
                    ? "bg-slate-900 text-emerald-400 border border-slate-800"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
          <hr className="border-slate-900 my-2" />
          {isLoggedIn ? (
            <div className="px-3 py-2 space-y-3">
              <div className="text-sm text-slate-400 font-semibold">
                Teknik Direktör: <strong className="text-slate-200">{session?.user?.name}</strong>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="w-full bg-slate-900 hover:bg-slate-850 hover:text-red-400 text-slate-400 py-3 rounded-lg text-sm font-bold border border-slate-800 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <LogOut className="w-4 h-4" />
                Çıkış Yap
              </button>
            </div>
          ) : (
            <div className="px-3 py-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
              >
                <LogIn className="w-4 h-4" />
                Giriş Yap
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
