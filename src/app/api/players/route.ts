export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET handler for live search
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const position = searchParams.get("position") || "";

    const players = await prisma.player.findMany({
      where: {
        name: {
          contains: search,
        },
        ...(position ? { position } : {}),
      },
      take: 50,
      orderBy: {
        rating: "desc",
      },
    });

    return NextResponse.json(players);
  } catch (error: any) {
    console.error("Failed to fetch players:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST handler to create a custom player on the fly
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, position, rating } = body;

    if (!name || !position || !rating) {
      return NextResponse.json({ error: "Eksik parametreler" }, { status: 400 });
    }

    // Create the player in database
    const player = await prisma.player.create({
      data: {
        externalId: `custom_${Date.now()}`, // unique custom prefix
        name,
        position,
        rating: parseInt(rating) || 75,
        age: 22,
        marketValue: 5000000, // 5M default market value for custom players
        photoUrl: null,
      },
    });

    return NextResponse.json(player);
  } catch (error: any) {
    console.error("Failed to create custom player:", error);
    return NextResponse.json({ error: "Oyuncu oluşturulamadı." }, { status: 500 });
  }
}
