import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LineupClient from "./LineupClient";

export const metadata = {
  title: "Taktik Tahtası - ProKadro",
  description: "Formasyon seçin, oyuncuları sürükleyip bırakın ve kendi kadronuzu oluşturun.",
};

export default async function KadroPage() {
  const session = await auth();
  
  if (!session || !session.user?.id) {
    redirect("/login");
  }

  // Check if user exists in database (in case database was seeded/reset)
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!dbUser) {
    redirect("/login?error=SessionExpired");
  }

  // 1. Find the user's team
  let team = await prisma.team.findFirst({
    where: { userId: session.user.id },
    include: {
      lineups: {
        include: {
          positions: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  // 2. If the team doesn't exist, create a default one
  if (!team) {
    team = await prisma.team.create({
      data: {
        name: `${session.user.name || "Kullanıcı"} FC`,
        budget: 100000000.0, // 100M default budget
        formation: "4-3-3",
        userId: session.user.id,
      },
      include: {
        lineups: {
          include: {
            positions: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  }

  // 3. Fetch ALL players in the database (global pool) to allow selecting any player in the system
  const allPlayers = await prisma.player.findMany({
    orderBy: {
      rating: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">Taktik Tahtası</h1>
        <p className="text-sm text-slate-400 mt-1">
          Formasyonunuzu seçin ve arama motorundan dilediğiniz oyuncuyu bularak sahaya yerleştirin.
        </p>
      </div>

      <LineupClient
        squadPlayers={allPlayers}
        savedLineups={team.lineups}
        initialFormation={team.formation}
      />
    </div>
  );
}
