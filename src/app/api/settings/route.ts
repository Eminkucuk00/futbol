export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { name, teamName } = body;

    if (!name || !teamName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Update user profile name and team name in a transaction
    await prisma.$transaction(async (tx: any) => {
      // Update user
      await tx.user.update({
        where: { id: userId },
        data: { name },
      });

      // Update team
      const team = await tx.team.findFirst({
        where: { userId },
      });

      if (team) {
        await tx.team.update({
          where: { id: team.id },
          data: { name: teamName },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Settings update failed:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
