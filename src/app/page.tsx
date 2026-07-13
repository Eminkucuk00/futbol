import Link from "next/link";
import { auth } from "@/lib/auth";
import { Users, ShoppingCart, TrendingUp, ChevronRight, Award } from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  const isLoggedIn = !!session;

  return (
    <div className="space-y-20 py-8 md:py-16">
      
      {/* HERO SECTION */}
      <div className="relative text-center max-w-3xl mx-auto space-y-6">
        {/* Glow effect background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 bg-emerald-950/40 border border-emerald-900/60 rounded-full px-3 py-1 text-xs text-emerald-400 font-semibold mb-2">
          <Award className="w-3.5 h-3.5" />
          Profesyonel Taktik ve Kadro Yönetimi
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
          Kendi Futbol Kadronu Planla, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">
            Transfer Pazarını Yönet!
          </span>
        </h1>

        <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto">
          Gerçek oyuncu verileriyle interaktif taktik tahtasını kullanın. Oyuncularınızı sürükle-bırak yöntemiyle yerleştirin ve Transfermarkt profillerine tek tıkla erişin.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3 px-8 font-bold text-sm tracking-wide transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              Yönetim Paneline Git
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3 px-8 font-bold text-sm tracking-wide transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                Hemen Başla
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl py-3 px-8 font-bold text-sm border border-slate-800 transition-all flex items-center justify-center cursor-pointer"
              >
                Kayıt Ol
              </Link>
            </>
          )}
        </div>
      </div>

      {/* FEATURE GRIDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Feature 1 */}
        <div className="p-6 rounded-2xl backdrop-blur-md bg-slate-900/40 border border-slate-900 space-y-4 hover:border-emerald-500/20 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
            Taktik Tahtası & Diziliş
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            4-3-3, 4-4-2, 3-5-2 gibi popüler formasyonlar arasından seçim yapın. Oyuncularınızı saha üzerinde sürükleyip bırakarak dilediğiniz taktiği belirleyin.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="p-6 rounded-2xl backdrop-blur-md bg-slate-900/40 border border-slate-900 space-y-4 hover:border-emerald-500/20 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
            Dinamik Transfer Pazarı
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Kulüp bütçenizi yönetin. Satılık oyuncuları inceleyin, piyasa değerine göre teklifler verin ve kadronuzu güçlendirmek için pazarlık masasına oturun.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="p-6 rounded-2xl backdrop-blur-md bg-slate-900/40 border border-slate-900 space-y-4 hover:border-emerald-500/20 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
            Algoritmik Piyasa Değeri
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Oyuncuların yaşlarına, performanslarına ve sözleşme durumlarına göre hesaplanan piyasa değerleri ile gerçekçi bir oyun içi ekonomi deneyimi yaşayın.
          </p>
        </div>
      </div>

      {/* FOOTER */}
      <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
        <div>
          &copy; {new Date().getFullYear()} ProKadro. Tüm hakları saklıdır.
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-400">Kullanım Koşulları</a>
          <a href="#" className="hover:text-slate-400">Gizlilik Politikası</a>
        </div>
      </div>
    </div>
  );
}
