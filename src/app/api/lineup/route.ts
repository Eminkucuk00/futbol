export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, formation, positions } = body;

    if (!name || !formation || !Array.isArray(positions)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find the user's team
    const team = await prisma.team.findFirst({
      where: { userId: session.user.id },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Use a Prisma transaction to delete the old lineup with the same name (or overwrite) and save the new one
    const result = await prisma.$transaction(async (tx: any) => {
      // Find if there is an existing lineup with the same name for this team
      const existingLineup = await tx.lineup.findFirst({
        where: { teamId: team.id, name },
      });

      if (existingLineup) {
        // Delete all old positions
        await tx.lineupPosition.deleteMany({
          where: { lineupId: existingLineup.id },
        });
        
        // Delete the lineup itself
        await tx.lineup.delete({
          where: { id: existingLineup.id },
        });
      }

      // Create new lineup
      const newLineup = await tx.lineup.create({
        data: {
          name,
          formation,
          teamId: team.id,
          positions: {
            create: positions.map((pos: any) => ({
              playerId: pos.playerId,
              x: pos.x,
              y: pos.y,
              roleLabel: pos.roleLabel,
            })),
          },
        },
        include: {
          positions: true,
        },
      });

      // Update team's default formation
      await tx.team.update({
        where: { id: team.id },
        data: { formation },
      });

      return newLineup;
    });

    return NextResponse.json({ success: true, lineup: result });
  } catch (error: any) {
    console.error("Failed to save lineup:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

// DELETE handler to remove a saved lineup
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const lineupId = searchParams.get("id");

    if (!lineupId) {
      return NextResponse.json({ error: "Missing lineup ID" }, { status: 400 });
    }

    // Find the user's team
    const team = await prisma.team.findFirst({
      where: { userId: session.user.id },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Verify lineup belongs to this team
    const lineup = await prisma.lineup.findFirst({
      where: { id: lineupId, teamId: team.id },
    });

    if (!lineup) {
      return NextResponse.json({ error: "Kadro bulunamadı veya size ait değil." }, { status: 404 });
    }

    // Delete positions first, then lineup
    await prisma.$transaction(async (tx: any) => {
      await tx.lineupPosition.deleteMany({
        where: { lineupId },
      });
      await tx.lineup.delete({
        where: { id: lineupId },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to delete lineup:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
