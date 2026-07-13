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
    const { playerId, action, price } = body;

    // 1. Get user's team
    const buyerTeam = await prisma.team.findFirst({
      where: { userId: session.user.id },
    });

    if (!buyerTeam) {
      return NextResponse.json({ error: "Buyer team not found" }, { status: 404 });
    }

    // ----------------------------------------------------
    // ACTION: LIST PLAYER FOR SALE
    // ----------------------------------------------------
    if (action === "list") {
      if (!playerId || !price) {
        return NextResponse.json({ error: "Missing fields" }, { status: 400 });
      }

      // Check if player belongs to this team
      const player = await prisma.player.findUnique({
        where: { id: playerId },
      });

      if (!player || player.teamId !== buyerTeam.id) {
        return NextResponse.json({ error: "Player not found or not in your squad" }, { status: 403 });
      }

      // Check if already listed
      const existingListing = await prisma.transfer.findFirst({
        where: { playerId, status: "listed" },
      });

      if (existingListing) {
        return NextResponse.json({ error: "Player already listed for sale" }, { status: 400 });
      }

      const listing = await prisma.transfer.create({
        data: {
          playerId,
          fromTeamId: buyerTeam.id,
          price: Number(price),
          status: "listed",
        },
      });

      return NextResponse.json({ success: true, listing });
    }

    // ----------------------------------------------------
    // ACTION: BUY PLAYER FROM MARKET
    // ----------------------------------------------------
    if (action === "buy") {
      if (!playerId) {
        return NextResponse.json({ error: "Missing player ID" }, { status: 400 });
      }

      // Find active listing for the player
      const listing = await prisma.transfer.findFirst({
        where: { playerId, status: "listed" },
        include: {
          fromTeam: true,
        },
      });

      if (!listing) {
        return NextResponse.json({ error: "Player is not listed for sale" }, { status: 400 });
      }

      // Prevent buying your own player
      if (listing.fromTeamId === buyerTeam.id) {
        return NextResponse.json({ error: "You cannot buy your own player" }, { status: 400 });
      }

      // Budget check
      const purchasePrice = Number(listing.price);
      if (Number(buyerTeam.budget) < purchasePrice) {
        return NextResponse.json({ error: "Yetersiz bütçe!" }, { status: 400 });
      }

      // Find player to verify
      const player = await prisma.player.findUnique({
        where: { id: playerId },
      });

      if (!player) {
        return NextResponse.json({ error: "Player not found" }, { status: 404 });
      }

      // DB Transaction
      const result = await prisma.$transaction(async (tx: any) => {
        // 1. Deduct budget from buyer
        const updatedBuyer = await tx.team.update({
          where: { id: buyerTeam.id },
          data: { budget: { decrement: purchasePrice } },
        });

        // 2. Add budget to seller if the player belonged to a team
        if (listing.fromTeamId) {
          await tx.team.update({
            where: { id: listing.fromTeamId },
            data: { budget: { increment: purchasePrice } },
          });
        }

        // 3. Remove player from any positions in seller's lineups
        if (player.teamId) {
          // Find all lineups of the seller team
          const sellerLineups = await tx.lineup.findMany({
            where: { teamId: player.teamId },
          });
          const lineupIds = sellerLineups.map((l: any) => l.id);
          
          if (lineupIds.length > 0) {
            // Delete position assignments for this player in seller's lineups
            await tx.lineupPosition.deleteMany({
              where: {
                lineupId: { in: lineupIds },
                playerId: player.id,
              },
            });
          }
        }

        // 4. Update player's team ownership
        const updatedPlayer = await tx.player.update({
          where: { id: playerId },
          data: { teamId: buyerTeam.id },
        });

        // 5. Complete the transfer listing
        const completedTransfer = await tx.transfer.update({
          where: { id: listing.id },
          data: {
            toTeamId: buyerTeam.id,
            status: "completed",
          },
        });

        return { buyer: updatedBuyer, player: updatedPlayer, transfer: completedTransfer };
      });

      return NextResponse.json({ success: true, result });
    }

    // ----------------------------------------------------
    // ACTION: CANCEL / DELIST PLAYER FROM MARKET
    // ----------------------------------------------------
    if (action === "cancel") {
      if (!playerId) {
        return NextResponse.json({ error: "Missing player ID" }, { status: 400 });
      }

      // Find active listing for the player
      const listing = await prisma.transfer.findFirst({
        where: { playerId, status: "listed" },
      });

      if (!listing) {
        return NextResponse.json({ error: "Bu oyuncu şu anda satılıkta değil." }, { status: 400 });
      }

      // Only the owner can cancel
      if (listing.fromTeamId !== buyerTeam.id) {
        return NextResponse.json({ error: "Bu ilanı iptal etme yetkiniz yok." }, { status: 403 });
      }

      // Update status to cancelled
      const cancelled = await prisma.transfer.update({
        where: { id: listing.id },
        data: { status: "cancelled" },
      });

      return NextResponse.json({ success: true, transfer: cancelled });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Transfer transaction failed:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
