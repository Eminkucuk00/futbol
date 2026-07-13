export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fetchTeamsAndSquads } from "@/lib/footballDataClient";
import { calculateMarketValue } from "@/lib/marketValue";
import { matchTransfermarktProfile } from "@/lib/matchTransfermarkt";

export async function GET(request: Request) {
  try {
    // 1. Fetch real teams & squads
    const teamsData = await fetchTeamsAndSquads("PL"); // Sync Premier League by default

    // 2. Fetch all PlayerIdentity records for fuzzy matching
    const identities = await prisma.playerIdentity.findMany();

    let syncedCount = 0;

    for (const team of teamsData) {
      for (const p of team.squad) {
        const externalId = p.id.toString();
        const birthDate = p.dateOfBirth ? new Date(p.dateOfBirth) : null;
        
        // Calculate age
        const age = birthDate
          ? new Date().getFullYear() - birthDate.getFullYear()
          : 25;

        // Generate rating randomly between 70 and 92 for realistic stats
        // We can use player id to keep it consistent
        const rating = 70 + (p.id % 23); 

        // Contract details
        const contractUntil = new Date();
        contractUntil.setFullYear(contractUntil.getFullYear() + (p.id % 4) + 1); // 1-4 years

        // Temp player object to calculate value
        const tempPlayer = {
          id: "",
          externalId,
          name: p.name,
          position: p.position,
          age,
          birthDate,
          rating,
          goals: p.id % 15,
          assists: p.id % 10,
          minutesPlayed: 1000 + (p.id % 1500),
          contractUntil,
          photoUrl: `https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=150&auto=format&fit=crop&q=60`,
          teamId: null,
          transfermarktUrl: null,
        };

        const marketValue = calculateMarketValue(tempPlayer);

        // Try to match Transfermarkt URL
        const transfermarktUrl = matchTransfermarktProfile(
          { name: p.name, birthDate },
          identities
        );

        // Upsert into Player table
        await prisma.player.upsert({
          where: { externalId },
          update: {
            name: p.name,
            position: p.position,
            age,
            birthDate,
            rating,
            marketValue,
            transfermarktUrl: transfermarktUrl || undefined,
          },
          create: {
            externalId,
            name: p.name,
            position: p.position,
            age,
            birthDate,
            rating,
            goals: tempPlayer.goals,
            assists: tempPlayer.assists,
            minutesPlayed: tempPlayer.minutesPlayed,
            contractUntil,
            photoUrl: tempPlayer.photoUrl,
            marketValue,
            transfermarktUrl,
          },
        });

        syncedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully synchronized ${syncedCount} players.`,
    });
  } catch (error: any) {
    console.error("Synchronization failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}
