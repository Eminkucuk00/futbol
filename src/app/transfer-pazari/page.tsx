import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TransferClient from "./TransferClient";
import { History } from "lucide-react";

export const metadata = {
  title: "Transfer Pazarı - ProKadro",
  description: "Oyuncu alım/satım pazarı, bütçe yönetimi.",
};

export default async function TransferPazariPage() {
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

  // 1. Fetch user's team
  let myTeam = await prisma.team.findFirst({
    where: { userId: session.user.id },
    include: {
      players: true,
    },
  });

  if (!myTeam) {
    myTeam = await prisma.team.create({
      data: {
        name: `${session.user.name || "Kullanıcı"} FC`,
        budget: 100000000.0,
        formation: "4-3-3",
        userId: session.user.id,
      },
      include: {
        players: true,
      },
    });
  }

  // 2. Fetch all active listings in the market
  // include player and fromTeam details
  const listedTransfers = await prisma.transfer.findMany({
    where: {
      status: "listed",
    },
    include: {
      player: true,
      fromTeam: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white">Transfer Pazarı</h1>
          <p className="text-sm text-slate-400 mt-1">
            Kadronuzu güçlendirmek için yeni oyuncular satın alın veya bütçe yaratmak için oyuncularınızı satışa çıkarın.
          </p>
        </div>

        {/* History link */}
        <Link
          href="/transfer-pazari/gecmis"
          className="bg-slate-900 hover:bg-slate-850 text-slate-350 px-4 py-2 border border-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
        >
          <History className="w-4 h-4 text-emerald-500" />
          Transfer Geçmişi
        </Link>
      </div>

      <TransferClient
        listedTransfers={listedTransfers as any}
        myTeam={myTeam}
      />
    </div>
  );
}
