import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlayerLink } from "@/components/players/PlayerLink";
import { PlayerAvatar } from "@/components/players/PlayerAvatar";
import { Users, Euro, RefreshCcw, LayoutGrid, ArrowRight, ArrowUpRight, TrendingUp } from "lucide-react";

export const metadata = {
  title: "Yönetim Paneli - ProKadro",
  description: "Kulüp bütçeniz, kadronuz ve takım istatistikleriniz.",
};

export default async function DashboardPage() {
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

  // 1. Fetch user's team and squad
  let team = await prisma.team.findFirst({
    where: { userId: session.user.id },
    include: {
      players: true,
      lineups: true,
    },
  });

  // 2. Fallback create if not exists
  if (!team) {
    team = await prisma.team.create({
      data: {
        name: `${session.user.name || "Kullanıcı"} FC`,
        budget: 100000000.0,
        formation: "4-3-3",
        userId: session.user.id,
      },
      include: {
        players: true,
        lineups: true,
      },
    });
  }

  const squadSize = team.players.length;
  const avgRating = squadSize > 0 
    ? Math.round(team.players.reduce((acc: number, p: any) => acc + p.rating, 0) / squadSize) 
    : 0;
  
  const totalMarketValue = team.players.reduce((acc: number, p: any) => acc + Number(p.marketValue), 0);

  // 4. Fetch last 5 transfers overall
  const recentTransfers = await prisma.transfer.findMany({
    where: {
      OR: [
        { fromTeamId: team.id },
        { toTeamId: team.id }
      ]
    },
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      player: true,
      fromTeam: true,
      toTeam: true,
    },
  });

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">{team.name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            Teknik Direktör: <strong className="text-slate-350">{session.user.name}</strong>
          </p>
        </div>

        {/* Sync trigger button */}
        <Link
          href="/api/cron/sync-players"
          target="_blank"
          className="bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-lg py-2 px-4 text-xs font-semibold flex items-center gap-2 transition-all"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Oyuncu Verilerini Eşitle (API)
        </Link>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Budget */}
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Kalan Bütçe</span>
            <div className="text-2xl font-black text-emerald-400">
              €{(Number(team.budget) / 1000000).toFixed(1)}M
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-950/50 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
            <Euro className="w-5 h-5" />
          </div>
        </div>

        {/* Squad Size */}
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Kadro Genişliği</span>
            <div className="text-2xl font-black text-white">{squadSize} Oyuncu</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-850 border border-slate-800 flex items-center justify-center text-slate-300">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Avg Rating */}
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Ortalama Derece</span>
            <div className="text-2xl font-black text-yellow-500">{avgRating} / 100</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-yellow-950/30 border border-yellow-900/20 flex items-center justify-center text-yellow-500">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Squad Value */}
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Kadro Değeri</span>
            <div className="text-2xl font-black text-white">
              €{(totalMarketValue / 1000000).toFixed(1)}M
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-850 border border-slate-800 flex items-center justify-center text-slate-300">
            <LayoutGrid className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SQUAD & RECENT TRANSFERS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Squad Table */}
        <div className="lg:col-span-2 p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              Aktif Kadro
            </h2>
            <Link
              href="/kadro"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition-all"
            >
              Dizilişi Ayarla
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {team.players.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Takımınızda henüz oyuncu yok. Kadro havuzunu doldurmak için yukarıdaki "Oyuncu Verilerini Eşitle" butonunu kullanın veya transfer yapın.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-450 uppercase font-bold">
                    <th className="py-2.5">Oyuncu</th>
                    <th className="py-2.5">Mevki</th>
                    <th className="py-2.5 text-center">Derece</th>
                    <th className="py-2.5 text-right">Piyasa Değeri</th>
                    <th className="py-2.5 text-center">TM Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {team.players.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-900/30 transition-colors">
                      <td className="py-3 font-semibold text-slate-100 flex items-center gap-2">
                        <PlayerAvatar name={p.name} photoUrl={p.photoUrl} size="sm" />
                        <Link href={`/oyuncular/${p.id}`} className="hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-3 text-xs uppercase text-slate-400">{p.position}</td>
                      <td className="py-3 text-center">
                        <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-xs font-bold">
                          {p.rating}
                        </span>
                      </td>
                      <td className="py-3 text-right font-semibold text-emerald-400">
                        €{(Number(p.marketValue) / 1000000).toFixed(1)}M
                      </td>
                      <td className="py-3 text-center">
                        <PlayerLink player={p} className="text-xs" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-1 p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-emerald-500" />
            Son Transferleriniz
          </h2>

          {recentTransfers.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Henüz bir transfer işleminiz bulunmuyor.
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransfers.map((t) => {
                const isBuyer = t.toTeamId === team.id;
                return (
                  <div
                    key={t.id}
                    className="p-3 bg-slate-950/50 border border-slate-800/80 rounded-xl space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span
                        className={`px-2 py-0.5 rounded font-bold uppercase ${
                          isBuyer
                            ? "bg-emerald-950/80 text-emerald-400"
                            : "bg-red-950/80 text-red-400"
                        }`}
                      >
                        {isBuyer ? "GELEN" : "GİDEN"}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(t.createdAt).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
                      <PlayerAvatar name={(t as any).player?.name || "?"} photoUrl={(t as any).player?.photoUrl} size="sm" />
                      <span>{(t as any).player?.name || "Bilinmeyen Oyuncu"}</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] text-slate-400">
                        {isBuyer 
                          ? `Satan: ${t.fromTeam?.name || "Serbest Pool"}` 
                          : `Alan: ${t.toTeam?.name || "Serbest Pool"}`}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">
                        €{(Number(t.price) / 1000000).toFixed(1)}M
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
