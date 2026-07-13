import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlayerLink } from "@/components/players/PlayerLink";
import { PlayerAvatar } from "@/components/players/PlayerAvatar";
import { positionToTurkish } from "@/lib/utils";
import { ArrowLeft, Award, Calendar, Goal, Clock, TrendingUp, ArrowUpRight } from "lucide-react";

interface OyuncuDetayPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: OyuncuDetayPageProps) {
  const player = await prisma.player.findUnique({
    where: { id: params.id },
  });
  
  return {
    title: player ? `${player.name} - Oyuncu Profili` : "Oyuncu Bulunamadı",
  };
}

export default async function OyuncuDetayPage({ params }: OyuncuDetayPageProps) {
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

  // Fetch player and their current team
  const player = await prisma.player.findUnique({
    where: { id: params.id },
    include: {
      team: true,
      transfers: {
        include: {
          fromTeam: true,
          toTeam: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!player) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Back button */}
      <Link
        href="/oyuncular"
        className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 text-sm font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Oyuncu Listesine Dön
      </Link>

      {/* Main Profile Card */}
      <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 shadow-2xl space-y-6">
        
        {/* Header Profile Details */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-950/60">
          <PlayerAvatar name={player.name} photoUrl={player.photoUrl} size="lg" />

          <div className="text-center sm:text-left space-y-2 flex-grow">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{player.name}</h1>
              <span className="w-fit mx-auto sm:mx-0 px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-xs font-bold uppercase">
                {positionToTurkish(player.position)}
              </span>
            </div>
            
            <div className="text-sm text-slate-400 font-semibold space-y-1">
              <div>
                Kulüp:{" "}
                <strong className="text-slate-200">
                  {player.team ? player.team.name : "Serbest Oyuncu / Pool"}
                </strong>
              </div>
              <div>
                Transfermarkt: <PlayerLink player={player} className="text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Rating Badge */}
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950 border border-slate-800 w-20 h-20">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Genel</span>
            <span className="text-3xl font-black text-yellow-500">{player.rating}</span>
          </div>
        </div>

        {/* STATS DETAILS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Age */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-900 flex flex-col items-center justify-center space-y-1 text-center">
            <Calendar className="w-5 h-5 text-slate-400" />
            <span className="text-[10px] text-slate-550 uppercase tracking-wider font-semibold">Yaş</span>
            <span className="text-lg font-bold text-slate-100">{player.age} Yıl</span>
          </div>

          {/* Goals */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-900 flex flex-col items-center justify-center space-y-1 text-center">
            <Goal className="w-5 h-5 text-slate-400" />
            <span className="text-[10px] text-slate-550 uppercase tracking-wider font-semibold">Gol / Asist</span>
            <span className="text-lg font-bold text-slate-100">
              {player.goals} / {player.assists}
            </span>
          </div>

          {/* Minutes */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-900 flex flex-col items-center justify-center space-y-1 text-center">
            <Clock className="w-5 h-5 text-slate-400" />
            <span className="text-[10px] text-slate-550 uppercase tracking-wider font-semibold">Süre (Dk)</span>
            <span className="text-lg font-bold text-slate-100">{player.minutesPlayed}'</span>
          </div>

          {/* Value */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-900 flex flex-col items-center justify-center space-y-1 text-center">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <span className="text-[10px] text-slate-550 uppercase tracking-wider font-semibold">Piyasa Değeri</span>
            <span className="text-lg font-bold text-emerald-400">
              €{(Number(player.marketValue) / 1000000).toFixed(1)}M
            </span>
          </div>
        </div>

        {/* CONTRACT INFO & BIO */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-500" />
            Sözleşme & Detaylar
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-300">
            <div>
              Sözleşme Bitiş:{" "}
              <strong className="text-slate-100">
                {player.contractUntil ? new Date(player.contractUntil).toLocaleDateString("tr-TR") : "Bilinmiyor"}
              </strong>
            </div>
            <div>
              Doğum Tarihi:{" "}
              <strong className="text-slate-100">
                {player.birthDate ? new Date(player.birthDate).toLocaleDateString("tr-TR") : "Bilinmiyor"}
              </strong>
            </div>
          </div>
        </div>

        {/* TRANSFER HISTORY */}
        {(player as any).transfers && (player as any).transfers.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              Transfer Geçmişi
            </h3>
            <div className="space-y-2">
              {(player as any).transfers.map((t: any) => (
                <div key={t.id} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg border border-slate-850 text-xs">
                  <div className="space-y-0.5">
                    <div className="text-slate-300 font-semibold">
                      {t.fromTeam?.name || "Serbest"} → {t.toTeam?.name || "Serbest"}
                    </div>
                    <div className="text-slate-500">
                      {new Date(t.createdAt).toLocaleDateString("tr-TR")}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-400">
                      €{(Number(t.price) / 1000000).toFixed(1)}M
                    </div>
                    <div className={`text-[10px] font-bold uppercase ${
                      t.status === "completed" ? "text-emerald-500" : 
                      t.status === "cancelled" ? "text-red-400" : "text-yellow-500"
                    }`}>
                      {t.status === "completed" ? "Tamamlandı" : 
                       t.status === "cancelled" ? "İptal" : "Aktif"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
