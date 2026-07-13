import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PlayersClient from "./PlayersClient";

export const metadata = {
  title: "Oyuncu Havuzu - ProKadro",
  description: "Veritabanındaki tüm oyuncular, istatistikleri ve Transfermarkt profilleri.",
};

export default async function OyuncularPage() {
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

  // Fetch all players
  const players = await prisma.player.findMany({
    orderBy: {
      rating: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">Oyuncu Havuzu</h1>
        <p className="text-sm text-slate-400 mt-1">
          Sistemde kayıtlı olan tüm lisanslı oyuncuların detaylarını ve piyasa değerlerini inceleyin.
        </p>
      </div>

      <PlayersClient players={players} />
    </div>
  );
}
