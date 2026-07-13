import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Clock, History, Euro } from "lucide-react";

export const metadata = {
  title: "Transfer Geçmişi - ProKadro",
  description: "Gerçekleşen tüm oyuncu transferleri ve anlaşma detayları.",
};

export default async function TransferGecmisPage() {
  const session = await auth();

  if (!session || !session.user?.id) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!dbUser) {
    redirect("/login?error=SessionExpired");
  }

  // Fetch all completed transfer history
  const transfers = await prisma.transfer.findMany({
    where: {
      status: "completed",
    },
    include: {
      player: true,
      fromTeam: true,
      toTeam: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Back button */}
      <Link
        href="/transfer-pazari"
        className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 text-sm font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Transfer Pazarına Dön
      </Link>

      <div className="p-5 sm:p-6 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-950/60">
          <History className="w-6 h-6 text-emerald-500" />
          <div>
            <h1 className="text-xl font-black text-white">Transfer Sicili</h1>
            <p className="text-xs text-slate-400">
              Bu sezon ligde gerçekleşen tüm kulüpler arası anlaşmalar ve mali detaylar.
            </p>
          </div>
        </div>

        {/* Transfer Table/List */}
        {transfers.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm flex flex-col items-center justify-center gap-2">
            <Clock className="w-8 h-8 text-slate-650" />
            <span>Henüz tamamlanmış transfer kaydı bulunmuyor.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-350">
              <thead>
                <tr className="border-b border-slate-850 text-xs text-slate-500 uppercase font-bold">
                  <th className="py-2.5">Oyuncu</th>
                  <th className="py-2.5">Satan Kulüp</th>
                  <th className="py-2.5">Alan Kulüp</th>
                  <th className="py-2.5 text-right">Fiyat</th>
                  <th className="py-2.5 text-center">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/10 transition-colors">
                    <td className="py-3 font-semibold text-slate-100 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 flex-shrink-0 flex items-center justify-center relative border border-slate-750">
                        {t.player.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img 
                            src={t.player.photoUrl} 
                            alt="" 
                            className="w-full h-full object-cover" 
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                              const parent = (e.target as HTMLImageElement).parentElement;
                              const fallback = parent?.querySelector(".avatar-fallback") as HTMLDivElement;
                              if (fallback) fallback.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <div 
                          className="avatar-fallback absolute inset-0 w-full h-full flex items-center justify-center text-[7px] font-black text-slate-400 bg-slate-800 uppercase"
                          style={{ display: t.player.photoUrl ? "none" : "flex" }}
                        >
                          {t.player.name.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("")}
                        </div>
                      </div>
                      <span>{t.player.name}</span>
                    </td>
                    <td className="py-3 text-xs text-slate-400">{t.fromTeam?.name || "Serbest Pool"}</td>
                    <td className="py-3 text-xs text-slate-200 font-semibold">{t.toTeam?.name}</td>
                    <td className="py-3 text-right font-extrabold text-emerald-400">
                      €{(Number(t.price) / 1000000).toFixed(1)}M
                    </td>
                    <td className="py-3 text-center text-xs text-slate-500">
                      {new Date(t.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
